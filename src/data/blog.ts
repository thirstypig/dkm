/* Blog posts are Markdown files in src/content/blog/. A post with
   `draft: true` is never built; it renders only under `npm run dev` so James
   can preview it. Donyell approves every post before `draft` flips to false. */
import type { MarkdownInstance } from 'astro';

export interface PostFrontmatter {
  title: string;
  description: string;
  /** Publication date, YYYY-MM-DD. */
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

export const publishedPosts = allPosts.filter((p) => !p.frontmatter.draft);

/** What the blog pages render: drafts too in dev, published only in a build. */
export const visiblePosts = import.meta.env.DEV ? allPosts : publishedPosts;
