/* CodeFlow Desktop-First Homepage Interactions (Zero external deps) */
(function () {
  "use strict";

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
      tag: "macOS · Apple Silicon (ARM64)",
      desc: "适配 M1 / M2 / M3 / M4 芯片，原生集成 10 位数字员工、16 项内置 Skills 与线上 API / 本机 CLI 双引擎。",
      cmd: "cd CodeFlow/desktop && npm install && npm run pack:mac"
    },
    "mac-intel": {
      chip: "macOS · Intel x64",
      tag: "macOS · Intel (x64)",
      desc: "适配 Intel 架构 Mac，完整支持 9 款本机编码 CLI 自动检测与 server-v2 同后端实时协同。",
      cmd: "cd CodeFlow/desktop && npm install && npm run pack:mac"
    },
    "win-x64": {
      chip: "Windows · 64 位",
      tag: "Windows 10 / 11 (x64)",
      desc: "适配 Windows 64 位桌面环境，支持 PowerShell 与 WSL2 开发工作区及线上 API Key 免装 CLI 直连。",
      cmd: "cd CodeFlow\\desktop && npm install && npm run pack:win"
    }
  };

  var detectedOs = detectOs();
  var heroChip = document.getElementById("heroOsChip");
  if (heroChip && OS_INFO[detectedOs]) {
    heroChip.textContent = OS_INFO[detectedOs].chip;
  }
  document.querySelectorAll("[data-os-card]").forEach(function (card) {
    var isRec = card.getAttribute("data-os-card") === detectedOs;
    card.classList.toggle("is-recommended", isRec);
    var rec = card.querySelector(".cf-dl-rec");
    if (rec) rec.hidden = !isRec;
    var btn = card.querySelector(".cf-dl-btn");
    if (btn) btn.classList.toggle("cf-dl-btn-ghost", !isRec);
  });

  // ── 2. Hero Interactive Desktop Workbench ──
  var WB_PROJECTS = {
    ecom: {
      code: "#REQ-204",
      title: "订单拆单与退款库存幂等回滚",
      time: "排期 12/04 – 12/08",
      agentAv: "M",
      agentName: "Mina · QA 自动化测试官",
      agentRole: "单测 · 接口 · 真浏览器验收",
      engine: "DeepSeek + Claude CLI",
      artifact: "delivery-report.md",
      skills: ["brainstorming-clarify", "verification-before-completion", "webapp-testing-playwright", "security-audit"],
      steps: [
        { s: "done", t: "Alex 澄清" },
        { s: "done", t: "Vera/Lin 编码" },
        { s: "run",  t: "Mina 测试" },
        { s: "todo", t: "Nora 评审" },
        { s: "todo", t: "Rex 安全" },
        { s: "todo", t: "Owen 打包" }
      ],
      views: {
        pipeline:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-mint">Mina · QA_AUTO</span><span class="cf-msg-meta">正在执行分层验收门禁 · 本地沙箱直跑</span><span class="cf-msg-ok">62/62 PASS</span></div>' +
            '<div class="cf-log-box">' +
              '<div><span class="c-dim">$</span> vitest run src/order/split-refund.spec.ts <span class="c-ok">✓ 38 passed (1.4s)</span></div>' +
              '<div><span class="c-dim">$</span> pytest tests/api/test_idempotency.py <span class="c-ok">✓ 10 passed (2.1s)</span></div>' +
              '<div><span class="c-dim">$</span> playwright test e2e/checkout-refund.spec.ts <span class="c-ok">✓ 14 passed (8.6s)</span></div>' +
              '<div><span class="c-dim">→</span> 产物已同步至 server-v2：<code>feat/req-204-split-refund</code> · <code>delivery-report.md</code></div>' +
            '</div>' +
          '</div>',
        clarify:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-dark">Alex · FS_ARCH</span><span class="cf-msg-meta">开工前 3 题拍板 · 已自动写入 spec.md</span><span class="cf-msg-ok">已定稿</span></div>' +
            '<div class="cf-choice-list">' +
              '<div class="cf-choice-item is-picked"><span>1. 部分退款运费策略：按商品实付比例分摊，整单退完退运费</span><span>✓ 已确认</span></div>' +
              '<div class="cf-choice-item is-picked"><span>2. 并发退款幂等键：order_id + refund_seq 数据库唯一索引锁</span><span>✓ 已确认</span></div>' +
              '<div class="cf-choice-item"><span>3. 验收标准：事务回滚单测 + 真实浏览器下单退款全流程绿灯</span><span>已落盘</span></div>' +
            '</div>' +
          '</div>',
        skills:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-blue">16 项内置工业级 Skills</span><span class="cf-msg-meta">实时编辑 SKILL.md · 支持 GitHub 技能市场一键导入</span><span class="cf-msg-ok">4 项激活</span></div>' +
            '<div class="cf-log-box">' +
              '<div><span class="c-blue">[clarify]</span> brainstorming-clarify.md — 开工前选择题反问 + spec 落盘</div>' +
              '<div><span class="c-blue">[build]</span>   api-contract-and-idempotency.md — 幂等事务与错误码分层</div>' +
              '<div><span class="c-ok">[verify]</span>  verification-before-completion.md — 必须贴真实命令退出码</div>' +
              '<div><span class="c-ok">[deliver]</span> security-audit.md — OWASP Top 10 越权与注入扫描</div>' +
            '</div>' +
          '</div>',
        deliver:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-mint">Owen · DEVOPS</span><span class="cf-msg-meta">交付物已归档至 server-v2 · 桌面/Web 均可预览下载</span><span class="cf-msg-ok">可验收</span></div>' +
            '<div class="cf-choice-list">' +
              '<div class="cf-choice-item is-picked"><span>Git 分支：feat/req-204-split-refund（+642 / -38 行）</span><span>已推送</span></div>' +
              '<div class="cf-choice-item is-picked"><span>启停与验收包：start.sh · stop.sh · self-test.sh · delivery-report.md</span><span>已归档</span></div>' +
              '<div class="cf-choice-item"><span>安全审计：Rex OWASP 扫描 0 高危 / 0 中危</span><span>通过</span></div>' +
            '</div>' +
          '</div>'
      }
    },
    perf: {
      code: "#REQ-189",
      title: "分布式 Web 压测平台与可视化报表引擎",
      time: "排期 11/28 – 12/02",
      agentAv: "V",
      agentName: "Vera · 后端服务工程师",
      agentRole: "高并发引擎 · 压测调度 · API 架构",
      engine: "Codex CLI + 智谱 GLM",
      artifact: "perf-benchmark-15k.md",
      skills: ["writing-plans", "verification-before-completion", "frontend-design", "delivery-packaging"],
      steps: [
        { s: "done", t: "Alex 澄清" },
        { s: "done", t: "Vera/Lin 编码" },
        { s: "done", t: "Mina 测试" },
        { s: "done", t: "Nora 评审" },
        { s: "done", t: "Rex 安全" },
        { s: "done", t: "Owen 打包" }
      ],
      views: {
        pipeline:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-mint">全 6 步已交付</span><span class="cf-msg-meta">50 分钟端到端完成 · 自压实测通过</span><span class="cf-msg-ok">15,127 QPS</span></div>' +
            '<div class="cf-log-box">' +
              '<div><span class="c-dim">$</span> ./self-test.sh --target http://127.0.0.1:8088 --concurrency 64</div>' +
              '<div><span class="c-ok">✓</span> Total Requests: 151,277 · Error Rate: 0.00% · P95 Latency: 1.43ms</div>' +
              '<div><span class="c-ok">✓</span> Frontend dashboard verified in headless Chromium (0 console errors)</div>' +
              '<div><span class="c-dim">→</span> 产物包已上传 <code>server-v2/artifacts/perf-platform</code>，Web 端立即可验</div>' +
            '</div>' +
          '</div>',
        clarify:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-dark">Alex · FS_ARCH</span><span class="cf-msg-meta">压测指标口径与并发架构拍板</span><span class="cf-msg-ok">已定稿</span></div>' +
            '<div class="cf-choice-list">' +
              '<div class="cf-choice-item is-picked"><span>1. 指标采样：实时 P50 / P95 / P99 分位延迟 + 错误分布</span><span>✓ 已确认</span></div>' +
              '<div class="cf-choice-item is-picked"><span>2. 任务落盘：自动导出 JSON / Markdown 压测验收报告</span><span>✓ 已确认</span></div>' +
            '</div>' +
          '</div>',
        skills:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-blue">压测交付技能组合</span><span class="cf-msg-meta">自动同步到 .codex/skills 与本机沙箱</span><span class="cf-msg-ok">已挂载</span></div>' +
            '<div class="cf-log-box">' +
              '<div><span class="c-blue">[build]</span>   writing-plans.md — 拆分并发 worker 池与前端曲线组件</div>' +
              '<div><span class="c-blue">[build]</span>   frontend-design.md — 反模板化商用级实时监控大屏</div>' +
              '<div><span class="c-ok">[deliver]</span> delivery-packaging.md — 一键 start.sh / health-check.sh</div>' +
            '</div>' +
          '</div>',
        deliver:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-mint">Owen · DEVOPS</span><span class="cf-msg-meta">全部验收证据已归档</span><span class="cf-msg-ok">已上线</span></div>' +
            '<div class="cf-choice-list">' +
              '<div class="cf-choice-item is-picked"><span>压测报告：151,277 请求 / QPS 15,127 / 错误率 0%</span><span>可复现</span></div>' +
              '<div class="cf-choice-item is-picked"><span>交付包：Docker Compose + 启停脚本 + 完整源码分支</span><span>已归档</span></div>' +
            '</div>' +
          '</div>'
      }
    },
    bug: {
      code: "#BUG-412",
      title: "支付异步回调并发锁超时根因排查与修复",
      time: "排期 12/05（紧急）",
      agentAv: "K",
      agentName: "Kael · 缺陷根因侦探",
      agentRole: "四步根因排查 · 回归测试 · 紧急止血",
      engine: "Claude Code CLI",
      artifact: "rca-bug-412.md",
      skills: ["systematic-debugging", "code-review-checklist", "verification-before-completion"],
      steps: [
        { s: "done", t: "Kael 复现" },
        { s: "done", t: "根因定位" },
        { s: "done", t: "最小修复" },
        { s: "done", t: "回归单测" },
        { s: "run",  t: "Nora 评审" },
        { s: "todo", t: "回写禅道" }
      ],
      views: {
        pipeline:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-blue">Kael · BUG_HUNTER</span><span class="cf-msg-meta">四步根因法定位完成 · 已转交 Nora 复核</span><span class="cf-msg-ok">已修复</span></div>' +
            '<div class="cf-log-box">' +
              '<div><span class="c-dim">[1]</span> 复现：双线程并发回调触发事务死锁（Lock wait timeout）</div>' +
              '<div><span class="c-dim">[2]</span> 根因：PaymentCallbackService.java:148 未按订单主键升序加锁</div>' +
              '<div><span class="c-ok">[3]</span> 修复：新增幂等状态机 + 3 个并发回归测试类（修复前红 → 修复后全绿）</div>' +
              '<div><span class="c-blue">[4]</span> 已通过 server-v2 转交 Nora（HUMAN/AGENT 协同队列）</div>' +
            '</div>' +
          '</div>',
        clarify:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-dark">禅道工单自动同步</span><span class="cf-msg-meta">缺陷上下文与日志堆栈已自动拉取</span><span class="cf-msg-ok">已关联</span></div>' +
            '<div class="cf-choice-list">' +
              '<div class="cf-choice-item is-picked"><span>来源工单：禅道 #BUG-412 · 支付回调偶发 500</span><span>双向绑定</span></div>' +
              '<div class="cf-choice-item is-picked"><span>回写策略：评审通过后自动附分支号与测试截图回写关闭</span><span>幂等回写</span></div>' +
            '</div>' +
          '</div>',
        skills:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-blue">排障与评审技能组合</span><span class="cf-msg-meta">禁止瞎猜乱改，必须先证明复现失败</span><span class="cf-msg-ok">已生效</span></div>' +
            '<div class="cf-log-box">' +
              '<div><span class="c-blue">[verify]</span> systematic-debugging.md — 复现 → 根因 → 最小修复 → 回归单测</div>' +
              '<div><span class="c-ok">[deliver]</span> code-review-checklist.md — 按 Blocker / Major / Minor 分级输出</div>' +
            '</div>' +
          '</div>',
        deliver:
          '<div class="cf-msg-card">' +
            '<div class="cf-msg-hd"><span class="cf-agent-pill pill-mint">协同转交中</span><span class="cf-msg-meta">同事在桌面端或 Web 端打开即可验收合并</span><span class="cf-msg-ok">待确认</span></div>' +
            '<div class="cf-choice-list">' +
              '<div class="cf-choice-item is-picked"><span>修复分支：fix/zentao-412-callback-lock（含 3 个并发回归单测）</span><span>已就绪</span></div>' +
              '<div class="cf-choice-item"><span>企业微信通知：已推送至研发群，含 Diff 与预览链接</span><span>已送达</span></div>' +
            '</div>' +
          '</div>'
      }
    }
  };

  var curProj = "ecom";
  var curView = "pipeline";

  function renderWorkbench() {
    var p = WB_PROJECTS[curProj];
    if (!p) return;
    var setText = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText("wbReqCode", p.code);
    setText("wbReqTitle", p.title);
    setText("wbReqTime", p.time);
    setText("wbAgentAv", p.agentAv);
    setText("wbAgentName", p.agentName);
    setText("wbAgentRole", p.agentRole);
    setText("wbEngineMode", p.engine);

    var fileEl = document.getElementById("wbArtifactFile");
    if (fileEl) fileEl.innerHTML = "<code>" + p.artifact + "</code><span>已云端归档</span>";

    var tagsEl = document.getElementById("wbSkillTags");
    if (tagsEl) {
      tagsEl.innerHTML = p.skills.map(function (s) { return "<span>" + s + "</span>"; }).join("");
    }

    var stepsEl = document.getElementById("wbSteps");
    if (stepsEl) {
      stepsEl.innerHTML = p.steps.map(function (st, idx) {
        var cls = st.s === "done" ? " is-done" : (st.s === "run" ? " is-run" : "");
        var ico = st.s === "done" ? "✓" : (st.s === "run" ? "●" : String(idx + 1));
        return '<span class="cf-step' + cls + '"><i>' + ico + "</i>" + st.t + "</span>";
      }).join("");
    }

    var canvasEl = document.getElementById("wbCanvas");
    if (canvasEl) {
      canvasEl.innerHTML = (p.views[curView] || p.views.pipeline) +
        '<div class="cf-wb-footbar">' +
          '<div class="cf-wb-checks"><span>✓ spec.md 已拍板</span><span>✓ 接口契约一致</span><span>✓ OWASP 0 高危</span></div>' +
          '<button type="button" class="cf-handoff-btn" id="wbHandoffBtn">一键转交下一位成员 →</button>' +
        '</div>';
      bindHandoffBtn();
    }
  }

  function bindHandoffBtn() {
    var btn = document.getElementById("wbHandoffBtn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var orig = btn.textContent;
      btn.textContent = "✓ 已同步至 server-v2 并通知下一位成员";
      if (typeof window.showSiteToast === "function") {
        window.showSiteToast("演示：工单上下文与产物已同步到 server-v2，同事打开桌面端或 Web 端即可接手");
      }
      setTimeout(function () { btn.textContent = orig; }, 2200);
    });
  }
  bindHandoffBtn();

  document.querySelectorAll("[data-wb-proj]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      curProj = btn.getAttribute("data-wb-proj");
      document.querySelectorAll("[data-wb-proj]").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      renderWorkbench();
    });
  });

  document.querySelectorAll("[data-wb-view]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      curView = btn.getAttribute("data-wb-view");
      document.querySelectorAll("[data-wb-view]").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      renderWorkbench();
    });
  });

  // ── 3. Chapter 3: 5-Tab Interactive Workflow Studio ──
  var STUDIO_DATA = {
    projects: {
      badge: "01 · 项目 → 需求 → 专属对话",
      title: "不再是散乱聊天框，像专业研发工具一样管理每一条需求",
      desc: "以项目为起点统一管理需求标题、详细描述、起止排期与文档附件。每一条需求自动绑定独立对话空间与本地工作目录，上下文永不串台。",
      list: [
        "<b>项目与需求树状视图</b>：一个项目下并行推进多条需求与缺陷，状态、排期和负责角色一眼看清。",
        "<b>开工前 Alex 自动澄清反问</b>：通过结构化选择题对齐验收口径，自动落盘 <code>spec.md</code> 再动代码。",
        "<b>附件与设计稿直读</b>：拖入 PRD 文档、接口规范或页面截图，数字员工直接基于原文拆解任务。"
      ],
      visual:
        '<div class="cf-ui-card">' +
          '<div class="cf-ui-top"><span class="cf-ui-dot"></span><b>跨境电商履约中心 / 需求排期与文档</b><span class="cf-ui-pill">3 条进行中</span></div>' +
          '<div class="cf-ui-rows">' +
            '<div class="cf-ui-row is-hi"><div class="cf-ui-r1"><b>#REQ-204 订单拆单与退款库存幂等</b><span class="cf-tag-mint">6 步交付中</span></div><div class="cf-ui-r2"><span>排期 12/04 – 12/08</span><span>附件：PRD-v2.pdf · 退款状态机.png</span></div></div>' +
            '<div class="cf-ui-row"><div class="cf-ui-r1"><b>#REQ-205 商户对账单异步导出 Excel</b><span class="cf-tag-blue">Alex 澄清中</span></div><div class="cf-ui-r2"><span>排期 12/06 – 12/09</span><span>已生成 4 题边界澄清选项</span></div></div>' +
            '<div class="cf-ui-row"><div class="cf-ui-r1"><b>#BUG-412 微信回调并发锁超时修复</b><span class="cf-tag-slate">已转交 Nora</span></div><div class="cf-ui-r2"><span>排期 12/05</span><span>已附回归单测与修复 Diff</span></div></div>' +
          '</div>' +
          '<div class="cf-ui-clarify"><div class="cf-ui-cq">Alex · 全栈架构师反问：部分退款时运费与优惠券如何分摊？</div>' +
            '<div class="cf-ui-opts"><span class="is-picked">✓ A. 按商品实付比例分摊，整单退完退运费</span><span>B. 优惠券不退回，仅退现金部分</span></div>' +
          '</div>' +
        '</div>'
    },
    pipeline: {
      badge: "02 · 10 位专业数字员工 × 6 步自动编排",
      title: "专业角色分工接力，不再靠单个通用提示词碰运气",
      desc: "桌面客户端内置 10 位拥有独立工程准则（SOUL / AGENT）的数字员工，并自动编译执行后端自定义 SDLC 流程模板，每一步产物与耗时清晰可观测。",
      list: [
        "<b>全链路 10 大研发角色</b>：Alex 架构澄清、Lin 前端、Vera 后端、Sora 数据库、Toby 移动端、Kael 排障、Nora 评审、Mina QA、Rex 安全、Owen 运维。",
        "<b>自定义 SDLC 模板动态同步</b>：服务端配置的流程阶段自动同步到客户端，支持单步重试与预算控制。",
        "<b>断点续跑、失败留痕</b>：评审或测试不通过自动打回返工，执行日志逐行可查。"
      ],
      visual:
        '<div class="cf-ui-card">' +
          '<div class="cf-ui-top"><span class="cf-ui-dot"></span><b>数字员工小队 · 6 步流水线接力</b><span class="cf-ui-pill">10 位在线</span></div>' +
          '<div class="cf-ui-grid2">' +
            '<div class="cf-mini-tile"><b>Alex · 全栈架构师</b><code>FS_ARCH · Step 1</code><small>需求反问拍板、技术选型、落盘 spec.md</small></div>' +
            '<div class="cf-mini-tile"><b>Vera &amp; Lin · 前后端</b><code>BE_DEV / FE_UI · Step 2</code><small>接口幂等契约、商用级响应式界面实现</small></div>' +
            '<div class="cf-mini-tile"><b>Mina · QA 自动化官</b><code>QA_AUTO · Step 3</code><small>单测、接口测试与真浏览器端到端回归</small></div>' +
            '<div class="cf-mini-tile"><b>Nora &amp; Rex · 评审安全</b><code>REVIEW / SEC · Step 4-5</code><small>交叉 Diff 评审 + OWASP Top 10 安全扫描</small></div>' +
          '</div>' +
          '<div class="cf-ui-row is-hi"><div class="cf-ui-r1"><b>Owen · DevOps 交付打包（Step 6）</b><span class="cf-tag-mint">一键启停交付</span></div><div class="cf-ui-r2"><span>Dockerfile · start.sh · stop.sh · delivery-report.md</span></div></div>' +
        '</div>'
    },
    skills: {
      badge: "03 · 16 项工业级内置 Skills + GitHub 市场",
      title: "把资深工程师的实战经验，变成可编辑、可复用的团队技能资产",
      desc: "客户端出厂预置 16 项深度工程 Skills（累计 1,000+ 行可执行准则），支持内置 Markdown 实时编辑，也可从 GitHub 开源技能库一键导入并同步到本机 CLI。",
      list: [
        "<b>四阶段全覆盖</b>：覆盖「需求澄清与规划」「高质量编码与设计」「调试与分层测试」「评审安全与归档」。",
        "<b>实时编辑即刻生效</b>：团队命名规范、接口响应体格式、代码禁止项直接写入 <code>SKILL.md</code>。",
        "<b>一键同步到本机 CLI</b>：支持同步导出至 <code>.claude/skills</code>、<code>.codex/skills</code> 等本机执行器目录。"
      ],
      visual:
        '<div class="cf-ui-card">' +
          '<div class="cf-ui-top"><span class="cf-ui-dot"></span><b>技能库 · SKILL.md 实时编辑器</b><span class="cf-ui-pill">16 项内置 + GitHub 导入</span></div>' +
          '<div class="cf-ui-rows">' +
            '<div class="cf-ui-row is-hi"><div class="cf-ui-r1"><b>verification-before-completion</b><span class="cf-tag-mint">默认启用</span></div><div class="cf-ui-r2"><span>③ 调试与完成门 · 铁律：无真实命令输出禁止宣称完成</span></div></div>' +
            '<div class="cf-ui-row"><div class="cf-ui-r1"><b>systematic-debugging</b><span class="cf-tag-blue">四步根因法</span></div><div class="cf-ui-r2"><span>③ 调试与完成门 · 先复现定位根因，再最小修复 + 回归单测</span></div></div>' +
            '<div class="cf-ui-row"><div class="cf-ui-r1"><b>GitHub 开源技能市场一键导入</b><span class="cf-tag-slate">支持 URL / 仓库</span></div><div class="cf-ui-r2"><span>自动解析 frontmatter · 一键同步到本机 CLI skills 目录</span></div></div>' +
          '</div>' +
        '</div>'
    },
    quality: {
      badge: "04 · 分层自动化测试 × OWASP 安全门禁",
      title: "不听 AI 口头说「应该没问题」，只认命令退出码与真浏览器证据",
      desc: "交付前自动触发四层质量门禁：单元测试、接口契约测试、真实浏览器回归以及 OWASP Top 10 安全审计，任何一项红灯都会阻断归档并触发精准修复。",
      list: [
        "<b>分层测试自动编排</b>：Vitest / JUnit / Pytest 单元测试 + API 契约断言 + Playwright 真实页面点击验证。",
        "<b>OWASP 安全审计报告</b>：逐项核查 SQL 注入、XSS、越权访问、路径穿越与密钥硬编码风险。",
        "<b>交付即可复跑</b>：每个项目自动附带 <code>self-test.sh</code>，验收人员一条命令即可复现全部结果。"
      ],
      visual:
        '<div class="cf-ui-card">' +
          '<div class="cf-ui-top"><span class="cf-ui-dot"></span><b>发布前四层自动化完成门</b><span class="cf-ui-pill">全部绿灯</span></div>' +
          '<div class="cf-log-box">' +
            '<div><span class="c-ok">✓ [Layer 1 · Unit]</span>       Vitest / JUnit 38/38 passed · coverage 91.4%</div>' +
            '<div><span class="c-ok">✓ [Layer 2 · API]</span>        Pytest 10/10 幂等与权限越权断言通过</div>' +
            '<div><span class="c-ok">✓ [Layer 3 · E2E UI]</span>     Playwright 14/14 桌面/移动双视口 0 报错</div>' +
            '<div><span class="c-ok">✓ [Layer 4 · Security]</span>   Rex OWASP 审计：0 Critical · 0 High</div>' +
          '</div>' +
          '<div class="cf-ui-row"><div class="cf-ui-r1"><b>归档证据包</b><span class="cf-tag-mint">可一键下载复核</span></div><div class="cf-ui-r2"><span>self-test.sh · security-audit.md · e2e-screenshots/</span></div></div>' +
        '</div>'
    },
    collab: {
      badge: "05 · 桌面 ⇄ Web 同后端转交 + 企微/禅道生态",
      title: "不是孤立的单机客户端，而是与全团队实时打通的交付中枢",
      desc: "桌面客户端与 Web 端共用同一套 server-v2 后端与数据库。你在本机跑完开发，一键转交测试或架构师；外部工单和群消息自动双向串联。",
      list: [
        "<b>一键转交下一位成员（HUMAN / AGENT）</b>：转交时完整附带需求文档、对话上下文、分支与产物链接。",
        "<b>交付产物云端归档与在线预览</b>：<code>delivery-report.md</code>、日志与脚本上传至工单，浏览器免下载直阅。",
        "<b>禅道 / TAPD / 企微 / 钉钉 / 飞书打通</b>：工单自动流入流水线，进度与交付报告自动推送群卡片。"
      ],
      visual:
        '<div class="cf-ui-card">' +
          '<div class="cf-ui-top"><span class="cf-ui-dot"></span><b>团队协同转交 &amp; 外部集成状态</b><span class="cf-ui-pill">server-v2 实时同步</span></div>' +
          '<div class="cf-ui-rows">' +
            '<div class="cf-ui-row is-hi"><div class="cf-ui-r1"><b>桌面端 → 转交成员（Nora · 代码评审）</b><span class="cf-tag-mint">上下文已同步</span></div><div class="cf-ui-r2"><span>同事用桌面端或 Web 浏览器打开均看到同一条工单与产物</span></div></div>' +
            '<div class="cf-ui-row"><div class="cf-ui-r1"><b>禅道 / TAPD 双向工单同步</b><span class="cf-tag-blue">已绑定产品</span></div><div class="cf-ui-r2"><span>自动拉取需求/缺陷 · 交付分支与报告幂等回写源头</span></div></div>' +
            '<div class="cf-ui-row"><div class="cf-ui-r1"><b>企业微信 / 钉钉 / 飞书消息卡片</b><span class="cf-tag-slate">Webhook 就绪</span></div><div class="cf-ui-r2"><span>待澄清提醒 · 完成门绿灯播报 · 异常卡顿即时通知</span></div></div>' +
          '</div>' +
        '</div>'
    }
  };

  var studioTabs = Array.prototype.slice.call(document.querySelectorAll("[data-studio]"));
  function activateStudio(key) {
    var d = STUDIO_DATA[key];
    if (!d) return;
    studioTabs.forEach(function (t) {
      var on = t.getAttribute("data-studio") === key;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    var setHtml = function (id, html) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };
    var setText = function (id, txt) {
      var el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setText("stBadge", d.badge);
    setText("stTitle", d.title);
    setText("stDesc", d.desc);
    setHtml("stList", d.list.map(function (item) { return "<li>" + item + "</li>"; }).join(""));
    setHtml("stVisual", d.visual);
  }

  studioTabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () {
      activateStudio(tab.getAttribute("data-studio"));
    });
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var next = (idx + (e.key === "ArrowRight" ? 1 : studioTabs.length - 1)) % studioTabs.length;
        studioTabs[next].focus();
        activateStudio(studioTabs[next].getAttribute("data-studio"));
      }
    });
  });

  // ── 4. Desktop Client Download Modal (injected on demand to keep index.html lean) ──
  var modal = null;
  var modalClose = null;
  var copyBtn = null;
  var modalOsBtns = [];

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
          '<div><span class="cf-modal-tag" id="cfDlOsTag">macOS · Apple Silicon</span><h3 id="cfDlModalTitle">获取 CodeFlow 桌面客户端 v2.0</h3></div>' +
          '<button type="button" class="cf-modal-close" id="cfDlModalClose" aria-label="关闭弹窗">×</button>' +
        '</div>' +
        '<p class="cf-modal-sub" id="cfDlOsDesc"></p>' +
        '<div class="cf-modal-switch" role="tablist" aria-label="切换操作系统">' +
          '<button type="button" class="cf-ms-btn is-active" data-modal-os="mac-arm">macOS ARM64</button>' +
          '<button type="button" class="cf-ms-btn" data-modal-os="mac-intel">macOS Intel</button>' +
          '<button type="button" class="cf-ms-btn" data-modal-os="win-x64">Windows x64</button>' +
        '</div>' +
        '<div class="cf-modal-box">' +
          '<div class="cf-mb-hd"><b>方式一：从开源仓库一键构建 / 获取 Release 安装包</b><button type="button" class="cf-copy-btn" id="cfCopyCmdBtn">复制命令</button></div>' +
          '<pre class="cf-modal-cmd" id="cfDlCmd"></pre>' +
          '<div class="cf-mb-actions"><button type="button" class="cf-dl-btn" id="cfDlRepoTrigger">登录前往 GitHub 获取安装包与源码 →</button></div>' +
        '</div>' +
        '<div class="cf-modal-wx">' +
          '<img src="/assets/wechat-qr.jpg" width="68" height="68" alt="微信扫码添加 cloud288 领取桌面端直装包" loading="lazy">' +
          '<div><b>方式二：直接领取已签名预构建安装包</b><p>微信添加 <code>cloud288</code>（备注 <code>codeflow</code>），即可直发对应系统 <code>.dmg</code> / <code>.exe</code> 预构建包并加入技术交流群。</p></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    modal = wrap;
    modalClose = document.getElementById("cfDlModalClose");
    copyBtn = document.getElementById("cfCopyCmdBtn");
    modalOsBtns = Array.prototype.slice.call(wrap.querySelectorAll("[data-modal-os]"));

    modalOsBtns.forEach(function (b) {
      b.addEventListener("click", function () { setModalOs(b.getAttribute("data-modal-os")); });
    });
    if (modalClose) modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var cmdEl = document.getElementById("cfDlCmd");
        var text = cmdEl ? cmdEl.textContent : "";
        var done = function () {
          copyBtn.textContent = "✓ 已复制";
          setTimeout(function () { copyBtn.textContent = "复制命令"; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () {});
        }
      });
    }
    var repoBtn = document.getElementById("cfDlRepoTrigger");
    if (repoBtn) {
      repoBtn.addEventListener("click", function () {
        closeModal();
        var repoLink = document.querySelector('a[data-repo-link="repo"]');
        if (repoLink) repoLink.click();
      });
    }
    return modal;
  }

  function setModalOs(osKey) {
    var key = OS_INFO[osKey] ? osKey : detectedOs;
    var info = OS_INFO[key];
    var tag = document.getElementById("cfDlOsTag");
    var desc = document.getElementById("cfDlOsDesc");
    var cmd = document.getElementById("cfDlCmd");
    if (tag) tag.textContent = info.tag;
    if (desc) desc.textContent = info.desc;
    if (cmd) cmd.textContent = info.cmd;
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
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  // Initial synchronous hydration on DOMContentLoaded / defer
  renderWorkbench();
  activateStudio("projects");
})();
