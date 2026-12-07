/* ── 埋点：统一上报 /api/counter/track（IP 哈希存储，服务端白名单事件名）──
   独立成文件：分析脚本与主逻辑解耦，不占主 bundle 预算（G13） */
(function () {
  var SID = "";
  try {
    SID = localStorage.getItem("cf_sid") || "";
    if (!SID) { SID = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem("cf_sid", SID); }
  } catch (e) { SID = "anon"; }
  function track(event, meta) {
    try {
      var body = JSON.stringify({ event: event, path: location.pathname, meta: String(meta || "").slice(0, 200), sid: SID,
        uid: (window.__cfUid || "") });
      if (navigator.sendBeacon) navigator.sendBeacon("/api/counter/track", new Blob([body], { type: "application/json" }));
      else fetch("/api/counter/track", { method: "POST", credentials: "same-origin", body: body, keepalive: true });
    } catch (e) {}
  }
  window.trackEvent = track;

  // 来源归因：分享链接 ?from= 优先，其次 referrer 域名，站内跳转标记
  var ref = "";
  try {
    var qs = new URLSearchParams(location.search);
    if (qs.get("from")) { ref = qs.get("from"); sessionStorage.setItem("cf_ref", ref); }
    else if (document.referrer) {
      ref = location.host && document.referrer.indexOf(location.host) < 0
        ? (document.referrer.match(/^https?:\/\/([^\/?#]+)/) || ["", "?"])[1] : "(站内跳转)";
    } else { ref = sessionStorage.getItem("cf_ref") || ""; }
  } catch (e) {}

  fetch("/api/counter/hit?path=" + encodeURIComponent(location.pathname) +
        "&ref=" + encodeURIComponent(ref) + "&sid=" + encodeURIComponent(SID) +
        "&uid=" + encodeURIComponent(window.__cfUid || ""))
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d) return;
      var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
      set("pv-total", d.total); set("pv-hero", d.total);
    }).catch(function () {});
  track("page_view", ref || "direct");

  // uid 归属挂接：hit 在页面加载瞬间发出，那时 auth/me 还没回来（__cfUid 为空），
  // 所以浏览记录总归因不上。认证状态确认后由 site.js 调这里，把同会话的
  // 浏览/事件记录补挂上 uid（只补空值，不覆盖已有归属）。
  window.__cfAttachUid = function () {
    var uid = window.__cfUid || "";
    if (!uid) return;
    fetch("/api/counter/attach?sid=" + encodeURIComponent(SID) + "&uid=" + encodeURIComponent(uid),
      { keepalive: true }).catch(function () {});
  };

  // 点击埋点：带 data-track 的元素自动上报；微信二维码单独识别
  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("[data-track]") : null;
    if (el) track(el.getAttribute("data-track"), el.getAttribute("data-track-meta") || "");
    var t = e.target;
    if (t.closest && (t.closest(".wx-toggle") || t.closest(".wx-body") || t.closest(".wx-modal-body"))) {
      track("wechat_click", "floating");
    }
  }, true);

  // 滚动深度：25/50/75/100 各记一次
  var marks = {};
  window.addEventListener("scroll", function () {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (h <= 0) return;
    var pct = Math.round((window.scrollY / h) * 100);
    [25, 50, 75, 100].forEach(function (d) {
      if (pct >= d && !marks[d]) { marks[d] = 1; track("scroll_depth", d + "%"); }
    });
  }, { passive: true });

  // 停留时长：页面隐藏/离开时上报一次在页面停留的毫秒数（只累计可见时间）
  var acc = 0, last = Date.now(), visible = !document.hidden, dwellSent = false;
  function accrue() {
    var now = Date.now();
    if (visible) acc += now - last;   // 只算页面可见的时长
    last = now;
  }
  function sendDwell() {
    if (dwellSent) return;
    dwellSent = true;
    accrue();
    if (acc < 1000) return;           // 不足 1 秒不计入，避免误触
    track("page_leave", String(Math.round(acc)));
  }
  document.addEventListener("visibilitychange", function () {
    accrue();                        // 先用旧状态结算
    visible = !document.hidden;       // 再切换可见状态
    last = Date.now();
  });
  window.addEventListener("pagehide", sendDwell);
  window.addEventListener("beforeunload", sendDwell);
  window.addEventListener("pageshow", function (e) {   // 从 bfcache 恢复则重新计时
    if (e.persisted) { dwellSent = false; acc = 0; visible = !document.hidden; last = Date.now(); }
  });
})();
