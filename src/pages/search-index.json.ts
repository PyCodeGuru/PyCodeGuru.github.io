import { getCollection } from 'astro:content';
import { CATEGORIES, FEATURED_PROJECTS } from '../data/site';
import { stripMarkdown } from '../utils/posts';

export async function GET() {
  const posts = (await getCollection('posts')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const staticPages = [
    {
      title: 'Personal Learning OS Guide — 个人学习系统长期指南',
      description: '资料库与知识库分离、价值筛选与最小实验闭环的长期系统架构指南。',
      category: 'Guide',
      tags: ['Learning OS', 'Notion', 'GitHub', 'PKM'],
      body: 'Personal Learning OS 资料库 Resource Inbox 知识库 Knowledge Base x2doc project-lab 最小实践 公开沉淀',
      url: '/systems/learning-os/',
    },
    {
      title: 'AI Workflow Playbook — 五步工程工作流长期指南',
      description: '把复杂工程问题拆解为「问题 → 数据 → 分类 → 报告 → 模板」的实战手册。',
      category: 'Guide',
      tags: ['Workflow', 'AI Agent', 'Automation'],
      body: '五步工作流 Problem Data Classification Report Template Check-back 复述确认 确定性校验',
      url: '/systems/workflow-playbook/',
    },
    {
      title: 'Operating Principles — 个人原则库与防偏航清单',
      description: '经过实践验证的工程、学习与沟通原则，以及高频陷阱的即刻纠偏动作。',
      category: 'Guide',
      tags: ['Principles', 'Productivity', 'Habits'],
      body: '45 分钟先出骨架 AI Workflow 绑定真实交付物 If-Then 规则 工具沉迷 技术探索 5 行收口',
      url: '/principles/',
    },
    {
      title: 'Writing — 全部文章归档与 RSS 订阅',
      description: '按时间归档的全部技术文章，支持按主题筛选、RSS 与 Atom 订阅。',
      category: 'Archive',
      tags: ['Writing', 'RSS', 'Atom', 'Archive'],
      body: '全部文章 RSS Atom Feed 订阅 归档',
      url: '/weekly/',
    },
    {
      title: 'Gear & Stack — 工具栈与工作流配置',
      description: '日常使用的 AI Agent 工具、知识管理系统、开发环境与硬件协作组合。',
      category: 'Resource',
      tags: ['Gear', 'Tools', 'Stack'],
      body: 'Antigravity Claude Code NotebookLM Notion GitHub Astro Obsidian Python pytest ruff Mac mini',
      url: '/gear/',
    },
    {
      title: 'Templates — 可直接复制的工程与 AI 模板',
      description: '45 分钟 6 段式骨架、技术探索 5 行收口、Agent 复述确认与知识卡模板。',
      category: 'Resource',
      tags: ['Templates', 'Prompt', 'Markdown'],
      body: '六段式技术报告骨架 技术探索 5 行收口 Check-back 复述确认 七段式知识卡模板',
      url: '/templates/',
    },
    {
      title: 'About Me — 关于 Cheng',
      description: 'EDA 产品验证工程师 Cheng 的长期方向（Engineering Reliable AI Agents）与写作初衷。',
      category: 'Page',
      tags: ['About', 'EDA', 'Verification'],
      body: 'Cheng PyCodeGuru EDA 产品验证 AI Agent Evaluation Automation Engineering Reliable AI Agents',
      url: '/about/',
    },
    {
      title: 'Changelog — 站点与系统演进记录',
      description: '从 2024 年 Hexo 博客到 2026 年 Astro 重构与 V2.0 深度优化的演进轨迹。',
      category: 'Page',
      tags: ['Changelog', 'History'],
      body: 'Changelog v2.0 Astro Tailwind GitHub Actions Hexo',
      url: '/changelog/',
    },
    ...FEATURED_PROJECTS.map((project) => ({
      title: `${project.name} — ${project.tagline}`,
      description: project.problem,
      category: 'Project',
      tags: project.stack,
      body: `${project.name} ${project.tagline} ${project.problem} ${project.stack.join(' ')}`,
      url: '/#projects',
    })),
  ];

  const postEntries = posts.map((post) => ({
    title: post.data.title,
    description: post.data.description,
    category: CATEGORIES[post.data.category].label,
    tags: post.data.tags,
    body: stripMarkdown(post.body ?? '').slice(0, 1600),
    url: `/posts/${post.id}/`,
  }));

  return new Response(JSON.stringify([...postEntries, ...staticPages]), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
