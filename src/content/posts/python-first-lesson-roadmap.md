---
title: "Python 第一课：工程师视角的自动化学习路线"
description: "从基础语法、数据处理到工程自动化与测试：一份面向非纯后端工程师的务实 Python 学习路线（2024 首篇笔记重制版）。"
pubDate: 2024-09-27
category: "python"
tags: ["Python", "Roadmap", "Automation"]
featured: false
weekly: false
relatedProjects: ["x2doc", "project-lab"]
---

> **说明**：本文是我 2024 年 9 月开启个人技术博客时的早期学习笔记重制版，结合过去两年的脚本开发经验重新整理了更贴近工程自动化的学习顺序。

Python 是一门由 Guido van Rossum 设计的解释型、动态类型高级编程语言。对验证、测试、数据分析等领域的工程师来说，Python 最大的价值在于能用较低的上手成本，把重复手工操作封装成可复用的自动化工具。

## 四阶段实战学习路线

### 阶段一：核心语法与标准库
不必一开始就把所有语法特性学全，优先掌握日常高频使用的基础部分：
- 变量、列表 / 字典 / 集合推导式、函数与模块拆分；
- 文件与路径操作（推荐优先使用 `pathlib.Path`，语义更清晰）；
- 文本解析（`re`、`json`、`csv`）与命令行工具（`argparse`、`subprocess`）。

### 阶段二：真实痛点驱动的自动化脚本
尽早围绕工作或学习里的一个具体重复任务动手写脚本：
- 日志提取、指标统计与结构化报表导出；
- 批量文件整理、Markdown 生成与本地工作流衔接；
- 调用外部 HTTP API 串联多个工具。

### 阶段三：补齐可靠软件工程习惯
当脚本开始被多次复用或共享给他人时，逐步引入现代 Python 工程工具链：
- 使用 `venv` 或 `uv` 隔离项目依赖；
- 添加类型标注（Type Hints）并用 `ruff` 做静态风格与错误检查；
- 用 `pytest` 为关键解析逻辑和边界输入补上自动化测试。

### 阶段四：AI 工作流与 Agent 工具链
具备扎实的标准库与测试基础后，Python 也是编写 AI Agent 评测脚本、文档转换工具和 MCP 扩展的理想语言。可以参考我目前在维护的两个公开仓库：
- [agent-evaluation-harness](https://github.com/PyCodeGuru/agent-evaluation-harness)（纯 Python 标准库编写的 Agent 轨迹评测工具）
- [x2doc](https://github.com/PyCodeGuru/x2doc)（Python CLI 与异步媒体下载实践）

## 给初学者的建议

不要等看完几十小时视频才写第一行代码。挑一个你每周都要手工重复的繁琐操作，先写出一个能跑通的最小脚本，再围绕实际问题逐步补齐语法和工程规范。
