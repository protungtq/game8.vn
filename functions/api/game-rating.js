import { readRating } from '../_lib/game-rating.js';

const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store' },
});

export async function onRequestPost({ request, env }) {
  const origin = new URL(request.url).origin;
  if (request.headers.get('Origin') !== origin) return json({ error: 'Invalid origin' }, 403);
  if (!env.GAME_RATINGS) return json({ error: 'Rating storage is unavailable' }, 503);

  const body = await request.json().catch(() => null);
  const { slug, score, voter } = body ?? {};
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,200}$/.test(slug) ||
      typeof voter !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(voter) ||
      !Number.isInteger(score) || score < 1 || score > 5) return json({ error: 'Invalid rating' }, 400);

  const gamePage = await env.ASSETS.fetch(new Request(`${origin}/game/${slug}/`, { method: 'HEAD' }));
  if (!gamePage.ok) return json({ error: 'Game not found' }, 404);

  const db = env.GAME_RATINGS.withSession('first-primary');
  await db.prepare(`
    INSERT INTO game_votes (slug, voter, score) VALUES (?, ?, ?)
    ON CONFLICT (slug, voter) DO UPDATE SET score = excluded.score
  `).bind(slug, voter, score).run();
  return json(await readRating(db, slug));
}
