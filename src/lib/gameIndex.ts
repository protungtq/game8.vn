// Quy tắc đưa hồ sơ game vào sitemap (không đặt noindex):
// game vào sitemap khi có bài viết liên quan, hoặc đủ thông tin độc lập
// (description >= 150 ký tự + publisher + genre + ảnh cover/icon).
// Game chưa đạt vẫn giữ trang/URL và robots meta như hiện tại,
// chỉ không đề nghị Google index qua sitemap cho tới khi được nâng cấp.
export interface IndexableGameFields {
  description?: string;
  publisher?: string;
  genre?: string;
  cover?: string;
  icon?: string;
}

export function isIndexableGame(game: IndexableGameFields, relatedPostCount: number): boolean {
  if (relatedPostCount > 0) return true;
  return (game.description?.trim().length ?? 0) >= 150
    && Boolean(game.publisher?.trim())
    && Boolean(game.genre?.trim())
    && Boolean(game.cover?.trim() || game.icon?.trim());
}
