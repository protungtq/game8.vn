export async function readRating(db, slug) {
  const { count, average } = await db.prepare(
    'SELECT COUNT(*) AS count, ROUND(AVG(score), 1) AS average FROM game_votes WHERE slug = ?'
  ).bind(slug).first();
  return { count, average };
}
