import type { APIRoute } from 'astro';
import { renderSitemapSection } from '../lib/sitemap';

export const prerender = true;
export const GET: APIRoute = ({ site, url }) => renderSitemapSection('games', site ?? url);
