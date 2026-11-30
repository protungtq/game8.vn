import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site, url }) => {
  const link = (path: string) => new URL(path, site ?? url).href;
  const content = `# Game Thủ Việt

> Blog tiếng Việt về trải nghiệm game, hướng dẫn chơi và cộng đồng game thủ. Bài viết và hồ sơ game có URL riêng.

## Bài viết

- [Trải nghiệm game](${link('/trai-nghiem/')}): chơi thử, đánh giá và góc nhìn về từng game.
- [Hướng dẫn chơi](${link('/huong-dan/')}): cẩm nang cho người mới, mẹo và thủ thuật.
- [Cộng đồng game](${link('/cong-dong/')}): câu chuyện game thủ, esports và sự kiện cộng đồng.
- [Cập nhật mới](${link('/cap-nhat/')}): danh sách bài viết theo thời gian đăng.

## Hồ sơ game

- [Game Mobile](${link('/mobile/')}): game Android và iOS.
- [Game PC / Console](${link('/pc/')}): game trên PC, PlayStation, Xbox và Nintendo Switch.

## Thông tin xuất bản

- [Giới thiệu Game Thủ Việt](${link('/gioi-thieu/')}): thông tin về trang, tác giả và liên hệ đính chính.
- [Sitemap](${link('/sitemap.xml')}): đường dẫn bài viết, danh mục và hồ sơ game.
`;
  return new Response(content, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
