export const postTopics = [
  { id: 'trai-nghiem', title: 'Trải nghiệm game', short: 'Trải nghiệm', tags: ['trải nghiệm', 'trải nghiệm game', 'chơi thử', 'đánh giá', 'đánh giá game', 'review'] },
  { id: 'huong-dan', title: 'Hướng dẫn chơi', short: 'Hướng dẫn', tags: ['hướng dẫn', 'hướng dẫn chơi', 'cẩm nang', 'mẹo', 'mẹo chơi', 'thủ thuật', 'mẹo & thủ thuật', 'tips & tricks'] },
  { id: 'cong-dong', title: 'Cộng đồng game', short: 'Cộng đồng', tags: ['cộng đồng', 'cộng đồng game', 'cộng đồng game thủ', 'game thủ', 'esports', 'sự kiện cộng đồng'] },
];

export const updateTopic = { id: 'cap-nhat-moi', title: 'Cập nhật mới', tags: ['cập nhật', 'cập nhật mới'] };
export const postCategories = [...postTopics, updateTopic];
export const normalizeTag = tag => tag.trim().normalize().toLowerCase();
export const matchesPostTopic = (topic, tags) =>
  tags.some(tag => typeof tag === 'string' && topic.tags.includes(normalizeTag(tag)));
