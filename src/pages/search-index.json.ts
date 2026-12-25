import { getCollection } from 'astro:content';
import { CATEGORIES } from '../data/site';

export async function GET() {
  const posts = (await getCollection('posts')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const staticPages = [
    {
      title: 'Personal Learning OS — 个人智能学习操作系统',
      description: '从信息输入、价值筛选到知识沉淀与 GitHub 发布的个人学习闭环架构。',
      category: 'System',
      tags: ['Learning OS', 'Notion', 'GitHub', 'PKM'],
      url: '/systems/learning-os/',
    },
    {
      title: 'AI Workflow Playbook — 五步工程工作流手册',
      description: '把复杂工程问题拆解为「问题 → 数据 → 分类 → 报告 → 模板」的实战手册。',
      category: 'System',
      tags: ['Workflow', 'AI Agent', 'Automation'],
      url: '/systems/workflow-playbook/',
    },
    {
      title: 'Operating Principles — 个人原则库与防偏航清单',
      description: '经过实践验证的工程、学习与沟通原则，以及高频陷阱的即刻纠偏动作。',
      category: 'System',
      tags: ['Principles', 'Productivity', 'Habits'],
      url: '/principles/',
    },
    {
      title: 'Weekly Notes — 每周 AI 与工程工作流实践',
      description: '每周一篇可落地的 AI 工作流与工程笔记，支持 RSS 订阅。',
      category: 'Page',
      tags: ['Newsletter', 'Weekly', 'RSS'],
      url: '/weekly/',
    },
    {
      title: 'Gear & Stack — 我的工具栈与工作流配置',
      description: '日常使用的 AI Agent 工具、知识管理系统、开发环境与硬件协作组合。',
      category: 'Resource',
      tags: ['Gear', 'Tools', 'Stack'],
      url: '/gear/',
    },
    {
      title: 'Templates — 可直接复制的工程与 AI 模板',
      description: '45 分钟 6 段式骨架、技术探索 5 行收口、Agent 复述确认与知识卡模板。',
      category: 'Resource',
      tags: ['Templates', 'Prompt', 'Markdown'],
      url: '/templates/',
    },
    {
      title: 'About Me — 关于 Cheng',
      description: 'AI 时代的产品验证与工作流架构工程师：长期主线与写作初衷。',
      category: 'Page',
      tags: ['About', 'Bio'],
      url: '/about/',
    },
    {
      title: 'Changelog — 站点与系统演进记录',
      description: '从 2024 年 Hexo 博客到 2026 年极简编辑风重构的成长轨迹。',
      category: 'Page',
      tags: ['Changelog', 'History'],
      url: '/changelog/',
    },
  ];

  const postEntries = posts.map((post) => ({
    title: post.data.title,
    description: post.data.description,
    category: CATEGORIES[post.data.category].label,
    tags: post.data.tags,
    url: `/posts/${post.id}/`,
  }));

  return new Response(JSON.stringify([...postEntries, ...staticPages]), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
