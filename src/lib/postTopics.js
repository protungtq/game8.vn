export const postTopics = [
  { id: 'trai-nghiem', title: 'Trải nghiệm game', short: 'Trải nghiệm', description: 'Chơi thử, góc nhìn và đánh giá game từ Game Thủ Việt.', tags: ['trải nghiệm', 'trải nghiệm game', 'chơi thử', 'đánh giá', 'đánh giá game', 'review'] },
  { id: 'huong-dan', title: 'Hướng dẫn chơi', short: 'Hướng dẫn', description: 'Cẩm nang cho người mới, mẹo chơi và thủ thuật cho từng tựa game.', tags: ['hướng dẫn', 'hướng dẫn chơi', 'cẩm nang', 'mẹo', 'mẹo chơi', 'thủ thuật', 'mẹo & thủ thuật', 'tips & tricks'] },
  { id: 'cong-dong', title: 'Cộng đồng game', short: 'Cộng đồng', description: 'Câu chuyện game thủ, esports và những sự kiện của cộng đồng game Việt.', tags: ['cộng đồng', 'cộng đồng game', 'cộng đồng game thủ', 'game thủ', 'esports', 'sự kiện cộng đồng'] },
];

export const updateTopic = { id: 'cap-nhat-moi', title: 'Cập nhật mới', tags: ['cập nhật', 'cập nhật mới'] };
export const postCategories = [...postTopics, updateTopic];
export const normalizeTag = tag => typeof tag === 'string' ? tag.trim().normalize().toLowerCase() : '';
export const matchesPostTopic = (topic, tags) =>
  tags.some(tag => typeof tag === 'string' && topic.tags.includes(normalizeTag(tag)));

export function getPostCategory(tags = []) {
  for (const tag of tags) {
    const label = normalizeTag(tag);
    const category = postCategories.find(topic => normalizeTag(topic.title) === label);
    if (category) return category;
  }
  return postCategories.find(topic => matchesPostTopic(topic, tags));
}

export const postCategoryLabel = (tags) => getPostCategory(tags)?.title ?? 'Bài viết';

export const postCategoryPath = id => id === updateTopic.id ? '/cap-nhat/' : `/${id}/`;
