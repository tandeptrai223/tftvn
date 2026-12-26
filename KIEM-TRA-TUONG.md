# Kiểm tra tướng và cửa hàng

Bản này dùng hướng dẫn [Character Rig](https://github.com/mengto/skills/tree/main/agent-skills/game-development/character-rig) và [AAA Realism Persistence](https://github.com/mengto/skills/tree/main/agent-skills/game-development/aaa-realism-persistence) của Meng To.

- src/data/heroes.ts ánh xạ 30 tướng tới ảnh hoạt hình trong public/assets/toon. portraits.tsx chụp các mô hình game bằng camera chân dung. Ảnh cũ lưu trong public/assets/royal và public/assets/faces.
- src/components/ShopBar.tsx và market.css hiển thị thẻ, huy hiệu ghép sao, giá, tỷ lệ theo bậc và các nút. Chuột trái để mua và chuột phải để xem tướng.
- src/engine/actionTime.ts cung cấp thời lượng động tác trong combat.ts và Unit3D.tsx. HeroModel3D.tsx, Legends.tsx và SonTinhModel.tsx nhận tiến trình đòn đánh từ trận. Đòn đánh thường lấy đà 0,25 giây và thu thế 0,32 giây và tung chiêu dài 0,55 giây. Thời điểm tính sát thương trong mô phỏng giữ nguyên.
- SonTinhModel.tsx dựng hình thể, quần áo và vũ khí mới trên hệ khớp cũ. Masks.ts dựng mặt 3D, mắt, môi, tóc và mũ. Spirits.tsx dựng sáu tướng linh vật và ngựa sắt. Toon.ts gom hình học theo tướng, chia sẻ bộ đệm và truyền ma trận khớp riêng qua shader. Bộ giải khớp tính vai và khuỷu tay trong hệ tọa độ thân. Bàn tay chính giữ vũ khí. Tay còn lại theo cán đinh ba hoặc điểm kéo dây. Dây cung và mũi tên được dựng bằng Three.js. Mỗi tướng có nhóm khớp riêng.

## Xem lại

Mở ?tuong=mau_thuong_ngan&chieu#than-viet rồi kéo thanh thời gian đến 0,75 giây, 1,18 giây và 2,19 giây để xem lúc kéo dây, nhả tên và trở về. Kéo chuột để xoay. Lặp lại với mai_an_tiem, thuy_tinh và son_tinh. Xem 3D phát chậm để dễ quan sát.

Chạy node tests/grips.mjs sau khi cài phụ thuộc. Phép thử kiểm tra 30 đường dẫn chân dung và sai số tâm bàn tay phụ với điểm cầm trong hai cấu hình dựng. Mỗi cấu hình lấy 121 tư thế đinh ba và 53 tư thế trước khi thả dây cho mỗi cung thủ. Ngưỡng sai số 0,002 đơn vị thế giới. Phép đo không kiểm tra va chạm từng ngón hay quỹ đạo sát thương. Các bài kiểm tra còn lại nằm trong tests.


## So sánh tải hình học

Chạy node tests/metrics.mjs với 18 tướng đầu tiên trong regalia, một sao, độ chi tiết trên bàn cờ. Số lưới hiển thị của thân tướng giảm từ 661 xuống 18 và số tam giác giảm từ 763.468 xuống 92.262. Dữ liệu không gồm sân, đế, thanh máu, hào quang hay hiệu ứng. Thời gian cập nhật CPU trong bài thử này không phải thời gian khung hình. Bài thử còn đối chiếu ma trận tư thế của các bản sao linh vật và ngựa sắt khi dùng chung bộ đệm.

Ảnh minh họa toàn thân dùng chế độ chi tiết của Xem 3D. Trên sân, các bề mặt tròn dùng ít phân đoạn hơn. Avatar chụp từ chính mô hình với nền trống đồng riêng. Chọn Xem 3D, bấm tên tướng, dùng Cận cảnh để xem mặt rồi chọn số sao để kiểm tra lớp dát vàng.

## Chuyển động và hiệu ứng

Motion.ts điều khiển bước chân và tư thế của từng tướng hình người. Spirits.tsx xử lý linh vật và ngựa. Mốc contact trong actionTime.ts đồng bộ tư thế, ánh sáng ở vũ khí và hiệu ứng chính trong trận với thanh tua chậm ở Xem 3D. Các chiêu gây sát thương tức thời vẫn tính ngay khi thi triển.

Chạy node tests/sync.mjs để kiểm tra mốc chiêu, node tests/grips.mjs để kiểm tra khớp tay và node tests/motionbench.mjs để đo riêng CPU điều khiển 30 tướng và ngựa sắt. Số đo này chưa bao gồm kết xuất GPU và logic trận đấu.

## Bổ sung kỹ năng trau chuốt chiêu thức (MengTo/Skills)

Đã tích hợp các kỹ năng từ [MengTo/Skills](https://github.com/mengto/skills) vào `.agents/skills/` để chuẩn hoá 30 tướng mở rộng (không mượn hình tượng `apparition`/hiệu ứng của 30 tướng cũ):

- `game-dev-combat-skill-polish`: chuẩn nhịp tung chiêu, thu chiêu, đường bay, phản lực trúng đòn và chống hiệu ứng vay mượn.
- `game-dev-combat-animation`: chuyển động cơ thể và điểm tiếp xúc vũ khí.
- `build-elemental-spells`: phân tách hình thái Lửa / Sét / Băng-Nước và chuỗi sét lan.
- `lightning-energy-skill-vfx`: tia sét nhiều nhánh (lõi trắng mảnh + quầng tím/xanh bão hoà, giáng theo nhịp).
- `fire-smoke-skill-vfx`: thang nhiệt độ lửa đỏ-cam-vàng, tránh khối kem phẳng.
- `water-crystal-skill-vfx`: sóng nước/pha lê trong, viền bọt trắng bạc và vòng gợn.
- `create-game-vfx` & `game-vfx`: ngân sách vẽ, dọn dẹp hiệu ứng và phản ứng bề mặt (ướt dẫn sét).

