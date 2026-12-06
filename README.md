# Game Thủ Việt

Website Astro cho https://gamethuviet.com, lưu mã tại protungtq/game8.vn.

Node.js 22 trở lên. Dùng `npm ci`, `npm run build` và `npm run preview`. Cloudflare Pages phục vụ thư mục `dist`.

CMS tại `/tools/cms/`. Cấu hình `PUBLIC_CMS_API` với Worker riêng để bật chức năng ghi lên GitHub.

### Đánh giá game

Trang game cho phép chọn 1–5 sao và đổi điểm. Trình duyệt lưu mã bình chọn
ẩn danh cùng điểm đã chọn. Để công khai điểm trung bình và số lượt bình
chọn, tạo cơ sở dữ liệu Cloudflare D1, chạy `migrations/0001_game_votes.sql`,
gắn D1 vào dự án Pages với tên `GAME_RATINGS` rồi triển khai lại. Điểm chọn
khi máy chủ chưa lưu được sẽ được lưu trên trình duyệt. Khi một game có
lượt bình chọn trong D1, điểm cộng đồng sẽ thay dữ liệu đánh giá cũ trong
schema của trang đó. Điểm tham khảo trên giao diện vẫn lấy từ dữ liệu game.
