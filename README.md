# Lắng Nghe

Một cây lớn chung cho mọi người, thuộc Rừng Thì Thầm của Tibo Studio. Mở web là thấy cây, kể cho cây nghe bạn đang thấy thế nào, thử một cách cho nhẹ lòng, rồi góp lại một chút cho cây.

Trang tĩnh chạy trên GitHub Pages, dữ liệu chung nằm trong Google Sheet qua Apps Script.

| Đường dẫn | Nội dung |
|---|---|
| `js/config.js` | **File cấu hình duy nhất cần sửa**: URL Apps Script, tên miền |
| `js/content.js` | 8 cảm xúc, 10 cách giải toả, 18 câu tử tế, mọi lời nhắn |
| `js/engine.js` | Luật của cây. Sửa xong chạy `node tools/gop-gs.js` |
| `js/tree.js` | Vẽ cây, ngày đêm, trang trí, thu hoạch |
| `js/activities.js` | 10 cách giải toả |
| `js/audio.js` | Nhạc và âm thanh tạo bằng code; bài Suối hạt là file `assets/nhac/suoi-hat-ghita.mp3` (xem mục Nguồn nhạc) |
| `js/app.js`, `js/api.js` | Luồng hỏi đáp; gửi và nhận dữ liệu |
| `apps-script/` | `Code.gs` để dán vào Google, `HUONG-DAN.md`; `khung.gs` là phần gốc trước khi chép luật vào |
| `tools/` | `gop-gs.js` tạo lại Code.gs, `thu-gs.js` chạy thử Code.gs, `mo-phong.js` mô phỏng cây lớn, `thu-web.js` thử toàn bộ web, `ve-hinh/` dựng thân cây và đồ trang trí |

## Nguồn nhạc
`assets/nhac/suoi-hat-ghita.mp3`: bản ghi-ta tạo bằng Google Flow Music (https://www.flowmusic.app/) ngày 25/12/2026 bằng tài khoản gói Plus của chủ dự án, sau đó cắt, nối vòng 120 giây và chỉnh âm lượng bằng ffmpeg. Không phải CC0, người khác không được mặc nhiên dùng lại. Gói Plus ghi quyền lợi "Commercial use rights"; chưa thấy trang nào giải thích phạm vi của quyền này.

## Xem trước cây
Thêm `?xem=1` vào địa chỉ để có bảng thử: lượt nhẹ hơn, lượt còn nặng, thu hoạch, các mốc, ngày đêm. Bảng này chỉ đổi cây trên máy đang mở, không đụng cây chung.

## Thay hình
Hình nhân vật và cảnh nằm trong `assets/`, giữ nguyên tên file là web tự dùng hình mới. Thân cây (`than-1` đến `than-4`) phải là khung 1000x1040, cành đi đúng bảng `DANG` trong `js/tree.js` để lá không lơ lửng. Dựng lại bằng `tools/ve-hinh`: `python3 cay.py 1,2,3,4 1.4`, `python3 do.py`, `python3 xuat.py` (cần numpy, numba, pillow).

## Luật của cây
Lượt kể nào cũng nuôi quả. Góp niềm vui, bình yên thì thêm lá xanh; cây có sẵn lá xanh lẫn vàng, góp cảm xúc nặng thì một lá vàng rụng xuống gốc rồi tan (chỉ là phần hình, dữ liệu cây không đổi). Không có lá rụng hay quả hư vì ai đó đang buồn. Các con số nằm trong tab `CauHinh` của Sheet.

## Chạy thử trên máy
```
python3 -m http.server 8000
```
rồi mở http://localhost:8000
