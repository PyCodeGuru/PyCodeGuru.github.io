import type { CollectionEntry } from 'astro:content';

/**
 * Automatically calculate reading time for mixed Chinese + English Markdown.
 * Estimates ~320 CJK chars/min and ~220 Latin words/min.
 */
export function getReadingTime(post: CollectionEntry<'posts'>): string {
  if (post.data.readingTime) return post.data.readingTime;
  const raw = stripMarkdown(post.body ?? '');
  const cjkMatches = raw.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? [];
  const latinText = raw.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ');
  const latinWords = latinText.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(cjkMatches.length / 320 + latinWords / 220));
  return `${minutes} min read`;
}

/**
 * Strip Markdown syntax for search indexing and reading-time calculation.
 */
export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, (m) => m.slice(1, -1))
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>|#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Automatically find up to `limit` related posts by shared category and overlapping tags.
 */
export function getRelatedPosts(
  current: CollectionEntry<'posts'>,
  allPosts: CollectionEntry<'posts'>[],
  limit = 3
): CollectionEntry<'posts'>[] {
  const currentTags = new Set(current.data.tags.map((t) => t.toLowerCase()));

  return allPosts
    .filter((p) => p.id !== current.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.data.category === current.data.category) score += 3;
      for (const tag of candidate.data.tags) {
        if (currentTags.has(tag.toLowerCase())) score += 2;
      }
      return { post: candidate, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf();
    })
    .slice(0, limit)
    .map((item) => item.post);
}
