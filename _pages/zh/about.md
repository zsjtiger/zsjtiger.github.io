---
permalink: /zh/
title: "许奎 · Tiger XU"
excerpt: "CrossNow 创始人 & CTO · 机器学习研究者"
lang: zh
translation_url: /
author_profile: true
---

{% include base_path %}

<div class="editorial-hero">
  <p class="editorial-hero__lead">
    我是许奎（Tiger XU）——创业者、系统架构师与机器学习研究者，常驻北京。
  </p>
  <p>
    作为 <strong>CrossNow</strong> 创始人兼 CTO，我从零在 AWS EKS 上设计并构建了面向药企商业化的多租户 SaaS 与 MaaS 平台，覆盖 HCP 医生画像、销售效能管理（SFE）以及生产级大模型智能体工作流。此前，我曾在 <strong>Veeva Systems</strong> 担任主任软件工程师近八年，负责 AWS 云原生 CRM 与多租户架构；更早期曾在 <strong>Servier</strong> 与 <strong>Pfizer</strong> 从事 SFE、CRM 与主数据管理（MDM）系统的研发。
  </p>
  <p>
    在工程实践之外，我专注于大模型参数高效微调的优化几何理论与图 Transformer 的可认证鲁棒性研究，同时在北京理工大学管理与经济学院攻读工程管理硕士（MEM）。
  </p>
  <div class="role-strip">
    <span class="role-item">CrossNow 创始人 &amp; CTO</span>
    <span class="role-item">前 Veeva Systems 主任工程师</span>
    <span class="role-item">北京理工大学 MEM 在读</span>
  </div>
</div>

<h2>研究与工程方向</h2>

<div class="focus-grid">
  <div class="focus-card">
    <div class="focus-card__kicker">机器学习理论</div>
    <h3 class="focus-card__title">微调动力学与 LoRA 几何</h3>
    <p class="focus-card__desc">研究预训练 MLP 的不变子空间演化、支撑–增益分解，以及 Transformer 残差流中跨块写入耦合约束。</p>
  </div>
  <div class="focus-card">
    <div class="focus-card__kicker">模型鲁棒性</div>
    <h3 class="focus-card__title">图学习与认证鲁棒性</h3>
    <p class="focus-card__desc">刻画图 Transformer 全局注意力在离散结构微扰下的敏感度，通过注意力掩码随机平滑构造可证明鲁棒边界。</p>
  </div>
  <div class="focus-card">
    <div class="focus-card__kicker">系统架构</div>
    <h3 class="focus-card__title">多租户医药 SaaS 与智能体</h3>
    <p class="focus-card__desc">AWS EKS 上的 PostgreSQL Schema 级多租户隔离、IRSA 最小权限边界、MCP 工具契约与 Pydantic AI 业务智能体。</p>
  </div>
  <div class="focus-card">
    <div class="focus-card__kicker">生命科学 AI</div>
    <h3 class="focus-card__title">AI 药物研发与严谨评测</h3>
    <p class="focus-card__desc">分子表征学习、活性悬崖与骨架划分评测纪律、专有数据飞轮，以及从靶点发现到临床 II/III 期的转化瓶颈。</p>
  </div>
</div>

<h2>最新技术文章</h2>

<div class="latest-posts-list">
  {% assign zh_posts = site.posts | where: "lang", "zh" %}
  {% for post in zh_posts limit:4 %}
    <div class="latest-post-row">
      <span class="latest-post-row__date">{{ post.date | date: "%Y-%m-%d" }}</span>
      <a class="latest-post-row__title" href="{{ base_path }}{{ post.url }}">{{ post.title }}</a>
      <span class="latest-post-row__meta">{% if post.series %}{{ post.series }}{% endif %}</span>
    </div>
  {% endfor %}
</div>

<p><a href="{{ base_path }}/zh/blog/">浏览全部中文文章 &rarr;</a></p>

<h2>精选项目、专著与在审论文</h2>

<div class="project-grid">
  <div class="project-card">
    <div class="project-card__eyebrow">SaaS · SmartBuilder · Agentic AI · MCP</div>
    <h3 class="project-card__title"><a href="https://zsjtiger.github.io/cross/crossnow/">CrossNow 平台</a></h3>
    <div class="project-card__diagram">
      <svg viewBox="0 0 340 132" width="340" height="132" role="img" aria-label="CrossNow 四层平台架构图">
        <rect x="8" y="6" width="102" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="59" y="21" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">PC</text>
        <rect x="119" y="6" width="102" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="170" y="21" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">平板</text>
        <rect x="230" y="6" width="102" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="281" y="21" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">手机</text>
        <rect x="8" y="36" width="200" height="22" rx="5" fill="var(--accent-soft)" stroke="var(--global-base-color)" />
        <text x="108" y="51" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="400" fill="var(--global-text-color)">表单 · 列表 · 看板 · 日历</text>
        <rect x="216" y="36" width="116" height="22" rx="5" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
        <text x="274" y="51" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--accent-warm)">业务按钮</text>
        <rect x="8" y="66" width="160" height="24" rx="5" fill="var(--accent-soft)" stroke="var(--global-base-color)" />
        <text x="88" y="82" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--global-base-color)">SmartBuilder 可视化配置</text>
        <rect x="176" y="66" width="156" height="24" rx="5" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
        <text x="254" y="82" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--accent-warm)">Agentic AI：本体 + MCP</text>
        <rect x="8" y="98" width="324" height="24" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="170" y="114" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--global-text-color)">业务本体 · RecordType · 模型/行/列权限</text>
      </svg>
    </div>
    <p class="project-card__desc">
      面向药企商业化的低代码业务平台：通过 SmartBuilder 可视化配置业务模型、字段、页面与流程；PC、平板、手机共用同一套业务数据；基于业务本体的模型/行/列三层权限；将 Agentic AI 接入业务按钮，组合业务本体调用与 MCP 工具，生成可核对、可编辑的结构化建议。
    </p>
    <div class="project-card__meta">四层平台架构 · 业务本体 + RecordType · 双引擎智能体（本体 + MCP）</div>
    <div class="project-card__links">
      <a href="https://zsjtiger.github.io/cross/crossnow/">产品页面</a>
    </div>
  </div>
  <div class="project-card" id="veeva-china-crm">
    <div class="project-card__eyebrow">医药 CRM · AWS EKS · Jenkins</div>
    <h3 class="project-card__title"><a href="https://www.veeva.com/cn/product/veeva-china-ai/">Veeva China CRM Suite</a></h3>
    <p class="project-card__desc">China CRM Suite 是 Veeva 面向中国生命科学团队的 CRM 平台。在 Veeva Systems 任职期间，我从 0 到 1 设计并搭建了 AWS SaaS 基础设施，涵盖 Amazon EKS 多租户管理、高可用架构和 Jenkins 自动化发布。我也参与了平台基础功能和部分 AI 功能的研发，并协助 QA 开展性能测试。</p>
    <div class="project-card__links">
      <a href="https://www.veeva.com/cn/product/veeva-china-ai/">官方产品介绍 &rarr;</a>
    </div>
  </div>

  <div class="project-card">
    <div class="project-card__eyebrow">问数 · 语义层 · RLAC/CLAC · Rust</div>
    <h3 class="project-card__title"><a href="https://zsjtiger.github.io/cross/governed-ask-data/">受控智能问数（Janus）</a></h3>
    <div class="project-card__diagram">
      <svg viewBox="0 0 340 132" width="340" height="132" role="img" aria-label="Governed Ask-Data 架构图">
        <rect x="8" y="8" width="76" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="46" y="23" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="400" fill="var(--global-text-color)">编码代理</text>
        <rect x="8" y="36" width="76" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="46" y="51" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="400" fill="var(--global-text-color)">聊天助手</text>
        <rect x="8" y="64" width="76" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="46" y="79" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="400" fill="var(--global-text-color)">MCP 客户端</text>
        <line x1="84" y1="19" x2="104" y2="19" stroke="var(--global-base-color)" stroke-width="1.2" />
        <line x1="84" y1="47" x2="104" y2="47" stroke="var(--global-base-color)" stroke-width="1.2" />
        <line x1="84" y1="75" x2="104" y2="75" stroke="var(--global-base-color)" stroke-width="1.2" />
        <line x1="104" y1="19" x2="104" y2="75" stroke="var(--global-base-color)" stroke-width="1.2" />
        <line x1="104" y1="47" x2="112" y2="47" stroke="var(--global-base-color)" stroke-width="1.2" />
        <rect x="112" y="22" width="130" height="50" rx="5" fill="var(--accent-soft)" stroke="var(--global-base-color)" />
        <text x="177" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--global-base-color)">Janus 语义层 (MDL)</text>
        <text x="177" y="55" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" font-weight="400" fill="var(--global-text-color-light)">RLAC 行 · CLAC 列</text>
        <text x="177" y="66" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" font-weight="400" fill="var(--global-text-color-light)">令牌角色</text>
        <line x1="242" y1="47" x2="256" y2="47" stroke="var(--global-base-color)" stroke-width="1.3" />
        <rect x="256" y="22" width="76" height="50" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="294" y="44" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="600" fill="var(--global-text-color)">20 种数据源</text>
        <text x="294" y="58" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="400" fill="var(--global-text-color-light)">零迁移</text>
        <path d="M 177 72 L 177 92" stroke="var(--accent-warm)" stroke-width="1.2" fill="none" />
        <rect x="40" y="92" width="260" height="24" rx="5" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
        <text x="170" y="108" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" fill="var(--accent-warm)">审计 · 血缘（含拒绝调用）</text>
      </svg>
    </div>
    <p class="project-card__desc">
      受控的自然语言问数产品：开放上下文层（本体 MDL、知识、记忆）可审阅可版本管理；服务端角色绑定令牌，行级与列级权限在 SQL 规划阶段强制执行（Rust <code>janus-core</code>）；原生直连 20 种数据源、零数据迁移；放行与拒绝的调用均留存血缘与审计记录。
    </p>
    <div class="project-card__meta">同一张表，千人千权 · 兼容编码代理、聊天助手与 MCP 客户端</div>
    <div class="project-card__links">
      <a href="https://zsjtiger.github.io/cross/governed-ask-data/">产品页面</a>
    </div>
  </div>
  <div class="project-card">
    <div class="project-card__eyebrow">Python · PyTorch · RDT · MoE · MIT</div>
    <h3 class="project-card__title"><a href="https://github.com/LLMBaize/baize">BaiZe（白泽）</a></h3>
    <div class="project-card__diagram">
      <svg viewBox="0 0 340 132" width="340" height="132" role="img" aria-label="BaiZe（白泽）循环深度 Transformer 框架示意图">
        <defs>
          <marker id="pc-bz-zh-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
          </marker>
          <marker id="pc-bz-zh-arr-w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
          </marker>
        </defs>
        <path d="M 37 38 L 37 18 L 169 18 L 169 27" fill="none" stroke="var(--accent-warm)" stroke-width="1.2" marker-end="url(#pc-bz-zh-arr-w)" />
        <text x="104" y="13" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="8" font-weight="600" fill="var(--accent-warm)">固定输入 e</text>

        <rect x="8" y="38" width="58" height="42" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="37" y="56" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">Prelude</text>
        <text x="37" y="69" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="var(--global-text-color-light)">× P (2)</text>

        <line x1="66" y1="59" x2="82" y2="59" stroke="var(--global-base-color)" stroke-width="1.3" marker-end="url(#pc-bz-zh-arr)" />

        <rect x="84" y="28" width="170" height="64" rx="8" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.3" />
        <text x="169" y="43" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="8.5" font-weight="600" fill="var(--global-base-color)">循环块 × T 圈（权重共享）</text>
        <rect x="92" y="50" width="74" height="18" rx="4" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="129" y="62" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--global-text-color)">GQA / MLA</text>
        <rect x="172" y="50" width="74" height="18" rx="4" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="209" y="62" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--global-text-color)">Batched MoE</text>
        <text x="169" y="82" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--global-text-color-light)">LTI (ρ&lt;1) · Depth LoRA · ACT</text>

        <path d="M 214 92 L 214 109 L 124 109 L 124 94" fill="none" stroke="var(--accent-warm)" stroke-width="1.3" marker-end="url(#pc-bz-zh-arr-w)" />
        <text x="169" y="122" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="8" font-weight="600" fill="var(--accent-warm)">隐状态循环 h<tspan font-size="6.2" dy="1.8">t+1</tspan><tspan dy="-1.8"> · ACT 早停</tspan></text>

        <line x1="254" y1="59" x2="270" y2="59" stroke="var(--global-base-color)" stroke-width="1.3" marker-end="url(#pc-bz-zh-arr)" />

        <rect x="272" y="38" width="60" height="42" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="302" y="56" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">Coda ×C</text>
        <text x="302" y="69" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="var(--global-text-color-light)">Logits</text>
      </svg>
    </div>
    <p class="project-card__desc">
      极简但架构完整的循环深度语言模型（<code>Prelude &rarr; Recurrent &times; T &rarr; Coda</code>），内建 LTI 稳定注入、深度 LoRA、ACT 早停、GQA/MLA（KV Cache 降约 44%）、批量化 MoE、FSDP2 与 SFT/DPO 全流程。
    </p>
    <div class="project-card__meta">单消费级 GPU 跑通 · 含 39 项单元测试</div>
    <div class="project-card__links">
      <a href="https://github.com/LLMBaize/baize">GitHub 仓库</a>
      <a href="{{ base_path }}/zh/posts/2026/12/baize-and-baize-harness/">架构解析</a>
    </div>
  </div>

  <div class="project-card">
    <div class="project-card__eyebrow">Rust · Python · TypeScript · JSON-RPC</div>
    <h3 class="project-card__title"><a href="https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk">BaiZe Harness</a></h3>
    <div class="project-card__diagram">
      <svg viewBox="0 0 340 132" width="340" height="132" role="img" aria-label="BaiZe Harness 分层依赖与多语言 SDK 代码生成框架图">
        <defs>
          <marker id="pc-bh-zh-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
          </marker>
        </defs>
        <rect x="8" y="8" width="52" height="24" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="34" y="23" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" fill="var(--global-text-color)">cli</text>
        <rect x="66" y="8" width="128" height="24" rx="5" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.1" />
        <text x="130" y="23" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="8" font-weight="600" fill="var(--accent-warm)">harnessing 改进层</text>

        <rect x="8" y="38" width="186" height="24" rx="5" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.1" />
        <text x="101" y="53" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="8" font-weight="600" fill="var(--global-base-color)">接口层: gateway · sdk</text>

        <rect x="8" y="68" width="186" height="24" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="101" y="83" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="8" fill="var(--global-text-color)">核心层: session · loop · 沙箱</text>

        <rect x="8" y="98" width="186" height="24" rx="5" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.2" />
        <text x="101" y="113" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="8" font-weight="600" fill="var(--global-base-color)">protocol（无 IO · serde）</text>

        <path d="M 194 110 L 205 110 L 205 40 L 215 40" fill="none" stroke="var(--global-base-color)" stroke-width="1.3" marker-end="url(#pc-bh-zh-arr)" />

        <rect x="217" y="8" width="115" height="114" rx="7" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="274.5" y="22" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="7.8" font-weight="600" fill="var(--global-base-color)">Schema 代码生成</text>
        <rect x="225" y="29" width="99" height="22" rx="4" fill="var(--accent-soft)" stroke="var(--global-base-color)" />
        <text x="274.5" y="43" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--global-base-color)">gateway.schema</text>

        <line x1="274.5" y1="51" x2="274.5" y2="61" stroke="var(--global-base-color)" stroke-width="1.2" marker-end="url(#pc-bh-zh-arr)" />

        <rect x="225" y="63" width="99" height="22" rx="4" fill="var(--surface-subtle)" stroke="var(--global-border-color)" />
        <text x="274.5" y="77" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--global-text-color)">Py / TS (stdio)</text>

        <rect x="225" y="91" width="99" height="22" rx="4" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
        <text x="274.5" y="105" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--accent-warm)">Web UI (WS)</text>
      </svg>
    </div>
    <p class="project-card__desc">
      六层强依赖约束的 Rust 核心 Agent 运行时、stdio/WebSocket 统一网关、由协议自动生成的多语言 SDK（<code>baize-sdk</code>、<code>@baize/sdk</code>、<code>@baize/client</code>）、系统级沙箱隔离及独立的 <code>harnessing</code> 自改进框架。
    </p>
    <div class="project-card__meta">CI 强制依赖方向 · Propose–Probe–Compose (R=4k, P=3k)</div>
    <div class="project-card__links">
      <a href="https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk">GitHub (phase-one-sdk)</a>
      <a href="{{ base_path }}/zh/posts/2026/12/baize-and-baize-harness/">架构解析</a>
    </div>
  </div>
</div>

<div class="featured-card">
  <div class="featured-card__eyebrow">开源技术专著 · 2026 年 11 月</div>
  <h3 class="featured-card__title">分子与算法：AI 药物研发全景（2026）</h3>
  <p>
    以「分子、数据与算法」为主线的开源 Quarto 书稿，系统梳理 AI 药物研发的产业格局、核心算法、数据飞轮、工程平台、科学瓶颈与全球监管框架。
  </p>
  <div class="featured-card__stats">31 章 · 7 篇 · 3 个附录 · 110 张自绘矢量图 · 269 条参考文献</div>
  <div class="featured-card__links">
    <a href="https://zsjtiger.github.io/Molecules-and-Algorithms/">在线阅读</a>
    <a href="https://github.com/zsjtiger/Molecules-and-Algorithms">GitHub 源码</a>
    <a href="{{ base_path }}/zh/posts/2026/11/molecules-and-algorithms-notes/">阅读导读随笔</a>
  </div>
</div>

<ul>
  <li>
    <a href="{{ base_path }}/zh/publications/"><strong>Fine-tuning Dynamics of Pretrained MLPs: An Invariant Subspace and Support-Gain Decomposition</strong></a> — <em>ICLR 2027</em>（审稿中）
  </li>
  <li>
    <a href="{{ base_path }}/zh/publications/"><strong>GTCert: Robustness Analysis for Graph Transformers via Attention-Mask Randomized Smoothing</strong></a> — <em>ICLR 2027</em>（审稿中）
  </li>
  <li>
    <a href="{{ base_path }}/zh/publications/"><strong>ActAlign-LoRA: Cross-Block Write-Coupling as Geometric Constraint for LoRA Subspaces</strong></a> — <em>NeurIPS 2026</em>（审稿中）
  </li>
</ul>

<h2>近期动态与里程碑</h2>

<div class="news-timeline">
  <div class="news-item">
    <span class="news-item__date">2026.12</span>
    <span class="news-item__text">设计并发布 <a href="https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk"><em>BaiZe Harness</em></a> — 严格分层的 Rust Agent 运行时、统一网关与多语言 SDK</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">2026.11</span>
    <span class="news-item__text">发布开源 Quarto 技术专著 <a href="https://github.com/zsjtiger/Molecules-and-Algorithms">《分子与算法：AI 药物研发全景（2026）》</a></span>
  </div>
  <div class="news-item">
    <span class="news-item__date">2026.10</span>
    <span class="news-item__text">发布开源模型 <a href="https://github.com/LLMBaize/baize"><em>BaiZe（白泽）v3</em></a> — 支持 MLA、批量化 MoE、ACT 早停与 FSDP2/DPO</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">2026.09</span>
    <span class="news-item__text">向 ICLR 2027 提交论文 <em>Invariant Subspace &amp; Support–Gain Decomposition</em> 与 <em>GTCert</em></span>
  </div>
  <div class="news-item">
    <span class="news-item__date">2026.06</span>
    <span class="news-item__text">向 NeurIPS 2026 提交论文 <em>ActAlign-LoRA</em></span>
  </div>
  <div class="news-item">
    <span class="news-item__date">2026.01</span>
    <span class="news-item__text">在北京理工大学管理与经济学院做<a href="{{ base_path }}/zh/talks/">医药商业化多租户 SaaS 架构专题分享</a></span>
  </div>
  <div class="news-item">
    <span class="news-item__date">2024.09</span>
    <span class="news-item__text">入学北京理工大学管理与经济学院（MEM）</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">2023.11</span>
    <span class="news-item__text">创立 CrossNow 并担任创始人兼 CTO</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">2016–2024</span>
    <span class="news-item__text">在 Veeva Systems 从 0 到 1 搭建 <a href="https://www.veeva.com/cn/product/veeva-china-ai/"><em>China CRM Suite</em></a> 的 AWS 基础设施，涵盖 Amazon EKS 多租户管理、高可用架构和 Jenkins 自动化发布，并参与平台基础能力及部分 AI 功能的研发。</span>
  </div>
</div>
