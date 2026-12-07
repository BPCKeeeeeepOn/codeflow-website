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
      tag: "公测版 · macOS Apple Silicon (ARM64)",
      pkg: "CodeFlow-Beta-arm64.dmg",
      req: "macOS 12.0+ · M1 / M2 / M3 / M4 原生适配",
      desc: "原生 ARM64 加速与超低内存占用，内置 10 位数字员工、16 项工程 Skills 与线上 API / 本机 CLI 双引擎。",
      downloadUrl: ""
    },
    "mac-intel": {
      chip: "macOS · Intel x64",
      tag: "公测版 · macOS Intel (x64)",
      pkg: "CodeFlow-Beta-x64.dmg",
      req: "macOS 12.0+ · Intel x64 处理器",
      desc: "完整支持 9 款本机编码 CLI 自动检测、线上 API Key 免装 CLI 直连与团队云端协同同步。",
      downloadUrl: ""
    },
    "win-x64": {
      chip: "Windows · 64 位",
      tag: "公测版 · Windows 10 / 11 (x64)",
      pkg: "CodeFlow-Beta-Setup-x64.exe",
      req: "Windows 10 / 11 64 位 · 支持 PowerShell / WSL2",
      desc: "开箱即用的 Windows 桌面工作台，支持自带 API Key 零配置启动或调度本机已装编程 CLI。",
      downloadUrl: ""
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
    workbench: {
      src: "/assets/shots/desktop/workbench.png",
      label: "对话交付工作台 · 跨境电商履约中心",
      caption: "实机截图：开工前结构化澄清反问 → 6 步数字员工自动交付 → 实时查看验收报告与 4 份真实产物。"
    },
    projects: {
      src: "/assets/shots/desktop/projects.png",
      label: "我的项目 · 多项目并行与需求排期",
      caption: "实机截图：按项目隔离本地代码目录与需求工单，一目了然追踪每条需求的进行中与已完成状态。"
    },
    agents: {
      src: "/assets/shots/desktop/agents.png",
      label: "数字员工 · 10 位专业角色与小队编排",
      caption: "实机截图：内置 Alex、Lin、Vera、Kael、Nora、Mina、Rex、Owen、Sora、Toby 共 10 位专业编程数字员工。"
    },
    skills: {
      src: "/assets/shots/desktop/skills-grid.png",
      label: "工程技能库 · 16 项内置工业级 Skills",
      caption: "实机截图：内置 16 项 1,014 行可执行工程规范，支持随时开关、实时在线编辑与同步到本机 CLI。"
    },
    engine: {
      src: "/assets/shots/desktop/engine.png",
      label: "AI 模型引擎 · 线上 API Key × 本机 CLI 双引擎",
      caption: "实机截图：填 DeepSeek / 智谱 GLM / 通义千问 / Kimi / Claude API Key 免装 CLI 直跑，密钥仅本地加密留存。"
    },
    handoff: {
      src: "/assets/shots/desktop/handoff.png",
      label: "协作交接 · 一键转交给下一个人或数字员工",
      caption: "实机截图：做到一半随时把需求上下文、代码分支与交付报告转交给团队成员、数字员工或交付编队。"
    }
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
      swapImage(heroImg, s.src, "CodeFlow 桌面客户端实机截图：" + s.label);
      if (heroViewLabel) heroViewLabel.textContent = s.label;
      if (heroCaption) heroCaption.textContent = s.caption;
    });
  });

  // ── 3. Apifox-Style 5 Interactive Alternating Feature Stories ──
  var STORIES = {
    projects: [
      {
        title: "项目与需求树状视图，独立本地目录不串台",
        desc: "每个项目绑定独立本地代码目录与云端工作空间，一条需求自带标题、描述、起止排期与附件文档，多项目并行井井有条。",
        img: "/assets/shots/desktop/projects.png",
        bar: "CodeFlow · 我的项目与需求总览",
        badge: "实机界面 · 多项目与需求排期树"
      },
      {
        title: "开工前结构化选择题澄清，拒绝盲猜返工",
        desc: "派发需求后，Alex 先通读代码库并提出精准边界选择题；点选拍板即自动落盘 spec.md，对齐验收标准再写第一行代码。",
        img: "/assets/shots/desktop/workbench.png",
        bar: "CodeFlow · 结构化需求反问与澄清卡片",
        badge: "实机界面 · Alex 开工前反问拍板"
      },
      {
        title: "PRD 文档、报错截图与设计稿直接拖入对话框",
        desc: "无需反复转述文字。把产品文档、接口规范或页面截图直接拖进需求对话，数字员工基于原文直接拆解任务与实现细节。",
        img: "/assets/shots/desktop/workbench.png",
        bar: "CodeFlow · 对话框附件直读与上下文续接",
        badge: "实机界面 · 附件与完整上下文沉淀"
      },
      {
        title: "一键导入已有本地仓库，存量项目立刻接入",
        desc: "支持直接导入已有 Git 仓库目录，自动识别技术栈与目录结构，无论是从零新建还是迭代老项目都能直接开工。",
        img: "/assets/shots/desktop/projects.png",
        bar: "CodeFlow · 导入本地目录快速立项",
        badge: "实机界面 · 支持存量代码库无缝导入"
      }
    ],
    agents: [
      {
        title: "内置 10 位专业编程数字员工，各司其职",
        desc: "覆盖全栈架构（Alex）、前端（Lin）、后端（Vera）、排障（Kael）、评审（Nora）、QA（Mina）、安全（Rex）、运维（Owen）、数据库（Sora）与移动端（Toby）。",
        img: "/assets/shots/desktop/agents.png",
        bar: "CodeFlow · 10 位内置编程数字员工",
        badge: "实机界面 · 10 位专业角色一键派活"
      },
      {
        title: "6 步交付流水线自动接力，右侧进度全程透明",
        desc: "从需求澄清、前后端开发、分层测试验收、交叉评审、OWASP 安全审计到打包归档，每一步挂载对应规范并实时展示通过状态。",
        img: "/assets/shots/desktop/workbench.png",
        bar: "CodeFlow · 右侧可自定义 6 步交付流水线",
        badge: "实机界面 · 6 步自动推进与真实产物验收"
      },
      {
        title: "支持自定义步骤与小队编队，适配不同研发场景",
        desc: "新功能用「全栈 6 步交付小队」，线上急修切「缺陷止血专项小队」；也可按团队流程自由增删步骤顺序与审核门槛。",
        img: "/assets/shots/desktop/agents.png",
        bar: "CodeFlow · 编队阵型与自定义交付步骤",
        badge: "实机界面 · 灵活配置团队专属小队"
      },
      {
        title: "分层测试与安全完成门，用真实命令输出说话",
        desc: "单元测试、接口契约测试、Playwright 真浏览器回归与安全审计全绿后才归档，拒绝 AI 口头宣称「应该没问题」。",
        img: "/assets/shots/desktop/workbench.png",
        bar: "CodeFlow · Mina 分层测试与安全门禁报告",
        badge: "实机界面 · 62/62 实测绿灯 + 4 份产物"
      }
    ],
    skills: [
      {
        title: "16 项工业级内置 Skills，累计 1,014 行可执行规范",
        desc: "按澄清规划、编码设计、调试质检、评审归档四阶段组织，把资深架构师的工程铁律沉淀为每次交付自动生效的标准能力。",
        img: "/assets/shots/desktop/skills-grid.png",
        bar: "CodeFlow · 16 项工业级工程 Skills 技能库",
        badge: "实机界面 · 16/16 启用，支持按阶段筛选"
      },
      {
        title: "内置 SKILL.md 实时规范编辑器，改完即刻生效",
        desc: "点击任意技能卡片即可阅读与编辑完整 Markdown 规范全文，把团队的代码风格、接口约定与禁区直接注入数字员工。",
        img: "/assets/shots/desktop/skills-editor.png",
        bar: "CodeFlow · SKILL.md 实时规范查看与编辑",
        badge: "实机界面 · Markdown 规范在线精修"
      },
      {
        title: "支持社区技能市场与自定义技能一键导入",
        desc: "可一键浏览与导入社区精选技能包，或把团队自研技能以标准 SKILL.md 格式纳入统一管理。",
        img: "/assets/shots/desktop/skills-grid.png",
        bar: "CodeFlow · Skill 市场与在线导入",
        badge: "实机界面 · 持续扩展团队工程资产"
      },
      {
        title: "一键同步写入本机 CLI，线上 API 与 CLI 双端共享",
        desc: "所有启用的 Skills 自动注入线上 API 对话流，同时支持一键导出到本机各款编码 CLI 的 skills 目录，一处维护处处生效。",
        img: "/assets/shots/desktop/skills-editor.png",
        bar: "CodeFlow · 线上 API 与本机 CLI 同步生效",
        badge: "实机界面 · 自动注入多数字员工执行流"
      }
    ],
    engine: [
      {
        title: "填线上 API Key 免装 CLI，30 秒直接写代码跑测试",
        desc: "无需在终端折腾命令行工具。填入 DeepSeek、智谱 GLM、通义千问、Kimi、MiniMax、硅基流动、Claude 或 OpenAI Key 即可开工。",
        img: "/assets/shots/desktop/engine.png",
        bar: "CodeFlow · 线上 API Key 免装 CLI 直连",
        badge: "实机界面 · 8 大主流模型与自定义网关"
      },
      {
        title: "自带 API Key 零 Token 加价，账单完全透明",
        desc: "模型请求由你本机直连所选模型厂商，不经过中间二次计费，平台不赚取任何 Token 差价。",
        img: "/assets/shots/desktop/engine.png",
        bar: "CodeFlow · 直连模型厂商，零加价",
        badge: "实机界面 · 支持多组 Key 一键切换"
      },
      {
        title: "自动扫描 9 款国产/国际本机编码 CLI 统一编排",
        desc: "已装 Claude Code、Codex CLI、DeepSeek Harness、ZCode CLI、Gemini CLI、Qoder CLI 等工具？启动自动识别并支持按步骤灵活调度。",
        img: "/assets/shots/desktop/engine.png",
        bar: "CodeFlow · 线上 API 与本机 CLI 自由切换",
        badge: "实机界面 · 双引擎按需随时切换"
      },
      {
        title: "源码不离本机，API Key 通过系统钥匙串加密保存",
        desc: "代码读写与测试执行均在本地沙箱完成，敏感 API Key 仅加密落盘本机，绝不上传至第三方服务器。",
        img: "/assets/shots/desktop/engine.png",
        bar: "CodeFlow · 本地加密存储，保障研发安全",
        badge: "实机界面 · 仅本地加密保存，不上传服务器"
      }
    ],
    handoff: [
      {
        title: "做到一半一键「转交下一个人」，上下文完整交接",
        desc: "支持将当前需求无缝移交给团队成员、指定编程数字员工或交付编队，同时选定下一步流转阶段并附交接备注。",
        img: "/assets/shots/desktop/handoff.png",
        bar: "CodeFlow · 转交给下一个人 / 协作交接",
        badge: "实机界面 · 成员 / 数字员工 / 编队三类转交"
      },
      {
        title: "桌面客户端与 Web 端实时共享同一套协同后端",
        desc: "在桌面端创建的项目、需求排期、澄清结论与交付产物实时同步；同事无论在桌面端还是浏览器打开都能立刻接手。",
        img: "/assets/shots/desktop/workbench.png",
        bar: "CodeFlow · 产物归档与双端实时同步",
        badge: "实机界面 · 4 份真实产物云端归档可预览"
      },
      {
        title: "原生打通禅道 / TAPD 工单与企微 / 钉钉 / 飞书",
        desc: "外部需求与缺陷自动同步进桌面工作台，交付完成后自动推送群消息卡片并将分支与验收报告幂等回写源头工单。",
        img: "/assets/shots/desktop/handoff.png",
        bar: "CodeFlow · 全链路协作时间线留痕",
        badge: "实机界面 · 每一次转交与交付均可追溯"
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

      // Hero 3D tilt-to-flat kinematics (desktop >= 781px)
      if (heroWb && window.innerWidth > 780) {
        var hp = Math.max(0, Math.min(1, y / 420));
        var tilt = (3.6 * (1 - hp)).toFixed(2) + "deg";
        var scale = (0.974 + 0.026 * hp).toFixed(4);
        heroWb.style.setProperty("--cf-hero-tilt", tilt);
        heroWb.style.setProperty("--cf-hero-scale", scale);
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
          '<div class="cf-lb-bar"><span id="cfLbTitle">CodeFlow 桌面客户端实机截图</span><button type="button" class="cf-modal-close" id="cfLbClose" aria-label="关闭大图预览">×</button></div>' +
          '<div class="cf-lb-body"><img id="cfLbImg" src="" alt="CodeFlow 桌面客户端高清放大图"></div>' +
        '</div>';
      document.body.appendChild(lbMask);
      lbMask.addEventListener("click", function (e) { if (e.target === lbMask) closeLightbox(); });
      document.getElementById("cfLbClose").addEventListener("click", closeLightbox);
    }
    var img = document.getElementById("cfLbImg");
    var t = document.getElementById("cfLbTitle");
    if (img) img.setAttribute("src", src);
    if (t) t.textContent = title || "CodeFlow 桌面客户端实机截图";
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
          '<div class="cf-pkg-row"><div><b id="cfDlPkgName">CodeFlow-Beta-arm64.dmg</b><small id="cfDlPkgReq">macOS 12.0+</small></div><span class="cf-tag-mint">公测免费</span></div>' +
          '<div class="cf-modal-wx">' +
            '<img src="/assets/wechat-qr.jpg" width="112" height="112" alt="微信扫码添加 cloud288 领取公测安装包" loading="lazy">' +
            '<div>' +
              '<b>扫码立即领取公测直装包</b>' +
              '<p>微信添加 <code>cloud288</code>（备注 <code>codeflow</code>），立即发送对应系统安装包并加入公测反馈群，新版本持续推送。</p>' +
            '</div>' +
          '</div>' +
          '<div class="cf-mb-actions">' +
            '<button type="button" class="cf-dl-btn" id="cfDlActionBtn">登录 / 注册公测账号</button>' +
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
      actBtn.addEventListener("click", function () {
        var info = OS_INFO[currentModalOs];
        if (info && info.downloadUrl) {
          window.location.href = info.downloadUrl;
          return;
        }
        closeModal();
        var authBtn = document.getElementById("navAuthBtn");
        if (authBtn) {
          authBtn.click();
        } else if (typeof window.showSiteToast === "function") {
          window.showSiteToast("公测账号已登录，微信添加 cloud288（备注 codeflow）即可直领安装包");
        }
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
    var actBtn = document.getElementById("cfDlActionBtn");
    if (actBtn) {
      actBtn.textContent = info.downloadUrl ? ("直接下载 " + info.pkg) : "登录 / 注册公测账号（同步云端空间）";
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
