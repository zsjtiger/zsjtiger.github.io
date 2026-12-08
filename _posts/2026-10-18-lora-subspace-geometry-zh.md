---
title: "LoRA 的几何本质：不变子空间、支撑–增益分解与跨块写入耦合"
date: 2026-10-18
permalink: /zh/posts/2026/10/lora-subspace-geometry/
lang: zh
translation_url: /posts/2026/10/lora-subspace-geometry/
series: "机器学习理论"
excerpt: "为什么低秩微调的表现远超简单参数计数所预测的上限：分解梯度流下的平衡守恒律、预训练 MLP 中的支撑–增益分解，以及 Transformer 残差流里的跨块写入耦合几何约束。"
tags:
  - llm-theory
  - lora
  - fine-tuning
  - optimization
  - pytorch
---

低秩自适应（LoRA）的代码实现极其简洁：冻结预训练权重矩阵 $$W_0 \in \mathbb{R}^{d_{\text{out}} \times d_{\text{in}}}$$，旁挂一对秩为 $$r$$ 的因子矩阵 $$\Delta W = \frac{\alpha}{r} B A$$，训练过程中只更新 $$A \in \mathbb{R}^{r \times d_{\text{in}}}$$ 与 $$B \in \mathbb{R}^{d_{\text{out}} \times r}$$。

但工程实践留给理论研究的问题远比代码本身深刻得多：
1. 为什么在 7B–70B 参数量级的模型上，哪怕任务梯度本身看似满秩，极小的秩（$$r \in \{4, 8, 16\}$$）依然能恢复绝大部分下游能力？
2. 为什么训练到中后期，学到的 $$\Delta W$$ 有效秩（Effective Rank）往往会坍缩到远小于设定值 $$r$$？
3. 为什么对每个 Transformer 块独立施加低秩更新，跨层深度的表征仍然会出现微妙的子空间漂移？

过去一年里，我围绕大模型微调理论展开的研究——包括预训练 MLP 中的不变子空间动力学以及跨层几何约束——核心都在尝试把 LoRA 重新刻画为**预训练几何结构内部的受限子空间动力学**，而不仅仅是矩阵低秩压缩。

## 1. 分解梯度流与平衡性守恒律

考察单个受适配的线性映射 $$W(t) = W_0 + \gamma B(t) A(t)$$，其中缩放因子 $$\gamma = \alpha / r$$，全权重梯度记作 $$G(t) = \nabla_W \mathcal{L}(W(t)) \in \mathbb{R}^{d_{\text{out}} \times d_{\text{in}}}$$。在学习率 $$\eta$$ 下的连续时间梯度流满足：

$$
\dot{B} = -\eta \gamma G A^\top, \qquad \dot{A} = -\eta \gamma B^\top G.
$$

对 $$B^\top B - A A^\top$$ 求时间导数，即可得到矩阵分解优化中最经典的守恒律（Balancedness Invariant）：

$$
\frac{d}{dt}\left(B^\top B - A A^\top\right)
= \dot{B}^\top B + B^\top \dot{B} - \dot{A} A^\top - A \dot{A}^\top
= -\eta \gamma \left(A G^\top B + B^\top G A^\top - B^\top G A^\top - A G^\top B\right)
= 0.
$$

这意味着在无显式正则化的梯度流轨迹上，$$B$$ 的列格拉姆矩阵与 $$A$$ 的行格拉姆矩阵之差**严格守恒**：

$$
B(t)^\top B(t) - A(t) A(t)^\top = B(0)^\top B(0) - A(0) A(0)^\top.
$$

<div class="callout callout--math">
  <div class="callout__title">非对称初始化的动力学意义</div>
  <p>标准 LoRA 采用 \(B(0) = 0\)、\(A(0) \sim \mathcal{N}(0, \sigma^2)\) 的初始化策略。在 \(t = 0\) 时刻，\(\dot{A}(0) = 0\) 而 \(\dot{B}(0) = -\eta\gamma G(0) A(0)^\top\)。也就是说，优化的第一步直接把初始梯度 \(G(0)\) 投影到随机草图矩阵 \(A(0)^\top\) 之上，而守恒量 \(B^\top B - A A^\top = -A(0) A(0)^\top\) 决定了当 \(B\) 离开原点后奇异值谱如何沿着初始子空间生长。</p>
</div>

同时不难看出 $$A$$ 与 $$B$$ 之间的尺度非对称性：$$A$$ 从 $$O(1)$$ 范数出发而 $$B$$ 从 $$0$$ 出发，若对两者使用同一个标量学习率，在 $$d_{\text{in}}$$ 较大时会导致步长曲率失衡——这正是诸如 LoRA+ 等方法通过设置 $$\eta_B \gg \eta_A$$ 来加速早期特征对齐的几何根源。

## 2. 预训练 MLP：不变子空间与支撑–增益分解

如果放开低秩限制做全量微调，为什么梯度同样不会在 $$\mathbb{R}^{d_{\text{out}} \times d_{\text{in}}}$$ 中漫无目的地游走？

考察一个预训练好的门控或 ReLU MLP 模块 $$h(x) = W_{\text{down}}\,\phi(W_{\text{up}} x)$$。预训练不仅是在拉大某些权重数值，更是在表征空间里雕琢出低维流形结构：在真实数据分布上，只有特定模式的神经元子集保持稳定激活，且 $$W_0$$ 与输入协方差的主方向高度对齐。

将预训练 MLP 层在原始工作流形邻域内的更新量做分解，会浮现出两种截然不同的调制机制：

1. **支撑（Support，子空间与激活掩码）：** 哪些方向子空间与隐藏单元在微调分布上持续处于激活区。对于平滑或分段线性激活函数，适度微调很少同时大规模翻转激活门控，梯度会自然聚拢到从预训练继承下来的活跃支撑集 $$\mathcal{S}_0$$ 上。
2. **增益（Gain，沿支撑方向的尺度重加权）：** 对既有不变方向执行标量放大或衰减。

设 $$W_0 = U_0 \Sigma_0 V_0^\top$$，令 $$\Pi_{\mathcal{S}}$$ 表示投影到任务流形上预训练表征主导的左右不变子空间，我们可以将权重增量分解为：

$$
\Delta W = \underbrace{\Pi_{\mathcal{S}}^{\text{out}} \Delta W \Pi_{\mathcal{S}}^{\text{in}}}_{\text{支撑内增益调制}} + \underbrace{\Delta W_{\perp}}_{\text{支撑扩展与子空间旋转}}
$$

这一分解解释了低秩微调为何在动力学上往往足够充分：早期梯度更新绝大多数能量都落在**支撑内增益调制**上——即沿预训练雅可比矩阵的头部奇异方向重新分配增益权重。当下游任务与预训练语义高度契合时，微调本质上只是对少量耦合不变方向做重新加权；反之，当任务引入全新分布符号或大幅偏离预训练语料结构时，$$\Delta W_\perp$$ 才必须真正旋转子空间，这也是为什么极小秩 $$r = 1$$ 或 $$2$$ 在强分布外（OOD）任务上会触及性能天花板的原因。

## 3. 残差流视角下的跨块写入耦合

标准 LoRA 为每个 Transformer 块 $$\ell \in \{1, \dots, L\}$$ 挂载彼此独立的适配器 $$(B_\ell, A_\ell)$$，并在优化器里最多施加逐参数 $$\ell_2$$ 衰减。然而 Transformer 各层之间通过一条**共享的残差流（Residual Stream）** 接力通信：

$$
x_{\ell+1} = x_\ell + \Delta f_\ell(x_\ell; W_{0,\ell} + \gamma B_\ell A_\ell).
$$

从几何角度看，第 $$\ell$$ 层的适配器主要把增量信号**写入**由 $$B_\ell$$ 张成的列空间：

$$
\mathcal{W}_\ell = \operatorname{col}(B_\ell) \subset \mathbb{R}^{d_{\text{model}}},
$$

而下游更深层的模块 $$m > \ell$$ 则通过自身适配器及预训练投影的输入端从残差流中**读取**信号，其适配通道由 $$A_m$$ 的行空间主导：

$$
\mathcal{R}_m = \operatorname{row}(A_m) \subset \mathbb{R}^{d_{\text{model}}}.
$$

令 $$U_\ell \in \mathbb{R}^{d_{\text{model}} \times r}$$ 与 $$V_m \in \mathbb{R}^{d_{\text{model}} \times r}$$ 分别为通过瘦 QR 或 SVD 得到的 $$\mathcal{W}_\ell$$ 与 $$\mathcal{R}_m$$ 的标准正交基，则上游写入子空间 $$\mathcal{W}_\ell$$ 与下游读取子空间 $$\mathcal{R}_m$$ 之间的**主夹角（Principal Angles）** $$\{\theta_i\}_{i=1}^r$$ 满足：

$$
\cos \theta_i = \sigma_i\!\left(U_\ell^\top V_m\right), \qquad \|\sin \Theta(\mathcal{W}_\ell, \mathcal{R}_m)\|_F^2 = r - \|U_\ell^\top V_m\|_F^2.
$$

<figure class="tech-diagram">
  <svg viewBox="0 0 760 280" width="760" height="280" role="img" aria-label="对比无约束 LoRA 跨层子空间漂移与跨块写入耦合对齐">
    <defs>
      <marker id="lora-zh-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
      </marker>
      <marker id="lora-zh-arr-warm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
      </marker>
    </defs>

    <!-- Left Panel -->
    <rect x="14" y="16" width="354" height="248" rx="10" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="191" y="42" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="11" font-weight="600" fill="var(--accent-warm)">无耦合约束 LORA（跨层漂移）</text>

    <rect x="30" y="68" width="118" height="58" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="89" y="93" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">第 l 层块</text>
    <text x="89" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color-light)">写入 col(B_l)</text>

    <rect x="234" y="68" width="118" height="58" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="293" y="93" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">第 m 层块</text>
    <text x="293" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-text-color-light)">读取 row(A_m)</text>

    <line x1="89" y1="224" x2="184" y2="150" stroke="var(--accent-warm)" stroke-width="2" marker-end="url(#lora-zh-arr-warm)" />
    <line x1="89" y1="224" x2="278" y2="218" stroke="var(--global-text-color-light)" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#lora-zh-arr)" />
    <path d="M 140 185 A 62 62 0 0 1 160 221" fill="none" stroke="var(--accent-warm)" stroke-width="1.5" />
    <text x="178" y="196" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="11" fill="var(--accent-warm)">夹角 theta_i 偏大</text>
    <text x="191" y="246" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11" fill="var(--global-text-color-light)">残差写入与下游读取错位，有效秩浪费</text>

    <!-- Right Panel -->
    <rect x="392" y="16" width="354" height="248" rx="10" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.4" />
    <text x="569" y="42" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="11" font-weight="600" fill="var(--global-base-color)">写入耦合约束 LORA（跨层对齐）</text>

    <rect x="406" y="68" width="122" height="58" rx="6" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.3" />
    <text x="467" y="93" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">第 l 层块</text>
    <text x="467" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-base-color)">U_l = orth(B_l)</text>

    <line x1="528" y1="97" x2="606" y2="97" stroke="var(--global-base-color)" stroke-width="1.8" marker-end="url(#lora-zh-arr)" />
    <text x="567" y="88" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9" fill="var(--global-base-color)">耦合约束</text>

    <rect x="610" y="68" width="122" height="58" rx="6" fill="var(--surface-elevated)" stroke="var(--global-base-color)" stroke-width="1.3" />
    <text x="671" y="93" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">第 m 层块</text>
    <text x="671" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--global-base-color)">V_m = orth(A_m^T)</text>

    <line x1="467" y1="224" x2="660" y2="176" stroke="var(--global-base-color)" stroke-width="2.2" marker-end="url(#lora-zh-arr)" />
    <line x1="467" y1="224" x2="664" y2="192" stroke="var(--accent-warm)" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#lora-zh-arr-warm)" />
    <text x="595" y="168" font-family="JetBrains Mono, monospace" font-size="11" fill="var(--global-base-color)">cos(theta_i) -&gt; 1</text>
    <text x="569" y="246" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11" fill="var(--global-text-color-light)">跨越深度的残差信号保持一致几何通道</text>
  </svg>
  <figcaption>图 1：各层独立优化时，浅层写入子空间可能与深层读取子空间逐步偏离；引入跨块写入耦合约束可直接压低格拉斯曼主夹角，稳定残差流表征传递。</figcaption>
</figure>

当所有层在噪声小批量梯度下各自独立更新时，上游写入方向容易向着与下游读取方向接近正交的区域旋转漂移。对格拉斯曼距离 $$\|\sin \Theta(\mathcal{W}_\ell, \mathcal{R}_m)\|_F^2$$ 施加几何约束（或最大化重叠度 $$\|U_\ell^\top V_m\|_F^2$$），本质上是在残差流上建立**跨块写入耦合**：避免低秩容量在层间传递中被白白耗散，并提升长程微调的稳定性。

## 4. 在 PyTorch 中度量 LoRA 子空间健康度

不需要任何自定义 CUDA 算子，只需要两个轻量级几何诊断函数——**有效秩（Effective Rank）**与**跨块写–读主夹角余弦**，就能在微调训练早期捕捉到秩坍缩或层间漂移：

```python
import torch

@torch.no_grad()
def lora_effective_rank(B: torch.Tensor, A: torch.Tensor, eps: float = 1e-12) -> float:
    """
    在不构造 d_out x d_in 稠密矩阵的情况下计算 BA 的 Roy-Vetterli 有效秩。
    先对 B (d_out x r) 和 A^T (d_in x r) 做瘦 QR 分解，计算复杂度仅为 O((d_out + d_in) r^2)。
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
    返回上游写空间 col(B_upstream) 与下游读空间 row(A_downstream) 之间的主夹角余弦 cos(theta_i)。
    平方均值等于 ||U_l^T V_m||_F^2 / r，取值区间 [0, 1]。
    """
    U_l, _ = torch.linalg.qr(B_upstream.float(), mode="reduced")
    V_m, _ = torch.linalg.qr(A_downstream.float().T, mode="reduced")
    return torch.linalg.svdvals(U_l.T @ V_m).clamp(0.0, 1.0)
```

`lora_effective_rank` 中的计算技巧非常实用：直接乘出 `B @ A` 再做 SVD 会构造巨大的 `4096 x 14336` 临时张量，而先对 $$B$$ 与 $$A^\top$$ 做瘦 QR 分解，再对 $$r \times r$$ 核心矩阵求奇异值（例如 `16 x 16`），在 GPU 或 CPU 上只需微秒级开销。

## 5. 对大规模分布式微调的工程启示

在使用 `torchtitan`（HSDP）等框架进行分布式大模型微调与后训练时，上述几何视角会直接转化为三条实用的工程习惯：

- **盯住「有效秩」，别迷信超参 `r`：** 当你设了 `r = 64` 却发现 `effective_rank ≈ 3.2` 时，说明优化过程已被初始化尺度失衡或过强的权重衰减锁死。此时盲目调大 `r` 只会徒增显存与通信开销。
- **在盲调学习率之前先看跨块对齐度：** 当指令微调或推理对齐任务在 400–800 步突然出现不可解释的性能波动时，记录相邻注意力的 `o_proj` 与下游 MLP `gate/up_proj` 之间的主夹角余弦，往往能在验证集困惑度飙升之前提前暴露出层间子空间漂移。
- **把几何遥测挂在非关键路径上：** 在 HSDP 训练中每隔 100 个优化步在 Rank 0 上跑一次 `r x r` QR+SVD 诊断，对吞吐几乎零影响，却能让你看清适配器究竟是如何演化的。
