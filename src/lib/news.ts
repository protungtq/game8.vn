import { matchesPostTopic, normalizeTag, postTopics, updateTopic } from './postTopics.js';

export const NEWS_WINDOW_MS = 48 * 60 * 60 * 1000;

const nonNewsTopics = postTopics.filter(topic => topic.id === 'huong-dan' || topic.id === 'trai-nghiem');
const newsLabels = new Set([...updateTopic.tags, 'ra mắt', 'sự kiện', 'esports', 'tin game', 'news']);

export function isNewsArticle(slug: string, type?: string, tags: string[] = []) {
  const labels = type ? [type, ...tags] : tags;
  return slug !== 'chao-mung-cac-game-thu-viet'
    && !nonNewsTopics.some(topic => matchesPostTopic(topic, labels))
    && labels.some(label => newsLabels.has(normalizeTag(label)));
}

const vietnamDate = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});
const vietnamTime = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh',
});

export function articleBylineDate(value: string) {
  const date = new Date(value);
  const day = vietnamDate.format(date);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? day : `${vietnamTime.format(date)} · ${day}`;
}

export function articleDate(value?: string | Date) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : undefined;
}

export function articleDateMetadata(value?: string | Date) {
  const date = articleDate(value);
  if (!date) return undefined;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return date.toISOString();
}
