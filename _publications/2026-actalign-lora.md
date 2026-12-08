---
title: "ActAlign-LoRA: Cross-Block Write-Coupling as Geometric Constraint for LoRA Subspaces"
collection: publications
permalink: /publication/2026-actalign-lora
lang: en
translation_url: /zh/publications/
excerpt: "We formulate cross-block write-coupling as a geometric constraint on LoRA adapter subspaces, enforcing cross-layer representational alignment during fine-tuning."
date: 2026-06-01
venue: "NeurIPS 2026"
status: "Under Review"
paperurl: ""
citation: "Tiger XU. (2026). ActAlign-LoRA: Cross-Block Write-Coupling as Geometric Constraint for LoRA Subspaces. Under review at NeurIPS 2026."
bibtex: |
  @misc{xu2026actalign,
    title={ActAlign-LoRA: Cross-Block Write-Coupling as Geometric Constraint for LoRA Subspaces},
    author={Xu, Tiger},
    year={2026},
    note={Under review at NeurIPS 2026}
  }
---

We propose **ActAlign-LoRA**, which formalizes cross-block write-coupling as a geometric constraint on LoRA adapter subspaces. Rather than optimizing each transformer block's low-rank update in isolation, our formulation constrains the directional alignment between upstream write subspaces and downstream read pathways across the residual stream, improving representational consistency and downstream fine-tuning stability.

**Status:** Under review at NeurIPS 2026.
