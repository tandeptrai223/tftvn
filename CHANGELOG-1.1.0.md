# Truyền Thuyết Sơn Thủy · Hội Làng 1.1.0

Bản thử nghiệm chơi được trên nhánh riêng `feature/son-thuy-hoi-lang-1.1`. HEAD khi lấy mã nguồn là `e99a30b592c41e480a5d47ee80d856e228f65f14`. Nhánh main giữ nguyên. Không đẩy mã lên remote, không phát hành máy chủ công khai.

## Phần chơi

- **30 tướng Hội Làng** có mô hình mới theo chân dung gốc, hai mức chi tiết và bộ khớp riêng cho từng cá thể. Có 21 mẫu dạng người hoặc nhân vật có đạo cụ và 9 mẫu thú, chim, cá. Ví dụ có cặp Bánh Chưng Bánh Giầy, quạt mo Thằng Bờm, búa Pháp Lôi, lông đuôi Chim Lạc, sừng Trâu Vàng và dây tơ của Ông Tơ Bà Nguyệt. Sọ Dừa và Cá Chép đổi hình theo trạng thái. Tranh chân dung và các mô hình của 30 tướng cũ được giữ lại.
- **Chuyển động** dùng cùng bộ giải khớp, thông số và cách dựng động tác theo tướng. Đòn đánh xa của nhóm mới bay trong 140 ms cuối trước thời điểm tính sát thương. Chiêu có nhịp lấy đà, nhả đòn, chạm và thu thế. Đòn chính dùng thời điểm chạm từ 142 đến 299 ms, trong khoảng khóa 300 ms, thời lượng động tác 550 ms. Hủy đòn đang chờ nếu người tung chiêu chết. Các chiêu kết liễu 5 vàng 3 sao dùng luồng riêng có sẵn. Giữ sát thương trễ và các hiệu ứng kéo dài theo kỹ năng.
- **Hiệu ứng** dùng điểm phát ở tay, đạo cụ, mỏ, sừng hoặc chân tùy mẫu. Từ bốn chiêu đồng thời, giảm số đoạn trên vệt, hạt và lớp ánh sáng phụ, giữ vật thể đặc trưng tại điểm tác động. Lưới hình học được dùng lại giữa các bản sao. Mỗi tướng mới dùng một lưới chính với ma trận khớp riêng.
- **Âm thanh** giữ nguyên tệp trong public và src/engine/sound.ts, bao gồm nhạc chuẩn bị, đếm 5 chuông và nhạc giao tranh. Điều chỉnh lúc gọi hiệu ứng theo mốc chạm. Không thêm hoặc tái tạo giai điệu. Đã kiểm tra tệp và sự kiện, chưa nghe kiểm định trên loa thật.
- **1v1 local** có máy chủ điều khiển hai ghế, mã phòng, kho chung, mua, bán, đổi, mua KN, xếp quân, ghép sao, đồng hồ, giao tranh, sang vòng, kết quả cuối và trở lại khi tải lại tab. Thể thức rút gọn không ghi vào tiến trình mùa. Xem hướng dẫn và giới hạn trong README.md.

## Mô phỏng cân bằng

Dữ liệu gốc ở reports/before.json, bản chỉnh ở reports/after.json. Mỗi bản chạy 7.680 trận với seed 20261225, 30 bước/giây, 48 cặp đảo bên cho mỗi phép so sánh. Hai bên luân phiên cùng 1 hoặc 2 sao, không trang bị hoặc lõi. Không dùng tỷ lệ này để dự đoán xác suất thắng của người chơi.

- 5.760 trận 5 đấu 5, chỉ đổi một tướng bằng tướng khác cùng giá, giữ bốn đồng đội. Cận chiến đứng hàng 4, đánh xa hàng 6, đối thủ đặt đối xứng. Thống kê 96 trận cho mỗi tướng.
- 1.920 trận kích hoạt mốc đầu của từng tộc hoặc hệ gặp đội không có tộc hoặc hệ đó, ghép giá từng vị trí. Thành phần đội và các cộng hưởng khác vẫn ảnh hưởng. Chỉ đo mốc đầu, chưa tách riêng sức mạnh từng mốc cao.
- Chỉ số trong bảng là trung bình khoảng cách tuyệt đối giữa tỷ lệ thắng của từng đối tượng với 50%, tính bằng điểm phần trăm. Giá và xác suất cửa hàng được giữ nguyên. Chỉnh máu, công hoặc năng lượng theo nhóm giá của 36 tướng, chỉnh các mốc Hội Làng, Thủy Cung, Thích Khách và Cung Thủ.

| Nhóm | Số lượng | Gốc | 1.1.0 |
|---|---:|---:|---:|
| 1 vàng | 13 | 14,26 | 11,22 |
| 2 vàng | 14 | 12,72 | 9,30 |
| 3 vàng | 14 | 14,14 | 11,16 |
| 4 vàng | 11 | 16,00 | 14,68 |
| 5 vàng | 8 | 21,48 | 19,92 |
| Tất cả tướng | 60 | 15,16 | 12,55 |
| Tộc và hệ | 20 | 13,75 | 11,88 |

Trận trung bình tăng từ 29,04 lên 29,55 giây. Số trận chạm 60 giây tăng từ 635 lên 658. Mẫu Thượng Thiên thắng 18/96, Chú Tễu 75/96, đội Cung Thủ 78/96 và Âm Phủ 31/96. Đây là bộ mẫu dùng để tinh chỉnh. Chạy lại bản cuối cho kết quả trùng từng byte với reports/after.json.

**Đối chứng độc lập** dùng seed 35791, 24 cặp mỗi phép so sánh và 3.840 trận mỗi bản. Độ lệch trung bình của tướng giảm từ 15,45 xuống 13,54 điểm phần trăm và tộc hệ từ 13,54 xuống 11,04. Trận chạm 60 giây tăng từ 323 lên 329. Ở bản chỉnh, Thuồng Luồng thắng 42/48, Mẫu Thượng Thiên và Hồn Trương Ba cùng thắng 10/48. Các nhóm này và thời lượng trận cần thử tiếp với đội hình thực tế. Xem reports/holdout-before.json và reports/holdout-after.json. Có thể chạy lại với `node tests/balance-lab.mjs reports/check.json 35791 24`. Để đo bản gốc, chép cùng kịch bản thử vào thư mục tests của bản sao commit gốc rồi chạy ở đó.

### Vòng quái và kinh tế

- tests/opening.mjs dùng seed 142, 13 × 13 cặp 1 vàng có thứ tự, mỗi cặp bốn lần. Vòng 2 với hai tướng thắng 676/676. Vòng 3 với hai tướng tăng từ 410/676 lên 623/676, với ba tướng đạt 676/676.
- tests/hunts.mjs dùng 64 đội mỗi chương, seed 5472 + 257 × i, đội 4 đến 9 quân có nâng sao và trang bị, tối đa 40 giây. Từ chương 2 đến 8 lần lượt thắng 64, 62, 60, 50, 42, 40, 38 trận. Tỷ lệ máu còn lại trung bình của đội lần lượt 74%, 64%, 55%, 45%, 38%, 37%, 32%.
- 2.000 lượt đổi 5 ô mỗi cấp từ 1 tới 10, kho đầy. Cả 100.000 ô đều có giá nằm trong bảng, chênh lệch tần suất dưới 2,25 điểm phần trăm so với xác suất quy định từng cấp. Sổ 20 vòng giả định thắng, không cộng chuỗi, không mua, cuối vòng 20 có 158 vàng, cấp 5 và 16 KN. Vòng chợ không cấp vàng hoặc KN. Kiểm thử riêng cho kho ít, ô hết hàng, tướng 3 sao, khóa và bù ô. Xử lý tranh mua dựa trên kho còn lại.

## Đo kết xuất trên trình duyệt

Chromium 158.0.8127.0 headless, ANGLE Vulkan SwiftShader dùng CPU, Vite dev, cửa sổ 960 × 540, WebGL 816 × 459, đồ họa nhẹ. Hai lượt mỗi kịch bản, mỗi lượt bỏ qua 30 khung rồi ghi 96 khoảng requestAnimationFrame. Tổng 192 mẫu mỗi ô. FPS bằng 1.000 chia trung bình mili giây mỗi khung. p50 là trung vị và p95 là phân vị 95%. Số liệu thô nằm trong reports/browser.json.

| Số chiêu | FPS gốc | FPS 1.1.0 | p50 gốc → mới (ms) | p95 gốc → mới (ms) |
|---:|---:|---:|---:|---:|
| 0 | 15,93 | 22,90 | 66,6 → 49,9 | 100,0 → 83,2 |
| 6 | 15,00 | 21,70 | 66,7 → 50,0 | 100,0 → 66,7 |
| 18 | 14,29 | 20,54 | 66,7 → 50,0 | 116,7 → 83,3 |

Dùng cùng tests/arena-lab.jsx trên bản gốc và bản chỉnh, chạy lần lượt trên cùng máy. Hiển thị ArenaScene với 18 tướng mới một sao, thanh trạng thái và lớp chiêu thật. Kịch bản lặp đồng bộ xung quanh mốc chạm, không chạy AI. Máy ảo chia sẻ tài nguyên có dao động lớn giữa các lần đo. Không suy ra tốc độ trên GPU, điện thoại hay máy của người chơi. Các phép đo CPU của motionbench và metrics được tách riêng.

**Vòng đấu thật trong HTML** mở từ sảnh bằng file://, ngắt mạng, 1366 × 768, cùng Chromium và SwiftShader. Một vòng 1-1 với một tướng và một quái, 35 khoảng khung hình từ lúc vào giao tranh, 11,35 FPS, p50 83,2 ms và p95 200,1 ms. Đây là mẫu ngắn, có chi phí khởi tạo và đội hình ngẫu nhiên, khác kịch bản tải cố định đã làm nóng ở trên. Dữ liệu trong reports/live.json. Vẫn có giật khi vào trận trên môi trường này.

## Kiểm thử bản phát hành

| Hạng mục | Kết quả |
|---|---|
| Build | Node 24.24.0, npm ci, TypeScript và Vite đạt. HTML 11.143.420 byte. Build sạch từ mã giải nén tạo cùng SHA-256. |
| Hồi quy | npm test đạt 28/28 tệp, gồm giao tranh, âm thanh, hình, kinh tế, ghép sao, trang bị, nhiệm vụ, mùa giải và 1v1. |
| Mô hình | 30 lưới khác nhau ở mỗi mức chi tiết, 120 quỹ đạo, 11.760 mẫu tư thế, 83.582 tam giác tổng cộng ở mức bàn đấu và 295.020 ở mức cận cảnh. Kiểm tra trục đánh thẳng với bảy đạo cụ. |
| Mốc chiêu | 30 tướng ở 30 và 60 bước/giây. Kiểm tra không trừ máu sớm, phát đúng một sự kiện âm thanh và một số trường hợp gây sát thương, bảo hộ, trễ đòn. |
| Chromium offline | Mở sảnh, đếm 19 linh thú, 12 sàn, 50 cấp, 10 đội hình. Chọn 30 tướng mới trong 60 ô khi xem chiêu. Đổi bốn động tác và kéo thời gian Pháp Lôi, đấu thường tới kết quả, mở cốt truyện và chợ. Không có yêu cầu mạng bên ngoài hoặc lỗi JavaScript. |
| Chromium 1v1 | Hai phiên trình duyệt tạo và vào phòng từ sảnh, mua quân, tải lại khi chuẩn bị và khi giao tranh, cùng vào vòng 2 với máu khớp. Xác minh viền trang trí nằm ngoài cửa hàng. |
| Máy chủ | Thử lệnh sai phiên, mua giả, lặp lệnh, sai vòng, di chuyển, bán, mua KN, giới hạn hai người. Mô phỏng đồng hồ qua nhiều vòng tới hết trận và hết hạn phòng. |
| Lint | Không lỗi, 104 cảnh báo trên cả hai bản, chủ yếu ở React. Vite cảnh báo gói JS lớn hơn 500 kB. |

### Giới hạn và cách xem lại

Chưa kiểm chứng trên GPU thật, thiết bị di động, Safari hoặc nhiều máy qua Internet. Chưa kiểm tra thủ công từng tổ hợp sao, lõi, trang bị, mốc tộc hệ hoặc mọi góc nhìn của 60 tướng. Cân bằng là kết quả của hai bộ mẫu giới hạn. Máy chủ 1v1 dành cho thử nghiệm trên một máy, không có đăng nhập, lưu bền hoặc bù phiên sau khi máy chủ tắt.

Khi chạy Vite, mở `/tests/festival-gallery.html` để xem 30 mẫu cận cảnh hoặc `/tests/festival-gallery.html?board` để xem bản dùng trên sân. README.md có lệnh chạy lại và hướng dẫn chơi.

SHA-256 của HTML độc lập là `0d8574ce4bffecb22036e2710f1fd2a493522daae930de7e52aae8d2743dc145`.
