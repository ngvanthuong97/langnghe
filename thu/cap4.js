/* Trang xem thử: cây ở cấp cao (mặc định cấp 4, thêm ?cap=1, 2, 3 để xem cấp khác).
   Chỉ nằm trên máy người xem (khoá riêng lnthu_), không gửi gì tới cây chung. */
window.LANGNGHE.APPS_SCRIPT_URL = '';
ND.moc[4] = 'Hồ Gương'; ND.moc[0] = 'Đèn sao và lồng đèn';
(function () {
  var cap = +((/[?&]cap=([1-4])/.exec(location.search) || [])[1] || 4);
  var ngay = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
  var cay = LuatCay.moi(ngay), mocs = LuatCay.mocs(LuatCay.MAC_DINH);
  while (cay.moc < (cap - 1) * 2) {
    var c0 = LuatCay.soCho(LuatCay.cap(cay.moc)); cay.hai = mocs[cay.moc]; cay.moc++;
    var c1 = LuatCay.soCho(LuatCay.cap(cay.moc)); cay.la = cay.la.slice(0, c0) + '3'.repeat(c1 - c0) + cay.la.slice(c1);
  }
  try { localStorage.setItem('lnthu_cay_rieng', JSON.stringify(cay)); } catch (e) {}
})();
