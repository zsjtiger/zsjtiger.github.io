---
title: "从零构建 CrossNow：AWS EKS 上的多租户医药 SaaS、Schema 隔离与生产级 LLM Agent"
date: 2026-09-09
permalink: /zh/posts/2026/09/crossnow-lessons/
lang: zh
translation_url: /posts/2026/09/crossnow-lessons/
series: "系统架构"
excerpt: "从零构建医药商业化多租户 SaaS 与 MaaS 平台的三年工程复盘：PgBouncer 事务池背后的 PostgreSQL Schema 隔离、带外鉴权的 MCP/Pydantic AI 智能体，以及 AWS EKS 上的 IRSA 安全边界。"
tags:
  - systems
  - saas
  - aws-eks
  - llm-agents
  - mcp
---

创立并打造 **CrossNow** 三年来，真正决定系统成败的往往不是某个单一业务功能，而是横跨**严格企业级租户隔离**、**高吞吐关系型分析负载**与**基于敏感商业医药数据的 LLM Agent** 之间的架构接缝。

药企商业化团队的工作流容不得概率性的「差不多」：HCP（医疗专业人士）画像、辖区划分、销售效能指标（SFE）、拜访计划执行以及合规的医学/商业汇报材料生成，背后都有严格的合规与权限审计约束。在 Veeva 近八年从事多租户云 CRM 研发，以及更早年在 Servier 与 Pfizer 深耕 SFE、CRM 和 MDM 系统之后，从白纸起步设计 CrossNow 意味着要在 Day 1 就做出清晰的架构押注，并坦然承担每一项设计选择带来的运维代价。

本文梳理 CrossNow 运行在 AWS EKS 上的三项核心工程实践：数据库隔离边界的选型逻辑、PgBouncer 连接池下的 `search_path` 陷阱规避，以及如何通过 MCP 与 Pydantic AI 构建确定性、租户安全的生产级智能体。

## 1. 选择多租户数据库隔离边界

多租户 SaaS 的数据层设计通常位于三条经典路径之间：**Pool（共享表 + `tenant_id` 与 RLS）**、**Bridge（共享数据库实例 + 按租户划分 PostgreSQL Schema）**，以及 **Silo（每客户独立数据库实例或集群）**。

在医药 SaaS 场景下，客户诉求天然朝两个相反方向拉扯：
- 成长型 Biotech 希望快速上线、按订阅付费且免维护（倾向于 Pool 共享）。
- 合规审查、安全审计与数据驻留要求清晰的逻辑隔离、干净的离网数据导出能力，以及在重度 SFE 聚合计算时对其他租户零影响（倾向于 Silo 隔离）。

| 评估维度 | 共享表 + RLS（Pool） | 按租户划分 Schema（Bridge） | 独立数据库实例（Silo） |
| :--- | :--- | :--- | :--- |
| **租户数据导出 / 下线清理** | 需编写复杂过滤脚本 | `pg_dump --schema=t_xyz` | 物理快照或整库导出 |
| **漏写 `WHERE` 的爆炸半径** | 极高风险（依赖 RLS 永不被绕过） | 绑定 `search_path` 后天然隔离 | 物理层面完全隔离 |
| **连接池复用效率** | 高 | 高（需配合 `SET LOCAL` 纪律） | 超过百租户后池化效率急剧下降 |
| **DDL 迁移复杂度** | 单次执行 | 遍历 `N` 个租户 Schema 顺序升级 | 遍历 `N` 个连接池与实例 |
| **单租户定制扩展能力** | 局限于 JSONB 扩展字段 | 允许干净的租户级表结构覆盖 | 完全自由 |
| **20–200 租户规模的成本** | 最低 | 低至中等 | 最高 |

我们最终在 PostgreSQL 上选择了 **Bridge（Schema-per-Tenant）** 作为标准租户架构，同时保留将战略级大客户无感路由至独立 RDS 集群的能力。支撑这一体系可维护性的核心不变式非常纯粹：**业务代码永远不拼接带租户前缀的 SQL**。所有领域查询只写不带前缀的表名（`hcp_profiles`、`visit_records`、`sfe_quotas`），由请求事务层统一将 `search_path` 锚定到目标租户 Schema。

<figure class="tech-diagram">
  <svg viewBox="0 0 760 320" width="760" height="320" role="img" aria-label="CrossNow AWS EKS 多租户请求与 MCP 智能体网关生命周期">
    <defs>
      <marker id="cn-zh-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--global-base-color)" />
      </marker>
      <marker id="cn-zh-arrow-warm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-warm)" />
      </marker>
    </defs>

    <!-- Edge -->
    <rect x="14" y="106" width="124" height="96" rx="8" fill="var(--surface-subtle)" stroke="var(--global-border-color)" stroke-width="1.5" />
    <text x="76" y="136" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="var(--global-base-color)">接入层</text>
    <text x="76" y="158" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">Route53 + ALB</text>
    <text x="76" y="178" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="var(--global-text-color-light)">*.crossnow.cn</text>

    <line x1="138" y1="154" x2="174" y2="154" stroke="var(--global-base-color)" stroke-width="1.6" marker-end="url(#cn-zh-arrow)" />

    <!-- EKS Pod -->
    <rect x="178" y="34" width="218" height="248" rx="10" fill="var(--surface-subtle)" stroke="var(--global-dark-border-color)" stroke-width="1.5" />
    <text x="287" y="58" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="var(--global-base-color)">AWS EKS POD (IRSA)</text>

    <rect x="194" y="72" width="186" height="54" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" stroke-width="1.2" />
    <text x="287" y="95" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">租户上下文中间件</text>
    <text x="287" y="114" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="var(--global-text-color-light)">JWT + Host -&gt; tenant_slug</text>

    <line x1="287" y1="126" x2="287" y2="148" stroke="var(--global-base-color)" stroke-width="1.5" marker-end="url(#cn-zh-arrow)" />

    <rect x="194" y="152" width="186" height="52" rx="6" fill="var(--surface-elevated)" stroke="var(--global-border-color)" stroke-width="1.2" />
    <text x="287" y="174" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">核心 API 与 SFE 服务</text>
    <text x="287" y="192" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="var(--global-text-color-light)">BEGIN; SET LOCAL search_path</text>

    <line x1="287" y1="204" x2="287" y2="220" stroke="var(--accent-warm)" stroke-width="1.5" marker-end="url(#cn-zh-arrow-warm)" />

    <rect x="194" y="222" width="186" height="46" rx="6" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" stroke-width="1.2" />
    <text x="287" y="242" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">Pydantic AI / MCP 运行时</text>
    <text x="287" y="259" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="var(--accent-warm)">带外注入 RBAC 与租户边界</text>

    <line x1="396" y1="178" x2="434" y2="112" stroke="var(--global-base-color)" stroke-width="1.6" marker-end="url(#cn-zh-arrow)" />
    <line x1="396" y1="245" x2="434" y2="245" stroke="var(--accent-warm)" stroke-width="1.6" marker-end="url(#cn-zh-arrow-warm)" />

    <!-- PgBouncer -->
    <rect x="438" y="64" width="120" height="90" rx="8" fill="var(--surface-elevated)" stroke="var(--global-border-color)" stroke-width="1.5" />
    <text x="498" y="92" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="var(--global-base-color)">连接池</text>
    <text x="498" y="114" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="var(--global-text-color)">PgBouncer</text>
    <text x="498" y="134" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="var(--global-text-color-light)">transaction 模式</text>

    <line x1="558" y1="109" x2="594" y2="109" stroke="var(--global-base-color)" stroke-width="1.6" marker-end="url(#cn-zh-arrow)" />

    <!-- PostgreSQL Tenant Schemas -->
    <rect x="598" y="34" width="148" height="152" rx="8" fill="var(--surface-subtle)" stroke="var(--global-dark-border-color)" stroke-width="1.5" />
    <text x="672" y="56" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" fill="var(--global-base-color)">POSTGRESQL</text>
    <rect x="612" y="68" width="120" height="30" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="672" y="87" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="var(--global-text-color)">schema: t_alpha</text>
    <rect x="612" y="105" width="120" height="30" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="672" y="124" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="var(--global-text-color)">schema: t_beta</text>
    <rect x="612" y="142" width="120" height="30" rx="5" fill="var(--surface-elevated)" stroke="var(--global-border-color)" />
    <text x="672" y="161" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="var(--global-text-color-light)">schema: shared</text>

    <!-- MCP Tools & Model Gateway -->
    <rect x="438" y="206" width="308" height="76" rx="8" fill="var(--surface-elevated)" stroke="var(--global-border-color)" stroke-width="1.5" />
    <text x="592" y="229" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="var(--accent-warm)">MCP 工具与 MaaS 模型网关</text>
    <text x="592" y="249" text-anchor="middle" font-family="Inter, Noto Sans SC, sans-serif" font-size="11.5" fill="var(--global-text-color)">CRM 拜访工具 · SFE 分析 · PPT 渲染任务</text>
    <text x="592" y="268" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="var(--global-text-color-light)">IRSA 隔离 S3 产物 + 全链路审计日志</text>
  </svg>
  <figcaption>图 1：CrossNow 在 AWS EKS 上的请求生命周期——关系状态通过事务级 PostgreSQL Schema 隔离，智能体工具则通过带外上下文注入完成租户与权限收口。</figcaption>
</figure>

## 2. PgBouncer 事务连接池陷阱与 `search_path` 安全边界

按租户划分 Schema 在单连接下极其顺畅，但只要在数据库前端引入 **PgBouncer `transaction` 事务级池化**，就必须严防跨请求状态泄漏。在事务池模式下，后端真实数据库连接在 `COMMIT` 或 `ROLLBACK` 的瞬间就会归还给连接池；如果应用代码在事务外执行了会话级 `SET search_path TO t_alpha;`，下一个复用了同一条后端 Socket 的 `t_beta` 请求就可能错误命中 `t_alpha` 的表！

<div class="callout callout--warning">
  <div class="callout__title">生产环境铁律</div>
  <p>在事务级连接池后端，严禁执行会话级 <code>SET search_path</code>。必须把租户切换严格包裹在显式事务内，使用 <code>SET LOCAL search_path</code>（随事务结束自动回滚重置），同时对租户标识符做正则白名单校验并显式置入 <code>pg_catalog</code>。</p>
</div>

我们在异步 SQLAlchemy 会话依赖层强制落地如下封装，确保没有任何接口或异步 Worker 能绕过租户边界直接查库：

```python
import re
from contextlib import asynccontextmanager
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

TENANT_SLUG_RE = re.compile(r"^t_[a-z0-9_]{2,40}$")

@asynccontextmanager
async def tenant_session(
    session_factory: async_sessionmaker[AsyncSession],
    tenant_schema: str,
):
    if not TENANT_SLUG_RE.fullmatch(tenant_schema):
        raise ValueError(f"Rejected invalid tenant schema identifier: {tenant_schema!r}")

    async with session_factory() as session:
        async with session.begin():
            # SET LOCAL 将 search_path 严格限定在当前事务生命周期内，
            # 在 PgBouncer 回收连接前自动失效；显式加入 pg_catalog 防止对象遮蔽。
            await session.execute(
                text(f"SET LOCAL search_path = {tenant_schema}, shared, pg_catalog")
            )
            yield session
```

另外两条工程细节让这套方案长期稳定运转：

1. **禁止回退到 `public`：** `search_path` 中刻意剔除了 `public`。一旦有研发同学忘记走 `tenant_session` 包装，PostgreSQL 会立刻报错 `relation does not exist`，绝不会悄无声息地误读或写入 `public` 里的残留表。
2. **确定性的 Alembic 多 Schema 迁移：** 数据库迁移绝不能塞进应用 Pod 启动钩子。我们的 CI/CD 流水线读取 `shared.tenants` 注册表，在租户级 Advisory Lock 保护下顺序执行 `alembic upgrade`，记录每个 Schema 的版本校验和，并把全量 Schema 收敛作为新版本 Pod 放量的前置门禁。

## 3. 基于 MCP 与 Pydantic AI 的生产级 LLM Agent

药企商业化团队不需要陪聊玩具，他们需要能够规划 HCP 拜访、定位辖区 SFE 异常波动并生成合规汇报材料的生产力工具。早期测试无约束的 ReAct 自由循环时，几乎一定会撞上可预见的失效模式：幻觉构造出不存在的过滤字段、全表扫描把几百行数据塞进上下文，以及下游渲染前频繁崩溃的弱类型 JSON。

让智能体在 CrossNow 生产环境真正可靠的两条原则是：

### 原则一：绝不通过 Prompt 传递安全边界

永远不要让大模型在工具入参里自己填写 `tenant_id="t_alpha"` 或 `rep_id="u_42"`——一旦遭遇提示词注入或模型漂移，这个参数就会失控。相反，我们的 MCP Server 与 Pydantic AI 运行时从验签后的 JWT 与 EKS 请求上下文中**带外（Out-of-band）**注入不可变的 `AgentDeps`：

```python
from dataclasses import dataclass
from datetime import date
from pydantic import BaseModel, Field
from pydantic_ai import Agent, RunContext

@dataclass(frozen=True)
class AgentDeps:
    tenant_schema: str
    user_id: str
    territory_ids: tuple[str, ...]
    session_factory: object

class VisitBrief(BaseModel):
    hcp_name: str
    priority_tier: str = Field(pattern=r"^(A|B|C)$")
    key_signals: list[str] = Field(min_length=1, max_length=5)
    recommended_next_action: str
    target_visit_date: date

visit_agent = Agent(
    "openai:gpt-4.1",  # 内部统一通过 CrossNow MaaS 网关路由
    deps_type=AgentDeps,
    output_type=VisitBrief,
    system_prompt=(
        "Prepare a concise pre-call briefing using only verified CRM and SFE tool outputs. "
        "Never extrapolate missing clinical or prescription numbers."
    ),
)

@visit_agent.tool
async def fetch_hcp_visit_history(
    ctx: RunContext[AgentDeps],
    hcp_id: str,
    lookback_days: int = 90,
) -> dict:
    # 租户隔离与辖区 RBAC 权限在受信任代码中强制校验，绝不委托给模型生成参数。
    bounded_days = max(7, min(lookback_days, 365))
    async with tenant_session(ctx.deps.session_factory, ctx.deps.tenant_schema) as db:
        row = await db.execute(
            text("""
                SELECT h.full_name, h.tier, COUNT(v.id) AS recent_visits, MAX(v.visited_at) AS last_visit
                FROM hcp_profiles h
                LEFT JOIN visit_records v
                  ON v.hcp_id = h.id
                 AND v.visited_at >= CURRENT_DATE - (:days * INTERVAL '1 day')
                WHERE h.id = :hcp_id
                  AND h.territory_id = ANY(:territories)
                GROUP BY h.full_name, h.tier
            """),
            {
                "hcp_id": hcp_id,
                "days": bounded_days,
                "territories": list(ctx.deps.territory_ids),
            },
        )
        return dict(row.mappings().first() or {})
```

### 原则二：在昂贵副作用发生前收敛强类型契约

在我们的 **PPT 生成智能体** 中，把「语义规划」与「版式渲染」彻底拆开使失败率大幅下降。智能体绝不直接拼装底层 PowerPoint XML 或动态生成任意画图脚本，而是先输出一份通过 Pydantic 严格校验的 `DeckSpec` 结构体（页型布局、字数预算、受控图表查询 ID、溯源脚注），再交由确定性的无头渲染 Worker 编译为 `.pptx` 并上传至租户隔离前缀的 S3（通过短效预签名 URL 下载）。

每一次工具调用都会把 `(request_id, tenant_schema, user_id, tool_name, sanitized_args, latency_ms)` 写入只增不删的审计流。当区域经理追问「为什么智能体建议优先拜访这位医生」时，背后执行的 SQL 参数与原始业务记录全部有据可查。

## 4. AWS EKS 运维纪律与三年复盘

在 **AWS EKS** 上同时托管低延迟事务型 CRM 接口和突发高耗时的 AI 渲染任务，教会了我们尽早隔离故障域：

- **按能力划分 IRSA 最小权限：** 核心 API Pod 仅持有各自所需的密钥与 S3 前缀权限；文档渲染 Worker 没有任何 RDS 写权限；只有 MaaS 模型网关持有上游模型推理凭证，业务微服务全程不接触裸 API Key。
- **节点组物理隔离：** 对延迟敏感的 CRM/SFE 接口部署在稳定的计算节点组并配置 PodDisruptionBudget；而 PPT 渲染、文档解析与向量化任务则跑在独立的弹性节点组中，防止重型渲染任务抢占 CPU 拖垮在线业务。
- **长连接流式超时治理：** 智能体工作流通过 SSE（Server-Sent Events）实时推送推理进度，配合 ALB 超过 120 秒的空闲超时与定期心跳帧，避免同步 HTTP 连接超时雪崩。

<div class="callout callout--insight">
  <div class="callout__title">如果重来一遍：哪些会坚持，哪些会更早做</div>
  <p><strong>坚决保留：</strong><code>SET LOCAL search_path</code> 支撑的 Schema-per-Tenant 隔离、带外鉴权的 MCP 工具契约，以及先收敛强类型中间态再触发文档渲染的流水线。<br/>
  <strong>更早落地：</strong>从 Day 1 就建设按租户维度的慢查询计划回归检测与 MaaS Token 成本归因标签——一旦企业客户全面启用，推理账单与大租户的复杂 SFE 报表会比你想象得更快出现。</p>
</div>
