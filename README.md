# Lắng Nghe

Một cây đại thụ chung cho mọi người, thuộc Rừng Thì Thầm của Tibo Studio. Mở web là thấy cây, kể cho cây nghe bạn đang thấy thế nào, chọn một cách giải toả, rồi góp lại một chút cho cây.

Trang tĩnh chạy trên GitHub Pages, dữ liệu chung nằm trong Google Sheet qua Apps Script.

| Đường dẫn | Nội dung |
|---|---|
| `js/config.js` | **File cấu hình duy nhất cần sửa**: URL Apps Script, tên miền |
| `js/content.js` | 8 cảm xúc, 10 cách giải toả, 18 câu tử tế, mọi lời nhắn |
| `js/engine.js` | Luật của cây. Sửa xong chạy `node tools/gop-gs.js` |
| `js/tree.js` | Vẽ cây, ngày đêm, trang trí, rụng lá, thu hoạch |
| `js/activities.js` | 10 cách giải toả |
| `js/audio.js` | Toàn bộ nhạc và âm thanh, tạo bằng code nên không vướng bản quyền |
| `js/app.js`, `js/api.js` | Luồng hỏi đáp; gửi và nhận dữ liệu |
| `apps-script/` | `Code.gs` để dán vào Google, `HUONG-DAN.md`; `khung.gs` là phần gốc trước khi chép luật vào |
| `tools/` | `gop-gs.js` tạo lại Code.gs, `thu-gs.js` chạy thử Code.gs, `mo-phong.js` mô phỏng cây lớn |

## Xem trước cây
Thêm `?xem=1` vào địa chỉ để có bảng thử: lượt tốt, lượt xấu, thu hoạch, các mốc, ngày đêm. Bảng này chỉ đổi cây trên máy đang mở, không đụng cây chung.

## Thay hình
Hình nhân vật và cảnh nằm trong `assets/`, giữ nguyên tên file là web tự dùng hình mới. Muốn thay cả thân cây bằng hình vẽ thì thêm đường dẫn vào `ANH` ở đầu `js/tree.js`.

## Chạy thử trên máy
```
python3 -m http.server 8000
```
rồi mở http://localhost:8000
