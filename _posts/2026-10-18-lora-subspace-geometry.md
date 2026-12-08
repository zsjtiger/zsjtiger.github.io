---
title: "The Geometry of LoRA: Invariant Subspaces, Support–Gain Dynamics, and Cross-Block Write-Coupling"
date: 2026-10-18
permalink: /posts/2026/10/lora-subspace-geometry/
lang: en
translation_url: /zh/posts/2026/10/lora-subspace-geometry/
series: "ML Theory"
excerpt: "Why low-rank adaptation works better than naive parameter counting predicts: factorized gradient flow invariants, support–gain decomposition in pretrained MLPs, and cross-block write-coupling across transformer residual streams."
tags:
  - llm-theory
  - lora
  - fine-tuning
  - optimization
  - pytorch
---

Low-Rank Adaptation (LoRA) is deceptively simple to implement: freeze a pretrained weight matrix $$W_0 \in \mathbb{R}^{d_{\text{out}} \times d_{\text{in}}}$$, add a rank-$$r$$ factorization $$\Delta W = \frac{\alpha}{r} B A$$, and train only $$A \in \mathbb{R}^{r \times d_{\text{in}}}$$ and $$B \in \mathbb{R}^{d_{\text{out}} \times r}$$.

Yet practical experience raises deeper questions than parameter counting alone can answer:
1. Why does a tiny rank ($$r \in \{4, 8, 16\}$$) recover almost all downstream capability on a 7B–70B model, even when task gradients appear high-rank?
2. Why does the effective rank of learned $$\Delta W$$ often collapse far below $$r$$ during training?
3. Why does adapting blocks independently still leave subtle representational drift across transformer depth?

Over the past year, my theoretical work on LLM fine-tuning—spanning invariant subspace dynamics in pretrained MLPs and cross-block geometric constraints—has focused on framing LoRA not merely as matrix compression, but as **constrained subspace dynamics inside a pretrained geometry**.

## 1. Factorized Gradient Flow & The Balancedness Invariant

Consider a single adapted linear map $$W(t) = W_0 + \gamma B(t) A(t)$$, where $$\gamma = \alpha / r$$ and $$G(t) = \nabla_W \mathcal{L}(W(t)) \in \mathbb{R}^{d_{\text{out}} \times d_{\text{in}}}$$. Under continuous-time gradient flow with learning rate $$\eta$$:

$$
\dot{B} = -\eta \gamma G A^\top, \qquad \dot{A} = -\eta \gamma B^\top G.
$$

Taking the time derivative of $$B^\top B - A A^\top$$ yields a classic structural conservation law of matrix factorization:

$$
\frac{d}{dt}\left(B^\top B - A A^\top\right)
= \dot{B}^\top B + B^\top \dot{B} - \dot{A} A^\top - A \dot{A}^\top
= -\eta \gamma \left(A G^\top B + B^\top G A^\top - B^\top G A^\top - A G^\top B\right)
= 0.
$$

Thus, along unregularized gradient flow, the difference between column Gramians of $$B$$ and row Gramians of $$A$$ is **strictly invariant**:

$$
B(t)^\top B(t) - A(t) A(t)^\top = B(0)^\top B(0) - A(0) A(0)^\top.
$$

<div class="callout callout--math">
  <div class="callout__title">Why Asymmetric Initialization Matters</div>
  <p>Standard LoRA initializes \(B(0) = 0\) and \(A(0) \sim \mathcal{N}(0, \sigma^2)\). At \(t = 0\), \(\dot{A}(0) = 0\) while \(\dot{B}(0) = -\eta\gamma G(0) A(0)^\top\). That means the first optimization step immediately projects the initial gradient \(G(0)\) through the random sketch \(A(0)^\top\), and the conserved invariant \(B^\top B - A A^\top = -A(0) A(0)^\top\) governs how singular values grow once \(B\) becomes nonzero.</p>
</div>

Notice also what happens to scaling between $$A$$ and $$B$$: because $$A$$ starts at $$O(1)$$ norm while $$B$$ starts at $$0$$, using a single scalar learning rate for both matrices induces an asymmetry in step curvature—precisely why asymmetric learning rates (such as LoRA+, setting $$\eta_B \gg \eta_A$$) accelerate early alignment when $$d_{\text{in}}$$ is large.

## 2. Pretrained MLPs: Invariant Subspaces & Support–Gain Decomposition

In a full-rank neural network, why doesn't fine-tuning wander through arbitrary directions in $$\mathbb{R}^{d_{\text{out}} \times d_{\text{in}}}$$?

Consider a pretrained gated or ReLU MLP block $$h(x) = W_{\text{down}}\,\phi(W_{\text{up}} x)$$. Pretraining does not merely set large weights; it organizes activations so that meaningful inputs live on a low-dimensional manifold where only a structured subset of neurons activate consistently and where $$W_0$$ aligns with input covariances.

If we decompose the adapted transformation of a pretrained MLP layer around its pretrained operating regime, two coupled mechanisms emerge:

1. **Support (Subspace & Activation Mask):** Which directional subspaces and hidden units remain active on the fine-tuning data distribution. For smooth or piecewise-linear activations, small perturbations rarely flip the entire activation pattern uniformly; instead, gradients concentrate onto the active support $$\mathcal{S}_0$$ inherited from pretraining.
2. **Gain (Directional Re-weighting):** Scalar amplification or attenuation along those existing invariant directions.

Formally, suppose $$W_0 = U_0 \Sigma_0 V_0^\top$$ and let $$\Pi_{\mathcal{S}}$$ project onto the dominant right/left invariant subspaces spanned by pretrained representations on the task manifold. Decomposing the update as

$$
\Delta W = \underbrace{\Pi_{\mathcal{S}}^{\text{out}} \Delta W \Pi_{\mathcal{S}}^{\text{in}}}_{\text{in-support gain modulation}} + \underbrace{\Delta W_{\perp}}_{\text{support expansion / rotation}}
$$

reveals why low-rank adaptation is often *dynamically sufficient*: early gradient steps overwhelmingly drive **in-support gain modulation** along the top singular directions of the pretrained Jacobian. When a downstream task aligns well with existing pretrained features, adaptation reduces mostly to re-weighting a small number of coupled invariant directions rather than learning orthogonal representations from scratch.

Conversely, when a task demands *new* compositional features outside the pretrained support (e.g., unfamiliar synthetic syntax or out-of-distribution domain symbols), $$\Delta W_\perp$$ must rotate the subspace—explaining why ultra-low rank $$r = 1$$ or $$2$$ hits a ceiling on distribution-shifted tasks while working well on instruction formatting.

## 3. Cross-Block Write-Coupling Across the Residual Stream

Standard LoRA attaches independent adapters $$(B_\ell, A_\ell)$$ to each transformer block $$\ell \in \{1, \dots, L\}$$ and penalizes at most per-weight $$\ell_2$$ decay. Yet transformers communicate across depth through a **shared residual stream**:

$$
x_{\ell+1} = x_\ell + \Delta f_\ell(x_\ell; W_{0,\ell} + \gamma B_\ell A_\ell).
$$

From a geometric standpoint, block $$\ell$$'s adapter **writes** perturbations into the residual stream primarily inside the column space

$$
\mathcal{W}_\ell = \operatorname{col}(B_\ell) \subset \mathbb{R}^{d_{\text{model}}},
$$

while a downstream block $$m > \ell$$ **reads** from that residual stream through the input projections of its attention/MLP adapters, governed by the row space

$$
\mathcal{R}_m = \operatorname{row}(A_m) \subset \mathbb{R}^{d_{\text{model}}}
$$

(alongside the pretrained readout directions).

Let $$U_\ell \in \mathbb{R}^{d_{\text{model}} \times r}$$ and $$V_m \in \mathbb{R}^{d_{\text{model}} \times r}$$ be orthonormal bases for $$\mathcal{W}_\ell$$ and $$\mathcal{R}_m$$ obtained via thin QR or SVD. The **principal angles** $$\{\theta_i\}_{i=1}^r$$ between upstream write subspace $$\mathcal{W}_\ell$$ and downstream read subspace $$\mathcal{R}_m$$ satisfy:

$$
\cos \theta_i = \sigma_i\!\left(U_\ell^\top V_m\right), \qquad \|\sin \Theta(\mathcal{W}_\ell, \mathcal{R}_m)\|_F^2 = r - \|U_\ell^\top V_m\|_F^2.
$$

<figure class="tech-diagram">
  <svg viewBox="0 0 760 280" width="760" height="280" role="img" aria-label="Comparison of uncoupled LoRA subspace drift versus cross-block write-coupling across transformer residual stream">
    <defs>
      <marker id="lora-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
      </marker>
      <marker id="lora-arr-warm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
      </marker>
    </defs>

    <!-- Left Panel: Uncoupled -->
    <rect x="14" y="16" width="354" height="248" rx="10" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="191" y="42" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="var(--accent-warm)">UNCOUPLED LORA (DRIFT)</text>

    <rect x="30" y="68" width="118" height="58" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="89" y="93" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">Block l</text>
    <text x="89" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color-light)">Write col(B_l)</text>

    <rect x="234" y="68" width="118" height="58" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="293" y="93" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">Block m</text>
    <text x="293" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color-light)">Read row(A_m)</text>

    <!-- Diverging subspace vectors -->
    <line x1="89" y1="224" x2="184" y2="150" stroke="var(--accent-warm)" stroke-width="2" marker-end="url(#lora-arr-warm)" />
    <line x1="89" y1="224" x2="278" y2="218" stroke="var(--global-text-color-light)" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#lora-arr)" />
    <path d="M 140 185 A 62 62 0 0 1 160 221" fill="none" stroke="var(--accent-warm)" stroke-width="1.5" />
    <text x="178" y="196" font-family="JetBrains Mono, monospace" font-size="11" fill="var(--accent-warm)">theta_i large</text>
    <text x="191" y="246" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" fill="var(--global-text-color-light)">Misaligned residual signal wasted</text>

    <!-- Right Panel: Coupled -->
    <rect x="392" y="16" width="354" height="248" rx="10" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="569" y="42" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="var(--global-base-color)">WRITE-COUPLED LORA (ALIGNED)</text>

    <rect x="406" y="68" width="122" height="58" rx="6" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.3" />
    <text x="467" y="93" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">Block l</text>
    <text x="467" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-base-color)">U_l = orth(B_l)</text>

    <line x1="528" y1="97" x2="606" y2="97" stroke="var(--global-base-color)" stroke-width="1.8" marker-end="url(#lora-arr)" />
    <text x="567" y="88" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="var(--global-base-color)">coupled</text>

    <rect x="610" y="68" width="122" height="58" rx="6" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.3" />
    <text x="671" y="93" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">Block m</text>
    <text x="671" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-base-color)">V_m = orth(A_m^T)</text>

    <!-- Aligned subspace vectors -->
    <line x1="467" y1="224" x2="660" y2="176" stroke="var(--global-base-color)" stroke-width="2.2" marker-end="url(#lora-arr)" />
    <line x1="467" y1="224" x2="664" y2="192" stroke="var(--accent-warm)" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#lora-arr-warm)" />
    <text x="595" y="168" font-family="JetBrains Mono, monospace" font-size="11" fill="var(--global-base-color)">cos(theta_i) -&gt; 1</text>
    <text x="569" y="246" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" fill="var(--global-text-color-light)">Consistent residual channel across depth</text>
  </svg>
  <figcaption>Figure 1: When adapters optimize per block without geometric coupling, write subspaces in upstream blocks can drift out of alignment with downstream read subspaces; write-coupling bounds principal angles across the residual stream.</figcaption>
</figure>

When every layer updates independently under noisy mini-batch gradients, upstream write directions can rotate orthogonal to downstream read directions. Bounding the Grassmannian distance $$\|\sin \Theta(\mathcal{W}_\ell, \mathcal{R}_m)\|_F^2$$ (or maximizing overlap $$\|U_\ell^\top V_m\|_F^2$$) acts as a **cross-block write-coupling constraint**: it prevents wasted rank capacity and stabilizes signal propagation across adapted residual blocks.

## 4. Measuring Subspace Geometry in PyTorch

You do not need special kernels to inspect LoRA subspace health during fine-tuning. Three lightweight diagnostics—**effective rank**, **Grassmannian principal-angle cosine**, and **base-subspace alignment**—surface rank collapse and layer drift immediately:

```python
import torch

@torch.no_grad()
def lora_effective_rank(B: torch.Tensor, A: torch.Tensor, eps: float = 1e-12) -> float:
    """
    Compute Roy-Vetterli effective rank of BA without forming the dense d_out x d_in matrix.
    Uses QR factorizations of B (d_out x r) and A^T (d_in x r) in O((d_out + d_in) r^2).
    """
    _, Rb = torch.linalg.qr(B.float(), mode="reduced")
    _, Ra = torch.linalg.qr(A.float().T, mode="reduced")
    core = Rb @ Ra.T  # r x r
    s = torch.linalg.svdvals(core)
    s = s[s > eps]
    if s.numel() == 0:
        return 0.0
    p = s / s.sum()
    entropy = -(p * torch.log(p)).sum()
    return float(torch.exp(entropy).item())

@torch.no_grad()
def cross_block_write_read_cosine(
    B_upstream: torch.Tensor,
    A_downstream: torch.Tensor,
) -> torch.Tensor:
    """
    Return principal-angle cosines cos(theta_i) between col(B_upstream) and row(A_downstream).
    Mean squared cosine equals ||U_l^T V_m||_F^2 / r in [0, 1].
    """
    U_l, _ = torch.linalg.qr(B_upstream.float(), mode="reduced")
    V_m, _ = torch.linalg.qr(A_downstream.float().T, mode="reduced")
    return torch.linalg.svdvals(U_l.T @ V_m).clamp(0.0, 1.0)
```

Notice the computational trick in `lora_effective_rank`: multiplying `B @ A` would materialize a `4096 x 14336` tensor just to compute SVD. Taking thin QR on $$B$$ and $$A^\top$$ first reduces the SVD to an $$r \times r$$ matrix (`16 x 16`), which takes microseconds on GPU or CPU.

## 5. Practical Takeaways for Large-Scale Fine-Tuning

When running distributed LoRA or post-training experiments with `torchtitan` (HSDP), several engineering habits follow directly from the geometry above:

- **Watch effective rank, not nominal `r`:** Setting `r = 64` while seeing `effective_rank ≈ 3.2` indicates your optimization is bottlenecked by initialization imbalance or overly aggressive weight decay on `B`. Raising `r` without fixing learning-rate asymmetry wastes optimizer memory without adding subspace diversity.
- **Check cross-block alignment before tuning hyperparameters blindly:** When instruction-following or reasoning fine-tunes degrade unpredictably at step 400–800, logging principal-angle cosines across adjacent attention-output (`o_proj`) and downstream gate/up projections often exposes abrupt subspace drift well before validation perplexity spikes.
- **Keep diagnostic hooks off the critical step path:** Computing `r x r` QR+SVD telemetry once every 100 optimizer steps on rank 0 adds negligible wall-clock overhead in HSDP runs while giving you an exact geometric trace of how the adapter evolves.
