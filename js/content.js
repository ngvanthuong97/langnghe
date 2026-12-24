/* Lắng Nghe · lời và danh mục. */
var ND = {
  camXuc: [
    { id: 'vui', ten: 'Vui', mat: 'mat-vui', tot: 1, goi: ['guiloi', 'hopvui', 'domdom'], dap: 'Vui quá! Mình giữ niềm vui này lại một chút nhé.' },
    { id: 'binhyen', ten: 'Bình yên', mat: 'mat-binhyen', tot: 1, goi: ['guiloi', 'nhac', 'hopvui'], dap: 'Một khoảng lặng thật đáng quý.' },
    { id: 'buon', ten: 'Buồn', mat: 'mat-buon', goi: ['thala', 'nhac', 'loitute'], dap: 'Buồn cũng không sao. Cây ở đây nghe bạn.' },
    { id: 'gian', ten: 'Giận', mat: 'mat-gian', goi: ['donCui', 'trong', 'thala'], dap: 'Giận là chuyện bình thường. Mình tìm cách để nó dịu xuống an toàn nhé.' },
    { id: 'lo', ten: 'Lo lắng', mat: 'mat-lo', goi: ['tho', 'dentroi', 'nhac'], dap: 'Mình đi chậm lại cùng nhau nhé.' },
    { id: 'met', ten: 'Mệt mỏi', mat: 'mat-met', goi: ['nhac', 'tho', 'domdom'], dap: 'Mình nghỉ một lát ở gốc cây nhé.' },
    { id: 'codon', ten: 'Cô đơn', mat: 'mat-codon', goi: ['loitute', 'guiloi', 'thala'], dap: 'Bạn không phải người duy nhất từng thấy cô đơn đâu.' },
    { id: 'khota', ten: 'Khó tả', mat: 'mat-khota', goi: ['tho', 'thala', 'domdom'], dap: 'Chưa gọi được tên cũng không sao.' }
  ],
  cach: {
    donCui: { ten: 'Đi đốn củi', mota: 'Chẻ củi trong trò chơi cùng Tibo, rồi ngồi thở bên bếp lửa', phut: '2 phút' },
    trong: { ten: 'Trống Nấm', mota: 'Gõ thỏa thích, rồi theo nhịp chậm dần', phut: '1 phút' },
    tho: { ten: 'Thở cùng Wisp', mota: 'Thở theo nhịp của bạn, ra dài hơn vào một chút. Chóng mặt hay khó chịu thì dừng nhé', phut: '1 đến 3 phút' },
    nhac: { ten: 'Nhạc rừng', mota: 'Khi đang ngồi yên an toàn, nhắm mắt nghe rừng, mưa hoặc suối', phut: 'tuỳ bạn' },
    thala: { ten: 'Viết rồi thả lá', mota: 'Viết điều bạn thấy an toàn khi viết ra, thả cho suối mang đi', phut: '2 phút' },
    dentroi: { ten: 'Thả đèn trời', mota: 'Gửi một điều mong lên trời, nhìn đèn bay xa', phut: '1 phút' },
    loitute: { ten: 'Đọc lời tử tế', mota: 'Những câu người ghé trước để lại', phut: '1 phút' },
    guiloi: { ten: 'Gửi lời tử tế', mota: 'Để lại một câu tử tế cho người ghé sau', phut: '1 phút' },
    domdom: { ten: 'Gom đom đóm', mota: 'Chạm nhẹ để đom đóm bay lên thành đàn', phut: '1 phút' },
    hopvui: { ten: 'Lọ niềm vui', mota: 'Ghi lại một điều vui, cất vào lọ của riêng bạn', phut: '1 phút' }
  },
  // Câu viết sẵn: người dùng chỉ chọn, không gõ, nên không có lời ác ý. Thêm câu mới ở cuối, đừng đổi thứ tự.
  loi: [
    'Dù hôm nay thế nào, bạn cũng được phép nghỉ một lát.', 'Cảm giác này có thể thay đổi theo thời gian. Lúc này, bạn cứ ở đây một lát.', 'Bạn không cần phải ổn ngay bây giờ đâu.',
    'Chúc bạn tối nay ngủ ngon.', 'Uống một ngụm nước nhé.', 'Bạn quan trọng hơn bạn nghĩ nhiều.',
    'Đi chậm cũng là đang đi.', 'Có người từng thấy giống bạn lúc này. Bạn không lạ lùng gì đâu.', 'Khóc được thì cứ khóc. Không ai phải mạnh mẽ cả ngày.',
    'Ngày mai chưa cần nghĩ tới. Hôm nay mình đi từng chút một.', 'Cảm ơn bạn đã ghé gốc cây hôm nay.', 'Gửi bạn một lời chúc ấm áp từ phía bên kia của rừng.',
    'Lỗi lầm hôm nay không phải là con người bạn.', 'Mong bạn gặp một điều dễ thương trước khi hết ngày.', 'Bạn được phép nghỉ ngơi.',
    'Bạn không một mình dưới gốc cây này.', 'Những điều nhỏ bạn làm hôm nay vẫn có ý nghĩa.', 'Mong ai đó nói với bạn một câu thật dịu dàng hôm nay. Nếu chưa ai nói, câu này dành cho bạn.'
  ],
  // Lời cây nói sau khi làm xong một cách. Không hỏi lại, không đoán hộ người ta thấy sao.
  xong: {
    tot: ['Mong niềm vui này ở lại với bạn lâu thêm một chút.', 'Bạn vừa dành cho mình một khoảng thật đẹp.', 'Mang chút ấm áp này theo bạn nhé.'],
    xau: ['Bạn vừa dành cho mình một khoảng nghỉ. Nhẹ được chút nào hay chút đó.', 'Chưa nhẹ hơn cũng không sao. Bạn cứ thong thả.', 'Cảm ơn bạn đã ở lại với mình tới đây.']
  },
  moc: ['Đèn đom đóm', 'Cây lớn cấp 2', 'Xích đu và bàn trà nấm', 'Cây lớn cấp 3', 'Suối Gương và cây cầu', 'Cây cổ thụ']
};
