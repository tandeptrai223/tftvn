# Truyền Thuyết Sơn Thủy

Game chiến thuật tự động lấy cảm hứng từ truyện dân gian Việt Nam. Chạy trên trình duyệt có WebGL 2 bằng React, TypeScript, Three.js và Vite. Đấu thường mô phỏng một người chơi và năm đối thủ máy. Tiến trình lưu tại trình duyệt.

## Chạy dự án

Cài Node.js từ 22.12 rồi chạy tại thư mục chứa package.json.

```sh
npm ci
npm run dev
```

Mở địa chỉ Vite in ra. Đường dẫn `/` mở sảnh, `/?choi=1` vào đấu thường, `/#pve` mở cốt truyện, `/?thu=cho` thử chợ phiên và `/?tuong=phap_loi&chieu=1#than-viet` xem chiêu mẫu.

## Kiểm tra và đóng gói

```sh
npm run build
node tests/roster.mjs
node tests/calendar.mjs
node tests/carousel.mjs
npm run preview
```

Sau khi build, chạy `python3 scripts/offline.py` để xuất HTML tự chứa sang thư mục cha. Bản web dùng nội dung thư mục dist tại gốc tên miền.

## Cấu trúc

- `src/data` chứa 61 tướng, 21 tộc/hệ (gồm hệ độc nhất Nhất Thể Song Thân của Độc Cước), trang bị, lõi và dữ liệu mùa.
- `src/engine` xử lý giao tranh, kinh tế, ghép trận, chợ và bot.
- `src/components` chứa sảnh, giao diện, mô hình, chuyển động và hiệu ứng.
- `public/assets` chứa hình ảnh và tài nguyên tĩnh.
- `tests` gồm các bài kiểm thử mô phỏng. Một số bài đo chuyển động chỉ dành cho 30 bộ khung ban đầu.

## Cộng tác

Tạo nhánh riêng cho mỗi thay đổi. Ghi lại cách kiểm tra và mở pull request để xem trước khi ghép vào main. Không đưa khóa truy cập, tệp môi trường hoặc node_modules lên kho.
