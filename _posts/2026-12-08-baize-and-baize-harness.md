---
title: "BaiZe & BaiZe Harness: From Recurrent-Depth Transformers to a Layered Rust Agent Runtime"
date: 2026-12-08
permalink: /posts/2026/12/baize-and-baize-harness/
lang: en
translation_url: /zh/posts/2026/12/baize-and-baize-harness/
series: "Open-Source Architecture"
excerpt: "A technical tour of two open-source LLMBaize projects: BaiZe, an architecturally complete Recurrent-Depth Transformer in PyTorch, and BaiZe Harness, a strictly layered Rust-core agent runtime, multi-language SDK, and self-improvement harness."
tags:
  - llm-architecture
  - rust
  - agent-harness
  - systems
  - open-source
---

Most model repositories stop at training scripts, and most agent repositories tangle prompt strings, tool execution, transport code, and evaluation harnesses into a single mutable script. Across the **LLMBaize** organization, we separated those two concerns into two open-source systems built with opposite yet complementary design philosophies:

1. **[BaiZe（白泽）](https://github.com/LLMBaize/baize)** (MIT, Python / PyTorch): A minimal yet architecturally complete **Recurrent-Depth Transformer (RDT)** language model built around the thesis *"same weights, looped $T$ times — depth is compute."*
2. **[BaiZe Harness](https://github.com/LLMBaize/baize-harness/tree/claude/phase-one-sdk)** (Rust / Python / TypeScript): A strictly layered, CI-enforced **agent runtime, JSON-RPC gateway, schema-generated multi-language SDK, and self-improvement harnessing stack**.

This post summarizes the core architecture, mathematical mechanics, and engineering trade-offs of both projects.

## 1. BaiZe: Recurrent-Depth Transformer ("Depth Is Compute")

Standard decoder-only Transformers tie model parameters linearly to sequential compute depth: 32 layers means 32 distinct sets of weights. **BaiZe** adopts a three-stage Recurrent-Depth Transformer (`Prelude × P → Recurrent Block × T → Coda × C`) where a single weight-tied MoE block executes iteratively for $T$ loops (default $P=2,\; T=8,\; C=2$):

<figure class="tech-diagram">
  <svg viewBox="0 0 760 332" width="760" height="332" role="img" aria-label="BaiZe Recurrent-Depth Transformer architecture with Prelude, Recurrent Block, Depth LoRA, LTI update, ACT halting, and Coda">
    <defs>
      <marker id="bz-en-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
      </marker>
      <marker id="bz-en-arr-w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
      </marker>
    </defs>

    <!-- Frozen Input Rail e -->
    <path d="M 72 94 L 72 28 L 196 28 L 196 84" fill="none" stroke="var(--accent-warm)" stroke-width="1.5" marker-end="url(#bz-en-arr-w)" />
    <text x="72" y="18" text-anchor="start" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--accent-warm)">Frozen input e (re-injected every loop to prevent drift)</text>

    <!-- Left Input Stage -->
    <rect x="14" y="94" width="116" height="124" rx="8" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="72" y="113" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--global-base-color)">INPUT STAGE</text>
    <rect x="24" y="124" width="96" height="30" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="72" y="143" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="var(--global-text-color)">Tokens → Emb</text>
    <line x1="72" y1="154" x2="72" y2="169" stroke="var(--global-base-color)" stroke-width="1.4" marker-end="url(#bz-en-arr)" />
    <rect x="24" y="171" width="96" height="34" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="72" y="186" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--global-text-color)">Prelude × P</text>
    <text x="72" y="198" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">P = 2</text>

    <!-- Initial Arrow -->
    <line x1="130" y1="156" x2="160" y2="156" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bz-en-arr)" />
    <text x="145" y="148" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">h<tspan font-size="6.2" dy="1.8">0</tspan></text>

    <!-- Center Recurrent Block -->
    <rect x="162" y="54" width="434" height="202" rx="10" fill="var(--surface-subtle)" stroke="var(--global-base-color)" stroke-width="1.5" />
    <text x="379" y="74" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.2" font-weight="600" fill="var(--global-base-color)">RECURRENT BLOCK × T LOOPS (T = 8 · WEIGHT-TIED)</text>

    <!-- Row 1: Norm + Loop Emb -->
    <rect x="178" y="86" width="402" height="36" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="379" y="108" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color)">RMSNorm(h<tspan font-size="7" dy="2">t</tspan><tspan dy="-2"> + e)  +  Loop Sinusoidal Embedding (D/8)</tspan></text>

    <!-- Arrows Row 1 -> Row 2 -->
    <line x1="296" y1="122" x2="296" y2="134" stroke="var(--global-base-color)" stroke-width="1.4" marker-end="url(#bz-en-arr)" />
    <line x1="504" y1="122" x2="504" y2="134" stroke="var(--accent-warm)" stroke-width="1.4" marker-end="url(#bz-en-arr-w)" />

    <!-- Row 2 Left: Attention -> MoE -->
    <rect x="178" y="136" width="236" height="46" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="296" y="155" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--global-text-color)">GQA / MLA  →  Batched MoE</text>
    <text x="296" y="172" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.4" fill="var(--global-text-color-light)">QK-Norm · MLA -44% KV · [E, ...] bmm</text>

    <!-- Row 2 Right: Depth LoRA -->
    <rect x="428" y="136" width="152" height="46" rx="6" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.2" />
    <text x="504" y="155" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--accent-warm)">Depth LoRA<tspan font-size="7" dy="2">t</tspan></text>
    <text x="504" y="172" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.4" fill="var(--global-text-color-light)">Shared UV + per-loop scale</text>

    <!-- Arrows Row 2 -> Row 3 -->
    <line x1="296" y1="182" x2="296" y2="194" stroke="var(--global-base-color)" stroke-width="1.4" marker-end="url(#bz-en-arr)" />
    <path d="M 504 182 L 504 189 L 414 189 L 414 194" fill="none" stroke="var(--accent-warm)" stroke-width="1.4" marker-end="url(#bz-en-arr-w)" />

    <!-- Row 3 Left: LTI Update -->
    <rect x="178" y="196" width="254" height="46" rx="6" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.3" />
    <text x="305" y="215" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.8" font-weight="600" fill="var(--global-base-color)">LTI: h<tspan font-size="6.5" dy="2">t+1</tspan><tspan dy="-2"> = A·h</tspan><tspan font-size="6.5" dy="2">t</tspan><tspan dy="-2"> + B·e + Block + LoRA</tspan><tspan font-size="6.5" dy="2">t</tspan></text>
    <text x="305" y="232" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">A = exp(-exp(log d<tspan font-size="6.2" dy="1.8">t</tspan><tspan dy="-1.8"> + log A)), ρ(A) &lt; 1</tspan></text>

    <!-- Arrow LTI -> ACT -->
    <line x1="432" y1="219" x2="444" y2="219" stroke="var(--accent-warm)" stroke-width="1.4" marker-end="url(#bz-en-arr-w)" />

    <!-- Row 3 Right: ACT Halting Gate -->
    <rect x="446" y="196" width="134" height="46" rx="6" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.2" />
    <text x="513" y="215" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.2" font-weight="600" fill="var(--accent-warm)">ACT Halting Gate</text>
    <text x="513" y="232" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.4" fill="var(--global-text-color-light)">bias = -3 · ponder cost</text>

    <!-- Bottom Recurrent Loop -->
    <path d="M 513 242 L 513 272 L 206 272 L 206 258" fill="none" stroke="var(--accent-warm)" stroke-width="1.5" marker-end="url(#bz-en-arr-w)" />
    <text x="360" y="287" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" fill="var(--accent-warm)">Not halted (t &lt; T): feed h<tspan font-size="6.8" dy="2">t+1</tspan><tspan dy="-2"> back to next loop</tspan></text>

    <!-- Right Exit Arrow -->
    <line x1="596" y1="156" x2="624" y2="156" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bz-en-arr)" />
    <text x="610" y="148" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">t=T</text>

    <!-- Right Output Stage -->
    <rect x="626" y="94" width="120" height="124" rx="8" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="686" y="113" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--global-base-color)">OUTPUT STAGE</text>
    <rect x="636" y="124" width="100" height="34" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="686" y="139" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--global-text-color)">Coda × C</text>
    <text x="686" y="151" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">C = 2</text>
    <line x1="686" y1="158" x2="686" y2="171" stroke="var(--global-base-color)" stroke-width="1.4" marker-end="url(#bz-en-arr)" />
    <rect x="636" y="173" width="100" height="30" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="686" y="192" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.8" fill="var(--global-text-color)">LM Head → Logits</text>

    <!-- Bottom Engineering Stack Strip -->
    <rect x="14" y="302" width="732" height="22" rx="5" fill="var(--surface-subtle)" stroke="var(--global-border-color)" />
    <text x="380" y="317" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.8" fill="var(--global-text-color-light)">Engineering Stack: Memmap .bin · AMP / DDP / FSDP2 · SFT + DPO · ARC / MMLU / C-Eval / GSM8K · 39 Tests</text>
  </svg>
  <figcaption>Figure 1: BaiZe Recurrent-Depth Transformer (RDT) execution flow—re-injecting the Prelude representation <em>e</em> alongside LTI state updates, Depth LoRA modulation, batched MoE, and ACT early halting.</figcaption>
</figure>

At each recurrent iteration $t$, the hidden state evolves according to:

$$
h_{t+1} = A\,h_t + B\,e + \mathrm{Block}\big(\mathrm{RMSNorm}(h_t + e)\big) + \mathrm{LoRA}_t\big(\mathrm{RMSNorm}(h_t + e)\big),
$$

where $e$ is the frozen output from the Prelude layers. Four mechanisms keep recurrent depth stable, expressive, and adaptive:

| Mechanism | Implementation in BaiZe | Purpose |
| :--- | :--- | :--- |
| **LTI Stable Injection** | $$A = \exp\big(-\exp(\log d_t + \log A)\big)$$ | Parameterization guarantees spectral radius $$\rho(A) < 1$$ without ad-hoc constraints |
| **Frozen Input Injection $e$** | Re-injected into every recurrent step alongside $h_t$ | Prevents hidden-state drift across many loops |
| **Loop-Index Sinusoidal Embedding** | RoPE-style encoding on $D/8$ recurrent channels | Lets identical weights specialize across depth steps |
| **Depth LoRA** | Shared low-rank matrices with a per-loop scale vector | Adds loop-specific modulation; clamps to final loop when extrapolating $T$ at inference |
| **ACT Early Stopping** | Per-token halting probability + ponder cost | Easy tokens exit early while harder tokens burn deeper loops |

### Attention, Batched MoE & the v3 Engineering Fixes

Inside the block, BaiZe supports both **GQA** (grouped-query attention with per-head QK-Norm and masked SDPA) and **MLA** (DeepSeek-V2-style Multi-Head Latent Attention, caching compressed latents instead of full K/V to cut KV cache memory by roughly **44%**). The Recurrent Block uses **Mixture-of-Experts** (`[E, ...]` merged tensors computed via batched `bmm` after sorting by true expert ID, with optional capacity-factor dropping to avoid GPU→CPU synchronization).

<div class="callout callout--insight">
  <div class="callout__title">The ACT Collapse Bug Caught in v3</div>
  <p>When HuggingFace default-initialized the ACT halting bias to \(0\) (\(p \approx 0.5\)) and ACT ran from step 0, late loops starved of gradients—turning a nominal 8-loop RDT into an effective 2–3 loop model. BaiZe v3 sets the halting bias default to \(-3\), adds an explicit ponder cost, tops up residual probability on the final loop, and disables ACT for the first 10% of training steps (<code>--act_start_step</code>) so every depth step gets trained.</p>
</div>

Beyond model math, BaiZe ships a full single-GPU-capable engineering pipeline: zero-copy memmap pre-tokenization (`scripts/tokenize_corpus.py` → `.bin`), a unified `baize/trainer.py` loop supporting **AMP**, **DDP**, **FSDP2** (`--fsdp 1`), activation checkpointing, exact mid-epoch resumable samplers (verified under `torch.compile`), **SFT**, **DPO** (`scripts/dpo.py`), standard benchmarks (`ARC`, `MMLU`, `C-Eval`, `HellaSwag`, `GSM8K`), and 39 unit/two-process DDP/FSDP tests.

## 2. BaiZe Harness: Six-Tier Rust Core & Dependency Discipline

If BaiZe explores *"how much reasoning can live inside one recurrent block,"* **BaiZe Harness** asks *"how do you build an agent runtime and self-improvement harness that never collapses into spaghetti dependencies?"*

The Rust workspace separates crates strictly into `core/*` (the engine) and `interfaces/*` (external programs and the improvement layer), with dependency direction enforced automatically in CI by `scripts/check-deps`:

<figure class="tech-diagram">
  <svg viewBox="0 0 760 360" width="760" height="360" role="img" aria-label="BaiZe Harness six-tier Rust architecture and schema-first multi-language SDK pipeline">
    <defs>
      <marker id="bh-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
      </marker>
      <marker id="bh-arr-warm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
      </marker>
    </defs>

    <!-- Left: Strict Dependency Layers -->
    <rect x="12" y="12" width="424" height="336" rx="10" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="224" y="34" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="var(--global-base-color)">TOP-DOWN DEPENDENCY DAG (CI: scripts/check-deps)</text>

    <!-- Layer 6: App & Harnessing -->
    <rect x="26" y="48" width="120" height="34" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="86" y="69" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" fill="var(--global-text-color)">cli (baize)</text>

    <rect x="156" y="48" width="266" height="34" rx="6" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.2" />
    <text x="289" y="69" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--accent-warm)">harnessing (surface · recursion · eval)</text>

    <!-- Layer 5: Interfaces -->
    <rect x="26" y="92" width="396" height="34" rx="6" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.2" />
    <text x="224" y="113" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" fill="var(--global-base-color)">INTERFACES: gateway · gateway-client · sdk · gateway-protocol</text>

    <!-- Layer 4: Orchestration -->
    <rect x="26" y="136" width="396" height="34" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="224" y="157" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="var(--global-text-color)">ORCHESTRATION (core): session · agent-loop</text>

    <!-- Layer 3: Capabilities -->
    <rect x="26" y="180" width="396" height="34" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="224" y="201" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color)">CAPABILITY (core): capability · context · policy · budget · tools</text>

    <!-- Layer 2: Foundation -->
    <rect x="26" y="224" width="396" height="44" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="224" y="242" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color)">FOUNDATION (core): llm · llm-providers · event-log</text>
    <text x="224" y="258" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color-light)">workspace · sandbox (seccomp/SBPL) · redact · telemetry</text>

    <!-- Layer 1: Protocol -->
    <rect x="26" y="278" width="396" height="34" rx="6" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.3" />
    <text x="224" y="299" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" fill="var(--global-base-color)">protocol (Zero-IO · serde + schemars)</text>

    <text x="224" y="334" text-anchor="middle" font-family="Inter, sans-serif" font-size="10.5" fill="var(--global-text-color-light)">core/* never imports interfaces/* · harnessing runs only via SDK</text>

    <!-- Right: Schema-First Codegen & Transport -->
    <rect x="450" y="12" width="298" height="336" rx="10" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="599" y="34" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="var(--global-base-color)">SCHEMA-FIRST SDK &amp; TRANSPORT</text>

    <rect x="470" y="52" width="258" height="38" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="599" y="75" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" fill="var(--global-text-color)">baize-protocol (Rust types)</text>

    <line x1="599" y1="90" x2="599" y2="112" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bh-arr)" />
    <text x="610" y="105" font-family="JetBrains Mono, monospace" font-size="8.5" fill="var(--global-base-color)">gen-schema</text>

    <rect x="470" y="116" width="258" height="42" rx="6" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.2" />
    <text x="599" y="135" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--global-base-color)">schema/gateway/gateway.schema.json</text>
    <text x="599" y="150" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" fill="var(--global-text-color-light)">Committed + drift-checked in CI</text>

    <line x1="599" y1="158" x2="599" y2="180" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bh-arr)" />
    <text x="610" y="173" font-family="JetBrains Mono, monospace" font-size="8.5" fill="var(--global-base-color)">gen-python / gen-ts</text>

    <rect x="470" y="184" width="258" height="36" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="599" y="206" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color)">baize-sdk (Python · stdio JSON-RPC)</text>

    <rect x="470" y="228" width="258" height="36" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="599" y="250" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color)">@baize/sdk (Node.js · stdio JSON-RPC)</text>

    <rect x="470" y="272" width="258" height="36" rx="6" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.2" />
    <text x="599" y="294" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--accent-warm)">@baize/client (Web UI · WebSocket)</text>

    <text x="599" y="334" text-anchor="middle" font-family="Inter, sans-serif" font-size="10.5" fill="var(--global-text-color-light)">Shared gateway protocol · zero logic forks</text>
  </svg>
  <figcaption>Figure 2: BaiZe Harness enforces a strict downward dependency DAG in CI and generates Python, Node.js, and Web client types from a single versioned gateway JSON Schema.</figcaption>
</figure>

Several architectural invariants separate BaiZe Harness from ad-hoc agent toolkits:

- **Zero-IO `protocol` at the root:** `core/protocol` holds pure `serde + schemars` types (events, messages, tool schemas) with no IO dependencies. `gateway-protocol` derives public JSON-RPC schemas so SDKs and Web UIs never import server internals.
- **Strict encapsulation at `gateway`:** Only `cli` (`baize gateway`, `baize gen-schema`, `baize run`) may depend on `gateway`. Meanwhile, `gateway` itself communicates only through the public interfaces of `session` and `agent-loop`—never reaching directly into `event-log` or `workspace` (even sequence-indexed replay reads go through `session`).
- **One protocol, two transports:** Python (`baize-sdk` + `baize-runtime`) and Node.js (`@baize/sdk` + `typescript-runtime`) spawn `baize gateway --listen stdio://` over JSON-RPC, while `@baize/client` connects remotely over WebSocket with local/account token auth, Origin checks, event-log replay sync, and serialized write fanout.
- **OS-level execution safety:** The foundation and capability tiers explicitly isolate untrusted tool runs via Linux namespaces/`seccomp` and macOS `sandbox-exec` (SBPL), three-tier permission policies with taint tracking, redaction pipelines (`redact`), and hard loop/cost budgets (`budget`).

## 3. Isolated `harnessing` & Self-Improvement Loop

Agent self-improvement loops easily leak benchmark signals into prompts or quietly corrupt runtime internals. BaiZe Harness isolates all improvement logic inside a single crate, `interfaces/harnessing`, governed by two strict boundaries:

1. **SDK-only rollout boundary:** `harnessing` has zero dependency on `session` or `agent-loop`; it executes every rollout strictly through the public SDK just like an external caller.
2. **Eval separation boundary:** Inside `harnessing`, method modules (`recursion`, `selection`, `ledger`, `library`, `prompts`) cannot depend on `eval` (`ADR-0026`), and the Python `bench/` suite (wrapping `jobbench`, `lab`, `workbuddy`, `opencode`, `codex`) interacts only via versioned JSON messages in `schema/bench/`.

<figure class="tech-diagram">
  <svg viewBox="0 0 760 286" width="760" height="286" role="img" aria-label="BaiZe Harness isolated harnessing self-improvement loop, SDK-only rollout boundary, and ADR-0026 eval separation">
    <defs>
      <marker id="hr-en-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
      </marker>
      <marker id="hr-en-arr-w" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
      </marker>
    </defs>

    <!-- Left Panel: Method Modules -->
    <rect x="12" y="14" width="314" height="258" rx="10" fill="var(--surface-subtle)" stroke="var(--accent-warm)" stroke-width="1.3" />
    <text x="169" y="35" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.8" font-weight="600" fill="var(--accent-warm)">interfaces/harnessing (METHOD MODULES)</text>

    <rect x="26" y="46" width="286" height="40" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="169" y="62" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="var(--global-text-color)">surface</text>
    <text x="169" y="77" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">read · validate · write · diff editable surfaces</text>

    <line x1="169" y1="86" x2="169" y2="98" stroke="var(--accent-warm)" stroke-width="1.4" marker-end="url(#hr-en-arr-w)" />

    <rect x="26" y="100" width="286" height="44" rx="6" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.2" />
    <text x="169" y="118" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" fill="var(--accent-warm)">recursion: Propose → Probe → Compose</text>
    <text x="169" y="134" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">parallel &amp; sequential · prompts templates</text>

    <line x1="169" y1="144" x2="169" y2="156" stroke="var(--accent-warm)" stroke-width="1.4" marker-end="url(#hr-en-arr-w)" />

    <rect x="26" y="158" width="137" height="42" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="94.5" y="175" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" fill="var(--global-text-color)">selection</text>
    <text x="94.5" y="190" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">anonymize · blind</text>

    <rect x="175" y="158" width="137" height="42" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="243.5" y="175" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" fill="var(--global-text-color)">ledger</text>
    <text x="243.5" y="190" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">R = 4k · P = 3k</text>

    <rect x="26" y="210" width="286" height="36" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="169" y="225" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" fill="var(--global-text-color)">library</text>
    <text x="169" y="239" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">domain-isolated experience memory</text>

    <text x="169" y="262" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.8" fill="var(--global-text-color-light)">No dep on eval, session, or agent-loop</text>

    <!-- Center Panel: SDK-Only Rollout -->
    <rect x="350" y="14" width="168" height="258" rx="10" fill="var(--surface-subtle)" stroke="var(--global-base-color)" stroke-width="1.3" />
    <text x="434" y="35" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.6" font-weight="600" fill="var(--global-base-color)">SDK-ONLY ROLLOUT</text>

    <rect x="364" y="54" width="140" height="44" rx="6" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.2" />
    <text x="434" y="73" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.8" font-weight="600" fill="var(--global-base-color)">baize-sdk / Rust sdk</text>
    <text x="434" y="88" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.4" fill="var(--global-text-color-light)">Public contract only</text>

    <line x1="434" y1="98" x2="434" y2="116" stroke="var(--global-base-color)" stroke-width="1.4" marker-end="url(#hr-en-arr)" />

    <rect x="364" y="118" width="140" height="48" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="434" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.2" font-weight="600" fill="var(--global-text-color)">gateway</text>
    <text x="434" y="154" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.4" fill="var(--global-text-color-light)">stdio · WebSocket</text>

    <line x1="434" y1="166" x2="434" y2="184" stroke="var(--global-base-color)" stroke-width="1.4" marker-end="url(#hr-en-arr)" />

    <rect x="364" y="186" width="140" height="60" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="434" y="204" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" fill="var(--global-text-color)">core/* runtime</text>
    <text x="434" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">session · agent-loop</text>
    <text x="434" y="235" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" fill="var(--global-text-color-light)">sandbox · policy · tools</text>

    <!-- Right Panel: Isolated Eval -->
    <rect x="542" y="14" width="206" height="258" rx="10" fill="var(--surface-subtle)" stroke="var(--global-dark-border-color)" stroke-width="1.3" stroke-dasharray="5 3" />
    <text x="645" y="35" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.6" font-weight="600" fill="var(--global-text-color)">ISOLATED EVAL (ADR-0026)</text>

    <rect x="556" y="54" width="178" height="58" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="645" y="71" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.2" font-weight="600" fill="var(--global-text-color)">harnessing::eval</text>
    <text x="645" y="86" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.6" fill="var(--global-text-color-light)">Scoring &amp; reports</text>
    <text x="645" y="102" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" font-weight="600" fill="var(--accent-warm)">failure = None (never 0)</text>

    <line x1="645" y1="112" x2="645" y2="124" stroke="var(--global-base-color)" stroke-width="1.3" />
    <rect x="571" y="124" width="148" height="22" rx="4" fill="var(--accent-soft)" stroke="var(--global-base-color)" />
    <text x="645" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" font-weight="600" fill="var(--global-base-color)">schema/bench/ (JSON)</text>
    <line x1="645" y1="146" x2="645" y2="158" stroke="var(--global-base-color)" stroke-width="1.3" marker-end="url(#hr-en-arr)" />

    <rect x="556" y="160" width="178" height="86" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="645" y="176" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600" fill="var(--global-text-color)">bench/ (Python)</text>
    <text x="645" y="191" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="var(--global-text-color-light)">adapters: jobbench · lab</text>
    <text x="645" y="205" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="var(--global-text-color-light)">workbuddy</text>
    <text x="645" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="var(--global-text-color-light)">substrates: opencode · codex</text>
    <text x="645" y="235" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.8" fill="var(--global-text-color-light)">splits/ (stratified by domain)</text>

    <!-- Cross-panel SDK arrows -->
    <line x1="326" y1="76" x2="362" y2="76" stroke="var(--accent-warm)" stroke-width="1.5" marker-end="url(#hr-en-arr-w)" />
    <line x1="542" y1="76" x2="506" y2="76" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#hr-en-arr)" />
  </svg>
  <figcaption>Figure 3: Isolated <code>harnessing</code> architecture—improvement methods execute rollouts strictly via the public SDK and remain decoupled from <code>eval</code> and external <code>bench/</code> suites (ADR-0026).</figcaption>
</figure>

Its core components form a disciplined search loop over editable agent surfaces:
- **`surface`:** Reads, validates, mutates, and diffs editable agent components cleanly.
- **`recursion`:** Runs `Propose–Probe–Compose` in both parallel and sequential modes.
- **`selection` & `ledger`:** Performs candidate anonymization and blind selection under explicit budget identities ($R = 4k,\; P = 3k$).
- **`library` & `eval`:** Maintains domain-isolated experience libraries and scores candidates strictly (recording failures as `None` rather than masking them as `0`).

## 4. Three-Phase Delivery Roadmap

| Phase | Core Engine (`core/*`) | Interfaces, SDKs & Transport | Verification & Ecosystem |
| :--- | :--- | :--- | :--- |
| **Phase 1** | `protocol`, `event-log`, `llm` + provider, `tools`, `tools-builtin` (`fs`, `shell`), `agent-loop`, `session`, local `workspace`, `config`, `test-support` | `cli`, `gateway` & `gateway-client` (`stdio` only), `sdk` (Rust), `baize-sdk` (Python), `@baize/sdk` (TS) | E2E `tests/`, `examples/`, `schema/gateway`, `scripts/check-deps`, `gen-python` / `gen-ts`, CI workflows |
| **Phase 2** | `policy`, `sandbox` (seccomp / SBPL), `context` (caching, compaction, memory) | WebSocket transport, token/Origin auth, event replay, multi-client fanout, `@baize/client` (`web/`) | `scripts/release` distribution automation & WebSocket E2E tests |
| **Phase 3** | `capability`, `budget`, `redact`, `telemetry` | `interfaces/harnessing` (`surface`, `recursion`, `selection`, `ledger`, `library`, `eval`), optional PyO3 / napi-rs bindings | `bench/` (`adapters/`, `substrates/`, `splits/`) & `schema/bench/` |

Together, **BaiZe** and **BaiZe Harness** capture two halves of the same engineering philosophy: pushing parameter-efficient *depth* inside the model weights, while keeping the runtime, sandboxing, SDK boundaries, and evaluation loops around that model mathematically clean and CI-verified.
