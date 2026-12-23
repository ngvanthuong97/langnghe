# Nối Lắng Nghe với Google Sheet (khoảng 5 phút)

Sheet đã tạo sẵn trong Drive của anh, thư mục `04_App Lang Nghe`: **Lắng Nghe · Dữ liệu**
https://docs.google.com/spreadsheets/d/1_sULz0VOn1C4rt0Xf2YXEzZ37L9nvUV6yjs3Ni_nCSc/edit

Trước khi làm bước này, mỗi người mở web sẽ thấy một cây riêng trên máy họ. Làm xong thì cả thế giới chung một cây.

## Bước 1. Dán code
1. Mở Sheet > menu **Tiện ích mở rộng > Apps Script**.
2. Xoá hết nội dung có sẵn trong `Code.gs`, dán toàn bộ file [`Code.gs`](Code.gs) vào, bấm Lưu.
3. Chọn hàm `setup` ở thanh trên, bấm **Chạy**. Google hỏi cấp quyền: chọn tài khoản của anh > Nâng cao > Đi tới dự án (không an toàn) > Cho phép. Cảnh báo này bình thường vì script do chính anh tạo.

Chạy xong, 6 tab trong Sheet sẽ có tiêu đề và tab `CauHinh` có sẵn các con số.

## Bước 2. Triển khai
1. **Triển khai > Tùy chọn triển khai mới** > bánh răng > **Ứng dụng web**.
2. Thực thi với tư cách: **Tôi**. Người có quyền truy cập: **Bất kỳ ai**.
3. Bấm **Triển khai**, copy URL dạng `https://script.google.com/macros/s/.../exec`.

Kiểm tra: mở URL đó thấy chữ `ok` là được. Thêm `?cay=1` vào cuối sẽ thấy dữ liệu của cây.

## Bước 3. Dán URL vào web
Mở `js/config.js`, dán vào `APPS_SCRIPT_URL`, rồi commit lên GitHub. Hoặc nhắn em URL, em làm giúp.

## Sáu tab
| Tab | Nội dung |
|---|---|
| `LuotCamXuc` | Mỗi dòng là một lượt góp, ẩn danh |
| `TrangThaiCay` | Trạng thái cây. Đừng sửa dòng `ma_cay` |
| `CauHinh` | Các ô vàng là con số anh sửa được: tốc độ mọc, ngưỡng thu hoạch, 6 mốc. Có hiệu lực sau khoảng 2 phút |
| `KhoNhac` | Để dành cho nhạc có giấy phép sau này. Bản hiện tại chưa đọc tab này, nhạc trong web do code tự tạo |
| `LoiTuTe` | Số thứ tự câu tử tế đã gửi |
| `TongKetThang` | Mỗi tháng một dòng tổng kết, tự ghi khi sang tháng |

## Lưu ý
- Sửa code sau này: **Triển khai > Quản lý bản triển khai > bút chì > Phiên bản mới** để giữ nguyên URL.
- "Bất kỳ ai" chỉ cho phép xem cây và góp lượt. Không ai đọc được các dòng trong Sheet ngoài anh.
- Google cho khoảng 30 lượt chạy cùng lúc và mỗi lượt góp phải xếp hàng, nên cách này hợp với vài trăm người một ngày. Khi đông hơn thì chuyển sang Firebase, chỉ cần thay `js/api.js`.
