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
    <li>Designed and built cloud CRM SaaS on AWS for global pharmaceutical clients</li>
    <li>Architected Docker-based multi-tenant management, high-availability service topologies, and automated Jenkins CI/CD release pipelines</li>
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

## Open-Source Technical Book

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org"><a href="https://zsjtiger.github.io/Molecules-and-Algorithms/">分子与算法：AI 药物研发全景（2026） / Molecules &amp; Algorithms</a></span></div>
    <span class="cv-entry__date">Nov 2026</span>
  </div>
  <ul>
    <li>31 chapters across 7 parts and 3 appendices, 110 custom vector diagrams, and 269 citations covering AI drug discovery (<a href="https://github.com/zsjtiger/Molecules-and-Algorithms">GitHub</a>)</li>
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
