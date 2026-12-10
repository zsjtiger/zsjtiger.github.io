---
layout: archive
title: "CV"
permalink: /cv/
lang: en
translation_url: /zh/cv/
author_profile: true
redirect_from:
  - /resume
---

{% include base_path %}

<div class="cv-contact-bar">
  <a class="cv-contact-pill" href="mailto:zsjtiger@gmail.com"><i class="fas fa-fw fa-envelope" aria-hidden="true"></i> zsjtiger@gmail.com</a>
  <a class="cv-contact-pill contact-copy-link" href="#wechat" role="button" data-copy-text="zsjtiger88" title="Click to copy"><i class="fab fa-fw fa-weixin" aria-hidden="true"></i> <span class="contact-copy-label">WeChat: zsjtiger88</span></a>
  <a class="cv-contact-pill" href="https://github.com/zsjtiger"><i class="fab fa-fw fa-github" aria-hidden="true"></i> github.com/zsjtiger</a>
</div>

## Education

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Beijing Institute of Technology</span> <span class="cv-entry__role">— M.Eng. in Engineering Management (School of Management and Economics)</span></div>
    <span class="cv-entry__date">2024 – 2026</span>
  </div>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Peking University</span> <span class="cv-entry__role">— B.S.</span></div>
    <span class="cv-entry__date">2012 – 2016</span>
  </div>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Beijing University of Posts and Telecommunications</span> <span class="cv-entry__role">— B.Eng. in Computer Software Engineering</span></div>
    <span class="cv-entry__date">2007 – 2011</span>
  </div>
</div>

## Work Experience

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">CrossNow</span> <span class="cv-entry__role">— Founder &amp; CTO</span></div>
    <span class="cv-entry__date">Nov 2023 – Present</span>
  </div>
  <ul>
    <li>Built a multi-tenant pharmaceutical commercialization SaaS and MaaS platform from the ground up on AWS EKS</li>
    <li>Architected HCP profiling, SFE modules, schema-isolated PostgreSQL multi-tenancy, and IRSA security boundaries</li>
    <li>Designed and shipped MCP server integrations, Pydantic AI visit management agents, and automated PPT generation agents</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Veeva Systems</span> <span class="cv-entry__role">— Principal Software Engineer</span></div>
    <span class="cv-entry__date">Apr 2019 – Jan 2024</span>
  </div>
  <ul>
    <li>Designed and built the AWS SaaS infrastructure for <a href="https://www.veeva.com/cn/product/veeva-china-ai/"><em>China CRM Suite</em></a> from the ground up, including multi-tenant management on Amazon EKS and a high-availability architecture</li>
    <li>Designed a Jenkins-based platform for automated releases</li>
    <li>Contributed to the design and development of foundational platform capabilities and select AI features, and worked with QA on performance testing</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Veeva Systems</span> <span class="cv-entry__role">— Senior Software Engineer</span></div>
    <span class="cv-entry__date">May 2016 – Apr 2019</span>
  </div>
  <ul>
    <li>Core engineering for pharmaceutical CRM SaaS workflows and enterprise platform scalability</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Servier</span> <span class="cv-entry__role">— Senior Software Developer</span></div>
    <span class="cv-entry__date">Mar 2014 – May 2016</span>
  </div>
  <ul>
    <li>Designed and developed SFE and CRM systems for commercial field teams</li>
    <li>Built HCP survey/classification pipelines and territory alignment tooling</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Pfizer (Contractor)</span> <span class="cv-entry__role">— Software Engineer</span></div>
    <span class="cv-entry__date">Aug 2010 – Mar 2014</span>
  </div>
  <ul>
    <li>Performance optimization for Master Data Management (MDM) covering products, hospitals, pharmacies, and distributors</li>
    <li>Developed Barcode and DCS systems for product flow data and commercial reporting</li>
  </ul>
</div>

## Technical Skills

<div class="skills-grid">
  <div class="skill-group">
    <div class="skill-group__label">ML &amp; Training</div>
    <div class="skill-group__items">PyTorch, torchtitan (HSDP), vLLM, SGLang, llama-server, AWQ, GPTQ</div>
  </div>
  <div class="skill-group">
    <div class="skill-group__label">Agents &amp; Systems</div>
    <div class="skill-group__items">MCP (Model Context Protocol), Pydantic AI, PostgreSQL Multi-Tenancy, Alembic</div>
  </div>
  <div class="skill-group">
    <div class="skill-group__label">Infrastructure</div>
    <div class="skill-group__items">AWS EKS, Route53, IAM/IRSA, Kubernetes, Docker, CUDA</div>
  </div>
  <div class="skill-group">
    <div class="skill-group__label">Languages &amp; Web</div>
    <div class="skill-group__items">Python, SQL, TypeScript, JavaScript, React, C++, Rust</div>
  </div>
</div>

## Open-Source Projects &amp; Technical Book

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org"><a href="https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk">BaiZe Harness</a></span> <span class="cv-entry__role">— Layered Rust Agent Runtime, Gateway &amp; Harnessing SDK</span></div>
    <span class="cv-entry__date">Dec 2026</span>
  </div>
  <ul>
    <li>Six-tier Rust workspace separating <code>core/*</code> (protocol, event-log, LLM adapters, sandbox, policy, session) from <code>interfaces/*</code> (stdio/WS gateway, multi-language SDKs, CLI, harnessing) with CI-checked dependency DAGs</li>
    <li>Schema-first JSON-RPC code generation driving Python (<code>baize-sdk</code>), TypeScript (<code>@baize/sdk</code>), and WebSocket (<code>@baize/client</code>) packages, plus an isolated <code>Propose–Probe–Compose</code> self-improvement harness</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org"><a href="https://zsjtiger.github.io/Molecules-and-Algorithms/">分子与算法：AI 药物研发全景（2026） / Molecules &amp; Algorithms</a></span></div>
    <span class="cv-entry__date">Nov 2026</span>
  </div>
  <ul>
    <li>31 chapters across 7 parts and 3 appendices, 110 custom vector diagrams, and 269 citations covering AI drug discovery (<a href="https://github.com/zsjtiger/Molecules-and-Algorithms">GitHub</a>)</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org"><a href="https://github.com/LLMBaize/baize">BaiZe（白泽）</a></span> <span class="cv-entry__role">— Minimal Recurrent-Depth Transformer (RDT)</span></div>
    <span class="cv-entry__date">Oct 2026</span>
  </div>
  <ul>
    <li>PyTorch RDT architecture (<code>Prelude &times; P &rarr; Recurrent MoE Block &times; T &rarr; Coda &times; C</code>) with LTI injection, Depth LoRA, ACT early stopping, GQA/MLA (~44% KV cache reduction), memmap pretraining, FSDP2, SFT/DPO, and 39 tests (MIT)</li>
  </ul>
</div>

## Publications

{% for post in site.publications reversed %}
  {% include archive-single-cv.html %}
{% endfor %}

## Talks

{% for post in site.talks reversed %}
  {% include archive-single-talk-cv.html %}
{% endfor %}
