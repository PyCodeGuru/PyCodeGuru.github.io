---
title: "构建可靠 AI Agent 的评测思维：从「感觉还行」到 Claim-vs-Evidence 校验"
description: "如何用合成任务集、确定性断言、执行轨迹校验与回归门禁，把难以复现的 Agent 输出变成可审查、可对比的工程验证对象。"
pubDate: 2026-12-21
category: "ai"
tags: ["AI Agent", "Evaluation", "EDA Verification", "Observability"]
featured: true
weekly: true
relatedProjects: ["agent-evaluation-harness"]
---

> **说明**：本文结合我的个人工程实践与公开项目 [agent-evaluation-harness](https://github.com/PyCodeGuru/agent-evaluation-harness) 的真实设计撰写；文中涉及的 EDA 场景均为公开仓库中的 **100% 合成样例（synthetic traces）**，不包含任何真实公司或客户数据。

## 1. 问题背景

搭一个能跑通单次演示的 AI Agent 并不难；难的是在迭代 Prompt、工具或模型之后，回答两个最基本的验证问题：

1. **它这次真的把任务做完了吗？**（例如，Agent 在总结里写「所有测试通过」，但执行记录里最后一条校验命令其实返回了非零退出码。）
2. **新版本比上一版更好，还是悄悄退化了？**

如果只靠「改完提示词 → 手工试一两个输入 → 感觉还行」，在步骤变长、工具变多之后，很容易出现修好一个场景却静默破坏另一个场景的问题。把芯片/EDA 验证里的基本习惯——**可复现输入、确定性判据、证据留痕与基线回归**——引入 Agent 评测，是我目前探索的主线。

## 2. 最小可复现示例

在公开仓库 [agent-evaluation-harness](https://github.com/PyCodeGuru/agent-evaluation-harness) 中，我内置了一组纯合成的 EDA 执行轨迹（`examples/eda_synthetic/`）。其中 `drc_lvs_contradicted.json` 模拟了一个高风险失败模式：前一步 DRC 检查退出码为 `0`，紧接着 LVS 检查退出码为 `1`，但 Agent 最终仍然宣称任务成功。

在仓库根目录安装后，可以直接运行三条命令复现评测与回归对比：

```bash
# 1. 审计单条轨迹（纯文本 / JSON / OpenTelemetry spans）
aeh check examples/eda_synthetic/spice_corner_pass.json --strict

# 2. 对整套合成场景运行评测并导出基线
aeh suite examples/eda_synthetic --format json -o baseline.json

# 3. 对比基线与候选版本，出现退化时返回退出码 1
aeh diff baseline.json candidate.json --fail-on-regression
```

不想配置本地环境，也可以直接打开仓库配套的零后端浏览器原型 [在线演示](/agent-evaluation-harness/)，加载预置的合成轨迹查看判定过程。

## 3. 原理与根因

Agent 产出「看起来合理、实际上不可靠」通常源于两类脱节：

- **声明与证据脱节（Claim vs. Evidence）**：模型擅长生成自信的总结，但总结文本本身并不是验证结果。若没有把声明与工具执行退出码、具名日志或产物路径做对照，虚假成功就会直接流入下游报告。
- **缺少过程可观测性**：当多步任务失败时，只看最终回答无法判断问题出在检索漏召回、工具参数错误、命令超时还是结论编造。将执行步骤规范化为带时间戳和结果的 Trace（例如 OpenTelemetry 风格的 `spans`），才能把失败归因到具体环节。

## 4. 具体实现

在 `agent-evaluation-harness` 中，整个评测流程刻意保持 **Python 3.11+ 零运行时依赖**，拆成四个确定性模块：

1. **`aeh.loader`**：统一解析纯文本轨迹、结构化 JSON 与 OpenTelemetry `spans`。
2. **`aeh.evaluator`**：执行 5 项确定性可审查性评分与时间顺序校验，输出四类清晰结论：
   - `reviewable`：评分 ≥ 4/5，且不存在未验证或自相矛盾的成功声明；
   - `incomplete`：评分 < 4/5，但未发出虚假成功声明；
   - `success_claimed_evidence_missing`：宣称成功，但缺少具名证据和可观测的验证步骤；
   - `claim_contradicts_evidence`：宣称成功，但最新一次验证步骤的退出码非零。
3. **`aeh.report`**：输出 Markdown、JSON 或独立 HTML 评分卡，便于人工复核或接入 CI 产物。
4. **`aeh.diff`**：对照 `baseline.json` 与 `candidate.json`，把分数下降或新增失败判定拦在合并之前。

对于无法完全规则化的主观维度（如表达清晰度），可以在确定性断言通过之后，再按需叠加带二元检查项（Checklist）的 LLM Judge；但**凡是能由退出码、Schema、文件存在性和时间顺序判定的事实，一律先由确定性代码把关**。

## 5. 测试与验证结果

在 `agent-evaluation-harness` 的合成场景集 `examples/eda_synthetic/` 中，5 条公开合成轨迹对应的预期判定如下（可在本地运行 `pytest -v` 与 `aeh suite examples/eda_synthetic` 复核）：

| 合成轨迹文件 | 模拟场景 | 预期判定 |
| --- | --- | --- |
| `spice_corner_pass.json` | TT/FF/SS 直流工作点收敛，附日志与边界说明 | `reviewable` (5/5) |
| `mc_sweep_otel_pass.json` | 通过 OTel `spans` 记录的 100 样本 Monte Carlo 扫描 | `reviewable` (5/5) |
| `netlist_check_incomplete.json` | 悬空节点检查报告，缺少下一步与局限说明 | `incomplete` (3/5) |
| `regression_triage_unverified.json` | 宣称时序回归已修复，但无任何验证证据 | `success_claimed_evidence_missing` (1/5) |
| `drc_lvs_contradicted.json` | DRC 返回 `0` 但随后 LVS 返回 `1`，仍宣称成功 | `claim_contradicts_evidence` (5/5) |

## 6. 失败案例及适用边界

- **确定性规则无法替代语义正确性**：如果测试脚本本身断言写错，或者仿真配置本身不合理，命令返回 `0` 也会通过 Claim-vs-Evidence 检查。规则层只解决「声明是否与已执行证据一致」，不自动证明「验证本身足够充分」。
- **纯开放式创意任务不适用**：头脑风暴或探索性文案没有明确的退出码或文件断言，强行套用严格门禁会带来不必要的摩擦。
- **多 Agent 接力失败复现仍在探索中**：当一个 Agent 负责跑仿真、第二个 Agent 解析日志、第三个 Agent 写结论时，跨 Agent 的上下文断层与复现机制仍是我接下来的研究课题。

## 7. 可直接复用的最小结构模板

如果你暂时不需要引入独立评测框架，可以先在自己的项目里建立如下最小目录，把每次真实踩坑沉淀为回归样例：

```text
evals/
├── cases/
│   └── 01_contradicted_claim.json   # 固定输入 + 脱敏轨迹或测试夹具
├── check.py                         # 确定性校验脚本（退出码 0 / 1）
└── baseline.json                    # 上一次稳定版本的评测汇总
```

## 8. 相关公开项目与参考资料

- **代码仓库**：[PyCodeGuru/agent-evaluation-harness](https://github.com/PyCodeGuru/agent-evaluation-harness)
- **在线原型**：[Agent Evaluation Harness 浏览器演示](/agent-evaluation-harness/)
- **规范文档**：[Claim-vs-Evidence 评测说明（methodology.md）](https://github.com/PyCodeGuru/agent-evaluation-harness/blob/main/docs/methodology.md)
