# Kinh nghiệm làm hiệu ứng và trò chơi (rút ra từ vụ cây rìu)

Vụ rìu tốn rất nhiều vòng sửa. Lần sau làm theo thứ tự này.

## Trước khi viết mã
1. Chốt chuyển động bằng 3 hình phác: lúc nghỉ, lúc đang vung, lúc chạm. Ghi rõ góc (ví dụ 45° → 0°), trục xoay, lưỡi quay hướng nào, vết chặt nằm hướng nào. Gửi anh Henry duyệt phác trước.
2. Kiểm logic đời thật: lưỡi đi trước, chém từ trên xuống; vết chẻ cùng hướng lưỡi; mảnh gỗ tách theo đúng vết đó; lưỡi không đi xuyên hay lơ lửng.
3. Ảnh dụng cụ: xin một ảnh nguyên chiếc, nền trong, nhìn ngang để lưỡi thấy rõ. Tránh ghép tay hay cắt đầu rìu rời: ghép rất tốn công và dễ lộ.

## Khi làm
4. Chụp đủ từng nhịp (dừng đồng hồ Playwright bằng `clock.pauseAt` rồi chạy từng bước), ở khổ 390×720, một máy thấp và một màn ngang. Ảnh chụp đồng hồ tự chạy sẽ sai nhịp.
5. Tự soi từng ảnh như người dùng khó tính trước khi gửi. Còn thấy sai thì sửa, không đem ra hỏi.
6. Làm ở `thu/` sau cờ cấu hình, anh bảo publish mới bật ở `js/config.js`.

## Gửi anh
7. Một link thử, một ảnh, một câu nói rõ cái gì đổi và cái gì chưa thử (điện thoại thật).

## Chuẩn đã chốt cho cây rìu
- Rìu giơ chếch 45° bên phải khúc củi, bổ vòng quanh chuôi về 0° (nằm ngang), lưỡi đi trước.
- Vết chẻ cùng hướng lưỡi rìu; củi tách theo vết đó.
- Vật cầm (tay, rìu) không được che khúc củi.
