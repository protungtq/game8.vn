import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import games from '../data/games.json';
import { categoryPagePath, gameCategoryPaths } from '../lib/gameCategory';
import { gameImage, latestPostImageMap } from '../lib/gameArt';
import { articleDateMetadata } from '../lib/news';
import { absoluteImage, xmlEscape } from '../lib/seo';
import { groupPostsByTag, mapPost, sortPosts, tagDirectoryPagePath, POST_PAGE_SIZE, TAG_DIRECTORY_PAGE_SIZE } from '../lib/tags';

import { postTopics, getPostCategory } from '../lib/postTopics.js';

export const prerender = true;

export const GET: APIRoute = async ({ site, url }) => {
  const base = site ?? url;
  const posts = await getCollection('posts');
  const postView = sortPosts(posts.map(({ id, data }) => mapPost(id, data)));
  const lastModified = new Map(posts.map(({ id, data }) => {
    const published = articleDateMetadata(data.date);
    const updated = articleDateMetadata(data.updated);
    const lastmod = updated && (!published || Date.parse(updated) > Date.parse(published)) ? updated : published;
    return [id.replace(/\.(md|mdx)$/i, ''), lastmod && Date.parse(lastmod) <= Date.now() ? lastmod : undefined];
  }));
  const postImages = latestPostImageMap(postView);
  const gameBySlug = new Map(games.map((game) => [game.slug, game]));
  const categories = await Promise.all((['mobile', 'pc'] as const).map(async (category) =>
    (await gameCategoryPaths(category))
      .filter(({ props }) => !props.activeSort && props.games.length > 0)
      .map(({ props }) => categoryPagePath(category, props.currentPage, props.activeFilter)),
  ));

  const tagGroups = groupPostsByTag(postView);
  const tagDirectoryPages = Math.max(1, Math.ceil(tagGroups.length / TAG_DIRECTORY_PAGE_SIZE));

  type Entry = { path: string; image?: string; lastmod?: string };
  const entries: Entry[] = [
    { path: '/' },
    { path: '/gioi-thieu/' },
    { path: '/dieu-khoan/' },
    { path: '/chinh-sach-bao-mat/' },
    ...Array.from({ length: tagDirectoryPages }, (_, index) => ({ path: tagDirectoryPagePath(index + 1) })),
    { path: '/xu-huong/' },
    ...postTopics.flatMap(topic => {
      const count = postView.filter(post => getPostCategory(post.tags)?.id === topic.id).length;
      return Array.from({ length: Math.max(1, Math.ceil(count / POST_PAGE_SIZE)) }, (_, index) => ({
        path: index ? `/${topic.id}/${index + 1}/` : `/${topic.id}/`,
      }));
    }),
    ...categories.flat().map((path) => ({ path })),
    ...Array.from({ length: Math.max(1, Math.ceil(posts.length / POST_PAGE_SIZE)) }, (_, index) => ({
      path: index === 0 ? '/cap-nhat/' : `/cap-nhat/${index + 1}/`,
    })),
    ...games.map((game) => ({
      path: `/game/${game.slug}/`,
      image: gameImage(game, postImages[game.slug]),
    })),
    ...postView.map((post) => ({
      path: `/p/${post.slug}/`,
      lastmod: lastModified.get(post.slug),
      image: post.image || gameImage(gameBySlug.get(post.gameSlug)),
    })),
    ...tagGroups.flatMap((group) =>
      Array.from({ length: Math.ceil(group.posts.length / POST_PAGE_SIZE) }, (_, index) => ({
        path: `/tags/${group.slug}/${index === 0 ? '' : `${index + 1}/`}`,
      })),
    ),
  ];

  const rows = entries.map(({ path, image, lastmod }) => {
    const location = xmlEscape(new URL(path, base).href);
    const imageUrl = absoluteImage(image, base);
    const imageNode = imageUrl ? `<image:image><image:loc>${xmlEscape(imageUrl)}</image:loc></image:image>` : '';
    return `  <url><loc>${location}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${imageNode}</url>`;
  });
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
    + rows.join('\n') + '\n</urlset>\n';

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
