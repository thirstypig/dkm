/* Blog posts are Markdown files in src/content/blog/. A post is built only once
   it is approved (`draft: false`) AND its date has come (src/data/schedule.ts);
   until then it renders only under `npm run dev` for preview. Donyell approves
   every post before `draft` flips to false. */
import type { MarkdownInstance } from 'astro';
import { isLive } from './schedule';

export interface PostFrontmatter {
  /** Headline on the page. */
  title: string;
  /** Shorter title for search results; defaults to `title`. */
  seoTitle?: string;
  /** The search phrase this post targets. Unique per post (tests/schedule.test.ts). */
  keyword: string;
  description: string;
  /** Publication date, YYYY-MM-DD, Los Angeles time. The first Tuesday of a month, except the launch post. */
  date: string;
  draft: boolean;
}

export interface Post {
  slug: string;
  frontmatter: PostFrontmatter;
  Content: MarkdownInstance<PostFrontmatter>['Content'];
}

const modules = import.meta.glob<MarkdownInstance<PostFrontmatter>>('../content/blog/*.md', { eager: true });

export const allPosts: Post[] = Object.entries(modules)
  .map(([path, mod]) => ({
    slug: path.split('/').pop()!.replace(/\.md$/, ''),
    frontmatter: mod.frontmatter,
    Content: mod.Content,
  }))
  .sort((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date));

export const publishedPosts = allPosts.filter((p) => isLive(p.frontmatter));

/** What the blog pages render: drafts and scheduled posts too in dev, live ones only in a build. */
export const visiblePosts = import.meta.env.DEV ? allPosts : publishedPosts;

/** 'Draft', 'Scheduled' or '' for a live post. Only ever visible in dev. */
export const statusOf = (p: Post) => (p.frontmatter.draft ? 'Draft' : isLive(p.frontmatter) ? '' : 'Scheduled');

/** The newest other posts, for "Keep reading". */
export const morePosts = (slug: string, n = 3) => visiblePosts.filter((p) => p.slug !== slug).slice(0, n);
