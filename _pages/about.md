---
permalink: /
title: "Tiger XU"
excerpt: "Founder & CTO · ML Researcher"
lang: en
translation_url: /zh/
author_profile: true
redirect_from:
  - /about/
  - /about.html
---

{% include base_path %}

<div class="editorial-hero">
  <p class="editorial-hero__lead">
    I'm Tiger XU — founder, systems engineer, and machine learning researcher based in Beijing.
  </p>
  <p>
    As Founder &amp; CTO of <strong>CrossNow</strong>, I architected a multi-tenant pharmaceutical commercialization SaaS and MaaS platform from scratch on AWS EKS — spanning HCP profiling, sales force effectiveness (SFE), and production LLM agent workflows. Previously, I spent nearly eight years at <strong>Veeva Systems</strong> as a Principal Software Engineer building cloud CRM systems, following earlier SFE, CRM, and MDM engineering roles at <strong>Servier</strong> and <strong>Pfizer</strong>.
  </p>
  <p>
    Alongside engineering, my research focuses on optimization geometry in LLM parameter-efficient fine-tuning and certified robustness of Graph Transformers. I am also an M.Eng. (MEM) candidate at the <strong>School of Management and Economics, Beijing Institute of Technology</strong>.
  </p>
  <div class="role-strip">
    <span class="role-item">Founder &amp; CTO · CrossNow</span>
    <span class="role-item">ex-Principal Engineer · Veeva Systems</span>
    <span class="role-item">MEM Candidate · BIT</span>
  </div>
</div>

<h2>Research &amp; Engineering Focus</h2>

<div class="focus-grid">
  <div class="focus-card">
    <div class="focus-card__kicker">ML Theory</div>
    <h3 class="focus-card__title">Fine-Tuning &amp; LoRA Geometry</h3>
    <p class="focus-card__desc">Invariant subspace dynamics, support–gain decompositions in pretrained MLPs, and cross-block write-coupling constraints across transformer residual streams.</p>
  </div>
  <div class="focus-card">
    <div class="focus-card__kicker">Robustness</div>
    <h3 class="focus-card__title">Graph Learning &amp; Certification</h3>
    <p class="focus-card__desc">Sensitivity of Graph Transformer global attention under discrete structural edits, using attention-mask randomized smoothing for certified guarantees.</p>
  </div>
  <div class="focus-card">
    <div class="focus-card__kicker">Systems</div>
    <h3 class="focus-card__title">Multi-Tenant SaaS &amp; Agents</h3>
    <p class="focus-card__desc">Schema-isolated PostgreSQL on AWS EKS, IRSA security boundaries, MCP tool contracts, and typed Pydantic AI agents for commercial pharma workflows.</p>
  </div>
  <div class="focus-card">
    <div class="focus-card__kicker">Life Sciences AI</div>
    <h3 class="focus-card__title">Drug Discovery &amp; Evaluation</h3>
    <p class="focus-card__desc">Molecular representation learning, activity-cliff evaluation discipline, data flywheels, and translational bottlenecks from hit finding to Phase II/III trials.</p>
  </div>
</div>

<h2>Latest Technical Writing</h2>

<div class="latest-posts-list">
  {% assign en_posts = site.posts | where: "lang", "en" %}
  {% for post in en_posts limit:4 %}
    <div class="latest-post-row">
      <span class="latest-post-row__date">{{ post.date | date: "%Y-%m-%d" }}</span>
      <a class="latest-post-row__title" href="{{ base_path }}{{ post.url }}">{{ post.title }}</a>
      <span class="latest-post-row__meta">{% if post.series %}{{ post.series }}{% endif %}</span>
    </div>
  {% endfor %}
</div>

<p><a href="{{ base_path }}/blog/">Browse all blog posts &rarr;</a></p>

<h2>Selected Work &amp; Manuscripts</h2>

<div class="project-grid">
  <div class="project-card">
    <div class="project-card__eyebrow">SaaS · SmartBuilder · Agentic AI · MCP</div>
    <h3 class="project-card__title"><a href="https://zsjtiger.github.io/cross/crossnow/">CrossNow Platform</a></h3>
    <div class="project-card__diagram">
      <svg viewBox="0 0 340 132" width="340" height="132" role="img" aria-label="CrossNow four-layer platform architecture">
        <rect x="8" y="6" width="102" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="59" y="21" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">PC</text>
        <rect x="119" y="6" width="102" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="170" y="21" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">Tablet</text>
        <rect x="230" y="6" width="102" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="281" y="21" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">Mobile</text>
        <rect x="8" y="36" width="200" height="22" rx="5" fill="var(--accent-soft)" stroke="var(--global-base-color)" />
        <text x="108" y="51" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="400" fill="var(--global-text-color)">Form · List · Kanban · Calendar</text>
        <rect x="216" y="36" width="116" height="22" rx="5" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
        <text x="274" y="51" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--accent-warm)">Biz Buttons</text>
        <rect x="8" y="66" width="160" height="24" rx="5" fill="var(--accent-soft)" stroke="var(--global-base-color)" />
        <text x="88" y="82" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--global-base-color)">SmartBuilder config</text>
        <rect x="176" y="66" width="156" height="24" rx="5" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
        <text x="254" y="82" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--accent-warm)">Agentic AI: Ontology + MCP</text>
        <rect x="8" y="98" width="324" height="24" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="170" y="114" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--global-text-color)">Ontology · RecordType · Model/Row/Column ACL</text>
      </svg>
    </div>
    <p class="project-card__desc">
      Pharma-focused low-code business platform: SmartBuilder visual configuration of models, fields, pages and workflows; shared data across PC, tablet and mobile; ontology-driven model/row/column permissions; Agentic AI wired into business buttons, combining ontology calls and MCP tools to produce reviewable structured suggestions.
    </p>
    <div class="project-card__meta">Four-layer architecture · Ontology + RecordType · Dual-engine agents (ontology + MCP)</div>
    <div class="project-card__links">
      <a href="https://zsjtiger.github.io/cross/crossnow/">Product Page</a>
    </div>
  </div>
  <div class="project-card" id="veeva-china-crm">
    <div class="project-card__eyebrow">Pharma CRM · AWS EKS · Jenkins</div>
    <h3 class="project-card__title"><a href="https://www.veeva.com/cn/product/veeva-china-ai/">Veeva China CRM Suite</a></h3>
    <p class="project-card__desc">China CRM Suite is Veeva’s CRM platform for life sciences teams in China. At Veeva Systems, I designed and built the AWS SaaS infrastructure from the ground up, including multi-tenant management on Amazon EKS, high availability, and automated releases with Jenkins. I also contributed to foundational platform features and select AI capabilities, and worked with QA on performance testing.</p>
    <div class="project-card__links">
      <a href="https://www.veeva.com/cn/product/veeva-china-ai/">Official product overview &rarr;</a>
    </div>
  </div>

  <div class="project-card">
    <div class="project-card__eyebrow">Ask-Data · Semantic Layer · RLAC/CLAC · Rust</div>
    <h3 class="project-card__title"><a href="https://zsjtiger.github.io/cross/governed-ask-data/">Governed Ask-Data (Janus)</a></h3>
    <div class="project-card__diagram">
      <svg viewBox="0 0 340 132" width="340" height="132" role="img" aria-label="Governed Ask-Data architecture">
        <rect x="8" y="8" width="76" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="46" y="23" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="400" fill="var(--global-text-color)">Coding agents</text>
        <rect x="8" y="36" width="76" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="46" y="51" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="400" fill="var(--global-text-color)">Chat assistants</text>
        <rect x="8" y="64" width="76" height="22" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="46" y="79" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="400" fill="var(--global-text-color)">MCP clients</text>
        <line x1="84" y1="19" x2="104" y2="19" stroke="var(--global-base-color)" stroke-width="1.2" />
        <line x1="84" y1="47" x2="104" y2="47" stroke="var(--global-base-color)" stroke-width="1.2" />
        <line x1="84" y1="75" x2="104" y2="75" stroke="var(--global-base-color)" stroke-width="1.2" />
        <line x1="104" y1="19" x2="104" y2="75" stroke="var(--global-base-color)" stroke-width="1.2" />
        <line x1="104" y1="47" x2="112" y2="47" stroke="var(--global-base-color)" stroke-width="1.2" />
        <rect x="112" y="22" width="130" height="50" rx="5" fill="var(--accent-soft)" stroke="var(--global-base-color)" />
        <text x="177" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--global-base-color)">Janus semantic layer (MDL)</text>
        <text x="177" y="55" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" font-weight="400" fill="var(--global-text-color-light)">RLAC rows · CLAC cols</text>
        <text x="177" y="66" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" font-weight="400" fill="var(--global-text-color-light)">token role</text>
        <line x1="242" y1="47" x2="256" y2="47" stroke="var(--global-base-color)" stroke-width="1.3" />
        <rect x="256" y="22" width="76" height="50" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="294" y="44" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="600" fill="var(--global-text-color)">20 data sources</text>
        <text x="294" y="58" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.4" font-weight="400" fill="var(--global-text-color-light)">zero migration</text>
        <path d="M 177 72 L 177 92" stroke="var(--accent-warm)" stroke-width="1.2" fill="none" />
        <rect x="40" y="92" width="260" height="24" rx="5" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
        <text x="170" y="108" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" fill="var(--accent-warm)">Audit · lineage (incl. denied)</text>
      </svg>
    </div>
    <p class="project-card__desc">
      Governed natural-language data querying: a reviewable open context layer (ontology/MDL, knowledge, memory), server-side roles with row- and column-level access control enforced at SQL planning time (Rust <code>janus-core</code>), native connectors to 20 data sources with zero data migration, and full lineage and audit trails for allowed and denied calls.
    </p>
    <div class="project-card__meta">Same table, different permissions · Works with coding agents, chat assistants and MCP clients</div>
    <div class="project-card__links">
      <a href="https://zsjtiger.github.io/cross/governed-ask-data/">Product Page</a>
    </div>
  </div>
  <div class="project-card">
    <div class="project-card__eyebrow">Python · PyTorch · RDT · MoE · MIT</div>
    <h3 class="project-card__title"><a href="https://github.com/LLMBaize/baize">BaiZe（白泽）</a></h3>
    <div class="project-card__diagram">
      <svg viewBox="0 0 340 132" width="340" height="132" role="img" aria-label="BaiZe Recurrent-Depth Transformer framework diagram">
        <defs>
          <marker id="pc-bz-en-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
          </marker>
          <marker id="pc-bz-en-arr-w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
          </marker>
        </defs>
        <path d="M 37 38 L 37 18 L 169 18 L 169 27" fill="none" stroke="var(--accent-warm)" stroke-width="1.2" marker-end="url(#pc-bz-en-arr-w)" />
        <text x="104" y="13" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" fill="var(--accent-warm)">frozen input e</text>

        <rect x="8" y="38" width="58" height="42" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="37" y="56" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">Prelude</text>
        <text x="37" y="69" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="var(--global-text-color-light)">× P (2)</text>

        <line x1="66" y1="59" x2="82" y2="59" stroke="var(--global-base-color)" stroke-width="1.3" marker-end="url(#pc-bz-en-arr)" />

        <rect x="84" y="28" width="170" height="64" rx="8" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.3" />
        <text x="169" y="43" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-base-color)">Recurrent Block × T (T=8)</text>
        <rect x="92" y="50" width="74" height="18" rx="4" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="129" y="62" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--global-text-color)">GQA / MLA</text>
        <rect x="172" y="50" width="74" height="18" rx="4" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="209" y="62" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--global-text-color)">Batched MoE</text>
        <text x="169" y="82" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--global-text-color-light)">LTI (ρ&lt;1) · Depth LoRA · ACT</text>

        <path d="M 214 92 L 214 109 L 124 109 L 124 94" fill="none" stroke="var(--accent-warm)" stroke-width="1.3" marker-end="url(#pc-bz-en-arr-w)" />
        <text x="169" y="122" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" fill="var(--accent-warm)">h<tspan font-size="6.2" dy="1.8">t+1</tspan><tspan dy="-1.8"> loop · ACT early exit</tspan></text>

        <line x1="254" y1="59" x2="270" y2="59" stroke="var(--global-base-color)" stroke-width="1.3" marker-end="url(#pc-bz-en-arr)" />

        <rect x="272" y="38" width="60" height="42" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="302" y="56" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="var(--global-text-color)">Coda ×C</text>
        <text x="302" y="69" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="var(--global-text-color-light)">Logits</text>
      </svg>
    </div>
    <p class="project-card__desc">
      Minimal yet architecturally complete Recurrent-Depth Transformer (<code>Prelude &rarr; Recurrent &times; T &rarr; Coda</code>) with LTI stable injection, Depth LoRA, ACT early stopping, GQA/MLA (~44% KV cache reduction), batched MoE, FSDP2, SFT, and DPO.
    </p>
    <div class="project-card__meta">Single-GPU end-to-end pipeline · 39 unit/DDP tests</div>
    <div class="project-card__links">
      <a href="https://github.com/LLMBaize/baize">GitHub</a>
      <a href="{{ base_path }}/posts/2026/12/baize-and-baize-harness/">Architecture Notes</a>
    </div>
  </div>

  <div class="project-card">
    <div class="project-card__eyebrow">Rust · Python · TypeScript · JSON-RPC</div>
    <h3 class="project-card__title"><a href="https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk">BaiZe Harness</a></h3>
    <div class="project-card__diagram">
      <svg viewBox="0 0 340 132" width="340" height="132" role="img" aria-label="BaiZe Harness layered dependency and SDK codegen framework diagram">
        <defs>
          <marker id="pc-bh-en-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
          </marker>
        </defs>
        <rect x="8" y="8" width="52" height="24" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="34" y="23" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" fill="var(--global-text-color)">cli</text>
        <rect x="66" y="8" width="128" height="24" rx="5" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.1" />
        <text x="130" y="23" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" fill="var(--accent-warm)">harnessing (eval)</text>

        <rect x="8" y="38" width="186" height="24" rx="5" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.1" />
        <text x="101" y="53" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" fill="var(--global-base-color)">interfaces: gateway · sdk</text>

        <rect x="8" y="68" width="186" height="24" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="101" y="83" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="var(--global-text-color)">core: session · loop · sandbox</text>

        <rect x="8" y="98" width="186" height="24" rx="5" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.2" />
        <text x="101" y="113" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" fill="var(--global-base-color)">protocol (Zero-IO · serde)</text>

        <path d="M 194 110 L 205 110 L 205 40 L 215 40" fill="none" stroke="var(--global-base-color)" stroke-width="1.3" marker-end="url(#pc-bh-en-arr)" />

        <rect x="217" y="8" width="115" height="114" rx="7" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
        <text x="274.5" y="22" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--global-base-color)">SCHEMA CODEGEN</text>
        <rect x="225" y="29" width="99" height="22" rx="4" fill="var(--accent-soft)" stroke="var(--global-base-color)" />
        <text x="274.5" y="43" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="600" fill="var(--global-base-color)">gateway.schema</text>

        <line x1="274.5" y1="51" x2="274.5" y2="61" stroke="var(--global-base-color)" stroke-width="1.2" marker-end="url(#pc-bh-en-arr)" />

        <rect x="225" y="63" width="99" height="22" rx="4" fill="var(--surface-subtle)" stroke="var(--global-border-color)" />
        <text x="274.5" y="77" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--global-text-color)">Py / TS (stdio)</text>

        <rect x="225" y="91" width="99" height="22" rx="4" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
        <text x="274.5" y="105" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--accent-warm)">Web UI (WS)</text>
      </svg>
    </div>
    <p class="project-card__desc">
      Six-tier layered Rust-core agent runtime, stdio/WebSocket gateway, schema-generated multi-language SDKs (<code>baize-sdk</code>, <code>@baize/sdk</code>, <code>@baize/client</code>), OS sandboxing, and an isolated <code>harnessing</code> improvement loop.
    </p>
    <div class="project-card__meta">CI-enforced DAG · Propose–Probe–Compose (R=4k, P=3k)</div>
    <div class="project-card__links">
      <a href="https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk">GitHub (phase-one-sdk)</a>
      <a href="{{ base_path }}/posts/2026/12/baize-and-baize-harness/">Architecture Notes</a>
    </div>
  </div>
</div>

<div class="featured-card">
  <div class="featured-card__eyebrow">Open-Source Technical Monograph · Nov 2026</div>
  <h3 class="featured-card__title">分子与算法：AI 药物研发全景（2026） / Molecules &amp; Algorithms</h3>
  <p>
    A structured Quarto technical book examining AI-driven drug discovery across industry economics, molecular algorithms, proprietary data flywheels, platform engineering, scientific bottlenecks, and global regulatory frameworks.
  </p>
  <div class="featured-card__stats">31 chapters · 7 parts · 3 appendices · 110 custom vector diagrams · 269 references</div>
  <div class="featured-card__links">
    <a href="https://zsjtiger.github.io/Molecules-and-Algorithms/">Read Online</a>
    <a href="https://github.com/zsjtiger/Molecules-and-Algorithms">GitHub Repository</a>
    <a href="{{ base_path }}/posts/2026/11/molecules-and-algorithms-notes/">Read Companion Essay</a>
  </div>
</div>

<ul>
  {% for post in site.publications reversed %}
    <li>
      <a href="{{ base_path }}{{ post.url }}"><strong>{{ post.title }}</strong></a>
      {% if post.venue %} — <em>{{ post.venue }}</em>{% endif %}{% if post.status %} ({{ post.status }}){% endif %}
    </li>
  {% endfor %}
</ul>

<h2>News &amp; Milestones</h2>

<div class="news-timeline">
  <div class="news-item">
    <span class="news-item__date">Dec 2026</span>
    <span class="news-item__text">Designed and open-sourced <a href="https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk"><em>BaiZe Harness</em></a> — layered Rust-core agent runtime, gateway, and schema-first multi-language SDKs</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">Nov 2026</span>
    <span class="news-item__text">Released open-source Quarto monograph <a href="https://github.com/zsjtiger/Molecules-and-Algorithms"><em>Molecules &amp; Algorithms (2026)</em></a></span>
  </div>
  <div class="news-item">
    <span class="news-item__date">Oct 2026</span>
    <span class="news-item__text">Released <a href="https://github.com/LLMBaize/baize"><em>BaiZe v3</em></a> — Recurrent-Depth Transformer with MLA, batched MoE, ACT, and FSDP2/DPO</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">Sep 2026</span>
    <span class="news-item__text">Submitted <a href="{{ base_path }}/publication/2026-invariant-subspace"><em>Invariant Subspace &amp; Support–Gain Decomposition</em></a> and <a href="{{ base_path }}/publication/2026-gtcert"><em>GTCert</em></a> to ICLR 2027</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">Jun 2026</span>
    <span class="news-item__text">Submitted <a href="{{ base_path }}/publication/2026-actalign-lora"><em>ActAlign-LoRA</em></a> to NeurIPS 2026</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">Jan 2026</span>
    <span class="news-item__text">Delivered seminar talk on <a href="{{ base_path }}/talks/2026-bit-seminar">multi-tenant pharma SaaS architecture</a> at Beijing Institute of Technology</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">Sep 2024</span>
    <span class="news-item__text">Started MEM program at School of Management and Economics, Beijing Institute of Technology</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">Nov 2023</span>
    <span class="news-item__text">Founded CrossNow as Founder &amp; CTO</span>
  </div>
  <div class="news-item">
    <span class="news-item__date">2016–2024</span>
    <span class="news-item__text">Built the AWS infrastructure for <a href="https://www.veeva.com/cn/product/veeva-china-ai/"><em>China CRM Suite</em></a> from the ground up at Veeva Systems with Amazon EKS multi-tenancy, high availability, and Jenkins release automation. Contributed to platform capabilities and select AI features.</span>
  </div>
</div>
