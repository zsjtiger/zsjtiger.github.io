---
layout: archive
title: "个人简历"
permalink: /zh/cv/
lang: zh
translation_url: /cv/
author_profile: true
---

{% include base_path %}

<div class="cv-contact-bar">
  <a class="cv-contact-pill" href="mailto:zsjtiger@gmail.com"><i class="fas fa-fw fa-envelope" aria-hidden="true"></i> zsjtiger@gmail.com</a>
  <a class="cv-contact-pill contact-copy-link" href="#wechat" role="button" data-copy-text="zsjtiger88" title="点击复制"><i class="fab fa-fw fa-weixin" aria-hidden="true"></i> <span class="contact-copy-label">微信：zsjtiger88</span></a>
  <a class="cv-contact-pill" href="https://github.com/zsjtiger"><i class="fab fa-fw fa-github" aria-hidden="true"></i> github.com/zsjtiger</a>
</div>

## 教育背景

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">北京理工大学</span> <span class="cv-entry__role">— 工程管理硕士（MEM，管理与经济学院）</span></div>
    <span class="cv-entry__date">2024 – 2026</span>
  </div>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">北京大学</span> <span class="cv-entry__role">— 理学学士</span></div>
    <span class="cv-entry__date">2012 – 2016</span>
  </div>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">北京邮电大学</span> <span class="cv-entry__role">— 计算机软件工程工学学士</span></div>
    <span class="cv-entry__date">2007 – 2011</span>
  </div>
</div>

## 工作经历

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">CrossNow</span> <span class="cv-entry__role">— 创始人 &amp; CTO</span></div>
    <span class="cv-entry__date">2023.11 – 至今</span>
  </div>
  <ul>
    <li>基于 AWS EKS 从零设计并构建医药商业化多租户 SaaS 与 MaaS 平台</li>
    <li>落地 HCP 医生画像、SFE 销售效能模块、PostgreSQL Schema 隔离多租户架构及 IRSA 安全边界</li>
    <li>设计与实现 MCP 协议服务端集成、基于 Pydantic AI 的拜访管理智能体与自动化 PPT 生成智能体</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Veeva Systems</span> <span class="cv-entry__role">— 主任软件工程师（Principal Software Engineer）</span></div>
    <span class="cv-entry__date">2019.04 – 2024.01</span>
  </div>
  <ul>
    <li>从 0 到 1 设计并搭建 <a href="https://www.veeva.com/cn/product/veeva-china-ai/"><em>China CRM Suite</em></a> 的 AWS SaaS 基础设施，涵盖 Amazon EKS 多租户管理和高可用架构</li>
    <li>设计基于 Jenkins 的自动化发布平台</li>
    <li>参与平台基础能力及部分 AI 功能的设计与开发，并协助 QA 开展产品性能测试</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Veeva Systems</span> <span class="cv-entry__role">— 高级软件工程师（Senior Software Engineer）</span></div>
    <span class="cv-entry__date">2016.05 – 2019.04</span>
  </div>
  <ul>
    <li>参与医药 CRM SaaS 核心业务链路与高并发企业级平台扩展性研发</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Servier（施维雅）</span> <span class="cv-entry__role">— 高级软件开发工程师</span></div>
    <span class="cv-entry__date">2014.03 – 2016.05</span>
  </div>
  <ul>
    <li>负责商业团队 SFE 与 CRM 系统设计与研发</li>
    <li>构建医生问卷分级处理流水线与辖区（Territory）维护工具</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org">Pfizer（辉瑞，外包顾问）</span> <span class="cv-entry__role">— 软件工程师</span></div>
    <span class="cv-entry__date">2010.08 – 2014.03</span>
  </div>
  <ul>
    <li>主导覆盖产品、医院、药房与经销商的主数据管理（MDM）系统性能优化</li>
    <li>开发条码（Barcode）与分销流向（DCS）数据采集及商业报表系统</li>
  </ul>
</div>

## 技术能力

<div class="skills-grid">
  <div class="skill-group">
    <div class="skill-group__label">机器学习与推理</div>
    <div class="skill-group__items">PyTorch, torchtitan (HSDP), vLLM, SGLang, llama-server, AWQ, GPTQ</div>
  </div>
  <div class="skill-group">
    <div class="skill-group__label">智能体与系统</div>
    <div class="skill-group__items">MCP (Model Context Protocol), Pydantic AI, PostgreSQL 多租户隔离, Alembic</div>
  </div>
  <div class="skill-group">
    <div class="skill-group__label">云基础设施</div>
    <div class="skill-group__items">AWS EKS, Route53, IAM/IRSA, Kubernetes, Docker, CUDA</div>
  </div>
  <div class="skill-group">
    <div class="skill-group__label">编程语言与前端</div>
    <div class="skill-group__items">Python, SQL, TypeScript, JavaScript, React, C++, Rust</div>
  </div>
</div>

## 开源项目与技术专著

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org"><a href="https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk">BaiZe Harness</a></span> <span class="cv-entry__role">— 分层 Rust Agent 运行时、统一网关与改进框架</span></div>
    <span class="cv-entry__date">2026.12</span>
  </div>
  <ul>
    <li>六层严格单向依赖 Rust Workspace，将引擎核心 <code>core/*</code> 与接口改进层 <code>interfaces/*</code> 解耦，并由 CI 强制检查依赖方向与协议漂移</li>
    <li>基于 <code>baize gen-schema</code> 驱动 Python（<code>baize-sdk</code>）、TypeScript（<code>@baize/sdk</code>）和 WebSocket 客户端（<code>@baize/client</code>）代码生成，内置进程沙箱与 <code>Propose–Probe–Compose</code> 自改进循环</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org"><a href="https://zsjtiger.github.io/Molecules-and-Algorithms/">分子与算法：AI 药物研发全景（2026）</a></span></div>
    <span class="cv-entry__date">2026.11</span>
  </div>
  <ul>
    <li>全书 31 章 7 篇及 3 个附录，110 张自绘矢量插图与 269 条参考文献（<a href="https://github.com/zsjtiger/Molecules-and-Algorithms">GitHub 源码</a>）</li>
  </ul>
</div>

<div class="cv-entry">
  <div class="cv-entry__head">
    <div><span class="cv-entry__org"><a href="https://github.com/LLMBaize/baize">BaiZe（白泽）</a></span> <span class="cv-entry__role">— 极简循环深度 Transformer（RDT）</span></div>
    <span class="cv-entry__date">2026.10</span>
  </div>
  <ul>
    <li>基于 PyTorch 的 <code>Prelude &times; P &rarr; 循环 MoE 块 &times; T &rarr; Coda &times; C</code> 架构，包含 LTI 稳定注入、深度 LoRA、ACT 早停、GQA/MLA（减少约 44% KV Cache）、memmap 预训练、FSDP2、SFT/DPO 及 39 项测试（MIT 协议）</li>
  </ul>
</div>

## 在审论文

{% for post in site.publications reversed %}
  {% include archive-single-cv.html %}
{% endfor %}

## 学术与技术演讲

{% for post in site.talks reversed %}
  {% include archive-single-talk-cv.html %}
{% endfor %}
