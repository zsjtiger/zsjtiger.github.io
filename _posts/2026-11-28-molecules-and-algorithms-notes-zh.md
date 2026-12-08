---
title: "为什么 AI 显著加速了新药研发的前半程，而后半程依然步履维艰"
date: 2026-11-28
permalink: /zh/posts/2026/11/molecules-and-algorithms-notes/
lang: zh
translation_url: /posts/2026/11/molecules-and-algorithms-notes/
series: "AI 与生命科学"
excerpt: "写作开源专著《分子与算法（2026）》的思考沉淀：临床前分子搜索与人体临床验证的不对称性、分子机器学习评测的三大常见陷阱，以及图 Transformer 在活性悬崖附近为何需要可认证鲁棒性。"
tags:
  - ai-pharma
  - drug-discovery
  - graph-learning
  - evaluation
---

2026 年 11 月，我完成并开源了 [《分子与算法：AI 药物研发全景（2026）》](https://zsjtiger.github.io/Molecules-and-Algorithms/)（[GitHub 仓库](https://github.com/zsjtiger/Molecules-and-Algorithms)）——一部共 31 章 7 篇及 3 个附录的 Quarto 技术书稿，包含 110 张自绘矢量图与 269 条参考文献。

写完这本书最大的收获，是迫使我正视机器学习顶会论文里的「理想数字」与真实临床患者结局之间那道极其顽固的鸿沟。

## 1. 2026 年的历史坐标

从几乎所有外部行业信号来看，2026 年都是 AI 制药迈入真实检验期的一年：
- **2026 年 1 月 14 日：** 美国 FDA 与欧洲 EMA 联合发布《药物研发中 AI 良好实践指导原则》十条，这是全球两大主流药品监管机构首次就同一议题形成共同文本。
- **2026 年 7 月：** 针对特发性肺纤维化的 320 人 III 期临床试验药物 *rentosertib* 完成登记——成为公开案例中首个进入关键性 III 期试验的「端到端 AI 药物」。
- **在研管线规模：** 全球处于临床阶段的 AI 药物项目已超过 170 个，2019 年以来流入该赛道的资本各方估计约 600 亿美元。

然而截至本书完成时，**主要市场尚未有任何一款由 AI 发现或设计的药物获批上市**。这两个事实同时成立。要理解这种张力，必须把新药研发流程剖开成两种截然不同的统计与科学机制。

## 2. 前半程加速 vs. 后半程瓶颈的本质不对称

贯穿《分子与算法》全书的一个核心判断是：新药研发在**临床前分子工程**与**人体临床生物学验证**之间存在一道清晰的分水岭：

<figure class="tech-diagram">
  <svg viewBox="0 0 760 270" width="760" height="270" role="img" aria-label="AI 药物研发漏斗：前半程分子搜索加速与后半程人体临床生物学瓶颈">
    <defs>
      <marker id="bio-zh-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
      </marker>
    </defs>

    <!-- Front Half -->
    <rect x="12" y="16" width="398" height="236" rx="10" fill="var(--accent-soft)" stroke="var(--global-base-color)" stroke-width="1.4" />
    <text x="211" y="42" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="11" font-weight="600" fill="var(--global-base-color)">前半程：分子与化学搜索（AI 杠杆极高）</text>

    <rect x="24" y="64" width="116" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="82" y="92" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">靶点与结构</text>
    <text x="82" y="112" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9" fill="var(--global-text-color-light)">多组学 · 结构预测</text>

    <line x1="140" y1="100" x2="152" y2="100" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bio-zh-arr)" />

    <rect x="155" y="64" width="116" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="213" y="92" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">苗头分子发现</text>
    <text x="213" y="112" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9" fill="var(--global-text-color-light)">虚拟筛选 · 生成模型</text>

    <line x1="271" y1="100" x2="283" y2="100" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#bio-zh-arr)" />

    <rect x="286" y="64" width="112" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="342" y="92" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">先导优化 ADMET</text>
    <text x="342" y="112" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9" fill="var(--global-text-color-light)">构效关系 · 逆合成</text>

    <text x="211" y="176" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" fill="var(--global-text-color)">湿实验反馈周期短（数天至数周）</text>
    <text x="211" y="198" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" fill="var(--global-text-color)">拥有百万级标准化 Assay 标注与物理先验</text>
    <text x="211" y="220" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="10.5" fill="var(--global-base-color)">显著压缩 Hit-to-PCC 临床前推进周期</text>

    <!-- Back Half -->
    <rect x="424" y="16" width="324" height="236" rx="10" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.4" />
    <text x="586" y="42" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="11" font-weight="600" fill="var(--accent-warm)">后半程：人体临床生物学（核心瓶颈）</text>

    <rect x="438" y="64" width="90" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="483" y="92" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">I 期临床</text>
    <text x="483" y="112" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9" fill="var(--global-text-color-light)">安全性 · PK</text>

    <rect x="541" y="64" width="90" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--accent-warm)" stroke-width="1.4" />
    <text x="586" y="92" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" font-weight="600" fill="var(--accent-warm)">II 期临床</text>
    <text x="586" y="112" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9" fill="var(--global-text-color-light)">人体有效性</text>

    <rect x="644" y="64" width="90" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="689" y="92" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" font-weight="600" fill="var(--global-text-color)">III 期临床</text>
    <text x="689" y="112" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="9" fill="var(--global-text-color-light)">确证性研究</text>

    <text x="586" y="176" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" fill="var(--global-text-color)">临床反馈周期漫长且昂贵（数年周期）</text>
    <text x="586" y="198" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" fill="var(--global-text-color)">体外实验难以观测人体复杂因果通路</text>
    <text x="586" y="220" text-anchor="middle" font-family="JetBrains Mono, Noto Sans SC, monospace" font-size="10.5" fill="var(--accent-warm)">II 期临床折戟主导总研发成本与风险</text>
  </svg>
  <figcaption>图 1：AI 已经在苗头发现与先导化合物优化阶段建立起明确的速度优势，但决定药物成败的 II 期人体疗效验证仍受制于因果生物学规律。</figcaption>
</figure>

在**前半程**，反馈回路密集、指标标准且周转较快：靶点结合亲和力、膜通透性、代谢稳定性以及合成可行性都能在受控条件下积累海量测量数据，主动学习与生成式模型能发挥巨大威力。

而在**后半程**，每一个真实样本都是一场耗时数年、耗资数千万至数亿美元的人体临床试验。绝大多数 II 期临床折戟并非因为分子打不中靶点，而是因为**调控该靶点在真实人体中并没能因果性地逆转疾病进程**，或者暴露出动物模型里看不见的通路代偿与毒性。把配体设计速度再提高十倍，也无法挽救一个不成立的靶点假设。

## 3. 分子机器学习评测的三大误导性陷阱

即便聚焦在前半程，如果模型评测脱离了药物化学的结构背景，基准测试分数也极易制造虚假繁荣：

| 常见失效模式 | 常规随机评测为何失真 | 工程化评测修正方案 |
| :--- | :--- | :--- |
| **同系物泄漏（随机划分）** | 同一篇专利/论文里的极相似衍生物被同时拆入训练集与测试集 | 采用 **Bemis–Murcko 骨架划分** 或按专利/文献时间的**时间划分** |
| **活性悬崖（Activity Cliffs）** | Tanimoto 相似度 $$T_c > 0.85$$ 但活性相差 $$\ge 100\times$$ 的分子对会被平滑图嵌入抹平 | 在全局指标之外，单独报告**活性悬崖样本子集上的 RMSE / Spearman** |
| **Assay 实验条件混杂** | 直接混合 ChEMBL 中不同细胞系、缓冲液与截断阈值的 IC50/Ki 数据 | 按**实验协议与靶点构建体**严格分层，并保留截断符号（`>`、`<`） |

当某个模型在 ChEMBL 随机划分上给出漂亮的全局 $$R^2$$ 时，它往往只是在做专利骨架内的近邻查表，而非真正学会了可跨系列迁移的构效关系（SAR）。

## 4. 图 Transformer 的脆弱性与可认证鲁棒性

活性悬崖同时揭示了我在鲁棒性研究（**GTCert**）中所关注的另一类核心问题：**图 Transformer 在离散分子编辑下的全局敏感性**。

传统消息传递 GNN 严格沿着化学键邻域逐跳聚合信息，而图 Transformer 在全图所有原子对之间直接计算全局自注意力，并辅以最短路径距离、中心性或边偏置编码。全局注意力固然擅长捕获长程构象与药效团相互作用，但也使得单个原子或单根化学键的微小扰动（例如甲基化或杂原子替换）就能改写整张分子图的注意力权重分布。

为了严格刻画图 Transformer 的预测在有界结构扰动下何时值得信赖，**注意力掩码随机平滑（Attention-Mask Randomized Smoothing）** 将离散的边或注意力掩码结构视为随机变量。对于原始确定性分类器 $$f(G)$$，构造平滑预测器：

$$
g(G) = \arg\max_{c \in \mathcal{Y}} \;\mathbb{P}_{\varepsilon \sim \mathcal{D}(G)}\!\left[f(G \oplus \varepsilon) = c\right],
$$

其中 $$\varepsilon$$ 按标定的离散分布对注意力边执行随机掩码或微扰。基于最高预测类别概率下界 $$p_A$$ 与次高类别上界 $$p_B$$ 应用 Neyman–Pearson / Clopper–Pearson 置信下界估计，即可推导出**可证明的认证鲁棒半径** $$R$$：只要对输入图的离散编辑不超过半径 $$R$$，平滑预测结果在数学上保证不会发生翻转。

## 5. 防止信息泄漏的分子评测脚手架（Python）

在相信任何分子性质预测模型或图 Transformer 在新靶点上的表现前，建议先按 **Bemis–Murcko 骨架**与**活性悬崖**做好分层验证。下面这段基于 RDKit 的模式可直接嵌入日常评测流水线（见《分子与算法》第 23 章）：

```python
from collections import defaultdict
import numpy as np
from rdkit import Chem, DataStructs
from rdkit.Chem import AllChem
from rdkit.Chem.Scaffolds import MurckoScaffold

def murcko_scaffold_groups(smiles_list: list[str]) -> dict[str, list[int]]:
    """按通用 Bemis-Murcko 骨架对分子索引分组，避免同系列衍生物泄漏。"""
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
    potency_gap: float = 2.0,  # pIC50 / pKi 对数尺度下 >= 100 倍活性跃迁
) -> np.ndarray:
    """标记至少参与一对活性悬崖配对的分子索引。"""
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

## 《分子与算法》全书快速阅读路径

如果你来自机器学习或系统工程背景，想高效进入这 31 章内容，可以按以下路径切入：

- **建立产业坐标（第一篇）：** 第 1–6 章梳理新药研发单位经济账、历史演进、跨国药企合作版图与中国本土生态。
- **核心算法全貌（第二篇）：** 第 7–16 章深入分子表征、靶点发现、蛋白结构预测、虚拟筛选、分子生成、ADMET、逆合成、生物大分子、临床 AI 与科研智能体。
- **数据与平台工程（第三–四篇）：** 第 17–21 章剖析公开数据集系统性缺陷、专有数据飞轮、开源工具链选型与药物研发平台工程架构。
- **严谨评测与监管现实（第五–七篇）：** 第 22–31 章拆解基准陷阱、临床生物学瓶颈、FDA/EMA/NMPA 合规框架及 2027–2035 年可验证里程碑清单。
