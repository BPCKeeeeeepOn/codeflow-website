/* CodeFlow Desktop-First Public Beta Homepage Interactions & Scroll Kinematics */
(function () {
  "use strict";

  var REDUCE_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── 1. OS Auto-Detection for Desktop Download CTAs ──
  function detectOs() {
    var ua = (navigator.userAgent || "").toLowerCase();
    var plat = (navigator.platform || "").toLowerCase();
    if (ua.indexOf("win") !== -1 || plat.indexOf("win") !== -1) return "win-x64";
    if (ua.indexOf("mac") !== -1 || plat.indexOf("mac") !== -1) return "mac-arm";
    return "mac-arm";
  }

  var OS_INFO = {
    "mac-arm": {
      chip: "macOS · Apple Silicon",
      tag: "v0.1.0-beta.1 · macOS Apple Silicon (ARM64)",
      pkg: "CodeFlow-0.1.0-beta.1-mac-arm64.dmg",
      size: "97.7 MB",
      req: "macOS 12.0+ · 支持 M 系列芯片 · 97.7 MB",
      desc: "原生 ARM64 加速与超低内存占用，内置 10 位数字员工、16 项工程 Skills 与线上 API / 本机 CLI 双引擎。",
      tip: "首次打开若提示「无法验证开发者 / 已损坏」，拖入「应用程序」后在终端执行 xattr -cr /Applications/CodeFlow.app 即可打开。",
      downloadUrl: "http://upload.xiaoyouhezu.com/codeflow/CodeFlow-0.1.0-beta.1-mac-arm64.dmg"
    },
    "mac-intel": {
      chip: "macOS · Intel x64",
      tag: "v0.1.0-beta.1 · macOS Intel (x64)",
      pkg: "CodeFlow-0.1.0-beta.1-mac-x64.dmg",
      size: "102.1 MB",
      req: "macOS 12.0+ · Intel x64 处理器 · 102.1 MB",
      desc: "完整支持 9 款本机编码 CLI 自动检测、线上 API Key 免装 CLI 直连与团队云端协同同步。",
      tip: "首次打开若提示「无法验证开发者 / 已损坏」，拖入「应用程序」后在终端执行 xattr -cr /Applications/CodeFlow.app 即可打开。",
      downloadUrl: "http://upload.xiaoyouhezu.com/codeflow/CodeFlow-0.1.0-beta.1-mac-x64.dmg"
    },
    "win-x64": {
      chip: "Windows · 64 位",
      tag: "v0.1.0-beta.1 · Windows 10 / 11 (x64)",
      pkg: "CodeFlow-0.1.0-beta.1-win-x64.exe",
      size: "80.6 MB",
      req: "Windows 10 / 11 64 位 · 支持 PowerShell / WSL2 · 80.6 MB",
      desc: "开箱即用的 Windows 桌面工作台，支持自带 API Key 零配置启动或调度本机已装编程 CLI。",
      tip: "Windows 首次运行若弹出 SmartScreen 提示，点击「更多信息 → 仍要运行」即可完成安装。",
      downloadUrl: "http://upload.xiaoyouhezu.com/codeflow/CodeFlow-0.1.0-beta.1-win-x64.exe"
    }
  };

  var detectedOs = detectOs();
  var heroChip = document.getElementById("heroOsChip");
  if (heroChip && OS_INFO[detectedOs]) heroChip.textContent = OS_INFO[detectedOs].chip;

  document.querySelectorAll("[data-os-card]").forEach(function (card) {
    var isRec = card.getAttribute("data-os-card") === detectedOs;
    card.classList.toggle("is-recommended", isRec);
    var rec = card.querySelector(".cf-dl-rec");
    if (rec) rec.hidden = !isRec;
    var btn = card.querySelector(".cf-dl-btn");
    if (btn) btn.classList.toggle("cf-dl-btn-ghost", !isRec);
  });

  // ── 2. Hero Wide Real-Desktop Screenshot Switcher ──
  var HERO_SHOTS = {
    workbench: { src: "/assets/shots/desktop/workbench.png", label: "对话交付工作台 · 跨境电商履约中心" },
    projects: { src: "/assets/shots/desktop/projects.png", label: "我的项目 · 多项目与需求排期" },
    agents: { src: "/assets/shots/desktop/agents.png?v=20261207", label: "数字员工 · 10 位专职角色编队" },
    skills: { src: "/assets/shots/desktop/skills-grid.png?v=20261207", label: "工程技能库 · 16 项内置 Skills" },
    engine: { src: "/assets/shots/desktop/engine.png?v=20261207", label: "模型引擎 · 线上 API × 本机 CLI" },
    handoff: { src: "/assets/shots/desktop/handoff.png", label: "团队协作 · 一键转交下一个人" }
  };

  var heroImg = document.getElementById("cfHeroImg");
  var heroViewLabel = document.getElementById("cfHeroViewLabel");
  var heroCaption = document.getElementById("cfHeroCaption");
  var heroTabs = Array.prototype.slice.call(document.querySelectorAll("[data-hero-shot]"));

  function swapImage(imgEl, nextSrc, nextAlt) {
    if (!imgEl || imgEl.getAttribute("src") === nextSrc) return;
    imgEl.classList.add("is-swapping");
    setTimeout(function () {
      imgEl.onload = function () { imgEl.classList.remove("is-swapping"); };
      imgEl.setAttribute("src", nextSrc);
      if (nextAlt) imgEl.setAttribute("alt", nextAlt);
      imgEl.setAttribute("data-lightbox-src", nextSrc);
      if (imgEl.complete) imgEl.classList.remove("is-swapping");
      setTimeout(function () { imgEl.classList.remove("is-swapping"); }, 90);
    }, 65);
  }

  heroTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-hero-shot");
      var s = HERO_SHOTS[key];
      if (!s) return;
      heroTabs.forEach(function (t) {
        var on = t === btn;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      swapImage(heroImg, s.src, "CodeFlow 桌面客户端：" + s.label);
      if (heroViewLabel) heroViewLabel.textContent = s.label;
      if (heroCaption) heroCaption.textContent = s.caption;
    });
  });

  // ── 3. Apifox-Style 4 Concise Alternating Feature Stories ──
  var STORIES = {
    projects: [
      {
        title: "多项目独立目录，一键导入本地仓库",
        desc: "按项目隔离代码目录与需求工单，存量仓库直接接入。",
        img: "/assets/shots/desktop/projects.png",
        bar: "CodeFlow · 我的项目"
      },
      {
        title: "开工前选择题澄清，对齐验收再写代码",
        desc: "先读代码再提边界选择题，拍板自动落盘 spec.md。",
        img: "/assets/shots/desktop/workbench.png",
        bar: "CodeFlow · 结构化需求澄清"
      },
      {
        title: "PRD、报错截图直接拖进对话框",
        desc: "直接基于原文档与截图拆解实现，不用反复转述。",
        img: "/assets/shots/desktop/workbench.png",
        bar: "CodeFlow · 对话交付工作台"
      }
    ],
    agents: [
      {
        title: "10 位专职角色，覆盖产研全环节",
        desc: "架构、前后端、排障、评审、测试、安全与运维各司其职。",
        img: "/assets/shots/desktop/agents.png?v=20261207",
        bar: "CodeFlow · 10 位数字员工"
      },
      {
        title: "6 步流水线自动接棒，步骤可自定义",
        desc: "右侧实时展示每一步状态与产物，流程与审批灵活可配。",
        img: "/assets/shots/desktop/workbench.png",
        bar: "CodeFlow · 6 步交付流水线"
      },
      {
        title: "分层实测绿灯才归档，拒绝口头完工",
        desc: "单测、接口、真浏览器回归与安全审计全过再交付。",
        img: "/assets/shots/desktop/workbench.png",
        bar: "CodeFlow · 验收报告与真实产物"
      }
    ],
    skills: [
      {
        title: "内置 16 项工程 Skills，开箱生效",
        desc: "覆盖澄清、编码、测试与安全四阶段，随时勾选启用。",
        img: "/assets/shots/desktop/skills-grid.png?v=20261207",
        bar: "CodeFlow · 16 项内置 Skills"
      },
      {
        title: "内置 SKILL.md 编辑器，改完即用",
        desc: "直接编辑规范全文，把团队代码约定注入数字员工。",
        img: "/assets/shots/desktop/skills-editor.png",
        bar: "CodeFlow · SKILL.md 编辑器"
      },
      {
        title: "打通 Skill Hub，一键同步本机 CLI",
        desc: "支持扩展 50 个实战测试技能，线上 API 与 CLI 共享。",
        img: "/assets/shots/desktop/skills-grid.png?v=20261207",
        bar: "CodeFlow · Skill 生态扩展"
      }
    ],
    engine: [
      {
        title: "填 API Key 免装 CLI，30 秒直接开工",
        desc: "支持 DeepSeek、GLM、通义、Kimi、Claude 等，直连官方不抽成。",
        img: "/assets/shots/desktop/engine.png?v=20261207",
        bar: "CodeFlow · 模型引擎"
      },
      {
        title: "自动扫描 9 款本机编码 CLI 统一调度",
        desc: "本机已装 Claude Code、Codex、Gemini 等 CLI 自动接入。",
        img: "/assets/shots/desktop/engine.png?v=20261207",
        bar: "CodeFlow · 线上 API × 本机 CLI"
      },
      {
        title: "做到一半一键转交，团队无缝接力",
        desc: "把上下文、分支与产物一键转交给成员或数字员工，打通禅道 / 企微。",
        img: "/assets/shots/desktop/handoff.png",
        bar: "CodeFlow · 转交给下一个人"
      }
    ]
  };

  Object.keys(STORIES).forEach(function (storyKey) {
    var container = document.querySelector('[data-acc="' + storyKey + '"]');
    var imgEl = document.querySelector('[data-story-img="' + storyKey + '"]');
    var barEl = document.querySelector('[data-story-bar="' + storyKey + '"]');
    var badgeEl = document.querySelector('[data-story-badge="' + storyKey + '"]');
    var items = STORIES[storyKey];
    if (!container || !items) return;

    container.innerHTML = items.map(function (it, idx) {
      return (
        '<div class="cf-acc-item' + (idx === 0 ? " is-active" : "") + '" data-acc-idx="' + idx + '">' +
          '<button type="button" class="cf-acc-btn" aria-expanded="' + (idx === 0 ? "true" : "false") + '">' +
            '<span class="cf-acc-ico">✓</span>' +
            '<span>' + it.title + '</span>' +
          '</button>' +
          '<div class="cf-acc-body"><div class="cf-acc-inner"><p>' + it.desc + '</p></div></div>' +
        '</div>'
      );
    }).join("");

    var nodes = Array.prototype.slice.call(container.querySelectorAll(".cf-acc-item"));
    nodes.forEach(function (node, idx) {
      var btn = node.querySelector(".cf-acc-btn");
      if (!btn) return;
      btn.addEventListener("click", function () {
        nodes.forEach(function (n, j) {
          var on = j === idx;
          n.classList.toggle("is-active", on);
          var b = n.querySelector(".cf-acc-btn");
          if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
        });
        var it = items[idx];
        swapImage(imgEl, it.img, it.bar);
        if (barEl) barEl.textContent = it.bar;
        if (badgeEl) badgeEl.textContent = it.badge;
      });
    });
  });

  // ── 4. Smooth Scroll-Driven Motion (3D Hero Un-tilt + Reading Progress + Story Parallax + Reveals) ──
  var scrollBar = document.getElementById("cfScrollBar");
  var heroWb = document.getElementById("cfWorkbench");
  var parallaxFrames = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));

  if (!REDUCE_MOTION) {
    // IntersectionObserver staggered scroll reveals
    if ("IntersectionObserver" in window) {
      document.documentElement.classList.add("cf-has-io");
      var revEls = Array.prototype.slice.call(document.querySelectorAll(".cf-reveal"));
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
      revEls.forEach(function (el) { io.observe(el); });
    }

    var ticking = false;
    function onScrollFrame() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      // Reading progress hairline
      if (scrollBar) {
        var prog = Math.max(0, Math.min(1, y / docH));
        scrollBar.style.transform = "scaleX(" + prog.toFixed(4) + ")";
        scrollBar.classList.toggle("is-active", y > 24);
      }

      // Subtle vertical parallax on framed Desktop Client story screenshots
      if (window.innerWidth > 1060) {
        var vh = window.innerHeight || 900;
        parallaxFrames.forEach(function (frame) {
          var rect = frame.getBoundingClientRect();
          if (rect.bottom < -60 || rect.top > vh + 60) return;
          var center = (rect.top + rect.height * 0.5) / vh - 0.5;
          var offset = Math.max(-14, Math.min(14, center * 24));
          frame.style.setProperty("--cf-py", offset.toFixed(1) + "px");
        });
      }
    }

      window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    }, { passive: true });
    onScrollFrame();

    // ── 4b. Tactile 3D Seesaw Tilt (跷跷板效果) + Moving Glass Specular Sheen ──
    function attachSeesaw(el, maxX, maxY) {
      if (!el) return;
      var tRx = 0, tRy = 0, cRx = 0, cRy = 0;
      var tGx = 50, tGy = 50, cGx = 50, cGy = 50;
      var raf = 0;

      function step() {
        cRx += (tRx - cRx) * 0.14;
        cRy += (tRy - cRy) * 0.14;
        cGx += (tGx - cGx) * 0.16;
        cGy += (tGy - cGy) * 0.16;

        el.style.setProperty("--cf-rx", cRx.toFixed(3) + "deg");
        el.style.setProperty("--cf-ry", cRy.toFixed(3) + "deg");
        el.style.setProperty("--cf-gx", cGx.toFixed(1) + "%");
        el.style.setProperty("--cf-gy", cGy.toFixed(1) + "%");
        el.style.setProperty("--cf-sx", (-cRy * 2.6).toFixed(1) + "px");
        el.style.setProperty("--cf-sy", (cRx * 2.2).toFixed(1) + "px");

        if (Math.abs(tRx - cRx) > 0.015 || Math.abs(tRy - cRy) > 0.015 || Math.abs(tGx - cGx) > 0.1) {
          raf = window.requestAnimationFrame(step);
        } else {
          raf = 0;
        }
      }

      function wake() {
        if (!raf) raf = window.requestAnimationFrame(step);
      }

      el.addEventListener("pointermove", function (e) {
        if (window.innerWidth <= 780 || e.pointerType === "touch") return;
        var rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        // Normalized pointer relative to center fulcrum: [-1, +1]
        var nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
        var ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
        // Physical seesaw: pressing right (+nx) pushes right side away (-rotateY -> wait: CSS rotateY(+deg) pushes right edge away when perspective > 0? In CSS +rotateY brings left toward viewer & pushes right away? Let's verify: in CSS right-handed coords, +X right, +Y down, +Z toward viewer: rotateY(+deg) moves +X toward -Z (into screen = pushes down!). And rotateX(+deg) moves +Y (bottom) toward +Z (up) and -Y (top) toward -Z (into screen = pushes top down!). So pressing top (ny < 0) -> rotateX(+maxX * -ny) = +deg pushes top in; pressing right (nx > 0) -> rotateY(+maxY * nx) = +deg pushes right in!)
        tRx = -ny * maxX;
        tRy = nx * maxY;
        tGx = ((e.clientX - rect.left) / rect.width) * 100;
        tGy = ((e.clientY - rect.top) / rect.height) * 100;
        el.classList.add("is-tilting");
        wake();
      });

      el.addEventListener("pointerleave", function () {
        tRx = 0;
        tRy = 0;
        tGx = 50;
        tGy = 50;
        el.classList.remove("is-tilting");
        wake();
      });
    }

    attachSeesaw(heroWb, 5.2, 6.4);
    parallaxFrames.forEach(function (frame) {
      attachSeesaw(frame, 6.2, 7.6);
    });
  }

  // ── 5. Full-Screen Real Screenshot Lightbox ──
  var lbMask = null;
  function openLightbox(src, title) {
    if (!src) return;
    if (!lbMask) {
      lbMask = document.createElement("div");
      lbMask.className = "cf-modal-mask";
      lbMask.id = "cfShotLightbox";
      lbMask.hidden = true;
      lbMask.setAttribute("role", "dialog");
      lbMask.setAttribute("aria-modal", "true");
      lbMask.innerHTML =
        '<div class="cf-lightbox">' +
          '<div class="cf-lb-bar"><span id="cfLbTitle">CodeFlow 桌面客户端</span><button type="button" class="cf-modal-close" id="cfLbClose" aria-label="关闭大图预览">×</button></div>' +
          '<div class="cf-lb-body"><img id="cfLbImg" src="" alt="CodeFlow 桌面客户端高清放大图"></div>' +
        '</div>';
      document.body.appendChild(lbMask);
      lbMask.addEventListener("click", function (e) { if (e.target === lbMask) closeLightbox(); });
      document.getElementById("cfLbClose").addEventListener("click", closeLightbox);
    }
    var img = document.getElementById("cfLbImg");
    var t = document.getElementById("cfLbTitle");
    if (img) img.setAttribute("src", src);
    if (t) t.textContent = title || "CodeFlow 桌面客户端";
    lbMask.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lbMask || lbMask.hidden) return;
    lbMask.hidden = true;
    document.body.style.overflow = "";
  }

  var heroZoomBtn = document.getElementById("cfHeroZoomBtn");
  if (heroZoomBtn) {
    heroZoomBtn.addEventListener("click", function () {
      openLightbox(heroImg ? heroImg.getAttribute("src") : "", heroViewLabel ? heroViewLabel.textContent : "");
    });
  }
  if (heroImg) {
    heroImg.addEventListener("click", function () {
      openLightbox(heroImg.getAttribute("src"), heroViewLabel ? heroViewLabel.textContent : "");
    });
  }
  document.querySelectorAll("[data-story-img]").forEach(function (img) {
    img.addEventListener("click", function () {
      var k = img.getAttribute("data-story-img");
      var bar = document.querySelector('[data-story-bar="' + k + '"]');
      openLightbox(img.getAttribute("src"), bar ? bar.textContent : img.getAttribute("alt"));
    });
  });

  // ── 6. Public Beta Desktop Client Download Modal ──
  var modal = null;
  var modalClose = null;
  var modalOsBtns = [];
  var currentModalOs = detectedOs;

  function ensureModal() {
    if (modal) return modal;
    var wrap = document.createElement("div");
    wrap.className = "cf-modal-mask";
    wrap.id = "cfDownloadModal";
    wrap.hidden = true;
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "cfDlModalTitle");
    wrap.innerHTML =
      '<div class="cf-modal">' +
        '<div class="cf-modal-hd">' +
          '<div><span class="cf-modal-tag" id="cfDlOsTag">公测版 · macOS Apple Silicon</span><h3 id="cfDlModalTitle">下载 CodeFlow 桌面客户端（公测版）</h3></div>' +
          '<button type="button" class="cf-modal-close" id="cfDlModalClose" aria-label="关闭弹窗">×</button>' +
        '</div>' +
        '<p class="cf-modal-sub" id="cfDlOsDesc"></p>' +
        '<div class="cf-modal-switch" role="tablist" aria-label="切换操作系统">' +
          '<button type="button" class="cf-ms-btn is-active" data-modal-os="mac-arm">macOS ARM64</button>' +
          '<button type="button" class="cf-ms-btn" data-modal-os="mac-intel">macOS Intel</button>' +
          '<button type="button" class="cf-ms-btn" data-modal-os="win-x64">Windows x64</button>' +
        '</div>' +
        '<div class="cf-modal-box">' +
          '<div class="cf-pkg-row"><div><b id="cfDlPkgName">CodeFlow-0.1.0-beta.1-mac-arm64.dmg</b><small id="cfDlPkgReq">macOS 12.0+</small></div><span class="cf-tag-mint">公测免费</span></div>' +
          '<div class="cf-mb-actions">' +
            '<a class="cf-dl-btn" id="cfDlActionBtn" href="#" target="_blank" rel="noopener">立即下载</a>' +
          '</div>' +
          '<p class="cf-modal-tip" id="cfDlOsTip"></p>' +
          '<div class="cf-modal-wx">' +
            '<img src="/assets/wechat-qr.jpg" width="96" height="96" alt="微信扫码添加 cloud288 加入公测反馈群" loading="lazy">' +
            '<div>' +
              '<b>加入公测反馈群</b>' +
              '<p>安装或使用遇到问题？微信添加 <code>cloud288</code>（备注 <code>codeflow</code>）进群交流，新版本更新第一时间通知。</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    modal = wrap;
    modalClose = document.getElementById("cfDlModalClose");
    modalOsBtns = Array.prototype.slice.call(wrap.querySelectorAll("[data-modal-os]"));

    modalOsBtns.forEach(function (b) {
      b.addEventListener("click", function () { setModalOs(b.getAttribute("data-modal-os")); });
    });
    if (modalClose) modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });

    var actBtn = document.getElementById("cfDlActionBtn");
    if (actBtn) {
      actBtn.addEventListener("click", function (e) {
        var info = OS_INFO[currentModalOs];
        if (!info || !info.downloadUrl) {
          e.preventDefault();
          closeModal();
          var authBtn = document.getElementById("navAuthBtn");
          if (authBtn) authBtn.click();
          return;
        }
        if (window.trackEvent) window.trackEvent("download_click", currentModalOs + "|" + info.pkg);
      });
    }
    return modal;
  }

  function setModalOs(osKey) {
    var key = OS_INFO[osKey] ? osKey : detectedOs;
    currentModalOs = key;
    var info = OS_INFO[key];
    var setText = function (id, txt) {
      var el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setText("cfDlOsTag", info.tag);
    setText("cfDlOsDesc", info.desc);
    setText("cfDlPkgName", info.pkg);
    setText("cfDlPkgReq", info.req);
    setText("cfDlOsTip", info.tip || "");
    var actBtn = document.getElementById("cfDlActionBtn");
    if (actBtn) {
      if (info.downloadUrl) {
        actBtn.setAttribute("href", info.downloadUrl);
        actBtn.setAttribute("download", info.pkg);
        actBtn.textContent = "立即下载";
      } else {
        actBtn.setAttribute("href", "#download");
        actBtn.removeAttribute("download");
        actBtn.textContent = "登录 / 注册公测账号（同步云端空间）";
      }
    }
    modalOsBtns.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-modal-os") === key);
    });
  }

  function openModal(osKey) {
    ensureModal();
    setModalOs(osKey === "auto" ? detectedOs : osKey);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-download]").forEach(function (el) {
    el.addEventListener("click", function () {
      openModal(el.getAttribute("data-open-download") || "auto");
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (lbMask && !lbMask.hidden) closeLightbox();
      else if (modal && !modal.hidden) closeModal();
    }
  });
})();
