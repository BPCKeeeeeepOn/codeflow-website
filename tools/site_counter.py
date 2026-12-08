#!/usr/bin/env python3
"""site-counter —— 官网流量与埋点统计（纯 stdlib 零依赖，SQLite 落盘，WAL）。

端点（nginx 反代 /api/counter/ → 本服务 8905）：
  GET  /api/hit?path=/xxx&ref=来源&sid=会话   记一次页面浏览（含来源维度），返回 {total,today,visitors}
  POST /api/track  {event, path, meta, sid}   记一条交互事件（点击/下载/扫码/播放…）
  GET  /api/stats                            汇总：PV/UV/Top 页面/来源分布/事件分布/漏斗
隐私：IP 只存 sha256 前 16 位哈希（SALT 固定），不落原始地址；UA 存解析后的浏览器族。
"""
import hashlib
import json
import re
import sqlite3
import threading
import urllib.parse
from datetime import date, datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DB = Path(__file__).resolve().parent / "hits.db"
SALT = "site-counter-v1"
_lock = threading.Lock()
_conn = sqlite3.connect(DB, check_same_thread=False)
_conn.execute("PRAGMA journal_mode=WAL")
_conn.executescript("""
CREATE TABLE IF NOT EXISTS hits(
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  day    TEXT DEFAULT (date('now','localtime')),
  iphash TEXT,
  path   TEXT,
  ref    TEXT DEFAULT '',
  sid    TEXT DEFAULT '',
  uid    TEXT DEFAULT '',
  host   TEXT DEFAULT '',
  ts     TEXT DEFAULT '');
CREATE INDEX IF NOT EXISTS idx_hits_day  ON hits(day);
CREATE INDEX IF NOT EXISTS idx_hits_path ON hits(path);
CREATE TABLE IF NOT EXISTS events(
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  ts     TEXT DEFAULT (datetime('now','localtime')),
  day    TEXT DEFAULT (date('now','localtime')),
  iphash TEXT,
  event  TEXT,
  path   TEXT,
  meta   TEXT DEFAULT '',
  sid    TEXT DEFAULT '',
  uid    TEXT DEFAULT '',
  ua     TEXT DEFAULT '',
  host   TEXT DEFAULT '');
CREATE INDEX IF NOT EXISTS idx_events_day   ON events(day);
CREATE INDEX IF NOT EXISTS idx_events_event ON events(event);
CREATE INDEX IF NOT EXISTS idx_events_path  ON events(path);
""")
# 兼容旧库：先补列，再建依赖该列的索引（旧库无 ref/sid）
_cols = {r[1] for r in _conn.execute("PRAGMA table_info(hits)")}
for _c, _d in (("ref", "TEXT DEFAULT ''"), ("sid", "TEXT DEFAULT ''"), ("uid", "TEXT DEFAULT ''"),
               ("host", "TEXT DEFAULT ''"), ("ts", "TEXT DEFAULT ''"), ("device", "TEXT DEFAULT ''")):
    if _c not in _cols:
        _conn.execute(f"ALTER TABLE hits ADD COLUMN {_c} {_d}")
_conn.execute("CREATE INDEX IF NOT EXISTS idx_hits_ref ON hits(ref)")
_conn.execute("CREATE INDEX IF NOT EXISTS idx_hits_host ON hits(host)")
_ev_cols = {r[1] for r in _conn.execute("PRAGMA table_info(events)")}
for _c, _d in (("uid", "TEXT DEFAULT ''"), ("host", "TEXT DEFAULT ''"), ("device", "TEXT DEFAULT ''")):
    if _c not in _ev_cols:
        _conn.execute(f"ALTER TABLE events ADD COLUMN {_c} {_d}")
_conn.execute("CREATE INDEX IF NOT EXISTS idx_events_uid ON events(uid)")
_conn.execute("CREATE INDEX IF NOT EXISTS idx_events_host ON events(host)")
_conn.commit()

# 事件白名单：只接受这些名字，避免被刷垃圾数据
ALLOWED_EVENTS = {
    "page_view", "wechat_click", "manual_download", "artifact_download", "repo_click",
    "trial_click", "video_play", "video_open", "cta_click", "nav_click", "scroll_depth",
    "login_prompt", "register_start", "case_download_click", "share_click",
    "page_leave",          # 停留时长上报，meta 为停留毫秒数
    "skill_view",          # Skill Hub：点击技能卡打开详情，meta 为技能名
    "skill_download",      # Skill Hub：下载技能包，meta 为技能名或 "all"
    "download_click",      # 安装包下载：meta 为 <os>|<安装包文件名>
}


def _iphash(ip: str) -> str:
    return hashlib.sha256((SALT + ip).encode()).hexdigest()[:16]


def _ua_family(ua: str) -> str:
    u = (ua or "").lower()
    for k, v in (("edg/", "Edge"), ("chrome/", "Chrome"), ("firefox/", "Firefox"),
                 ("safari/", "Safari"), ("micromessenger", "WeChat"), ("curl/", "curl"),
                 ("python", "Python"), ("bot", "Bot")):
        if k in u:
            return v
    return "Other"


def _device(ua: str) -> str:
    """设备类型（入库时打标，供 H5/PC 占比统计）。

    判定顺序有讲究：bot 先判（很多爬虫 UA 里也带 mobile）、微信内置浏览器
    单独一类（它是手机但行为特殊）、然后手机/平板、最后桌面系统兜底。
    """
    u = (ua or "").lower()
    if not u or u == "-":
        return "未知"
    for b in ("bot", "spider", "crawl", "python", "curl/", "go-http", "java/",
              "okhttp", "lightpanda", "headless", "scrapy", "httpclient", "wget"):
        if b in u:
            return "程序"
    if "ipad" in u or "tablet" in u:
        return "平板"
    if "micromessenger" in u:
        return "微信"
    if "mobile" in u or "android" in u or "iphone" in u or "harmony" in u:
        return "手机"
    if "windows" in u or "macintosh" in u or "mac os" in u or "cros" in u or "x11" in u:
        return "电脑"
    return "其他"


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _json(self, code: int, obj: dict) -> None:
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def _ip(self) -> str:
        return self.headers.get("X-Real-IP") or self.client_address[0]

    def _host(self) -> str:
        """访客实际访问的域名。nginx 通过 X-CF-Host 传原始 Host，
        这里只保留主机名（去端口、转小写），用于按域名口径统计。"""
        h = self.headers.get("X-CF-Host") or self.headers.get("Host") or ""
        return h.split(":")[0].strip().lower()[:80]

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        q = urllib.parse.parse_qs(u.query)
        if u.path == "/api/hit":
            path = (q.get("path", ["/"])[0])[:120]
            ref = (q.get("ref", [""])[0])[:120]
            sid = (q.get("sid", [""])[0])[:64]
            uid = (q.get("uid", [""])[0])[:32]
            iphash = _iphash(self._ip())
            today = date.today().isoformat()
            with _lock:
                _conn.execute("INSERT INTO hits(iphash,path,ref,sid,uid,host,ts,device) VALUES(?,?,?,?,?,?,?,?)",
                              (iphash, path, ref, sid, uid, self._host(),
                               datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                               _device(self.headers.get("User-Agent", ""))))
                total = _conn.execute("SELECT COUNT(*) FROM hits").fetchone()[0]
                td = _conn.execute("SELECT COUNT(*) FROM hits WHERE day=?", (today,)).fetchone()[0]
                uv = _conn.execute("SELECT COUNT(DISTINCT iphash) FROM hits").fetchone()[0]
                _conn.commit()
            self._json(200, {"total": total, "today": td, "visitors": uv})
        elif u.path == "/api/attach":
            # uid 归属挂接：把本会话此前未归属的浏览/事件补挂到该 uid。
            # ⚠️ 鉴权在调用方（FastAPI 8906）完成——它先校验会话 Cookie，
            #    再转发到这里。计数服务本身不校验，故只接受**内部调用**。
            self._attach(q)
        elif u.path == "/api/stats":
            self._json(200, self._stats())
        elif u.path == "/api/events":
            # 明细查询：?event=&days=&limit=
            days = int(q.get("days", ["3"])[0])
            ev = q.get("event", [""])[0]
            limit = min(int(q.get("limit", ["200"])[0]), 1000)
            since = (datetime.now().timestamp() - days * 86400)
            since_txt = datetime.fromtimestamp(since).strftime("%Y-%m-%d %H:%M:%S")
            with _lock:
                if ev:
                    rows = _conn.execute(
                        "SELECT ts,event,path,meta,ua FROM events WHERE event=? AND ts>=? ORDER BY id DESC LIMIT ?",
                        (ev, since_txt, limit)).fetchall()
                else:
                    rows = _conn.execute(
                        "SELECT ts,event,path,meta,ua FROM events WHERE ts>=? ORDER BY id DESC LIMIT ?",
                        (since_txt, limit)).fetchall()
            self._json(200, {"rows": [list(r) for r in rows]})
        else:
            self._json(404, {"error": "not found"})

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        if u.path != "/api/track":
            self._json(404, {"error": "not found"})
            return
        try:
            n = int(self.headers.get("Content-Length", "0"))
            data = json.loads(self.rfile.read(n) or b"{}")
        except Exception:
            self._json(400, {"ok": False, "error": "bad json"})
            return
        event = str(data.get("event", ""))[:40]
        if event not in ALLOWED_EVENTS:
            self._json(400, {"ok": False, "error": "unknown event"})
            return
        path = str(data.get("path", ""))[:120]
        meta = str(data.get("meta", ""))[:200]
        sid = str(data.get("sid", ""))[:64]
        raw_ua = self.headers.get("User-Agent", "")
        uid = str(data.get("uid", ""))[:32]
        ua = _ua_family(raw_ua)
        iphash = _iphash(self._ip())
        with _lock:
            _conn.execute(
                "INSERT INTO events(iphash,event,path,meta,sid,uid,ua,host,device) VALUES(?,?,?,?,?,?,?,?,?)",
                (iphash, event, path, meta, sid, uid, ua, self._host(), _device(raw_ua)))
            _conn.commit()
        self._json(200, {"ok": True})

    def _attach(self, q):
        """按 sid 把 uid 补挂到此前未归属的 hits / events 行。

        只补空 uid，不覆盖已有归属（避免把别人的数据抢过来）。
        """
        sid = str(q.get("sid", [""])[0])[:64]
        uid = str(q.get("uid", [""])[0])[:32]
        if not sid or not uid:
            self._json(400, {"ok": False, "error": "missing sid/uid"})
            return
        with _lock:
            h = _conn.execute(
                "UPDATE hits SET uid=? WHERE sid=? AND (uid IS NULL OR uid='')",
                (uid, sid)).rowcount
            e = _conn.execute(
                "UPDATE events SET uid=? WHERE sid=? AND (uid IS NULL OR uid='')",
                (uid, sid)).rowcount
            _conn.commit()
        self._json(200, {"ok": True, "hits": h, "events": e})

    def _stats(self) -> dict:
        today = date.today().isoformat()
        with _lock:
            total = _conn.execute("SELECT COUNT(*) FROM hits").fetchone()[0]
            uv = _conn.execute("SELECT COUNT(DISTINCT iphash) FROM hits").fetchone()[0]
            td = _conn.execute("SELECT COUNT(*) FROM hits WHERE day=?", (today,)).fetchone()[0]
            tduv = _conn.execute("SELECT COUNT(DISTINCT iphash) FROM hits WHERE day=?", (today,)).fetchone()[0]
            top = _conn.execute(
                "SELECT path, COUNT(*) n FROM hits GROUP BY path ORDER BY n DESC LIMIT 20").fetchall()
            days = _conn.execute(
                "SELECT day, COUNT(*) pv, COUNT(DISTINCT iphash) uv FROM hits GROUP BY day ORDER BY day DESC LIMIT 14").fetchall()
            refs = _conn.execute(
                "SELECT CASE WHEN ref='' THEN '(直接访问)' ELSE ref END r, COUNT(*) n, COUNT(DISTINCT iphash) uv "
                "FROM hits GROUP BY r ORDER BY n DESC LIMIT 15").fetchall()
            evs = _conn.execute(
                "SELECT event, COUNT(*) n FROM events GROUP BY event ORDER BY n DESC").fetchall()
            evdays = _conn.execute(
                "SELECT day, COUNT(*) n FROM events GROUP BY day ORDER BY day DESC LIMIT 10").fetchall()
            evpaths = _conn.execute(
                "SELECT path, COUNT(*) n FROM events GROUP BY path ORDER BY n DESC LIMIT 10").fetchall()
            evusers = _conn.execute(
                "SELECT uid, COUNT(*) n FROM events WHERE uid<>'' GROUP BY uid ORDER BY n DESC LIMIT 20").fetchall()
            hitusers = _conn.execute(
                "SELECT uid, COUNT(*) n FROM hits WHERE uid<>'' GROUP BY uid ORDER BY n DESC LIMIT 20").fetchall()
        return {
            "total": total, "visitors": uv, "today": td, "today_uv": tduv,
            "top": [{"path": p, "hits": n} for p, n in top],
            "days": [{"day": d, "pv": pv, "uv": uv} for d, pv, uv in days],
            "refs": [{"ref": r, "hits": n, "uv": uv} for r, n, uv in refs],
            "events": [{"event": e, "count": n} for e, n in evs],
            "event_days": [{"day": d, "count": n} for d, n in evdays],
            "event_paths": [{"path": p, "count": n} for p, n in evpaths],
            "event_users": [{"uid": u, "count": n} for u, n in evusers],
            "hit_users": [{"uid": u, "count": n} for u, n in hitusers],
        }


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8905), Handler).serve_forever()
