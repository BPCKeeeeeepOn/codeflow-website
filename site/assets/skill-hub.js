/* Skill Hub Interactive Grid, Category Filter, Modal & Plan Handler */
(function () {
  var CAT_CODE = {
    "UI 与接口自动化": "auto",
    "性能压测": "perf",
    "数据与对账": "data",
    "接口与契约": "api",
    "用例与设计": "case",
    "质量度量": "quality",
    "流程与发布": "process",
    "专项验证": "special"
  };

  var bar = document.getElementById("shFilters");
  var grid = document.getElementById("shGrid");
  var currentFilter = "all";

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function applyFilter(f) {
    currentFilter = f || "all";
    if (!bar || !grid) return;
    document.querySelectorAll(".sh-chip").forEach(function (x) {
      var on = x.getAttribute("data-filter") === currentFilter;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", on ? "true" : "false");
    });
    grid.querySelectorAll(".sh-card").forEach(function (c) {
      c.hidden = currentFilter !== "all" && c.getAttribute("data-cat") !== currentFilter;
    });
  }

  if (bar && grid) {
    bar.addEventListener("click", function (e) {
      var b = e.target.closest(".sh-chip");
      if (!b) return;
      applyFilter(b.getAttribute("data-filter"));
    });
  }

  var feat = document.getElementById("shFeatChips");
  if (feat && bar) {
    bar.querySelectorAll(".sh-chip").forEach(function (c) {
      var n = c.cloneNode(true);
      n.addEventListener("click", function () {
        applyFilter(n.getAttribute("data-filter"));
        var target = document.getElementById("skill-hub-list");
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
      feat.appendChild(n);
    });
  }

  var DATA = null, loading = null;
  var mask = document.getElementById("shmMask");
  var cur = null, dlCache = {};

  function fmt(n) { return n > 0 ? n + " 次" : "新上架"; }

  function ensureData() {
    if (DATA) return Promise.resolve(DATA);
    if (!loading) {
      loading = fetch("/assets/skill-data.json", { credentials: "same-origin" })
        .then(function (r) { return r.json(); })
        .then(function (j) { DATA = j; return j; });
    }
    return loading;
  }

  function renderGrid(j) {
    if (!grid || !j) return;
    var html = Object.keys(j).map(function (name) {
      var d = j[name];
      var code = CAT_CODE[d.cat] || "case";
      return (
        '<a class="sh-card" data-skill="' + esc(name) + '" data-cat="' + esc(code) + '" href="/skill-hub/' + encodeURIComponent(name) + '.html">' +
          '<div class="sh-head"><span class="sh-logo" style="--h:' + esc(d.hue) + '" aria-hidden="true">' + (d.icon || "") + '</span>' +
          '<span class="sh-name">' + esc(d.zh) + '</span></div>' +
          '<div class="sh-en">' + esc(d.en || name) + '</div>' +
          '<p class="sh-desc">' + esc(d.desc) + '</p>' +
          '<span class="sh-foot-row"><span class="sh-cat">' + esc(d.cat) + '</span><span class="sh-price">¥' + esc(d.price) + '</span></span>' +
        '</a>'
      );
    }).join("");
    grid.innerHTML = html;
    applyFilter(currentFilter);
  }

  if (grid) {
    ensureData().then(renderGrid).catch(function () {});
  }

  function openSkill(name) {
    ensureData().then(function (j) { paintSkill(name, j[name]); });
  }

  function paintSkill(name, d) {
    if (!d || !mask) return;
    cur = name;
    var lg = document.getElementById("shmLogo");
    if (lg) { lg.innerHTML = d.icon || ""; lg.style.setProperty("--h", d.hue); }
    var ti = document.getElementById("shmTitle");
    if (ti) ti.textContent = d.zh;
    ["shmBuy", "shmBuy2"].forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) return;
      b.textContent = "¥" + d.price + " · 购买本技能";
      b.href = "/api/resources/skill/" + encodeURIComponent(name);
    });
    var desc = document.getElementById("shmDesc");
    if (desc) {
      desc.textContent = d.full || d.desc;
      desc.classList.remove("exp");
    }
    var more = document.getElementById("shmMore");
    if (more && desc) {
      more.textContent = "展开 ⌄";
      more.hidden = true;
      requestAnimationFrame(function () {
        more.hidden = desc.scrollHeight <= desc.clientHeight + 4;
      });
    }
    var setText = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = val; };
    setText("shmPrice", "¥" + d.price);
    setText("shmPrice2", d.price);
    setText("shmSecs", (d.sections || []).length);
    setText("shmCat", d.cat + " · " + (d.en || name));
    setText("shmDl", fmt(dlCache[name] || 0));
    var toc = document.getElementById("shmToc");
    if (toc) {
      toc.innerHTML = "";
      (d.sections || []).forEach(function (x) {
        var li = document.createElement("li"); li.textContent = x; toc.appendChild(li);
      });
    }
    var pg = document.getElementById("shmPage");
    if (pg) pg.href = "/skill-hub/" + name + ".html";
    mask.hidden = false;
    document.body.classList.add("shm-lock");
    if (!(name in dlCache)) {
      fetch("/api/resources/skill-stats", { credentials: "same-origin" })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          dlCache = j.counts || {};
          if (cur === name) setText("shmDl", fmt(dlCache[name] || 0));
        })
        .catch(function () {});
    }
  }

  function closeSkill() {
    if (!mask) return;
    mask.hidden = true;
    document.body.classList.remove("shm-lock");
    cur = null;
  }

  if (mask) {
    if (grid) {
      grid.addEventListener("click", function (e) {
        var a = e.target.closest(".sh-card");
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        var nm = a.getAttribute("data-skill");
        openSkill(nm);
        try { if (window.trackEvent) window.trackEvent("skill_view", nm); } catch (err) {}
      });
    }
    var cl = document.getElementById("shmClose");
    if (cl) cl.addEventListener("click", closeSkill);
    mask.addEventListener("click", function (e) { if (e.target === mask) closeSkill(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !mask.hidden) closeSkill(); });
    var mb = document.getElementById("shmMore");
    if (mb) {
      mb.addEventListener("click", function () {
        var desc = document.getElementById("shmDesc");
        if (!desc) return;
        var on = desc.classList.toggle("exp");
        this.textContent = on ? "收起 ⌃" : "展开 ⌄";
      });
    }
    ["shmBuy", "shmBuy2"].forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) return;
      b.addEventListener("click", function (e) {
        var u = window.__cfUser || null;
        var vip = u && u.vipActive !== false && (u.vipType || "普通用户") !== "普通用户";
        var owned = u && (u.skills || []).indexOf(cur) >= 0;
        if (!u) { e.preventDefault(); if (window.openAuthModal) window.openAuthModal("技能下载", function () {}); return; }
        if (!vip && !owned) { e.preventDefault(); if (window.openWechatModal) window.openWechatModal(); }
      });
    });
  }

  var cp = document.getElementById("shCopy");
  if (cp) {
    cp.addEventListener("click", function () {
      var t = document.querySelector(".sh-install code");
      var s = t ? (t.innerText || t.textContent) : "";
      var done = function () { cp.textContent = "已复制"; setTimeout(function () { cp.textContent = "复制命令"; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(s).then(done, done);
      }
    });
  }

  var btn = document.getElementById("skillPackBtn");
  var note = document.getElementById("shPackNote");
  var plan = document.getElementById("planMask");
  var user = null;
  function isVip() { return !!(user && user.vipActive !== false && (user.vipType || "普通用户") !== "普通用户"); }
  function openPlan() { if (plan) { plan.hidden = false; document.body.classList.add("shm-lock"); } }
  function closePlan() { if (plan) { plan.hidden = true; document.body.classList.remove("shm-lock"); } }
  function paintCta() {
    if (!btn || !note) return;
    if (isVip()) {
      btn.textContent = "下载全部技能（已开通）→";
      note.textContent = "包月已开通，点击即下载整包";
    } else {
      btn.textContent = "包月 ¥39.9 · 解锁全部 →";
      note.innerHTML = '单技能 ¥1.9–9.9 买断 · <b>包月 ¥39.9 解锁全部</b> · 微信转账 <code>cloud288</code>';
    }
  }
  if (btn) {
    window.addEventListener("cf:user", function (e) { user = e.detail || null; paintCta(); });
    btn.addEventListener("click", function (e) {
      if (!user) { e.preventDefault(); if (window.openAuthModal) window.openAuthModal("包月开通", function () {}); return; }
      if (!isVip()) { e.preventDefault(); openPlan(); }
      try { if (window.trackEvent) window.trackEvent("skill_download", "plan_entry"); } catch (err) {}
    });
  }
  if (plan) {
    var pc = document.getElementById("planClose");
    if (pc) pc.addEventListener("click", closePlan);
    plan.addEventListener("click", function (e) { if (e.target === plan) closePlan(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !plan.hidden) closePlan(); });
  }
})();
