import { getCollection } from 'astro:content';
import { SITE } from '../data/site';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const posts = (await getCollection('posts')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const updated = posts[0]?.data.pubDate.toISOString() ?? new Date().toISOString();

  const entries = posts
    .map((post) => {
      const url = `${SITE.url}/posts/${post.id}/`;
      const iso = post.data.pubDate.toISOString();
      return `  <entry>
    <title>${escapeXml(post.data.title)}</title>
    <link href="${url}" rel="alternate" type="text/html" />
    <id>${url}</id>
    <published>${iso}</published>
    <updated>${iso}</updated>
    <summary>${escapeXml(post.data.description)}</summary>
  </entry>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(SITE.title)}</title>
  <subtitle>${escapeXml(SITE.description)}</subtitle>
  <link href="${SITE.url}/atom.xml" rel="self" type="application/atom+xml" />
  <link href="${SITE.url}/" rel="alternate" type="text/html" />
  <id>${SITE.url}/</id>
  <updated>${updated}</updated>
  <author>
    <name>${escapeXml(SITE.name)}</name>
    <uri>${SITE.url}/about/</uri>
  </author>
${entries}
</feed>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
    },
  });
}
