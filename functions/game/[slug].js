import { readRating } from '../_lib/game-rating.js';

export async function onRequestGet({ env, params, next }) {
  const response = await next();
  if (!env.GAME_RATINGS || !response.ok || !response.headers.get('Content-Type')?.includes('text/html')) {
    return response;
  }

  try {
    const { count, average } = await readRating(env.GAME_RATINGS, params.slug);
    if (!count) return response;

    return new HTMLRewriter().on('#game-legacy-rating', {
      element(element) { element.remove(); },
    }).on('[data-rating-summary]', {
      element(element) {
        const text = `${average.toLocaleString('vi-VN')} / 5 · ${count} lượt đánh giá`;
        const schema = {
          '@context': 'https://schema.org',
          '@type': 'VideoGame',
          '@id': element.getAttribute('data-schema-id'),
          name: element.getAttribute('data-game-name'),
          aggregateRating: { '@type': 'AggregateRating', ratingValue: average, bestRating: 5, worstRating: 1, ratingCount: count },
        };
        element.setInnerContent(text);
        element.after(`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`, { html: true });
      },
    }).transform(response);
  } catch (error) {
    console.error('Cannot load game rating', error);
    return response;
  }
}
