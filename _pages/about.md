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
    At night, I research optimization geometry in LLM parameter-efficient fine-tuning and certified robustness of Graph Transformers, and I'm an M.Eng. (MEM) candidate at the <strong>School of Management and Economics, Beijing Institute of Technology</strong>.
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
    <div class="project-card__eyebrow">Python · PyTorch · RDT · MoE · MIT</div>
    <h3 class="project-card__title"><a href="https://github.com/LLMBaize/baize">BaiZe（白泽）</a></h3>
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
</div>
