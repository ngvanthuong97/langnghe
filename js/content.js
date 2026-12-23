/* Lắng Nghe · lời và danh mục. */
var ND = {
  camXuc: [
    { id: 'vui', ten: 'Vui', mat: 'mat-vui', tot: 1, goi: ['guiloi', 'hopvui', 'domdom'], dap: 'Vui quá! Mình giữ niềm vui này lại một chút nhé.' },
    { id: 'binhyen', ten: 'Bình yên', mat: 'mat-binhyen', tot: 1, goi: ['guiloi', 'nhac', 'hopvui'], dap: 'Một khoảng lặng thật đáng quý.' },
    { id: 'buon', ten: 'Buồn', mat: 'mat-buon', goi: ['thala', 'nhac', 'loitute'], dap: 'Buồn cũng không sao. Cây ở đây nghe bạn.' },
    { id: 'gian', ten: 'Giận', mat: 'mat-gian', goi: ['donCui', 'trong', 'thala'], dap: 'Giận là chuyện bình thường. Mình tìm chỗ cho nó đi ra nhé.' },
    { id: 'lo', ten: 'Lo lắng', mat: 'mat-lo', goi: ['tho', 'giacquan', 'nhac'], dap: 'Mình đi chậm lại cùng nhau nhé.' },
    { id: 'met', ten: 'Mệt mỏi', mat: 'mat-met', goi: ['nhac', 'tho', 'domdom'], dap: 'Bạn đã cố gắng nhiều rồi. Ngồi xuống gốc cây một lát nhé.' },
    { id: 'codon', ten: 'Cô đơn', mat: 'mat-codon', goi: ['loitute', 'guiloi', 'thala'], dap: 'Có nhiều người cũng đang ghé gốc cây này như bạn.' },
    { id: 'khota', ten: 'Khó tả', mat: 'mat-khota', goi: ['tho', 'thala', 'domdom'], dap: 'Chưa gọi được tên cũng không sao.' }
  ],
  mucDo: ['Thoáng qua', 'Hơi hơi', 'Vừa vừa', 'Khá nhiều', 'Rất nhiều'],
  cach: {
    donCui: { ten: 'Đi đốn củi', mota: 'Bổ củi khô thật mạnh, rồi nhóm lửa ngồi thở cùng Tibo', phut: '2 phút' },
    trong: { ten: 'Trống Nấm', mota: 'Gõ thoả thích, rồi theo nhịp chậm dần', phut: '1 phút' },
    tho: { ten: 'Thở cùng Wisp', mota: 'Hít hai nhịp ngắn, thở ra thật dài', phut: '1 đến 3 phút' },
    nhac: { ten: 'Nhạc rừng', mota: 'Nhắm mắt nghe rừng, mưa hoặc suối', phut: 'tuỳ bạn' },
    thala: { ten: 'Viết rồi thả lá', mota: 'Viết ra điều đang nặng lòng, thả cho suối mang đi', phut: '2 phút' },
    giacquan: { ten: 'Năm giác quan', mota: 'Tìm 5 thứ nhìn thấy, 4 thứ chạm được…', phut: '2 phút' },
    loitute: { ten: 'Đọc lời tử tế', mota: 'Những câu người ghé trước để lại', phut: '1 phút' },
    guiloi: { ten: 'Gửi lời tử tế', mota: 'Để lại một câu cho người đang buồn', phut: '1 phút' },
    domdom: { ten: 'Gom đom đóm', mota: 'Chạm nhẹ để đom đóm bay vào lọ', phut: '1 phút' },
    hopvui: { ten: 'Lọ niềm vui', mota: 'Ghi lại một điều vui, cất vào lọ của riêng bạn', phut: '1 phút' }
  },
  // Câu viết sẵn: người dùng chỉ chọn, không gõ, nên không có lời ác ý. Thêm câu mới ở cuối, đừng đổi thứ tự.
  loi: [
    'Hôm nay bạn đã làm hết sức rồi. Vậy là đủ.', 'Cảm giác này rồi sẽ đi qua, như mưa rồi cũng tạnh.', 'Bạn không cần phải ổn ngay bây giờ đâu.',
    'Có người lạ đang mong bạn ngủ ngon tối nay.', 'Uống một ngụm nước nhé. Mình cũng vừa uống xong.', 'Bạn quan trọng hơn bạn nghĩ nhiều.',
    'Đi chậm cũng là đang đi.', 'Mình từng ở chỗ bạn đang đứng. Mọi thứ đã nhẹ dần.', 'Khóc được thì cứ khóc. Không ai phải mạnh mẽ cả ngày.',
    'Ngày mai là một ngày hoàn toàn mới.', 'Cảm ơn bạn vì vẫn còn ở đây.', 'Gửi bạn một cái ôm từ phía bên kia của rừng.',
    'Lỗi lầm hôm nay không phải là con người bạn.', 'Mong bạn gặp một điều dễ thương trước khi hết ngày.', 'Bạn được phép nghỉ ngơi.',
    'Bạn không một mình dưới gốc cây này.', 'Những điều nhỏ bạn làm hôm nay vẫn có ý nghĩa.', 'Mong ai đó nói với bạn một câu thật dịu dàng hôm nay. Nếu chưa có thì đây.'
  ],
  xong: {
    tot: ['Rừng vừa sáng thêm một chút nhờ bạn.', 'Cây nghe thấy bạn rồi.', 'Cảm ơn bạn đã ở lại với mình đến cuối.'],
    xau: ['Cây giữ giùm bạn một chiếc lá. Bạn không cần phải ổn ngay đâu.', 'Nặng quá thì để cây đỡ một phần nhé.', 'Kể ra được đã là một bước rồi.']
  },
  moc: ['Đèn đom đóm', 'Cây lớn cấp 2', 'Xích đu và bàn trà nấm', 'Cây lớn cấp 3', 'Suối Gương và cây cầu', 'Cây cổ thụ']
};
