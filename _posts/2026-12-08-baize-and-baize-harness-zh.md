---
title: "BaiZe 与 BaiZe Harness：从循环深度 Transformer 到严格分层的 Rust Agent 运行时"
date: 2026-12-08
permalink: /zh/posts/2026/12/baize-and-baize-harness/
lang: zh
translation_url: /posts/2026/12/baize-and-baize-harness/
series: "开源架构"
excerpt: "LLMBaize 两个开源项目的技术架构全景：以「深度即算力」为核心的循环深度语言模型 BaiZe（白泽），以及基于 Rust 核心、强依赖边界与 Schema 驱动多语言 SDK 的 Agent 运行时与改进框架 BaiZe Harness。"
tags:
  - llm-architecture
  - rust
  - agent-harness
  - systems
  - open-source
---

绝大多数开源模型仓库止步于几段训练脚本，而绝大多数 Agent 框架则把提示词拼接、工具执行、传输协议与评测逻辑拧成一团难以下手的面条代码。在 **LLMBaize** 组织下，我们将这两条技术线拆分为两个彼此独立又相互咬合的开源项目：

1. **[BaiZe（白泽）](https://github.com/LLMBaize/baize)**（MIT 协议，Python / PyTorch）：极简但架构完整的**循环深度 Transformer（Recurrent-Depth Transformer, RDT）**语言模型，实践「同一套权重循环 $T$ 圈，深度即算力」。
2. **[BaiZe Harness](https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk)**（Rust / Python / TypeScript）：具备**六层强依赖约束、统一 JSON-RPC 网关、Schema 驱动多语言 SDK 与独立自改进回路**的 Agent 运行时底座。

本文系统梳理这两个开源项目的核心机制、依赖边界与工程落地取舍。

## 1. BaiZe（白泽）：「深度即算力」的循环深度模型

传统 Decoder-only Transformer 将参数量与计算深度线性绑死：32 层深度就意味着 32 套互不共享的权重矩阵。**BaiZe** 采用三段式循环深度流水线（`Prelude × P → Recurrent Block × T 圈 → Coda × C`，默认 $P=2,\; T=8,\; C=2$），让同一组权重在循环块内迭代精炼隐状态：

```text
tokens → [Prelude × P] → [Recurrent Block × T 圈] → [Coda × C] → logits
                           ↑____________↓
```

每一圈循环更新公式为：

$$
h_{t+1} = A\,h_t + B\,e + \mathrm{Block}\big(\mathrm{RMSNorm}(h_t + e)\big) + \mathrm{LoRA}_t\big(\mathrm{RMSNorm}(h_t + e)\big),
$$

其中 $e$ 是 Prelude 层冻结输出的原始输入注入信号。为保证循环多圈时的数值稳定性与表达力，BaiZe 在循环块中集成了五项核心机制：

| 核心机制 | BaiZe 中的实现要点 | 解决的问题 |
| :--- | :--- | :--- |
| **LTI 稳定注入** | $$A = \exp\big(-\exp(\log d_t + \log A)\big)$$ | 从参数化构造上恒定保证谱半径 $$\rho(A) < 1$$，无需额外训练约束 |
| **固定输入注入 $e$** | 每圈将 Prelude 输出 $e$ 重新注入循环块 | 防止隐状态随循环次数增加而逐渐漂移失真 |
| **圈数正弦嵌入** | 对循环维度 $D/8$ 通道施加类 RoPE 编码 | 让同一套权重在不同深度步扮演不同计算角色 |
| **深度 LoRA** | 跨圈共享低秩矩阵 + 每圈独立缩放向量 | 为不同深度注入轻量特化调制；推理圈数超训练值时 clamp 到末圈以支持深度外推 |
| **ACT 早停机制** | 逐 token 预测停机概率并施加 ponder cost | 简单 token 提前结束循环，难题自适应分配更多计算步 |

### 注意力、批量化 MoE 与 v3 关键工程修复

在注意力层，BaiZe 同时支持 **GQA**（分组查询注意力 + per-head QK-Norm + 带因果 mask 的 SDPA）和 **MLA**（DeepSeek-V2 风格的多头潜变量注意力，缓存压缩隐变量而非完整 K/V，将 KV Cache 占用减少约 **44%**）。循环块 FFN 内部恒定采用 **MoE**（遵循 RDT 论文「宽度专家 × 深度圈数」假设），专家权重合并存储为 `[E, ...]` 张量，按真实专家 ID 排序后一次 `bmm` 算完所有专家，并支持 `moe_capacity_factor` 固定形状丢弃溢出 token，消除 GPU→CPU 同步。

<div class="callout callout--insight">
  <div class="callout__title">v3 修复的隐蔽陷阱：名义 8 圈实际只跑 2~3 圈</div>
  <p>如果由 HuggingFace 默认把 ACT 停机偏置初始化为 \(0\)（初始停机概率 \(p \approx 0.5\)）且训练一开始就打开 ACT，后半程循环几乎拿不到梯度——<strong>名义 8 圈模型实际只跑了 2~3 圈</strong>。BaiZe v3 将停机偏置默认值设为 \(-3\)，引入 ponder cost 惩罚并在末圈补齐剩余权重，同时默认前 10% 训练步数关闭 ACT（<code>--act_start_step</code>），确保所有深度圈数充分训练。</p>
</div>

在训练与评测工程链路上，BaiZe 在单张消费级 GPU 上即可跑通全流程：基于 `scripts/tokenize_corpus.py` 预分词生成的 `.bin` memmap 零拷贝数据、统一训练引擎 `baize/trainer.py`（支持 **AMP**、**DDP**、**FSDP2** `--fsdp 1`、激活重计算与 `torch.compile` 下精确续训采样器）、**SFT**、**DPO**（`scripts/dpo.py`）、标准评测（`ARC`、`MMLU`、`C-Eval`、`HellaSwag`、`GSM8K`）以及覆盖双卡 DDP/FSDP 一致性的 39 项测试。

## 2. BaiZe Harness：六层 Rust 核心与强制单向依赖

如果说 BaiZe 探索的是「单组权重通过循环深度能释放多少推理算力」，那么 **BaiZe Harness** 解决的就是「如何围绕大模型构建一套不会在迭代中腐化成一团乱麻的 Agent 运行时与自改进系统」。

整个 Rust Workspace 严格划分为引擎目录 `core/*` 与外部接口/改进层 `interfaces/*`，所有依赖关系只能**自上而下**单向指向，并由 CI 脚本 `scripts/check-deps` 强制门禁检查：

<figure class="tech-diagram">
  <svg viewBox="0 0 760 360" width="760" height="360" role="img" aria-label="BaiZe Harness 六层 Rust 依赖架构与 Schema 驱动多语言 SDK 生成流">
    <defs>
      <marker id="bh-zh-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
      </marker>
    </defs>

    <!-- Left: Strict Dependency Layers -->
    <rect x="12" y="12" width="424" height="336" rx="10" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="224" y="34" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="10.5" font-weight="600" fill="var(--global-base-color)">单向依赖架构（CI: scripts/check-deps 强制校验）</text>

    <!-- Layer 6 -->
    <rect x="26" y="48" width="116" height="34" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="84" y="69" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="10" font-weight="600" fill="var(--global-text-color)">cli (baize)</text>

    <rect x="152" y="48" width="270" height="34" rx="6" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.2" />
    <text x="287" y="69" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9.5" font-weight="600" fill="var(--accent-warm)">改进层 harnessing (surface · recursion · eval)</text>

    <!-- Layer 5 -->
    <rect x="26" y="92" width="396" height="34" rx="6" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.2" />
    <text x="224" y="113" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9.5" font-weight="600" fill="var(--global-base-color)">接口层 (interfaces): gateway · gateway-client · sdk · protocol</text>

    <!-- Layer 4 -->
    <rect x="26" y="136" width="396" height="34" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="224" y="157" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="10" fill="var(--global-text-color)">编排与循环层 (core): session · agent-loop</text>

    <!-- Layer 3 -->
    <rect x="26" y="180" width="396" height="34" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="224" y="201" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9.5" fill="var(--global-text-color)">能力层 (core): capability · context · policy · budget · tools</text>

    <!-- Layer 2 -->
    <rect x="26" y="224" width="396" height="44" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="224" y="242" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9.5" fill="var(--global-text-color)">基础层 (core): llm · llm-providers · event-log</text>
    <text x="224" y="258" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9.5" fill="var(--global-text-color-light)">workspace · sandbox (seccomp/SBPL) · redact · telemetry</text>

    <!-- Layer 1 -->
    <rect x="26" y="278" width="396" height="34" rx="6" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.3" />
    <text x="224" y="299" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="10" font-weight="600" fill="var(--global-base-color)">protocol（无任何 IO 依赖 · serde + schemars）</text>

    <text x="224" y="334" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="10.5" fill="var(--global-text-color-light)">core/* 严禁反向依赖 interfaces/* · harnessing 仅通过 SDK 运行 rollout</text>

    <!-- Right: Schema-First Codegen -->
    <rect x="450" y="12" width="298" height="336" rx="10" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="599" y="34" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="10.5" font-weight="600" fill="var(--global-base-color)">SCHEMA 驱动的多语言 SDK 生成</text>

    <rect x="470" y="52" width="258" height="38" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="599" y="75" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="10" font-weight="600" fill="var(--global-text-color)">baize-protocol（Rust 类型定义）</text>

    <line x1="599" y1="90" x2="599" y2="112" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bh-zh-arr)" />
    <text x="610" y="105" font-family="JetBrains Mono, monospace" font-size="8.5" fill="var(--global-base-color)">gen-schema</text>

    <rect x="470" y="116" width="258" height="42" rx="6" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.2" />
    <text x="599" y="135" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--global-base-color)">schema/gateway/gateway.schema.json</text>
    <text x="599" y="150" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="9.5" fill="var(--global-text-color-light)">提交入库 · CI 检查协议漂移</text>

    <line x1="599" y1="158" x2="599" y2="180" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bh-zh-arr)" />
    <text x="610" y="173" font-family="JetBrains Mono, monospace" font-size="8.5" fill="var(--global-base-color)">gen-python / gen-ts</text>

    <rect x="470" y="184" width="258" height="36" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="599" y="206" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9.5" fill="var(--global-text-color)">baize-sdk（Python · stdio JSON-RPC）</text>

    <rect x="470" y="228" width="258" height="36" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="599" y="250" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9.5" fill="var(--global-text-color)">@baize/sdk（Node.js · stdio JSON-RPC）</text>

    <rect x="470" y="272" width="258" height="36" rx="6" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.2" />
    <text x="599" y="294" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9.5" fill="var(--accent-warm)">@baize/client（Web UI · WebSocket）</text>

    <text x="599" y="334" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="10.5" fill="var(--global-text-color-light)">共用同一网关协议 · 杜绝多端逻辑分叉</text>
  </svg>
  <figcaption>图 1：BaiZe Harness 通过 CI 强约束单向依赖方向，并由单一 JSON Schema 驱动生成 Python、Node.js 与 Web 远程端类型定义。</figcaption>
</figure>

这套架构中有几条非常值得借鉴的硬性边界设计：

- **无 IO 的 `protocol` 根包与零服务端泄露：** `core/protocol` 只包含纯数据结构（事件、消息、工具 Schema，`serde + schemars`）；`gateway-protocol` 仅由其派生对外 JSON-RPC 类型，Python/TS SDK 和 Web UI 绝不引入网关服务端实现。
- **`gateway` 封装一切底层存储细节：** 只有顶层二进制 `cli`（`baize gateway` / `baize gen-schema` / `baize run`）允许依赖 `gateway`。`gateway` 自身只调用 `session` 与 `agent-loop` 的公共接口，严禁直接读取 `event-log` 或 `workspace`（连按序号事件回读也必须经 `session` 完成）。
- **单一协议、双路传输：** Python（`baize-sdk` + `baize-runtime`）与 Node.js（`@baize/sdk` + `typescript-runtime`）通过拉起 `baize gateway --listen stdio://` 走 JSON-RPC 通信，不各自重写一套内核；远程 Web UI（`@baize/client`）则通过 WebSocket 接入，叠加令牌鉴权、Origin 校验、断点事件续传与多客户端写操作串行 fanout。
- **OS 级沙箱与安全底座：** 基础层原生包含 Linux（命名空间 + `seccomp`）与 macOS（`sandbox-exec` + SBPL）进程隔离、三层权限与 `taint` 污点标记（`policy`）、脱敏管线（`redact`），以及预算/重复检测/深度上限保护（`budget`）。

## 3. 隔离的 `harnessing` 改进层与 `Propose–Probe–Compose`

Agent 自改进系统最容易犯的错误，是把评测基准逻辑耦合进运行循环，或者在改进过程里直接篡改引擎状态。BaiZe Harness 将所有自改进能力隔离在单一 crate `interfaces/harnessing` 中，并设立了两条铁律：

1. **只经 SDK 跑 Rollout：** `harnessing` 不依赖 `session` 或 `agent-loop`，它像外部用户一样通过 SDK 驱动完整会话。
2. **改进方法与评测隔离：** 在 `harnessing` 内部，`recursion`、`selection`、`ledger`、`library`、`prompts` 等改进方法模块均不可依赖 `eval` 模块（ADR-0026）；外部 Python `bench/`（适配 `jobbench`、`lab`、`workbuddy`、`opencode`、`codex` 等）也只能通过 `schema/bench/` 版本化 JSON 消息与 SDK 交互。

其内部围绕可编辑表面形成完整的演化闭环：
- **`surface`：** 负责 Agent 可编辑表面的读取、校验、写入与 diff 追踪；
- **`recursion` 与 `selection`：** 统筹并行或串行模式的 `Propose–Probe–Compose` 迭代，并对候选方案做匿名化盲选；
- **`ledger`：** 严格遵守预算恒等式 $$R = 4k,\; P = 3k$$ 控制搜索成本；
- **`library` 与 `eval`：** 维护按领域隔离的经验库，同时在评审打分中将执行失败明确记为 `None`（而非掩盖为 `0` 分）。

## 4. 三阶段渐进式交付路线

| 研发阶段 | 核心引擎（`core/*`） | 接口、网关、SDK 与改进层 | 测试、Schema 与脚本基建 |
| :--- | :--- | :--- | :--- |
| **第一阶段** | `protocol`、`event-log`、`llm` + 首个 provider、`tools` / `tools-builtin`（fs、shell）、`agent-loop`、`session`、本地 `workspace`、`config`、`test-support` | `cli`、`gateway` & `gateway-client`（仅 `stdio`）、`sdk`（Rust）、Python `baize-sdk`、TS `@baize/sdk` | 端到端 `tests/`、`examples/`、`schema/gateway`、`scripts/check-deps`、`gen-python` / `gen-ts`、CI |
| **第二阶段** | `policy`、`sandbox`（seccomp / SBPL）、`context`（提示词分段、缓存断点、压缩与记忆接口） | `gateway` 扩展 WebSocket、令牌/Origin 认证、事件续传、多客户端 fanout、`@baize/client`（`web/`） | `scripts/release` 多平台发布构建与 WebSocket 测试 |
| **第三阶段** | `capability`、`budget`、`redact`、`telemetry` | `interfaces/harnessing`（`surface`、`eval` 等模块），按需提供 PyO3 / napi-rs 进程内绑定 | `bench/`（`adapters/`、`substrates/`、`splits/`）与 `schema/bench/` |

从 **BaiZe（白泽）** 到 **BaiZe Harness**，两个项目共同体现了同一套极简工程信条：在模型权重内部通过循环深度换取计算复用，而在模型外部通过严格单向依赖、OS 沙箱与 Schema 契约守住系统边界的可验证性。
