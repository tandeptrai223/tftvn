# Mô hình 30 tướng Hội Làng

Dự án dùng Blender 4.3.2 để tạo lưới nền, làm mịn và giảm số tam giác. Mỗi tướng dùng chung thư viện 22 khối lưới với tỉ lệ, màu, trang phục, đạo cụ và chuyển động được đặt trong `src/components/models3d/festival`. Bản dựng sẵn nằm trong `src/components/models3d/mesh/festival.b64`. Người chơi không cần cài Blender.

## Dựng lại

Chạy từ thư mục gốc sau khi cài các gói của dự án. Lệnh đầu ghi lại thư viện lưới, lệnh thứ hai xuất một cảnh Blender từ các mô hình cận cảnh trong game.

```sh
blender -b --factory-startup -t 3 --python-exit-code 1 -P scripts/festival_sculpt.py
node scripts/festival_scene.mjs drafts/Hoi-Lang-30.blend
node tests/festival-models.mjs
node tests/festival-contact.mjs
```

Mỗi nhân vật trong cảnh Blender có một collection, một mesh, một armature và một action dài 96 khung hình ở 24 fps. Các mốc 1, 25, 49, 73 lần lượt là đứng nghỉ, di chuyển, đánh thường và tung chiêu. Nhấn Space để xem, dùng F12 để dựng toàn cảnh. Trong khung nhìn Solid, bật Overlays để hiện lại khung xương.

Tệp .blend là bản xuất có thể chỉnh sửa. Thay đổi trực tiếp trong tệp này không tự đồng bộ về game. Để sửa bản chạy trên web, chỉnh hình khối nền trong `festival_sculpt.py`, trang phục và phụ kiện trong `Villagers.ts` và `Animals.ts`, hoặc chuyển động trong `Pose.ts`. Các hiệu ứng chiêu thức, ánh sáng và màu dát vàng theo sao được xử lý trong game.

Để cập nhật chân dung, chạy `npm run dev` rồi thay địa chỉ và đường dẫn Chromium tương ứng trong lệnh dưới đây.

```sh
python3 scripts/portraits.py /usr/bin/chromium http://127.0.0.1:5173 drafts/hoi-lang.png --write
npm run build
```

Mở `/?hoi-lang&tuong=co_tien_oc&can-canh#than-viet` để xem bộ tướng này trước trong Điện Thần Việt.
