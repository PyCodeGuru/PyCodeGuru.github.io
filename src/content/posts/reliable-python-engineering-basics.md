---
title: "Python 可靠工程起步：从一次性脚本到可维护自动化工具"
description: "写一个能跑的 Python 脚本很容易，但要让它在几个月后依然可复现、可测试、报错现场清晰，需要补齐哪 4 块最小工程基石？"
pubDate: 2026-12-03
category: "python"
tags: ["Python", "Software Engineering", "Testing", "CLI"]
featured: false
weekly: true
relatedProjects: ["x2doc", "agent-evaluation-harness"]
---

> **说明**：本文总结自我在维护 [x2doc](https://github.com/PyCodeGuru/x2doc)、[agent-evaluation-harness](https://github.com/PyCodeGuru/agent-evaluation-harness) 等 Python 个人工具时的实际工程实践。

## 1. 问题背景

用 Python 写一个 80 行的自动化脚本非常快：读入文件、做点解析、输出结果，马上见效。

但当脚本开始被每周反复运行、需要交给协作者复用，或者要在不同机器之间迁移时，一次性脚本的脆弱性很快就会暴露出来：

- 路径写死在源码中间，换台机器就报错；
- 上游输入缺字段或编码异常时，脚本静默产出错误统计；
- 修改某段解析逻辑时，没有自动化测试确认旧行为没有被破坏；
- 程序中途中断时，把半截不完整的输出写进了目标文件。

## 2. 最小可复现示例

下面是一段刻意精简的 CLI 骨架，演示了**显式参数、类型化结构、原子写入与明确退出码**四个基本要素：

```python
from __future__ import annotations

import argparse
import json
import sys
from dataclasses import asdict, dataclass
from pathlib import Path


@dataclass(frozen=True)
class ParseSummary:
    total_lines: int
    error_lines: int


def summarize_log(path: Path) -> ParseSummary:
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()
    errors = sum(1 for line in lines if "ERROR" in line)
    return ParseSummary(total_lines=len(lines), error_lines=errors)


def write_json_atomic(target: Path, payload: dict[str, object]) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_suffix(target.suffix + ".tmp")
    tmp.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp.replace(target)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Summarize error count in a text log.")
    parser.add_argument("--input", type=Path, required=True, help="Input log file")
    parser.add_argument("--output", type=Path, required=True, help="Output JSON path")
    args = parser.parse_args(argv)

    if not args.input.is_file():
        print(f"error: input file not found: {args.input}", file=sys.stderr)
        return 2

    summary = summarize_log(args.input)
    write_json_atomic(args.output, asdict(summary))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

## 3. 原理与根因

一次性脚本之所以难以长期维护，本质上是**把「数据契约」「运行环境」和「失败处理」全部隐含在了作者当时的记忆里**。当时间过去三个月，或者需要让 AI Coding Agent 接手改动时，隐含假设一旦丢失，修改成本就会陡增。

## 4. 具体实现：四块最小工程基石

### 1. 显式 CLI 入口与分层退出码
使用标准库 `argparse`（或 `typer`）暴露全部外部路径与开关，并约定一致的退出码——例如在 `agent-evaluation-harness` 中：
- `0`：正常完成且通过校验；
- `1`：运行完成，但严格模式或回归门禁判定失败；
- `2`：输入或用法错误（文件不存在、JSON 格式错误、编码异常等）。

### 2. 边界数据使用类型标注与 `@dataclass`
尽量避免把层层嵌套的裸 `dict` 在函数之间传来传去。对核心输入输出定义 `@dataclass`，再配合 `ruff` 做代码风格与基础静态检查，可以提前拦截拼写错误和字段遗漏。

### 3. 从三类最小 `pytest` 用例起步
不必一开始就追求极高的覆盖率数字，优先补齐三类最实用的测试：
- **正常路径（Happy Path）**：用一份小型脱敏夹具验证核心输出结构；
- **异常与边界输入**：空文件、缺失路径、非法格式时返回预期错误码，不静默输出脏数据；
- **回归用例**：每次真实使用中遇到 Bug，把最小复现输入固化进 `tests/`。

### 4. 原子写入与可观测报错
写关键产物时先写 `.tmp` 临时文件再调用 `Path.replace()`，降低中断导致文件损坏的风险；出错信息输出到 `stderr` 并带上具体路径或参数上下文。

## 5. 测试与验证结果

为上面的示例补充一个最小 `pytest` 文件即可快速验证正常路径与缺失文件分支：

```python
from pathlib import Path
from log_tool import main


def test_missing_input_returns_exit_code_2(tmp_path: Path) -> None:
    rc = main(["--input", str(tmp_path / "missing.log"), "--output", str(tmp_path / "out.json")])
    assert rc == 2


def test_valid_log_writes_summary(tmp_path: Path) -> None:
    log_file = tmp_path / "sample.log"
    log_file.write_text("INFO ok\nERROR failed\n", encoding="utf-8")
    out_file = tmp_path / "out.json"

    rc = main(["--input", str(log_file), "--output", str(out_file)])
    assert rc == 0
    assert '"error_lines": 1' in out_file.read_text(encoding="utf-8")
```

## 6. 失败案例及适用边界

- **跨文件系统原子替换限制**：`Path.replace()` 在同一文件系统内是原子操作；若临时文件与目标文件位于不同挂载卷，可能抛出 `OSError`，因此临时文件应创建在 `target.parent` 下。
- **一次性探索脚本不必过度封装**：如果只是临时统计一次数据、用完即删，直接写短脚本即可；只有确认会被重复调用或共享给他人时，再投入这 20 分钟做工程化整理。

## 7. 可直接复用的检查命令

```bash
python3 -m venv .venv
.venv/bin/pip install -e ".[dev]"
.venv/bin/ruff check .
.venv/bin/pytest -q
```

## 8. 相关公开项目与参考资料

- [PyCodeGuru/agent-evaluation-harness](https://github.com/PyCodeGuru/agent-evaluation-harness) — 零运行时依赖 Python 3.11+ CLI 结构与退出码设计实例
- [PyCodeGuru/x2doc](https://github.com/PyCodeGuru/x2doc) — 本地 CLI + Python API + `pytest` / `ruff` 工程实践
- [Python 官方文档：argparse 与 pathlib](https://docs.python.org/3/library/pathlib.html)
