---
layout: archive
title: "论文与专著"
permalink: /zh/publications/
lang: zh
translation_url: /publications/
author_profile: true
---

{% include base_path %}

<p class="blog-header__desc" style="margin-bottom: 1.5rem;">
  近期关于参数高效微调几何与图 Transformer 认证鲁棒性的在审研究论文，以及关于 AI 药物研发的开源技术专著。
</p>

{% assign p_inv = site.publications | where: "permalink", "/publication/2026-invariant-subspace" | first %}
{% assign p_gt = site.publications | where: "permalink", "/publication/2026-gtcert" | first %}
{% assign p_act = site.publications | where: "permalink", "/publication/2026-actalign-lora" | first %}

<div class="pub-card">
  <div class="list__item">
    <article class="archive__item">
      <h2 class="archive__item-title">
        <a href="{{ base_path }}/publication/2026-invariant-subspace">Fine-tuning Dynamics of Pretrained MLPs: An Invariant Subspace and Support-Gain Decomposition</a>
      </h2>
      <p class="pub-venue-line">
        <span class="status-badge">审稿中</span>
        <span class="pub-venue-name">ICLR 2027</span>
        <span class="pub-year">&middot; 2026</span>
      </p>
      <div class="archive__item-excerpt">
        <p>通过不变子空间框架与支撑–增益（Support–Gain）分解，刻画预训练 MLP 在微调过程中的动力学演化规律，为低秩微调为何在实践中有效提供理论依据。</p>
      </div>
      <p class="pub-links-line"><span class="pub-citation">{{ p_inv.citation }}</span></p>
    </article>
  </div>
  {% if p_inv.bibtex %}
    <div class="pub-bibtex-wrap">
      <div class="pub-bibtex-actions">
        <button type="button" class="btn-editorial bibtex-toggle" aria-expanded="false">显示 BibTeX</button>
        <button type="button" class="btn-editorial btn-editorial--ghost bibtex-copy" hidden>复制 BibTeX</button>
      </div>
      <pre class="pub-bibtex" hidden><code>{{ p_inv.bibtex | strip | escape }}</code></pre>
    </div>
  {% endif %}
</div>

<div class="pub-card">
  <div class="list__item">
    <article class="archive__item">
      <h2 class="archive__item-title">
        <a href="{{ base_path }}/publication/2026-gtcert">GTCert: Robustness Analysis for Graph Transformers via Attention-Mask Randomized Smoothing</a>
      </h2>
      <p class="pub-venue-line">
        <span class="status-badge">审稿中</span>
        <span class="pub-venue-name">ICLR 2027</span>
        <span class="pub-year">&middot; 2026</span>
      </p>
      <div class="archive__item-excerpt">
        <p>提出针对图 Transformer 的认证鲁棒性分析框架 GTCert，利用注意力掩码随机平滑在图结构离散微扰下导出可证明的鲁棒半径保证。</p>
      </div>
      <p class="pub-links-line"><span class="pub-citation">{{ p_gt.citation }}</span></p>
    </article>
  </div>
  {% if p_gt.bibtex %}
    <div class="pub-bibtex-wrap">
      <div class="pub-bibtex-actions">
        <button type="button" class="btn-editorial bibtex-toggle" aria-expanded="false">显示 BibTeX</button>
        <button type="button" class="btn-editorial btn-editorial--ghost bibtex-copy" hidden>复制 BibTeX</button>
      </div>
      <pre class="pub-bibtex" hidden><code>{{ p_gt.bibtex | strip | escape }}</code></pre>
    </div>
  {% endif %}
</div>

<div class="pub-card">
  <div class="list__item">
    <article class="archive__item">
      <h2 class="archive__item-title">
        <a href="{{ base_path }}/publication/2026-actalign-lora">ActAlign-LoRA: Cross-Block Write-Coupling as Geometric Constraint for LoRA Subspaces</a>
      </h2>
      <p class="pub-venue-line">
        <span class="status-badge">审稿中</span>
        <span class="pub-venue-name">NeurIPS 2026</span>
        <span class="pub-year">&middot; 2026</span>
      </p>
      <div class="archive__item-excerpt">
        <p>将跨层写入耦合（Cross-Block Write-Coupling）形式化为 LoRA 适配器子空间的几何约束，抑制残差流中的跨层子空间漂移并提升微调稳定性。</p>
      </div>
      <p class="pub-links-line"><span class="pub-citation">{{ p_act.citation }}</span></p>
    </article>
  </div>
  {% if p_act.bibtex %}
    <div class="pub-bibtex-wrap">
      <div class="pub-bibtex-actions">
        <button type="button" class="btn-editorial bibtex-toggle" aria-expanded="false">显示 BibTeX</button>
        <button type="button" class="btn-editorial btn-editorial--ghost bibtex-copy" hidden>复制 BibTeX</button>
      </div>
      <pre class="pub-bibtex" hidden><code>{{ p_act.bibtex | strip | escape }}</code></pre>
    </div>
  {% endif %}
</div>

<div class="featured-card">
  <div class="featured-card__eyebrow">开源技术专著 · 2026 年 11 月</div>
  <h3 class="featured-card__title">分子与算法：AI 药物研发全景（2026）</h3>
  <p>
    全书 31 章 7 篇及 3 个附录，包含 110 张自绘矢量图与 269 条参考文献，覆盖靶点发现、分子表征与生成、ADMET、大分子设计、数据飞轮、工程工具链与全球医药 AI 监管体系。
  </p>
  <div class="featured-card__links">
    <a href="https://zsjtiger.github.io/Molecules-and-Algorithms/">在线阅读</a>
    <a href="https://github.com/zsjtiger/Molecules-and-Algorithms">GitHub 仓库</a>
  </div>
</div>
