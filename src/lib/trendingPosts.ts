import { sample } from './sample';

let selectedSlugs: string[] | undefined;

export function trendingPosts<T extends { slug: string }>(posts: T[]): T[] {
  selectedSlugs ??= sample(posts, 12).map(post => post.slug);
  const bySlug = new Map(posts.map(post => [post.slug, post]));
  return selectedSlugs.map(slug => bySlug.get(slug)).filter((post): post is T => post !== undefined);
}
