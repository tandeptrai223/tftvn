# Truyền Thuyết Sơn Thủy · Hội Làng 1.1.0

Game cờ tự động 3D lấy cảm hứng từ truyện dân gian Việt Nam. Đấu thường có một người và năm đối thủ máy. Cốt truyện và Thử chiêu vẫn chạy ngoại tuyến.

## Chơi ngay

Mở tệp HTML độc lập bằng Chrome hoặc Edge có WebGL 2. Chọn **Điện Thần Việt**, chọn tướng và **Tung chiêu**, rồi kéo thanh thời gian để xem động tác. Chế độ **Đồ họa nhẹ** là mặc định. Trình duyệt lưu tiến trình theo địa chỉ mở game. Một tên tệp hay địa chỉ mới có thể có vùng lưu khác. Giữ bản cũ nếu có tiến trình quan trọng.

## Tiến hóa linh thú và sàn đấu

Ở sảnh, mở **Linh thú** hoặc **Sàn đấu**, chọn mục đã sở hữu và bấm 1, 2, 3 dưới mô hình để xem thử miễn phí. Chỉ nút **Tiến hóa** mới trừ Tinh Hoa. Dạng cao nhất đã mở tự áp dụng khi vào trận. Các thay đổi chỉ ảnh hưởng ngoại hình.

| Loại | Lên dạng 2 | Lên dạng 3 |
| --- | ---: | ---: |
| Linh thú | 100 | 200 |
| Sàn đấu | 150 | 300 |

Nhận 100 Tinh Hoa ở mỗi cấp Battle Pass miễn phí, cộng thêm thưởng của từng mốc. Mốc 45 cần chọn một trong hai linh thú. Trên cùng trình duyệt và địa chỉ, bản lưu Hội Làng cũ chuyển Linh Thạch sang Tinh Hoa 1 đổi 1 và cộng bù 100 cho mỗi cấp đã nhận. Các cấp 4 và 5 trở về dạng 3 và hoàn lại chi phí hai bước vượt mức đã mua.

Mở `/#rong-ly` để xem thử **Đế Long triều Lý**. Kéo để xoay, chọn **Bay thử** để xem chuyển động hoặc **Thu mình** để rồng cuộn lại. Xem thử không trừ Tinh Hoa và không tự thay linh thú đã trang bị.

## Đấu 1v1 trên cùng máy

Dùng Node.js 22.12 trở lên và npm tại thư mục có package.json. Cài phụ thuộc lần đầu cần truy cập kho npm.

```sh
npm ci
npm run build
npm run duel
```

1. Mở `http://127.0.0.1:4178/` ở hai cửa sổ độc lập, chẳng hạn một cửa sổ thường và một cửa sổ ẩn danh. Tránh nhân bản tab sau khi đã vào phòng vì trình duyệt có thể sao chép phiên.
2. Chọn **Đấu đôi 1v1** ở sảnh rồi **Tạo phòng** ở cửa sổ thứ nhất. Tại cửa sổ thứ hai nhập mã sáu số rồi chọn **Vào phòng**.
3. Mỗi người bắt đầu với 20 máu, cấp 3, một quân và 6 vàng. Mua quân tự đưa lên sân nếu còn chỗ. Kéo để đổi vị trí, chọn quân để bán. Khi cả hai chọn **Sẵn sàng** hoặc hết 35 giây, hai bên cùng xem một bàn đấu, xanh phía dưới và đỏ phía trên.
4. Máy chủ tính cửa hàng, vàng, ghép sao, vị trí, giao tranh, kết quả và vòng sau. Người thua mất 2 máu cộng số quân đối thủ còn sống và phần nguyên của số vòng chia 4. Sau 4 giây, mỗi người nhận 5 vàng, tối đa 5 vàng lãi và 2 KN. Người thắng nhận thêm 1 vàng.
5. Tải lại trong chính tab đang chơi để trở vào. Phiên tạm nằm ở sessionStorage và tự thử kết nối lại khi kênh liên lạc phục hồi. **Về sảnh** bỏ phiên tại tab. Phòng trong RAM hết hạn sau 15 phút không có yêu cầu hợp lệ. Tắt máy chủ bằng Ctrl+C sẽ mất các phòng.

Máy chủ chỉ lắng nghe trên loopback. Không mở cổng ra Internet. Giao diện nhận ảnh chụp trạng thái qua HTTP, khoảng 80 ms giữa hai lượt hỏi khi giao tranh, cộng thời gian phản hồi. Mô phỏng trên máy chủ chạy 30 bước/giây. Máy yếu có thể bỏ lỡ động tác ngắn. Đây là thể thức 1v1 rút gọn, chưa có trang bị, chợ phiên, lõi, PvE, nhạc nền riêng, lưu phòng sau khi khởi động lại hoặc thưởng mùa giải. Chế độ này chỉ hiện khi mở từ máy chủ 1v1.

## Phát triển và kiểm thử

- `npm run dev` chạy Vite. `/` mở sảnh, `/?choi=1` vào đấu thường, `/#pve` vào cốt truyện, `/?thu=cho` mở Chợ phiên.
- `npm run offline` build và đóng gói một HTML ở thư mục cha bằng Python 3. Âm thanh, ảnh và phông chữ được nhúng vào tệp.
- `npm run build` rồi `npm test` chạy bộ kiểm thử, gồm thử máy chủ dùng cổng loopback tạm. `npm run balance` tái lập mô phỏng vào `reports/replay.json`.
- Cần Python Playwright và Chromium cho ba phép thử dưới đây. Thay đường dẫn Chromium theo máy. Chạy thử 1v1 khi máy chủ đang mở, đo hiệu năng khi Vite đang mở. Đặt đầu ra ngoài thư mục Vite để tránh tự tải lại khi ghi tệp.

```sh
python3 tests/browser_offline.py /path/to/chromium ../qa ../Son-Thuy-Hoi-Lang-v1.1.0.html
python3 tests/browser_evolution.py /path/to/chromium http://127.0.0.1:5173/ ../qa-forms
python3 tests/browser_duel.py /path/to/chromium ../qa
python3 tests/browser_perf.py --base http://127.0.0.1:5173 --chromium /path/to/chromium --repeat 2 --out ../perf
```

### Chân dung Hội Làng

Khi Vite đang chạy, dùng `python3 scripts/portraits.py /path/to/chromium http://127.0.0.1:5173 ../chan-dung.jpg` để kiểm tra ảnh 30 tướng mới. Thêm `--write` để kết xuất lại 30 tệp JPEG 500 × 300 trong `public/assets/toon`. Các ảnh sử dụng mô hình trong trận và cấu hình khung hình tại `scripts/portraits.js`. Ảnh linh thú nằm riêng để tránh ghi đè.

Xem chi tiết thay đổi, số liệu và giới hạn trong [báo cáo 1.1.0](CHANGELOG-1.1.0.md). Hai tài liệu HUONG-DAN và KIEM-TRA-TUONG lưu nội dung của phiên bản trước.
