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
    工作之外，我专注于大模型参数高效微调的优化几何理论与图 Transformer 的可认证鲁棒性研究，同时在北京理工大学管理与经济学院攻读工程管理硕士（MEM）。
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
  {% for post in zh_posts limit:3 %}
    <div class="latest-post-row">
      <span class="latest-post-row__date">{{ post.date | date: "%Y-%m-%d" }}</span>
      <a class="latest-post-row__title" href="{{ base_path }}{{ post.url }}">{{ post.title }}</a>
      <span class="latest-post-row__meta">{% if post.series %}{{ post.series }}{% endif %}</span>
    </div>
  {% endfor %}
</div>

<p><a href="{{ base_path }}/zh/blog/">浏览全部中文文章 &rarr;</a></p>

<h2>代表成果与在审论文</h2>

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
    <span class="news-item__date">2026.11</span>
    <span class="news-item__text">发布开源 Quarto 技术专著 <a href="https://github.com/zsjtiger/Molecules-and-Algorithms">《分子与算法：AI 药物研发全景（2026）》</a></span>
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
</div>
