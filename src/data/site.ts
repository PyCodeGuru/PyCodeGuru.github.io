export type CategoryKey = 'ai' | 'workflows' | 'learning-os' | 'python';

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
  zhLabel: string;
  sidebarTitle: string;
  href: string;
  description: string;
}

export const SITE = {
  name: 'Cheng',
  handle: 'PyCodeGuru',
  title: 'Cheng — AI Workflows, Verification & Learning OS',
  description:
    'AI 时代的工程验证与工作流架构笔记：聚焦 AI Agent 评测、工作流自动化、Personal Learning OS 与 Python 可靠软件工程。',
  url: 'https://cheng-dev.loc.cc',
  github: 'https://github.com/PyCodeGuru',
  repo: 'https://github.com/PyCodeGuru/PyCodeGuru.github.io',
  x: 'https://x.com',
  email: '',
  copyrightYear: 2026,
};

export const CATEGORIES: Record<CategoryKey, CategoryMeta> = {
  ai: {
    key: 'ai',
    label: 'AI & Agents',
    zhLabel: 'AI 与 Agent',
    sidebarTitle: 'AI & Agents Posts',
    href: '/ai/',
    description: 'AI Agent 工程化、确定性护栏、评测体系与高质量 Prompt 实践。',
  },
  workflows: {
    key: 'workflows',
    label: 'Workflows',
    zhLabel: '工作流自动化',
    sidebarTitle: 'Workflow Posts',
    href: '/workflows/',
    description: '把复杂重复的工程与知识工作拆解为「问题 → 数据 → 分类 → 报告 → 模板」的可复用流水线。',
  },
  'learning-os': {
    key: 'learning-os',
    label: 'Learning OS',
    zhLabel: '个人学习系统',
    sidebarTitle: 'Learning OS Posts',
    href: '/learning-os/',
    description: '没有产出的学习只是信息消费：用轻量化认知系统把输入变成可复用资产。',
  },
  python: {
    key: 'python',
    label: 'Python & Dev',
    zhLabel: 'Python 与工程',
    sidebarTitle: 'Python & Dev Posts',
    href: '/python/',
    description: 'Python 自动化、类型安全、测试与可靠软件工程基础。',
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
  { key: 'weekly', label: 'Weekly Notes', href: '/weekly/', icon: 'newsletter' },
];

export const NAV_SYSTEMS: NavItem[] = [
  {
    key: 'system-learning-os',
    label: 'Personal Learning OS',
    href: '/systems/learning-os/',
    icon: 'brain-color',
    colored: true,
  },
  {
    key: 'system-workflow',
    label: 'AI Workflow Playbook',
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

export const NAV_ARTICLES: NavItem[] = [
  { key: 'ai', label: 'AI & Agents', href: '/ai/', icon: 'sparkles' },
  { key: 'workflows', label: 'Workflows', href: '/workflows/', icon: 'layers' },
  { key: 'learning-os', label: 'Learning OS', href: '/learning-os/', icon: 'book' },
  { key: 'python', label: 'Python & Dev', href: '/python/', icon: 'terminal' },
];

export const NAV_RESOURCES: NavItem[] = [
  { key: 'gear', label: 'Gear & Stack', href: '/gear/', icon: 'laptop' },
  { key: 'templates', label: 'Templates', href: '/templates/', icon: 'file-code' },
];

export function formatShortDate(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${date.getUTCDate()} ${months[date.getUTCMonth()]}`;
}

export function formatFullDate(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}
