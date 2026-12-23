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
    donCui: { ten: 'Đi đốn củi', mota: 'Bổ vài khúc củi khô, rồi nhóm lửa ngồi thở cùng Tibo', phut: '2 phút' },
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
  // Lời cây đáp lại, theo cảm xúc lúc đầu và cảm giác sau đó: nhe = nhẹ hơn, vay = vẫn vậy, nang = nặng hơn.
  // Nguyên tắc: không khen chê, không giục, không hứa sẽ hết buồn.
  xong: {
    vui: {
      nhe: ['Niềm vui của bạn vừa lan ra khắp tán cây.', 'Cả khu rừng nghe thấy tiếng cười của bạn.'],
      vay: ['Vui vừa vừa cũng là vui. Cây giữ lại giúp bạn nhé.', 'Cảm ơn bạn đã mang niềm vui tới gốc cây.'],
      nang: ['Niềm vui có lúc chùng xuống một chút, không sao cả.', 'Cảm ơn bạn đã nói thật. Cây vẫn nhớ niềm vui lúc nãy.']
    },
    binhyen: {
      nhe: ['Bạn vừa để lại một khoảng lặng thật đẹp cho rừng.', 'Lá trên cành cũng khẽ lặng theo bạn.'],
      vay: ['Bình yên thì cứ để nó ở yên đấy thôi.', 'Cây cũng thích ngồi yên thế này cùng bạn.'],
      nang: ['Mặt hồ yên có lúc cũng gợn sóng. Cây vẫn ở cạnh bạn.', 'Có điều gì vừa ghé qua phải không. Bạn cứ ngồi lại đây nhé.']
    },
    buon: {
      nhe: ['Nỗi buồn vừa nhẹ đi một chút rồi. Mình đi từ từ thôi.', 'Cảm ơn bạn đã ở lại với mình tới cuối.'],
      vay: ['Chưa nhẹ hơn cũng không sao. Bạn không làm cây đau đâu.', 'Buồn cần thời gian. Cây giữ giùm bạn một phần nhé.'],
      nang: ['Cảm ơn bạn đã nói thật. Nặng quá thì để cây đỡ cùng.', 'Có những nỗi buồn cần thêm một người ở cạnh. Bạn thử gọi cho ai đó mình tin nhé.']
    },
    gian: {
      nhe: ['Cơn giận đã có chỗ để đi ra. Bạn vừa chăm mình rất tốt.', 'Lửa đã dịu bớt, chỉ còn hơi ấm.'],
      vay: ['Vẫn còn giận cũng được. Giận không làm bạn thành người xấu.', 'Cơn giận chưa đi thì mình cứ ngồi cạnh nó một lát.'],
      nang: ['Giận nhiều thường là vì có điều gì đó làm bạn đau. Cây nghe bạn.', 'Mình tạm rời xa chuyện đó một chút nhé, uống ngụm nước cũng được.']
    },
    lo: {
      nhe: ['Hơi thở của bạn đã chậm lại rồi đấy.', 'Nỗi lo vừa nhỏ đi một chút. Vậy là đủ cho lúc này.'],
      vay: ['Lo mà vẫn ngồi lại được với mình là đã cố gắng nhiều rồi.', 'Điều đang lo chưa cần giải quyết ngay bây giờ đâu.'],
      nang: ['Đặt hai bàn chân xuống đất nhé. Bạn đang ở đây, cây cũng ở đây.', 'Lo nhiều quá thì đừng lo một mình. Kể cho một người bạn tin nhé.']
    },
    met: {
      nhe: ['Bạn vừa cho mình nghỉ một lát. Tốt lắm.', 'Nhẹ người hơn rồi thì cứ thong thả nhé.'],
      vay: ['Mệt lâu ngày thì một lát chưa đủ đâu. Hôm nay ngủ sớm chút nhé.', 'Bạn không cần phải khoẻ lại ngay.'],
      nang: ['Hôm nay bạn đã gánh nhiều rồi. Đặt bớt xuống gốc cây này nhé.', 'Mệt tới mức này thì nghỉ là việc cần làm nhất.']
    },
    codon: {
      nhe: ['Có cây và nhiều người lạ dễ thương ở đây cùng bạn.', 'Cảm ơn bạn đã ghé. Gốc cây này luôn có chỗ cho bạn.'],
      vay: ['Bạn cứ ngồi đây, không cần nói gì thêm.', 'Trên cành này có lá của nhiều người từng thấy giống bạn.'],
      nang: ['Cô đơn nặng lắm. Bạn thử nhắn cho một người, chỉ một câu ngắn thôi cũng được.', 'Cây ở đây với bạn. Và có những người thật cũng muốn nghe bạn.']
    },
    khota: {
      nhe: ['Chưa cần gọi tên, nhẹ đi một chút là được rồi.', 'Cây nghe thấy bạn rồi, dù bạn chưa nói thành lời.'],
      vay: ['Không hiểu mình đang thấy gì cũng là chuyện bình thường.', 'Cứ để cảm giác ấy ngồi cạnh mình một lát.'],
      nang: ['Khó gọi tên mà lại nặng thì mệt lắm. Cây đỡ cùng bạn nhé.', 'Bạn có thể viết ra vài chữ, hoặc kể cho một người bạn tin.']
    }
  },
  moc: ['Đèn đom đóm', 'Cây lớn cấp 2', 'Xích đu và bàn trà nấm', 'Cây lớn cấp 3', 'Suối Gương và cây cầu', 'Cây cổ thụ']
};
