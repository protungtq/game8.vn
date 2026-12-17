import { getCollection } from 'astro:content';
import games from '../data/games.json';
import { categoryPagePath, gameCategoryPaths } from './gameCategory';
import { gameImage, latestPostImageMap } from './gameArt';
import { articleDateMetadata } from './news';
import { absoluteImage, xmlEscape } from './seo';
import { groupPostsByTag, isIndexableTag, mapPost, sortPosts } from './tags';
import { isIndexableGame } from './gameIndex';

import { postTopics, postCategoryPath } from './postTopics.js';

const PAGE_SIZE = 1000;
const xmlDeclaration = '<?xml version="1.0" encoding="UTF-8"?>\n';
const sitemapNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';

type Entry = { path: string; image?: string; lastmod?: string };

export type SitemapSection = 'pages' | 'games' | 'posts' | 'tags';

async function collectSections(): Promise<Record<SitemapSection, Entry[]>> {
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
      .filter(({ props }) => props.currentPage === 1 && !props.activeSort && props.games.length > 0)
      .map(({ props }) => categoryPagePath(category, 1, props.activeFilter)),
  ));

  const tagGroups = groupPostsByTag(postView);

  return {
    pages: [
      { path: '/' },
      { path: '/gioi-thieu/' },
      { path: '/dieu-khoan/' },
      { path: '/chinh-sach-bao-mat/' },
      { path: '/tags/' },
      { path: '/xu-huong/' },
      ...postTopics.map(topic => ({ path: postCategoryPath(topic.id) })),
      ...categories.flat().map((path) => ({ path })),
      { path: '/cap-nhat/' },
    ],
    // Chỉ game có bài liên quan hoặc đủ thông tin mới vào sitemap;
    // game còn lại giữ nguyên trang/robots, không noindex.
    games: games
      .filter((game) => isIndexableGame(game, postView.filter((post) => post.gameSlug === game.slug).length))
      .map((game) => ({
        path: `/game/${game.slug}/`,
        image: gameImage(game, postImages[game.slug]),
      })),
    posts: postView.map((post) => ({
      path: `/p/${post.slug}/`,
      lastmod: lastModified.get(post.slug),
      image: post.image || gameImage(gameBySlug.get(post.gameSlug)),
    })),
    // Chỉ tag đủ điều kiện mới vào sitemap; tag mỏng giữ nguyên trang/robots, không noindex.
    tags: tagGroups
      .filter(group => isIndexableTag(group.slug, group.posts.length))
      .map(group => ({ path: `/tags/${group.slug}/` })),
  };

}

let sitemapSections: Promise<Record<SitemapSection, Entry[]>> | undefined;

export function getSitemapSections() {
  return sitemapSections ??= collectSections();
}

let sitemapPages: Promise<Entry[][]> | undefined;

// Giữ cho route sitemap-[part].xml cũ tới khi file đó được xóa khỏi repo.
export function getSitemapPages() {
  return sitemapPages ??= getSitemapSections().then(sections => {
    const entries = [...sections.pages, ...sections.games, ...sections.posts, ...sections.tags];
    return Array.from({ length: Math.ceil(entries.length / PAGE_SIZE) }, (_, index) =>
      entries.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE),
    );
  });
}

function xmlResponse(xml: string) {
  return new Response(xmlDeclaration + xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}

export function renderSitemapPage(entries: Entry[], base: URL) {
  const rows = entries.map(({ path, image, lastmod }) => {
    const location = xmlEscape(new URL(path, base).href);
    const imageUrl = absoluteImage(image, base);
    const imageNode = imageUrl ? `<image:image><image:loc>${xmlEscape(imageUrl)}</image:loc></image:image>` : '';
    return `  <url><loc>${location}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${imageNode}</url>`;
  });
  return xmlResponse(
    `<urlset xmlns="${sitemapNamespace}" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`
    + rows.join('\n') + '\n</urlset>\n',
  );
}

export async function renderSitemapSection(section: SitemapSection, base: URL) {
  const sections = await getSitemapSections();
  return renderSitemapPage(sections[section], base);
}

export async function renderSitemapIndex(base: URL) {
  const paths = [
    '/sitemap-posts.xml',
    '/sitemap-games.xml',
    '/sitemap-tags.xml',
    '/sitemap-pages.xml',
    '/news-sitemap.xml',
  ];
  const rows = paths.map(path => `  <sitemap><loc>${xmlEscape(new URL(path, base).href)}</loc></sitemap>`);
  return xmlResponse(
    `<sitemapindex xmlns="${sitemapNamespace}">\n` + rows.join('\n') + '\n</sitemapindex>\n',
  );
}
