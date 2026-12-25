# Truyền Thuyết Sơn Thủy

Mở bản chơi bằng trình duyệt hỗ trợ WebGL 2. Bản HTML gói sẵn nằm ở thư mục ngoài cùng. Bản nguồn dùng Node.js 22.12 trở lên.

```sh
npm ci
npm run build
npm run preview
node tests/roster.mjs
node tests/quest.mjs
```

- Chọn Đấu thường trong sảnh để đấu cùng năm bot. Mỗi nhà nhận một tướng 1 vàng ngẫu nhiên. Chỉ cần giữ tướng đó trên sân là đủ thắng Ngư Tinh non ở 1-1. Chọn lõi tại 2-1, 3-2 và 4-2. Mỗi lượt kéo dài 15 giây, hết giờ game chọn ngẫu nhiên một trong ba lõi đang hiện. Đổi lõi không đặt lại đồng hồ. Khi thiếu lựa chọn hợp tộc, ô trống lấy lõi dự phòng đủ điều kiện và hiển thị đúng bậc. Thưởng tướng khi hết chỗ được đổi thành vàng nếu không thể ghép sao.
- Chợ phiên ở vòng 4 của từng giai đoạn từ giai đoạn 2 có 8 mảnh. Nhà ít máu nhất chọn trước, khi bằng máu xét chuỗi thua. Mảnh vào Lò Rèn. Bot dùng mảnh cho chỉ số trực tiếp. Trận giữa hai bot được tính theo sức mạnh ước lượng.
- Tộc hệ khác đếm tướng khác tên. Khi có cả Sơn Tinh và Thủy Tinh, khiên núi và sát thương nước giảm 20% nếu thiếu lõi Sơn Thủy Tranh Hùng.
- Mở #pve để đi cốt truyện 12 vòng. Chế độ này có phước lành và lựa chọn phe riêng.
- Mở #than-viet để xem mô hình. Có thể dùng ?tuong=lieu_hanh&chieu=1#than-viet để xem thẳng chiêu. Chọn Tung chiêu rồi kéo thanh thời gian. Cuộn dải tướng trong Thử Chiêu để thêm quân miễn phí.
- 30 bộ chỉ số trong src/data/heroes.ts. Các trị số chưa ghi rõ trong thiết kế như máu tháp, hồi máu bếp lửa và sát thương thủy triều đang dùng số thử nghiệm.
- Tướng người dùng chung lưới da cơ sở và khung xương, hồ sơ tạo hình riêng trong regalia.ts. Ghi chú nguồn lưới nằm ở src/components/models3d/sonSkin.md. Linh thú dùng hình học cách điệu.
- Hiệu ứng trống đồng BeanFX 2.6.0 được xuất sẵn trong public/assets/lac_viet.png. Mã Rust và kit có trong drafts/lac_viet. Giấy phép MIT của BeanFX nằm trong tools/beanfx-main. Để xuất lại với Rust đã cài, chạy từ thư mục dự án.

```sh
bash tools/beanfx-main/plugins/beanfx/skills/beanfx/setup.sh
(cd drafts/lac_viet && bash ../../tools/beanfx-main/plugins/beanfx/skills/beanfx/run.sh)
cp drafts/lac_viet/out/sheets/lac_viet.png public/assets/
```

Signature.tsx kết hợp lớp trống đồng với hạt, quầng sáng và chuyển động riêng trong Three.js. Chạy npm run build sau khi thay đổi.

## Kho đồ và chiến lợi phẩm

- Đầu vòng có quái ở sảnh hoặc trong cốt truyện, trò chơi chọn ngẫu nhiên một quái mang mảnh. Mỗi quái còn lại có 36% cơ hội mang thêm một mảnh. Tám loại mảnh có xác suất bằng nhau. Khi quái ngã, biểu tượng hiện tại vị trí đó. Thần thú nhặt chiến lợi phẩm sau khi thắng. Bấm nhận ngay để thu phần còn lại và đi tiếp.
- Ở bước xếp đội, kéo một mảnh từ kho bên trái lên tướng trên sân hoặc hàng chờ. Mảnh cộng chỉ số ngay. Kéo tiếp một mảnh đúng công thức lên cùng tướng để ghép. Chạm mảnh để xem tám công thức, sau đó kéo mảnh lên tướng để gắn. Bấm lại mảnh hoặc Esc để đóng. Một tướng giữ tối đa ba món, trong đó tối đa một mảnh lẻ. Tướng không nhận hai món hoàn chỉnh giống nhau. Nếu trùng món, kho giữ nguyên.
- Trong lò rèn, chọn một trong ba ô đang đeo thần khí rồi chọn công thức để thay. Nếu đã có món mới trong kho, trò chơi sẽ dùng nó trước. Nếu thiếu mảnh, trang bị cũ vẫn giữ nguyên. Bấm lại ô đã chọn để hủy thay đồ.
- Có 36 công thức, kể cả các cặp cùng loại. Chọn tướng rồi mở Thần khí để xem. Chọn tướng và bấm biểu tượng món đang đeo để tháo. Khi tháo, bán hoặc ghép sao, đồ rời tướng được trả về kho nguyên trạng. Kéo thần khí trong kho sang tướng khác hoặc chọn Đeo từ kho ở lò rèn. Trong giao tranh, biểu tượng hiện trên thanh máu.
- Thử nhanh bằng Kiếm Sắt và Nước Mắt Tiên để ghép Thuận Thiên Kiếm. Cung Gỗ và Giáp Đồng tạo Nỏ Thần. Giáp Đồng và Giáp Đồng tạo Giáp Thánh Gióng.
- Chạy `node tests/gear.mjs` để kiểm tra công thức, chỉ số, giới hạn, tháo đồ và rơi mảnh.

## Sàn đấu

Dùng danh sách ở góc dưới bên phải để đổi sàn. Đại Nội Huế là sàn mặc định khi chưa lưu lựa chọn. Sàn có Ngọ Môn, hồ sen, đèn lồng và đom đóm. Chế độ nhẹ giảm số cụm sen và đom đóm. Thêm `?san=hue` vào địa chỉ game để xem trực tiếp. Bến hoa đào là sàn gốc. Núi Đá Tản Viên, Làng Chài Nghinh Ông, Thành Ốc Xoáy và Đền Phủ Bốn Vùng giữ nguyên luật chơi. Chế độ nhẹ giảm độ phân giải và tắt bóng động. Trình duyệt ghi nhớ hai lựa chọn này.

## Gợi ý tộc hệ

Rê chuột hoặc chạm một biểu tượng ở bảng Tộc / Hệ để xem tướng còn thiếu, dự bị và trên sân. Chọn Tất cả để xem 14 tộc hệ. Nhãn Đang bán xuất hiện khi cửa hàng còn bán tướng đang thiếu của bạn. Chọn Hiệu ứng theo mốc để xem chi tiết. Kỵ Sĩ cần hai Thánh Gióng trên sân.

## Bảng thông tin tướng

Bấm một tướng trên sân hoặc ở hàng dự bị để xem trang bị, tộc hệ, kỹ năng và chỉ số. Khi chuẩn bị, quân trên sân hiển thị chỉ số đầu trận. Quân dự bị chỉ tính cấp sao và trang bị. Trong trận, chỉ số của quân tham chiến thay đổi theo diễn biến. Bấm X hoặc Esc để đóng và bỏ chọn. Kéo tướng tới ô trống trên sân hoặc hàng chờ để di chuyển. Thả lên tướng khác để đổi chỗ, kể cả khi sân đầy. Kéo xuống vùng bán ở cửa hàng hoặc ra ngoài hai mép sân để bán và trả trang bị về kho. Bấm Esc trong lúc kéo để hủy.

## Thần thú và lõi nâng cấp

Bấm ảnh đại diện ở góc trên bên trái để chọn Nghê Ngọc, Rồng thời Lý, Phượng, Kim Quy, Chim Lạc, Hồ Tinh, Ngựa Sắt, Cá Chép hóa rồng hoặc Bạch Hổ. Trình duyệt sẽ nhớ lựa chọn này. Nhấp chuột phải vào vị trí trên sân để thần thú chạy tới đó.

Khi thắng ở chế độ đấu bot hoặc cốt truyện, thần thú tự chạy nhặt các mảnh trên sân và vàng của vòng. Số tiền hiện trên đồng vàng gồm cả thu nhập của vòng đó.

Mỗi bé có động tác riêng lúc đứng yên. Khi thắng, chờ bé về sau khi nhặt thưởng để xem màn ăn mừng dài 2,6 giây. Trong chế độ thử nghiệm, bé ăn mừng ngay khi thắng. Bạn có thể chuyển vòng mà không phải chờ hoạt ảnh kết thúc.

Ở chợ phiên, đến lượt mình, nhấp chuột phải, nhấp trái hoặc chạm vào một món còn hàng để thần thú đến lấy. Chọn “Tự nhặt ngẫu nhiên” nếu muốn thần thú tự chọn một món còn lại. Lượt chọn vẫn theo thứ tự máu.

Mỗi lõi có biểu tượng riêng, với khung bạc, vàng hoặc kim cương theo bậc.

## Đòn quyết định và Top 4

Khi hai người chơi gặp nhau ở chế độ đấu bot, thần thú bên thắng bắn chưởng vào thần thú bên thua. Bấm Bỏ qua để tới kết quả ngay. Máu mới hiện sau đòn đánh và được ghi nhận một lần khi chuyển vòng. Đòn chưởng không gây thêm sát thương.

Trong sảnh 6 nhà, giai đoạn 1 có 3 vòng quái. Mỗi giai đoạn sau có 7 vòng, gồm 5 trận đấu người, 1 chợ phiên và 1 trận đánh quái. Khi thua một nhà khác, số máu mất bằng sát thương nền cộng 1 cho mỗi tướng bên thắng còn sống, không tính tháp nỏ. Lõi Yêu Quái Huyết Chiến cộng thêm 2 khi bạn thua. Máu không thể xuống dưới 0. Bảng kết quả hiển thị chi tiết. Di chuột lên số vòng khi gặp người chơi để xem sát thương nền.

| Giai đoạn | 1 | 2 | 3 | 4 | 5 | 6 | 7 trở đi |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Máu nền | 0 | 2 | 5 | 7 | 9 | 11 | 17 |

Các trận giữa hai bot dùng cùng bảng và ước tính số tướng sống theo chênh lệch sức mạnh, tối đa bằng số quân đã ra sân. Vòng quái và cốt truyện dùng bảng riêng như trước.

Bấm ảnh thần thú ở góc trái phía trên rồi chọn **Kết liễu**. Bấm vào chân dung tướng để dùng chiêu đó mỗi khi bạn trực tiếp loại một đối thủ. Bấm **Xem thử** để xem hoạt cảnh, kéo thanh thời gian để xem chậm từng đoạn hoặc bấm tên tướng để phát lại. Bấm **Chọn chiêu này** để lưu. Lựa chọn được lưu trên trình duyệt, độc lập với thần thú và đội hình.

Mặc định, **Luân phiên cả 6 chiêu** sẽ lần lượt phát Thánh Gióng nhổ tre, Lạc Long Quân hóa rồng, Sơn Tinh dựng núi, Thủy Tinh gọi sóng thần, Thạch Sanh giương cung và An Dương Vương bắn nỏ thần. Mỗi ván mới bắt đầu lại từ Thánh Gióng. Bạn cũng có thể mở trực tiếp màn xem thử bằng cách thêm `#ket-lieu` vào cuối địa chỉ game rồi tải lại trang.

Khi số người còn sống lần đầu giảm từ hơn bốn xuống bốn hoặc ít hơn, bảng chúc mừng hiện sau khi tổng kết vòng. Nếu nhiều người cùng bị loại khiến số người còn lại ít hơn bốn, bảng dùng thứ hạng của ván đấu để vinh danh đủ bốn người.

## Đồng hồ chuẩn bị

Trong đấu thường và cốt truyện, bạn có 20 giây để xếp đội sau các lựa chọn bắt buộc. Số giây còn lại nằm trên nút Giao tranh. Bấm nút để đánh sớm. Hết giờ, trận đấu tự bắt đầu ngay cả khi bạn để trống sân. Tốc độ x2 chỉ áp dụng cho giao tranh. Xem 3D tạm dừng đồng hồ. Thử Chiêu cho phép tập tự do.

## Tản Viên Sơn Thánh

Mở ?tuong=son_tinh&chieu#than-viet và tua tới khoảng 0,8 giây để xem lúc giơ rìu, 1,41 giây để xem điểm chạm và 1,68 giây để xem dãy núi. Trong trận, chiêu vẫn dựng núi ở ba ô giữa sân. Mở ?tuong=son_tinh&can-canh#than-viet để xem nét mặt.

## Đổi lõi và đòn rìu

Mỗi đợt chọn lõi có hai lần đổi miễn phí dùng chung cho ba ô. Bấm Đổi lõi dưới một ô để giữ nguyên hai ô còn lại. Có thể đổi cùng một ô hai lần. Ưu tiên lõi cùng bậc. Nếu không còn, nút đổi báo trước bậc thay thế. Chỉ khi hết lựa chọn mới thì lõi đã bỏ mới có thể xuất hiện lại. Lượt thừa không tích sang đợt sau.

Xem đòn đánh của Sơn Tinh tại ?tuong=son_tinh&danh#than-viet. Tướng lấy đà trong 0,25 giây cuối trước đòn đánh. Độ giật của mục tiêu chỉ là hiệu ứng hình ảnh.

### Mua bán và xem hiệu quả đội hình

Trong giao tranh, bạn vẫn có thể mua tướng, đổi cửa hàng, mua kinh nghiệm và kéo tướng dự bị ra ngoài để bán. Bạn có thể đổi chỗ, trang bị hoặc bấm **Bán** cho tướng dự bị. Tướng trên sân không thể bán khi đang chiến đấu. Vàng bán tướng được cộng ngay, trang bị trả về kho nguyên món. Các tướng đã vào trận tiếp tục chiến đấu với cấp sao và trang bị lúc bắt đầu vòng. Sau khi tổng kết và nhặt thưởng, trò chơi tự chuyển vòng. Cửa hàng tự đổi một lần khi sang vòng, trừ khi bạn bấm **Giữ**.

Bấm **Thống kê** ở bên phải để xếp hạng từng tướng trong trận hiện tại hoặc xem lại trận vừa xong. Mục **Sát thương** tính phần máu và khiên thực sự bị đánh mất, bỏ sát thương dư khi kết liễu. Mục **Chống chịu** cộng máu đã mất với phần khiên hấp thụ sau giảm trừ. Khiên hết hạn hay bị giải trừ không được tính là đỡ đòn. Tháp được tính cho tướng triệu hồi. Hai bản sao cùng tướng có dòng riêng.

Trong giao tranh, ba bản sao cùng tướng, cùng số sao trên hàng chờ sẽ ghép ngay. Nếu cần tính cả tướng đang đánh, ô mua hiện **★ SAU TRẬN**. Bạn vẫn có thể bán hoặc đổi chỗ tướng dự bị. Lúc trận kết thúc, game kiểm tra lại các bản sao còn đủ, ghép sao và ưu tiên giữ vị trí trên sân. Khi hàng chờ đầy, chỉ có thể mua nếu ghép ngay được.

### Lịch đấu và dự báo đối thủ

Thanh trên sân hiển thị 7 vòng. Vòng hiện tại có nền vàng. Rê chuột hoặc chạm vào một mốc để xem thứ tự các sự kiện. Ví dụ, 2-4 là chợ phiên. Chọn xong trang bị, bạn vào thẳng phần chuẩn bị cho trận 2-5. Cuối giai đoạn, bạn đánh quái ở 2-7.

Trong bảng xếp hạng, hai thanh kiếm đỏ đánh dấu đối thủ vòng này. Dấu ngọc xanh chỉ những người có thể gặp ở vòng kế tiếp theo số máu hiện tại. Bấm tên để xem đội hình. Game tránh ghép lại đối thủ vừa đấu nếu còn người khác. Vòng quái không làm mất lịch sử này. Khi vòng tiếp theo là vòng quái, bảng ghi “Đánh quái” thay cho các dấu ngọc.

## Vàng và kinh nghiệm trong đấu 6 người

Bạn và các đối thủ bắt đầu ở cấp 1 với 0 vàng và một tướng 1 vàng. Ba trận quái đầu lần lượt cho 2, 3 và 4 vàng. Từ trận 2-1, mỗi trận cho 5 vàng cơ bản. Thắng người chơi được thêm 1 vàng trước khi tính lãi. Cứ 10 vàng được 1 vàng lãi, tối đa 5 nếu chưa có lõi tăng lãi. Chuỗi thắng hoặc thua 2–3, 4 và từ 5 trận cho thêm 1, 2 và 3 vàng tương ứng. Đánh quái giữ nguyên chuỗi.

Mỗi trận cho 2 XP. Chợ phiên không cộng thêm vàng hay XP. Mỗi lần mua 4 XP tốn 4 vàng. Các vạch trên thanh cách nhau 4 XP, đoạn cuối có thể chỉ cần 2 XP. XP dư được giữ khi lên cấp cho đến cấp 9.

## Linh thú và trang bị

Nhấp chuột phải lên biểu tượng mảnh đồ hoặc vàng để linh thú chạy tới nhặt. Linh thú cũng nhặt đồ khi đi ngang qua. Bạn có thể lấy mảnh ngay khi quái gục. Sau chiến thắng, linh thú tự đi thu phần còn lại sau 3 giây. Khi chuyển vòng, game trả nốt phần thưởng chưa nhặt.

Rê chuột lên biểu tượng để xem tên, chỉ số và công thức của thần khí. Kéo đồ từ kho lên tướng đang đánh hoặc tướng dự bị. Thả thêm một mảnh phù hợp để ghép ngay. Tướng trên sân được nhận chỉ số ngay trong trận. Hiệu ứng ghi rõ “đầu trận” kích hoạt ở trận tiếp theo. Để tháo đồ của tướng đang đánh, hãy chờ hết giao tranh.

## Xem trước khi ghép đồ

Giữ chuột và kéo mảnh lên tướng đang mang một mảnh. Bảng cạnh con trỏ cho biết tên tướng, thần khí sẽ ghép, chỉ số, hiệu ứng và hai nguyên liệu. Chỉ khi thả lên tướng thì game mới ghép. Kéo ra vùng trống rồi thả để hủy. Nếu tướng đã đeo thần khí trùng, bảng báo “Đã có món này” và mảnh vẫn ở trong kho.

## Thử hiệu ứng nguyên tố

Trong Điện Thần Việt, chọn Tung chiêu rồi kéo thanh thời gian. Xem Sơn Tinh lúc 1,66 giây, Thủy Tinh lúc 1,23 giây và Long Vương lúc 1,62 giây. Trên sân, các vệt sáng được gom chung trong một lưới cho mỗi lần tung chiêu và dùng ít đoạn hơn trong phòng xem tướng.

Các thư viện đã khảo sát trên GitHub gồm [Three.Quarks](https://github.com/Alchemist0823/three.quarks), [Nixie FX](https://github.com/azakhary/nixie-fx), [Three VFX](https://github.com/mustache-dev/Three-VFX), [postprocessing](https://github.com/pmndrs/postprocessing) và [BeanFX](https://github.com/baenv/beanfx). Bản thử dùng shader viết riêng trên Three.js hiện có.

## Hiệu ứng của 30 tướng

Trong Điện Thần Việt, chọn một tướng rồi nhấn **Tung chiêu**. Thanh thời gian cho phép xem chậm điểm vũ khí phát sáng, đường chiêu và điểm chạm. Thử Thánh Gióng ở giây 1,94, Tiên Dung ở giây 1,50 và Mẫu Thượng Ngàn ở giây 1,42.

- Game dùng Three.js 0.185.1 để tương thích với Three.Quarks 0.18.0 và Nixie FX 0.1.26. Chạy `npm ci` rồi `npm run build` để dựng bản phát hành.
- Trước khi biên dịch, `scripts/bake-effects.mjs` dùng Nixie FX để tạo phân bố hạt tụ lực và Three.Quarks để mô phỏng tia văng. Có thể chạy riêng `npm run bake:fx` để cập nhật 96 quỹ đạo trong `src/data/castPaths.json`. Game tái hiện chúng bằng shader, dùng chung dữ liệu hình học giữa các lần tung chiêu.
- `src/components/CastBurst.tsx` định nghĩa màu, độ xoắn, độ cao và hình dạng cho từng tướng. Điểm phát chiêu bám theo vũ khí hoặc bộ phận phát chiêu của linh vật. Đòn thứ ba của Thạch Sanh bắt đầu ngay ở pha va chạm.
- Khi có từ 4 chiêu đặc trưng cùng xuất hiện, game giảm còn 20 hạt mỗi chiêu, giảm độ sáng và ẩn vòng sáng phụ. Tướng 5 vàng 3 sao vẫn giữ vòng kết liễu.
- Chạy `node tests/sync.mjs`, `node tests/choreography.mjs` và `node tests/finale.mjs` để kiểm tra dữ liệu. Khi chạy `npm run dev`, mở `/tests/cast-lab.html` để thử năm nhóm, mỗi nhóm sáu chiêu, lần lượt ở hai mức chi tiết. Xem `window.samples` trong bảng điều khiển trình duyệt để đọc số lượt vẽ, tam giác và thời gian khung hình của riêng lớp chiêu thức.

## Tuyệt kỹ điện ảnh của tướng 5 vàng 3 sao

Khi tướng 5 vàng đạt 3 sao và thực sự tung chiêu, camera tiến sát nhân vật rồi mở rộng toàn sân. Cảnh kéo dài 4,85 giây ngay cả ở tốc độ x2. Trận đấu tạm ngưng các hành động khác, sau 2,95 giây toàn bộ đối thủ còn sống bị kết liễu, kể cả khi có khiên hoặc miễn sát thương. Nếu cả hai đội đủ điều kiện, tướng tung chiêu trước giành quyền kết liễu. Bấm **Bỏ qua** để xem kết quả ngay.

| Tướng | Tuyệt kỹ | Hiệu ứng |
| --- | --- | --- |
| Sơn Tinh | Tản Viên trấn địa | Rìu bổ xuống, vách núi đâm lên dưới chân từng địch thủ |
| Thủy Tinh | Hồng thủy nuốt trời | Đinh ba gọi sóng thần và các cột nước xoắn |
| Mẫu Thượng Thiên | Thiên môn khai nhật | Nhật luân mở ra, cột sáng vàng giáng xuống |
| Liễu Hạnh | Liên hoa lôi kiếp | Đàn gọi sen nở giữa sân và sấm tím đánh trúng từng mục tiêu |

Vào **Xem 3D**, chọn một trong bốn tướng, chọn **★★★** và **Tung chiêu**. Kéo thanh thời gian để xem từng nhịp. Trong **Thử chiêu**, giữ **Shift** khi nhấp thẻ tướng 5 vàng để nâng tướng trên sân hoặc thêm tướng 3 sao, sau đó bấm **Giao tranh**. Các tướng này bắt đầu đủ năng lượng riêng trong chế độ thử. Để tự chọn người tung chiêu, chỉ để một tướng 5 vàng 3 sao trên sân.
