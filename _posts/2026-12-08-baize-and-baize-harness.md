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

```text
tokens → [Prelude × P] → [Recurrent Block × T loops] → [Coda × C] → logits
                           ↑____________↓
```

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
  <figcaption>Figure 1: BaiZe Harness enforces a strict downward dependency DAG in CI and generates Python, Node.js, and Web client types from a single versioned gateway JSON Schema.</figcaption>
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
