---
layout: archive
title: "博客"
permalink: /zh/blog/
lang: zh
translation_url: /blog/
author_profile: true
---

{% include base_path %}
{% assign zh_posts = site.posts | where: "lang", "zh" %}

<div class="blog-header">
  <p class="blog-header__desc">
    围绕两条主线的技术长文与研究笔记：工程上聚焦 AWS EKS 医药多租户 SaaS、Agent 运行时与开源架构，研究上探讨大模型微调几何、图学习鲁棒性与 AI 制药底层逻辑。
  </p>

  {% assign all_tags_raw = "" %}
  {% for post in zh_posts %}
    {% for tag in post.tags %}
      {% assign all_tags_raw = all_tags_raw | append: tag | append: "," %}
    {% endfor %}
  {% endfor %}
  {% assign unique_tags = all_tags_raw | split: "," | uniq | sort %}

  <div class="blog-filters" role="group" aria-label="按标签筛选文章">
    <button type="button" class="filter-chip is-active" data-blog-filter="all" aria-pressed="true">全部 ({{ zh_posts.size }})</button>
    {% for tag in unique_tags %}
      {% if tag != "" %}
        <button type="button" class="filter-chip" data-blog-filter="{{ tag }}" aria-pressed="false">#{{ tag }}</button>
      {% endif %}
    {% endfor %}
  </div>
  <p id="blog-filter-status" class="blog-count">当前显示全部 {{ zh_posts.size }} 篇文章</p>
</div>

<div class="blog-list">
  {% for post in zh_posts %}
    {% assign tag_list_str = post.tags | join: " " %}
    <article class="blog-card" data-tags="{{ tag_list_str }}" itemscope itemtype="http://schema.org/BlogPosting">
      <div class="blog-card__meta">
        {% if post.series %}
          <span class="post-series">{{ post.series }}</span>
          <span aria-hidden="true">&middot;</span>
        {% endif %}
        <time datetime="{{ post.date | date_to_xmlschema }}" itemprop="datePublished">{{ post.date | date: "%Y-%m-%d" }}</time>
        {% if post.read_time %}
          <span aria-hidden="true">&middot;</span>
          <span>{% include read-time.html %}</span>
        {% endif %}
      </div>

      <h2 class="blog-card__title" itemprop="headline">
        <a href="{{ base_path }}{{ post.url }}" rel="permalink">{{ post.title }}</a>
      </h2>

      {% if post.excerpt %}
        <p class="blog-card__excerpt" itemprop="description">{{ post.excerpt | strip_html | truncate: 230 }}</p>
      {% endif %}

      <div class="blog-card__footer">
        <div class="blog-card__tags">
          {% for tag in post.tags %}
            <a href="{{ base_path }}/zh/tags/#{{ tag | slugify }}" class="tag-chip" data-filter-tag="{{ tag }}">#{{ tag }}</a>
          {% endfor %}
        </div>
        <a class="blog-card__readmore" href="{{ base_path }}{{ post.url }}">阅读全文 &rarr;</a>
      </div>
    </article>
  {% endfor %}
</div>
