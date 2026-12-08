---
layout: archive
title: "Publications"
permalink: /publications/
lang: en
translation_url: /zh/publications/
author_profile: true
---

{% include base_path %}

<p class="blog-header__desc" style="margin-bottom: 1.5rem;">
  Working manuscripts on parameter-efficient fine-tuning geometry and certified Graph Transformer robustness, alongside an open-source technical monograph on AI drug discovery.
</p>

{% for post in site.publications reversed %}
  <div class="pub-card">
    {% include archive-single.html %}
    {% if post.bibtex %}
      <div class="pub-bibtex-wrap">
        <div class="pub-bibtex-actions">
          <button type="button" class="btn-editorial bibtex-toggle" aria-expanded="false">Show BibTeX</button>
          <button type="button" class="btn-editorial btn-editorial--ghost bibtex-copy" hidden>Copy BibTeX</button>
        </div>
        <pre class="pub-bibtex" hidden><code>{{ post.bibtex | strip | escape }}</code></pre>
      </div>
    {% endif %}
  </div>
{% endfor %}

<div class="featured-card">
  <div class="featured-card__eyebrow">Technical Book · 2026</div>
  <h3 class="featured-card__title">分子与算法：AI 药物研发全景（2026） / Molecules &amp; Algorithms</h3>
  <p>
    Open-source Quarto book covering target discovery, molecular representation and generation, ADMET, biologics, data flywheels, platform engineering, and global AI pharmaceutical regulation.
  </p>
  <div class="featured-card__links">
    <a href="https://zsjtiger.github.io/Molecules-and-Algorithms/">Online Edition</a>
    <a href="https://github.com/zsjtiger/Molecules-and-Algorithms">Source Repository</a>
  </div>
</div>
