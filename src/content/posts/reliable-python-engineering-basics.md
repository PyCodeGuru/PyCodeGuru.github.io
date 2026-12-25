---
title: "Python 可靠工程起步：从一次性脚本到可维护自动化工具"
description: "AI 时代写一个能跑的 Python 脚本只要 3 分钟，但要让它在三个月后依然可靠、能交给团队复用，需要补齐哪 4 块最小工程基石？"
pubDate: 2026-12-03
category: "python"
tags: ["Python", "Software Engineering", "Testing", "CLI"]
featured: false
weekly: true
readingTime: "6 min read"
---

用 Python 写脚本解决日常工程问题非常爽：导入几个库、写 80 行代码、跑通输出结果，任务结束。

但只要这个脚本开始被每周重复调用，或者要分享给同事一起用，「一次性脚本」的隐患就会集中爆发：硬编码路径换台机器就报错、上游日志多了一列导致静默算错、改一行逻辑不敢确定有没有弄坏旧功能。

在 AI 辅助编程让写代码几乎零成本的今天，**把脚本升级成可靠小工具的 4 块最小工程基石**反而最值得花时间掌握。

## 1. 清晰的 CLI 入口与参数显式化

绝不要把输入路径、输出目录或运行开关写死在代码中间。用标准库 `argparse`（或 `typer`）把所有外部依赖显式暴露成命令行参数，并附带清晰 `--help` 说明：

```python
from pathlib import Path
import argparse

def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Analyze verification logs.")
    parser.add_argument("--input", type=Path, required=True, help="Path to raw log file")
    parser.add_argument("--output", type=Path, default=Path("report.json"))
    parser.add_argument("--strict", action="store_true", help="Fail on malformed lines")
    return parser.parse_args()
```

这样既方便自己在终端复用，也天然适合未来接入定时任务或交给 AI Agent 调用。

## 2. 边界数据用类型标注 + 结构化校验

脚本里最隐蔽的 Bug，往往来自把嵌套 `dict` 传来传去却没人记得每个键是什么类型。给核心数据结构加上 `@dataclass`（或 `pydantic`）和完整类型标注，再配合 `ruff` 与 `mypy`：

- 函数签名本身就是最好的文档；
- 静态检查能在运行前拦掉拼写错误与空值遗漏；
- AI 后续帮你重构这个仓库时，也能准确理解数据契约。

## 3. 写 3 个最值钱的 `pytest` 测试，而不是追求 100% 覆盖率

很多工程师不写测试，是因为以为写测试就得搭一套庞大框架。对于内部或个人自动化工具，只需要先写 **3 个高价值测试** 就足够挡掉 80% 的事故：

1. **Happy Path**：给一份最小脱敏样例输入，断言输出结构和关键字段正确；
2. **脏数据 / 边界输入**：空文件、缺字段、非法编码时，工具给出清晰报错而非静默输出错误结果；
3. **回归用例**：每当线上踩到一个真实坑，把脱敏后的最小复现片段加进测试目录。

## 4. 失败可见与安全退出（Failure Recovery）

可靠工具的核心特征，不是「永远不报错」，而是**报错时现场清晰、不污染已有数据**：

- 写入关键输出文件时，先写临时文件再原子替换（`tmp.replace(target)`），避免中途崩溃留下半截损坏文件；
- 用结构化日志区分正常进度与异常警告，返回明确的退出码（成功 `0`，失败非 `0`）。

## 行动原则

下次写完一个 Python 脚本时问自己一句：**「这个脚本未来会被运行超过 3 次吗？」**如果答案是肯定的，顺手花 20 分钟补齐上面 4 点——未来的你和你的协作者都会非常感谢这个决定。
