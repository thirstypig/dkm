/* Prints the slug of every approved blog post that is due but not yet in the
   publish log. Used by .github/workflows/publish-posts.yml. */
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isLive, laDate, type Scheduled } from '../src/data/schedule.ts';

const DIR = 'src/content/blog';
const LOG = 'docs/publish-log.md';

export function duePosts(posts: (Scheduled & { slug: string })[], log: string, today: string): string[] {
  const logged = new Set([...log.matchAll(/^- \S+ (\S+)$/gm)].map((m) => m[1]));
  return posts.filter((p) => isLive(p, today) && !logged.has(p.slug)).map((p) => p.slug);
}

function readPost(file: string) {
  const front = readFileSync(`${DIR}/${file}`, 'utf8').split('\n---')[0];
  const date = front.match(/^date: "?(\d{4}-\d{2}-\d{2})"?$/m)?.[1];
  const draft = front.match(/^draft: (true|false)$/m)?.[1];
  if (!date || !draft) throw new Error(`${file}: missing date or draft`);
  return { slug: file.replace(/\.md$/, ''), date, draft: draft === 'true' };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const posts = readdirSync(DIR).filter((f) => f.endsWith('.md')).map(readPost);
  const due = duePosts(posts, readFileSync(LOG, 'utf8'), laDate());
  if (due.length) console.log(due.join('\n'));
}
