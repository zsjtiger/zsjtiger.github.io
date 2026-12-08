---
title: "Why AI Accelerates the First Half of Drug Discovery — And Why the Second Half Remains Hard"
date: 2026-11-28
permalink: /posts/2026/11/molecules-and-algorithms-notes/
lang: en
translation_url: /zh/posts/2026/11/molecules-and-algorithms-notes/
series: "AI & Life Sciences"
excerpt: "Notes from writing Molecules & Algorithms (2026): the asymmetry between molecular search and clinical validation, three molecular ML benchmark pitfalls, and why Graph Transformers need certified robustness near activity cliffs."
tags:
  - ai-pharma
  - drug-discovery
  - graph-learning
  - evaluation
---

In November 2026, I finished and open-sourced [*Molecules & Algorithms: A Panorama of AI Drug Discovery (2026)*](https://zsjtiger.github.io/Molecules-and-Algorithms/) ([GitHub](https://github.com/zsjtiger/Molecules-and-Algorithms)) — a 31-chapter Quarto monograph with 110 custom vector diagrams and 269 citations.

Writing it forced me to confront an uncomfortable gap between how AI drug discovery is discussed in ML papers versus how drugs actually succeed or fail in patients.

## 1. The 2026 Inflection Point

By almost every external signal, 2026 has been a watershed year for computational drug discovery:
- **January 14, 2026:** The US FDA and European EMA jointly issued ten guiding principles for good AI practice in drug development — the first shared regulatory text of its kind across the two agencies.
- **July 2026:** Registration completed for a 320-patient Phase III clinical trial of *rentosertib* in idiopathic pulmonary fibrosis — widely cited as the first publicly disclosed end-to-end AI-discovered candidate to enter pivotal Phase III testing.
- **Scale of active pipelines:** Over 170 AI-designed or AI-enabled programs are currently in clinical stages, backed by roughly \$60B in cumulative capital deployed since 2019.

Yet at the time of writing, **zero drugs discovered or designed primarily by AI have received full regulatory approval in major markets**. Both facts are simultaneously true. Understanding why requires separating the drug discovery pipeline into two fundamentally different statistical regimes.

## 2. The Front-Half vs. Back-Half Asymmetry

A recurring thesis throughout *Molecules & Algorithms* is that drug discovery splits cleanly at the boundary between **preclinical molecular engineering** and **human clinical biology**:

<figure class="tech-diagram">
  <svg viewBox="0 0 760 270" width="760" height="270" role="img" aria-label="Drug discovery funnel comparing AI compression in preclinical molecular search against human clinical validation bottlenecks">
    <defs>
      <marker id="bio-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
      </marker>
    </defs>

    <!-- Front Half Container -->
    <rect x="12" y="16" width="398" height="236" rx="10" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.4" />
    <text x="211" y="42" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="var(--global-base-color)">FRONT HALF: MOLECULAR SEARCH (HIGH AI LEVERAGE)</text>

    <rect x="24" y="64" width="116" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="82" y="92" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">Target &amp; Structure</text>
    <text x="82" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="var(--global-text-color-light)">Omics · Folding</text>

    <line x1="140" y1="100" x2="152" y2="100" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bio-arr)" />

    <rect x="155" y="64" width="116" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="213" y="92" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">Hit Generation</text>
    <text x="213" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="var(--global-text-color-light)">Screen · Diffusion</text>

    <line x1="271" y1="100" x2="283" y2="100" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bio-arr)" />

    <rect x="286" y="64" width="112" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="342" y="92" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">Lead Opt &amp; ADMET</text>
    <text x="342" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="var(--global-text-color-light)">SAR · Synthesis</text>

    <text x="211" y="176" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" fill="var(--global-text-color)">Fast wet-lab feedback loops (days–weeks)</text>
    <text x="211" y="198" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" fill="var(--global-text-color)">Large labeled assay corpora &amp; physics priors</text>
    <text x="211" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="var(--global-base-color)">Compresses Hit-to-PCC timelines markedly</text>

    <!-- Back Half Container -->
    <rect x="424" y="16" width="324" height="236" rx="10" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.4" />
    <text x="586" y="42" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="var(--accent-warm)">BACK HALF: CLINICAL BIOLOGY (BOTTLENECK)</text>

    <rect x="438" y="64" width="90" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="483" y="92" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">Phase I</text>
    <text x="483" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="var(--global-text-color-light)">Safety · PK</text>

    <rect x="541" y="64" width="90" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--accent-warm)" stroke-width="1.4" />
    <text x="586" y="92" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="var(--accent-warm)">Phase II</text>
    <text x="586" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="var(--global-text-color-light)">Human Efficacy</text>

    <rect x="644" y="64" width="90" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="689" y="92" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">Phase III</text>
    <text x="689" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="var(--global-text-color-light)">Confirmatory</text>

    <text x="586" y="176" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" fill="var(--global-text-color)">Slow, expensive feedback loops (years)</text>
    <text x="586" y="198" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" fill="var(--global-text-color)">Causal target biology rarely observable in vitro</text>
    <text x="586" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="var(--accent-warm)">Phase II attrition dominates total R&amp;D risk</text>
  </svg>
  <figcaption>Figure 1: Why AI delivers clear speedups in hit generation and lead optimization while clinical Phase II efficacy attrition remains bounded by human causal biology.</figcaption>
</figure>

In the **front half**, feedback is dense, standardized, and relatively fast: binding affinities, permeability assays, metabolic stability, and synthetic feasibility yield thousands to millions of measurements under controlled protocols. Active learning and generative design excel here because the underlying search space is vast and the surrogate objective is tightly linked to assay readouts.

In the **back half**, each data point is a multi-year human trial costing tens to hundreds of millions of dollars. Most Phase II failures do not occur because a molecule lacked potency against its nominal protein target—they fail because **modulating that target in an intact human organism did not causally alter disease progression**, or uncovered pathway redundancy and on-target toxicity invisible in preclinical models. Generating 10,000 high-affinity ligands faster does not fix a wrong target hypothesis.

## 3. Three Ways Molecular ML Benchmarks Mislead Practitioners

Even within the front half, benchmark numbers routinely overstate real medicinal chemistry utility when evaluation ignores domain structure:

| Failure Mode | Why Standard Benchmarks Miss It | Required Evaluation Fix |
| :--- | :--- | :--- |
| **Series leakage (random split)** | Near-identical analogs from one scaffold paper appear in both train and test | **Bemis–Murcko scaffold split** or **temporal split** by patent/publication date |
| **Activity cliffs** | Smooth GNN/Transformer embeddings underfit pairs with Tanimoto $$T_c > 0.85$$ yet $$\ge 100\times$$ potency shift | Report **cliff-only RMSE / Spearman** separately from global test metrics |
| **Assay confounding** | Pooling ChEMBL IC50/Ki measurements mixes cell lines, buffers, and censoring thresholds | Stratify by **assay protocol & target construct**; preserve inequality censors (`>`, `<`) |

When a model reports an impressive global $$R^2$$ on a random split of ChEMBL, it is frequently acting as a nearest-neighbor lookup over patent series rather than learning transferable structure–activity relationships.

## 4. Graph Transformer Fragility & Certified Robustness

Activity cliffs expose a second problem that connects directly to my ML robustness research (**GTCert**): **discrete sensitivity in Graph Transformers**.

Classical message-passing GNNs aggregate strictly over immediate chemical bonds, whereas Graph Transformers apply global self-attention across all atom pairs modulated by structural encodings (shortest-path distances, centrality, or edge biases). Global attention captures long-range conformational and pharmacophoric interactions effectively—but it also means a single-atom or single-bond perturbation (replacing a hydrogen with a methyl group or flipping a heteroatom) can alter attention weights across the entire molecular graph.

To reason rigorously about when a Graph Transformer's prediction can be trusted under bounded structural edits, **attention-mask randomized smoothing** treats the discrete edge/attention-mask structure as a stochastic object. Instead of evaluating a deterministic classifier $$f(G)$$ once, we construct a smoothed predictor:

$$
g(G) = \arg\max_{c \in \mathcal{Y}} \;\mathbb{P}_{\varepsilon \sim \mathcal{D}(G)}\!\left[f(G \oplus \varepsilon) = c\right],
$$

where $$\varepsilon$$ randomly masks or perturbs attention edges according to a calibrated discrete smoothing distribution. Applying Neyman–Pearson / Clopper–Pearson lower confidence bounds on the top-class probability $$p_A$$ versus the runner-up $$p_B$$ yields a **provable certification radius** $$R$$: for any adversarial or chemical graph edit within radius $$R$$, the smoothed prediction is mathematically guaranteed not to flip.

## 5. A Leakage-Resistant Molecular Evaluation Harness

Before trusting any molecular property predictor or Graph Transformer on a new dataset, stratify your test set explicitly by **Bemis–Murcko scaffold** and **activity cliffs**. Below is a minimal Python/RDKit evaluation pattern we recommend in Chapter 23 of *Molecules & Algorithms*:

```python
from collections import defaultdict
import numpy as np
from rdkit import Chem, DataStructs
from rdkit.Chem import AllChem
from rdkit.Chem.Scaffolds import MurckoScaffold

def murcko_scaffold_groups(smiles_list: list[str]) -> dict[str, list[int]]:
    """Group molecule indices by generic Bemis-Murcko scaffold to prevent series leakage."""
    groups: dict[str, list[int]] = defaultdict(list)
    for idx, smi in enumerate(smiles_list):
        mol = Chem.MolFromSmiles(smi)
        if mol is None:
            continue
        scaffold = MurckoScaffold.MurckoScaffoldSmiles(mol=mol, includeChirality=False)
        groups[scaffold].append(idx)
    return dict(groups)

def find_activity_cliff_indices(
    smiles_list: list[str],
    p_values: np.ndarray,
    sim_threshold: float = 0.85,
    potency_gap: float = 2.0,  # >= 100x change on pIC50 / pKi log10 scale
) -> np.ndarray:
    """Identify molecules participating in at least one matched activity-cliff pair."""
    fps = [
        AllChem.GetMorganFingerprintAsBitVect(Chem.MolFromSmiles(s), radius=2, nBits=2048)
        for s in smiles_list
    ]
    n = len(smiles_list)
    is_cliff = np.zeros(n, dtype=bool)
    for i in range(n):
        sims = DataStructs.BulkTanimotoSimilarity(fps[i], fps[i + 1 :])
        for offset, sim in enumerate(sims):
            j = i + 1 + offset
            if sim >= sim_threshold and abs(p_values[i] - p_values[j]) >= potency_gap:
                is_cliff[i] = True
                is_cliff[j] = True
    return is_cliff
```

## Reading Guide to *Molecules & Algorithms*

If you are coming from machine learning or systems engineering and want a concise entry path into the 31 chapters:

- **Establish industry coordinates (Part I):** Chapters 1–6 cover R&D unit economics, historical waves, global pharma–AI deals, and China's biotech/AI ecosystem.
- **Technical core (Part II):** Chapters 7–16 dive into molecular representations, target discovery, structure prediction, virtual screening, generative models, ADMET, retrosynthesis, biologics, clinical AI, and scientific agents.
- **Data & platform engineering (Parts III–IV):** Chapters 17–21 examine public dataset flaws, proprietary data flywheels, open-source toolchains, and enterprise platform architecture.
- **Evaluation, bottlenecks & regulation (Parts V–VII):** Chapters 22–31 inspect benchmark pitfalls, biological failure modes, FDA/EMA/NMPA compliance, and verifiable 2027–2035 milestones.
