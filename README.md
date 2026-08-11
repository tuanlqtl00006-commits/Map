# Bản đồ Quy hoạch Hà Nội — hiển thị vector tile (.pbf)

## Nội dung gói file
- `index.html` — demo chạy ngay, không cần cài đặt gì, mở thẳng bằng trình duyệt hoặc Live Server.
- `MapView.jsx` — component React tương đương, nhúng vào dự án ReactJS có sẵn.
- `inspect-pbf.js` — script Node để "mổ" 1 file `.pbf` xem bên trong có layer/field gì.

## Chạy nhanh (không cần ReactJS)
Mở `index.html` bằng trình duyệt (double click, hoặc dùng extension "Live Server" trong VSCode để tránh lỗi CORS khi load module).

## Chạy trong dự án ReactJS
```bash
npm install maplibre-gl
```
Copy `MapView.jsx` vào `src/`, rồi dùng `<MapView />` trong `App.jsx`.

## ⚠️ Việc BẮT BUỘC phải làm trước khi màu hiển thị đúng

File `.pbf` (Mapbox Vector Tile) không phải 1 lớp phẳng — bên trong có thể chứa nhiều **source-layer** (ví dụ: `landuse`, `parcel`, `zoning`...), mỗi source-layer có các **field** riêng (ví dụ `loai_dat`, `ma_quyhoach`...).

Trong code demo, mình tạm để `source-layer = "default"` và field `loai_dat` — đây là **giá trị giả định**, cần xác định lại cho đúng bằng 1 trong 2 cách:

### Cách 1 — Dùng Maputnik (khuyên dùng, không cần code)
1. Vào https://maplibre.org/maputnik/
2. Chọn **Open** > **Add a new source** > chọn Vector > dán URL pattern:
   `https://gateway.datviet.ai/api/tiles/hanoi/{z}/{x}/{y}.pbf`
3. Maputnik sẽ tự đọc tile và liệt kê hết source-layer + field có sẵn trong tab bên phải.
4. Copy đúng tên source-layer/field, sửa lại trong `index.html` hoặc `MapView.jsx`.

### Cách 2 — Dùng script `inspect-pbf.js`
```bash
npm install pbf @mapbox/vector-tile
curl "https://gateway.datviet.ai/api/tiles/hanoi/13/6503/3608.pbf" -o tile.pbf
node inspect-pbf.js tile.pbf
```
Script sẽ in ra tên source-layer và field mẫu.

## Sau khi có đúng field, chỉnh màu theo loại quy hoạch
Trong phần `fill-color` dạng `match`, thay các case (`DAT_O`, `DAT_CAY_XANH`...) bằng đúng giá trị thật lấy được từ bước debug ở trên. Có thể click vào bản đồ trong `index.html` (tool debug ở góc dưới trái) để xem properties của từng ô ngay trên bản đồ đang chạy.

## Nếu bị lỗi CORS khi gọi trực tiếp gateway.datviet.ai
Cần dựng 1 proxy backend nhỏ (Express/Node) để forward request tới gateway rồi trả lại cho frontend, tránh gọi thẳng từ browser.
