import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const POSTS_DIR = path.join(ROOT, 'src', 'content', 'posts');

const errors = [];
const warnings = [];

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

// 1. Markdown frontmatter & duplicate slug check
const postFiles = walk(POSTS_DIR).filter((f) => f.endsWith('.md'));
const slugs = new Set();
const requiredFields = ['title', 'description', 'pubDate', 'category'];

for (const file of postFiles) {
  const slug = path.basename(file, '.md');
  if (slugs.has(slug)) errors.push(`Duplicate slug: ${slug}`);
  slugs.add(slug);

  const raw = fs.readFileSync(file, 'utf-8');
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!fmMatch) {
    errors.push(`Missing YAML frontmatter in ${path.relative(ROOT, file)}`);
    continue;
  }
  const fm = fmMatch[1];
  for (const field of requiredFields) {
    if (!new RegExp(`^${field}:`, 'm').test(fm)) {
      errors.push(`Missing required frontmatter field "${field}" in ${path.relative(ROOT, file)}`);
    }
  }
}

// 2. Ensure /agent-evaluation-harness/ is NOT overwritten by this repo
if (fs.existsSync(path.join(DIST, 'agent-evaluation-harness'))) {
  errors.push('Path collision: dist/agent-evaluation-harness must not exist (independent GitHub Pages repo).');
}

// 3. Required historical compatibility URLs & assets
const requiredDistFiles = [
  'CNAME',
  'robots.txt',
  'sitemap-index.xml',
  'rss.xml',
  'atom.xml',
  'search-index.json',
  'og-default.png',
  '404.html',
  '2024/Give yourself time to Python/index.html',
  '2024/09/27/Python第一课/index.html',
  '2024/09/24/十分钟学会Markdown语法/index.html',
  '2024/09/24/我的第一篇博客/index.html',
  '2024/09/24/hello-world/index.html',
  'archives/index.html',
  'archives/2024/index.html',
  'archives/2024/09/index.html',
];

for (const rel of requiredDistFiles) {
  if (!fs.existsSync(path.join(DIST, rel))) {
    errors.push(`Missing required built artifact: dist/${rel}`);
  }
}

// 4. RSS & Atom XML well-formedness & entry count
for (const feedName of ['rss.xml', 'atom.xml']) {
  const feedPath = path.join(DIST, feedName);
  if (fs.existsSync(feedPath)) {
    const xml = fs.readFileSync(feedPath, 'utf-8');
    if (!xml.trim().startsWith('<?xml')) {
      errors.push(`${feedName} does not start with XML declaration`);
    }
    const itemTag = feedName === 'rss.xml' ? /<item>/g : /<entry>/g;
    const count = (xml.match(itemTag) || []).length;
    if (count !== postFiles.length) {
      errors.push(`${feedName} has ${count} items, expected ${postFiles.length}`);
    }
    if (xml.includes('undefined') || xml.includes('NaN')) {
      errors.push(`${feedName} contains invalid literal (undefined/NaN)`);
    }
  }
}

// 5. Inspect all built HTML pages (SEO meta, H1, internal links, local images)
const htmlFiles = walk(DIST).filter((f) => f.endsWith('.html'));

function resolveInternalPath(href) {
  const clean = decodeURIComponent(href.split('#')[0].split('?')[0]);
  if (!clean || clean === '/') return fs.existsSync(path.join(DIST, 'index.html'));
  // Independent GitHub Pages demo hosted on same domain
  if (clean === '/agent-evaluation-harness' || clean.startsWith('/agent-evaluation-harness/')) {
    return true;
  }
  const rel = clean.replace(/^\//, '');
  return (
    fs.existsSync(path.join(DIST, rel)) ||
    fs.existsSync(path.join(DIST, rel, 'index.html'))
  );
}

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file);
  const html = fs.readFileSync(file, 'utf-8');
  const isRedirectStub = html.includes('http-equiv="refresh"');

  if (!isRedirectStub) {
    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    if (!titleMatch || !titleMatch[1].trim()) {
      errors.push(`Missing or empty <title> in ${rel}`);
    }
    if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) {
      errors.push(`Missing meta description in ${rel}`);
    }
    if (!/<link\s+rel="canonical"\s+href="https:\/\/cheng-dev\.loc\.cc/i.test(html)) {
      errors.push(`Missing canonical link in ${rel}`);
    }
    if (!/<meta\s+property="og:image"\s+content="https:\/\/cheng-dev\.loc\.cc\/og-default\.png"/i.test(html)) {
      errors.push(`Missing og:image in ${rel}`);
    }
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    if (h1Count !== 1) {
      errors.push(`Expected exactly 1 <h1> in ${rel}, found ${h1Count}`);
    }
  }

  // Check internal hrefs
  const hrefRegex = /\shref="(\/[^"]*)"/g;
  let m;
  while ((m = hrefRegex.exec(html)) !== null) {
    const href = m[1];
    if (href.startsWith('//')) continue;
    if (!resolveInternalPath(href)) {
      errors.push(`Broken internal link "${href}" in ${rel}`);
    }
  }

  // Check local <img src="/...">
  const imgRegex = /<img[^>]+src="(\/[^"]+)"/g;
  while ((m = imgRegex.exec(html)) !== null) {
    const src = m[1];
    if (!resolveInternalPath(src)) {
      errors.push(`Missing local image "${src}" referenced in ${rel}`);
    }
  }
}

// 6. Programmatic WCAG AA Contrast Check (>= 4.5:1)
function relLuminance(hex) {
  const n = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const palettePairs = [
  ['Light body text on page', '#3b3733', '#ffffff'],
  ['Light heading on page', '#1f1c19', '#ffffff'],
  ['Light muted text on page', '#615b55', '#ffffff'],
  ['Light muted text on sidebar', '#615b55', '#fbf8f3'],
  ['Light link on page', '#b45309', '#ffffff'],
  ['Light link on warm card', '#b45309', '#faf6f0'],
  ['Light primary CTA text on button', '#ffffff', '#b45309'],
  ['Dark body text on page', '#c9cbe0', '#0f0e17'],
  ['Dark muted text on page', '#9b9eb5', '#0f0e17'],
  ['Dark link on page', '#ffa133', '#0f0e17'],
  ['Dark primary CTA text on button', '#141320', '#ff9b26'],
];

for (const [label, fg, bg] of palettePairs) {
  const ratio = contrastRatio(fg, bg);
  if (ratio < 4.5) {
    errors.push(`WCAG AA contrast fail (${ratio.toFixed(2)}:1 < 4.5:1): ${label} (${fg} on ${bg})`);
  }
}

console.log(`Checked ${postFiles.length} posts, ${htmlFiles.length} HTML files, 2 feeds, ${palettePairs.length} contrast pairs.`);
if (warnings.length) {
  console.warn('Warnings:\n' + warnings.map((w) => `  - ${w}`).join('\n'));
}
if (errors.length) {
  console.error('Build verification FAILED:\n' + errors.map((e) => `  ✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log('✓ All build checks PASSED.');
