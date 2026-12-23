/* Lắng Nghe · máy chủ nhỏ chạy trong Google Sheet.
   Dán toàn bộ file này vào Tiện ích mở rộng > Apps Script, chạy hàm setup một lần rồi triển khai Ứng dụng web.
   Hướng dẫn từng bước: HUONG-DAN.md */

var MUI_GIO = 'Asia/Ho_Chi_Minh';
var CAM_XUC = { vui: 1, binhyen: 1, buon: 0, gian: 0, lo: 0, met: 0, codon: 0, khota: 0 };   // 1 = cảm xúc dễ chịu
var CACH = ['donCui', 'trong', 'tho', 'nhac', 'thala', 'giacquan', 'loitute', 'guiloi', 'domdom', 'hopvui', 'khong'];
var SO_LOI = 18;                                                                               // số câu có sẵn trong js/content.js

var TAB = {
  LuotCamXuc: ['Thời gian', 'Mã máy (ẩn danh)', 'Cảm xúc', 'Mức 1-5', 'Cách giải toả', 'Sau đó', 'Nhẹ hơn hay còn nặng', 'Có tính vào cây', 'Mã lượt'],
  TrangThaiCay: ['Tên', 'Giá trị'],
  CauHinh: ['Tên', 'Giá trị', 'Ý nghĩa'],
  KhoNhac: ['Tên bài', 'Tác giả', 'Link file nhạc', 'Giấy phép', 'Link nguồn', 'Dùng cho cảm xúc', 'Bật (x)'],
  LoiTuTe: ['Thời gian', 'Mã máy (ẩn danh)', 'Câu số', 'Mã lượt'],
  TongKetThang: ['Tháng', 'Lượt kể', 'Nhẹ hơn', 'Còn nặng', 'Tổng quả đã hái', 'Lá xanh', 'Lá vàng']
};
var Y_NGHIA = {
  la_moi_luot_tot: 'Mỗi lượt nhẹ hơn chạm mấy lá', la_vang_moi_luot_nang: 'Mỗi lượt còn nặng, cây giữ giùm mấy lá vàng', so_ngay_giu_la_vang: 'Lá vàng tự xanh lại sau mấy ngày', phan_tram_la_xanh: 'Luôn có ít nhất bấy nhiêu phần trăm chỗ lá là lá xanh',
  luot_moi_bac_qua: 'Mấy lượt kể thì thêm một bậc: nở hoa, kết quả, quả lớn (lượt nào cũng tính)', tran_qua_chin: 'Đủ bấy nhiêu quả chín thì tự thu hoạch (tối đa 24)', hai_moi_ngay: 'Mỗi ngày hái tối đa mấy lần',
  luot_moi_thiet_bi_ngay: 'Mỗi máy được tính tối đa mấy lượt một ngày', luot_toi_da_moi_phut: 'Quá số này trong một phút thì cây đứng yên, chống phá',
  moc_1: 'Quả đã hái để có đèn đom đóm', moc_2: 'Quả đã hái để cây lên cấp 2', moc_3: 'Quả đã hái để có xích đu và bàn trà nấm', moc_4: 'Quả đã hái để cây lên cấp 3', moc_5: 'Quả đã hái để có Suối Gương và cây cầu', moc_6: 'Quả đã hái để thành cây cổ thụ'
};

var RONG = { LuotCamXuc: [150, 130, 90, 70, 110, 70, 160, 120, 140], TrangThaiCay: [170, 420], CauHinh: [200, 80, 420], KhoNhac: [180, 150, 260, 110, 220, 150, 70], LoiTuTe: [150, 130, 70, 140], TongKetThang: [80, 80, 80, 80, 120, 80, 80] };

/* ---------- Chạy một lần để dựng Sheet ---------- */
function setup() {
  var ss = SpreadsheetApp.getActive();
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  Object.keys(TAB).forEach(function (t) {
    var sh = ss.getSheetByName(t) || ss.insertSheet(t);
    if (sh.getLastRow() === 0) { sh.appendRow(TAB[t]); sh.setFrozenRows(1); sh.getRange(1, 1, 1, TAB[t].length).setFontWeight('bold').setBackground('#1f3b2d').setFontColor('#ffffff'); RONG[t].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); }); }
  });
  var ch = ss.getSheetByName('CauHinh');
  if (ch.getLastRow() < 2) { var d = Object.keys(LuatCay.MAC_DINH).map(function (k) { return [k, LuatCay.MAC_DINH[k], Y_NGHIA[k]]; }); ch.getRange(2, 1, d.length, 3).setValues(d); ch.getRange(2, 2, d.length, 1).setBackground('#fff2cc'); }
  docCay_(); CacheService.getScriptCache().removeAll(['cauhinh', 'loi', 'cay']);
  if (!ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'dauNgay'; })) ScriptApp.newTrigger('dauNgay').timeBased().everyDays(1).atHour(0).create();
}

/* ---------- Cổng vào ---------- */
function doGet(e) {
  if (!e || !e.parameter || !e.parameter.cay) return ContentService.createTextOutput('ok');
  try {
    var c = CacheService.getScriptCache(), nhanh = c.get('cay'), cay = nhanh ? JSON.parse(nhanh) : null;
    if (!cay || cay.ngay !== ngay_()) cay = khoa_(function () { return docCay_(); });
    return tra_({ ok: true, cay: gon_(cay), loi: docLoi_(), moc: LuatCay.mocs(LuatCay.cauHinh(docCauHinh_())) });
  } catch (err) { return tra_({ ok: false, loi: 'ban' }); }
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents; if (!raw || raw.length > 600) return tra_({ ok: false, loi: 'sai' });
    var d = JSON.parse(raw);
    if (!/^[0-9a-z]{8,24}$/.test(d.id) || !/^[0-9a-z]{6,24}$/.test(d.sid)) return tra_({ ok: false, loi: 'sai' });
    if (d.loai === 'luot') return tra_(gopLuot_(d));
    if (d.loai === 'loi') return tra_(gopLoi_(d));
    return tra_({ ok: false, loi: 'sai' });
  } catch (err) { return tra_({ ok: false, loi: 'ban' }); }
}

function gopLuot_(d) {
  var muc = Number(d.muc);
  if (!CAM_XUC.hasOwnProperty(d.truoc) || CACH.indexOf(d.cach) < 0 || ['nhe', 'vay', 'nang'].indexOf(d.sau) < 0 || !(muc >= 1 && muc <= 5 && muc % 1 === 0)) return { ok: false, loi: 'sai' };
  var tot = CAM_XUC[d.truoc] === 1 || d.sau === 'nhe';
  return khoa_(function () {
    var c = CacheService.getScriptCache(), cu = c.get('id_' + d.id); if (cu) return JSON.parse(cu);      // gửi lại do mạng yếu: trả kết quả cũ
    var cfg = LuatCay.cauHinh(docCauHinh_()), cay = docCay_(), ngay = ngay_();
    var kSid = 'n_' + ngay + '_' + d.sid, kPhut = 'p_' + Math.floor(Date.now() / 60000), n = demLuot_(c.get(kSid), d.sid, ngay), p = Number(c.get(kPhut) || 0);
    var het = n >= cfg.luot_moi_thiet_bi_ngay, nghen = p >= cfg.luot_toi_da_moi_phut, tinh = !het && !nghen, ev = [];
    c.put(kPhut, String(p + 1), 120);
    if (tinh) { ev = LuatCay.gop(cay, tot ? 'tot' : 'xau', cfg); ghiCay_(cay); c.put(kSid, String(n + 1), 21600); }
    if (!nghen) sheet_('LuotCamXuc').appendRow([new Date(), "'" + d.sid, d.truoc, muc, d.cach, d.sau, tot ? 'nhẹ hơn' : 'còn nặng', tinh ? 'x' : '', "'" + d.id]);
    var kq = { ok: true, cay: gon_(cay), ev: ev }; if (!tinh) kq.het = true; if (nghen) kq.nghen = true;
    c.put('id_' + d.id, JSON.stringify(kq), 600);
    return kq;
  });
}

// Bộ nhớ đệm chỉ giữ được 6 giờ, nên khi trống thì đếm lại từ các lượt gần nhất trong Sheet
function demLuot_(nho, sid, ngay) {
  if (nho !== null) return Number(nho);
  var sh = sheet_('LuotCamXuc'), cuoi = sh.getLastRow(); if (cuoi < 2) return 0;
  var tu = Math.max(2, cuoi - 1999);
  return sh.getRange(tu, 1, cuoi - tu + 1, 8).getValues().filter(function (r) { return String(r[1]) === sid && r[7] === 'x' && Utilities.formatDate(new Date(r[0]), MUI_GIO, 'yyyy-MM-dd') === ngay; }).length;
}

function gopLoi_(d) {
  var i = Number(d.loi); if (!(i >= 0 && i < SO_LOI && i % 1 === 0)) return { ok: false, loi: 'sai' };
  return khoa_(function () {
    var c = CacheService.getScriptCache(); if (c.get('id_' + d.id)) return { ok: true };
    var k = 'l_' + d.sid, n = Number(c.get(k) || 0); if (n >= 10) return { ok: true };
    sheet_('LoiTuTe').appendRow([new Date(), "'" + d.sid, i, "'" + d.id]); c.put(k, String(n + 1), 21600); c.put('id_' + d.id, '1', 600); c.remove('loi');
    return { ok: true };
  });
}

/* ---------- Trạng thái cây. Bản gốc nằm trong tab TrangThaiCay, bộ nhớ đệm chỉ để đọc nhanh ---------- */
function docCay_() {
  var sh = sheet_('TrangThaiCay'), v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues() : [], cay = null;
  v.forEach(function (r) { if (r[0] === 'ma_cay') { try { cay = JSON.parse(r[1]); } catch (e) { throw new Error('Tab TrangThaiCay bị sửa sai: ma_cay'); } } });
  if (!cay) { cay = LuatCay.moi(ngay_()); cay.goc = { tot: 0, xau: 0 }; ghiCay_(cay); }
  if (cay.ngay !== ngay_()) {
    if (cay.ngay.slice(0, 7) !== ngay_().slice(0, 7)) {             // sang tháng mới: ghi một dòng tổng kết
      var x = LuatCay.dem(cay), t0 = cay.goc || { tot: 0, xau: 0 }, a = cay.tot - t0.tot, b = cay.xau - t0.xau;
      sheet_('TongKetThang').appendRow(["'" + cay.ngay.slice(0, 7), a + b, a, b, cay.hai, x.xanh + x.non, x.vang]); cay.goc = { tot: cay.tot, xau: cay.xau };
    }
    LuatCay.sangNgay(cay, ngay_(), docCauHinh_()); ghiCay_(cay);
  }
  return cay;
}
function ghiCay_(cay) {
  var s = JSON.stringify(cay), x = LuatCay.dem(cay);
  sheet_('TrangThaiCay').getRange(2, 1, 8, 2).setValues([['ma_cay', s], ['Lá xanh', x.xanh + x.non], ['Lá vàng', x.vang], ['Quả chín trên cây', x.chin], ['Tổng quả đã hái', cay.hai], ['Số mốc đã đạt', cay.moc], ['Tổng lượt nhẹ hơn', cay.tot], ['Tổng lượt còn nặng', cay.xau]]);
  CacheService.getScriptCache().put('cay', s, 21600);
}
function dauNgay() { khoa_(function () { docCay_(); }); }           // chạy mỗi đêm: lá vàng đủ ngày thì xanh lại, đầu tháng ghi tổng kết

/* ---------- Việc nhỏ ---------- */
function gon_(cay) { return { la: cay.la, qua: cay.qua, tot: cay.tot, xau: cay.xau, hai: cay.hai, moc: cay.moc, ngay: cay.ngay, so: cay.so }; }
function ngay_() { return Utilities.formatDate(new Date(), MUI_GIO, 'yyyy-MM-dd'); }
function sheet_(t) { var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID'), s = (id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActive()).getSheetByName(t); if (!s) throw new Error('Chưa chạy setup: thiếu tab ' + t); return s; }
function khoa_(f) { var l = LockService.getScriptLock(); l.waitLock(15000); try { var r = f(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); } }
function docCauHinh_() { return dem_('cauhinh', 120, function () { var o = {}, sh = sheet_('CauHinh'); if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) { o[r[0]] = r[1]; }); return o; }); }
function docLoi_() { return dem_('loi', 600, function () { var sh = sheet_('LoiTuTe'), n = sh.getLastRow(); if (n < 2) return []; var tu = Math.max(2, n - 29); return sh.getRange(tu, 3, n - tu + 1, 1).getValues().map(function (r) { return Number(r[0]); }).filter(function (x) { return x >= 0 && x < SO_LOI; }); }); }
function dem_(k, giay, f) { var c = CacheService.getScriptCache(), v = c.get(k); if (v) return JSON.parse(v); v = f(); c.put(k, JSON.stringify(v), giay); return v; }
function tra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

