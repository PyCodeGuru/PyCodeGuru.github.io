# Cheng's Blog (`cheng-dev.loc.cc`)

Personal engineering & AI workflow blog built with **Astro 5** and **Tailwind CSS**, inspired by the ultra-clean editorial layout of [jeffsu.org](https://www.jeffsu.org/).

## Features
- **2-column & 3-column editorial layout** (sticky warm-cream primary sidebar + secondary article list on category & article pages + `660px` centered prose column)
- **Light / Dark / Auto** theme switcher with zero flash
- **`⌘K` / `Ctrl+K` instant full-site search**
- **RSS feed** (`/rss.xml`) & **Sitemap**
- **Automated deployment** to `https://cheng-dev.loc.cc/` via GitHub Actions on push to `main`

## Local Development
```bash
npm install
npm run dev      # http://127.0.0.1:4321
npm run build    # static output in ./dist
npm run preview
```

## Adding a New Post
Create a Markdown file inside `src/content/posts/<slug>.md`:

```markdown
---
title: "你的文章标题"
description: "一句话摘要"
pubDate: 2026-12-26
category: "ai" # ai | workflows | learning-os | python
tags: ["AI Agent", "Workflow"]
featured: false
weekly: true
readingTime: "5 min read"
---

正文内容...
```

Push to `main` and GitHub Actions will automatically build and deploy to `https://cheng-dev.loc.cc/`.
