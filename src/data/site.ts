export type CategoryKey = 'ai' | 'workflows' | 'learning-os' | 'python';

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
  zhLabel: string;
  sidebarTitle: string;
  href: string;
  description: string;
}

export interface ProjectMeta {
  id: string;
  name: string;
  tagline: string;
  problem: string;
  stack: string[];
  repoUrl: string;
  demoUrl?: string;
  demoLabel?: string;
  articleHref?: string;
  articleLabel?: string;
  featured?: boolean;
}

export const SITE = {
  name: 'Cheng',
  handle: 'PyCodeGuru',
  title: 'Cheng — Engineering Reliable AI Agents',
  description:
    'EDA 产品验证工程师 Cheng 的个人技术博客：聚焦 AI Agent Evaluation、工程自动化、可靠 Python 工程与 Personal Learning OS。',
  url: 'https://cheng-dev.loc.cc',
  github: 'https://github.com/PyCodeGuru',
  repo: 'https://github.com/PyCodeGuru/PyCodeGuru.github.io',
  ogImage: '/og-default.png',
  copyrightYear: 2026,
};

export const FEATURED_PROJECTS: ProjectMeta[] = [
  {
    id: 'agent-evaluation-harness',
    name: 'Agent Evaluation Harness',
    tagline: 'Claim-vs-Evidence 确定性 Agent 轨迹评测与回归门禁',
    problem:
      '解决 AI Agent 宣称「任务已完成」但缺少证据或最新校验命令失败的问题。基于 Python 3.11+ 零运行时依赖实现，支持解析纯文本、JSON 与 OpenTelemetry spans，执行 5 项确定性可审查性评分、合成 EDA 场景套件评测及基线回归对比（aeh check / suite / diff），并附带零后端浏览器原型。',
    stack: ['Python 3.11+', 'Zero Dependencies', 'OTel Spans', 'CI Gate'],
    repoUrl: 'https://github.com/PyCodeGuru/agent-evaluation-harness',
    demoUrl: 'https://cheng-dev.loc.cc/agent-evaluation-harness/',
    demoLabel: 'Live Demo',
    articleHref: '/posts/agent-evaluation-mindset/',
    articleLabel: '评测方法文章',
    featured: true,
  },
  {
    id: 'x2doc',
    name: 'x2doc',
    tagline: 'X 推文/长文与微信公众号文章本地归档 CLI',
    problem:
      '将公开的 X（Twitter）内容与微信公众号文章归一化为统一 Document 结构，输出结构化 Markdown、本地图片与 A4 PDF。支持多级抓取降级链（cache → syndication → fxtwitter → vxtwitter → playwright）以及同步 Python API，用于 Personal Learning OS 的离线精读与原文归档。',
    stack: ['Python 3.11+', 'CLI & API', 'Playwright', 'Markdown / PDF'],
    repoUrl: 'https://github.com/PyCodeGuru/x2doc',
    articleHref: '/posts/personal-learning-os-loop/',
    articleLabel: 'Learning OS 闭环',
  },
  {
    id: 'project-lab',
    name: 'Project Lab',
    tagline: '源码阅读、最小复现与受控单变量实验工作区',
    problem:
      '避免在研究开源项目时同时开太多战线或停留在浅层浏览。通过 INDEX.md 约束同一时间只推进一个「进行中」课题，采用四文档生命周期（README / research / experiments / retrospective）与证据分级表，配套 Python 标准库脚本管理建项与受控同步。',
    stack: ['Python Stdlib', 'Research Workflow', 'Controlled Experiments'],
    repoUrl: 'https://github.com/PyCodeGuru/project-lab',
    articleHref: '/systems/learning-os/',
    articleLabel: 'Learning OS 指南',
  },
];

export const PROJECTS_BY_ID: Record<string, ProjectMeta> = Object.fromEntries(
  FEATURED_PROJECTS.map((p) => [p.id, p])
);

export const CATEGORIES: Record<CategoryKey, CategoryMeta> = {
  ai: {
    key: 'ai',
    label: 'AI & Agents',
    zhLabel: 'AI 与 Agent 评测',
    sidebarTitle: 'AI & Agents',
    href: '/ai/',
    description: 'AI Agent 可靠性评测、Claim-vs-Evidence 校验与确定性工程护栏。',
  },
  workflows: {
    key: 'workflows',
    label: 'Workflows',
    zhLabel: '工程工作流',
    sidebarTitle: 'Workflows',
    href: '/workflows/',
    description: '把复杂重复的工程调查与技术表达拆解为可复用流水线。',
  },
  'learning-os': {
    key: 'learning-os',
    label: 'Learning Systems',
    zhLabel: '个人学习系统',
    sidebarTitle: 'Learning Systems',
    href: '/learning-os/',
    description: '从信息筛选、知识沉淀到最小实验的个人学习闭环与复盘规则。',
  },
  python: {
    key: 'python',
    label: 'Python & Dev',
    zhLabel: 'Python 与可靠工程',
    sidebarTitle: 'Python & Dev',
    href: '/python/',
    description: '面向自动化的 Python 工程实践、测试、CLI 设计与技术写作基础。',
  },
};

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  colored?: boolean;
  key: string;
}

export const NAV_PRIMARY: NavItem[] = [
  { key: 'home', label: 'Home', href: '/', icon: 'home' },
  { key: 'weekly', label: 'Writing', href: '/weekly/', icon: 'newsletter' },
  { key: 'projects', label: 'Projects', href: '/#projects', icon: 'code' },
];

export const NAV_GUIDES: NavItem[] = [
  {
    key: 'system-learning-os',
    label: 'Learning OS Guide',
    href: '/systems/learning-os/',
    icon: 'brain-color',
    colored: true,
  },
  {
    key: 'system-workflow',
    label: 'Workflow Playbook',
    href: '/systems/workflow-playbook/',
    icon: 'workflow-color',
    colored: true,
  },
  {
    key: 'principles',
    label: 'Operating Principles',
    href: '/principles/',
    icon: 'compass-color',
    colored: true,
  },
];

export const NAV_TOPICS: NavItem[] = [
  { key: 'ai', label: 'AI & Agents', href: '/ai/', icon: 'sparkles' },
  { key: 'workflows', label: 'Workflows', href: '/workflows/', icon: 'layers' },
  { key: 'learning-os', label: 'Learning Systems', href: '/learning-os/', icon: 'book' },
  { key: 'python', label: 'Python & Dev', href: '/python/', icon: 'terminal' },
];

export const NAV_RESOURCES: NavItem[] = [
  { key: 'templates', label: 'Templates', href: '/templates/', icon: 'file-code' },
  { key: 'gear', label: 'Gear & Stack', href: '/gear/', icon: 'laptop' },
];

export function formatShortDate(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${date.getUTCDate()} ${months[date.getUTCMonth()]}`;
}

export function formatISODate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatFullDate(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}
