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

/* ===== Từ đây trở xuống là bản chép của js/engine.js, đừng sửa tay ===== */
/* Lắng Nghe · luật của cây.
   File này là nguồn duy nhất của luật: web dùng khi chạy thử, còn apps-script/Code.gs chứa một bản chép y nguyên.
   Sửa ở đây rồi chạy `node tools/gop-gs.js` để chép sang Code.gs.

   Không ai bị phạt vì đang buồn: lượt kể nào cũng nuôi quả. Lượt nhẹ hơn thì lá xanh thêm,
   lượt còn nặng thì cây giữ giùm một chiếc lá vàng, vài ngày sau lá tự xanh lại.

   Mã trạng thái lá : 0 trống · 2 vàng · 3 xanh · 4 chồi · 5 lá non
   Mã trạng thái quả: 0 trống · 5 hoa · 1 nhỏ · 2 to · 3 già · 4 chín đỏ (lớn theo thứ tự đó: lá, hoa, rồi quả) */
var LuatCay = (function () {
  var CANH = 12, SO_LA = 168, SO_QUA = 24;
  var LON = { 0: 5, 5: 1, 1: 2, 2: 3, 3: 4 };   // bậc kế tiếp của một chỗ quả

  var MAC_DINH = {
    la_moi_luot_tot: 2,        // mỗi lượt nhẹ hơn chạm mấy lá
    la_vang_moi_luot_nang: 1,  // mỗi lượt còn nặng, cây giữ giùm mấy lá vàng
    so_ngay_giu_la_vang: 3,    // lá vàng tự xanh lại sau mấy ngày
    phan_tram_la_xanh: 50,     // luôn có ít nhất bấy nhiêu phần trăm chỗ lá là lá xanh
    luot_moi_bac_qua: 50,      // mấy lượt kể (lượt nào cũng tính) thì nở một hoa hoặc một hoa/quả lớn thêm một bậc
    tran_qua_chin: 4,          // đủ bấy nhiêu quả chín thì tự thu hoạch
    hai_moi_ngay: 1,           // mỗi ngày hái tối đa mấy lần, để mốc không trôi quá nhanh khi đông người
    luot_moi_thiet_bi_ngay: 3, // mỗi thiết bị tính tối đa mấy lượt một ngày
    luot_toi_da_moi_phut: 60,  // chặn phá: quá số này trong một phút thì cây đứng yên
    moc_1: 10, moc_2: 40, moc_3: 100, moc_4: 200, moc_5: 400, moc_6: 800
  };

  function cauHinh(c) {
    var o = {}, k;
    for (k in MAC_DINH) {
      var v = c ? Number(c[k]) : NaN;
      o[k] = (c && c[k] !== '' && c[k] !== null && isFinite(v) && v >= 0) ? Math.floor(v) : MAC_DINH[k];
    }
    ['luot_moi_bac_qua', 'tran_qua_chin', 'hai_moi_ngay'].forEach(function (n) { if (o[n] < 1) o[n] = 1; });
    if (o.tran_qua_chin > SO_QUA) o.tran_qua_chin = SO_QUA;
    if (o.phan_tram_la_xanh > 100) o.phan_tram_la_xanh = 100;
    return o;
  }

  function mocs(c) { return [c.moc_1, c.moc_2, c.moc_3, c.moc_4, c.moc_5, c.moc_6]; }
  function soMoc(hai, c) { return mocs(c).filter(function (m) { return hai >= m; }).length; }
  // Mốc 2, 4, 6 là lúc cây lên cấp; mốc 1, 3, 5 là trang trí
  function cap(moc) { return moc >= 6 ? 4 : moc >= 4 ? 3 : moc >= 2 ? 2 : 1; }
  function soCho(cp) { return cp >= 3 ? 168 : cp === 2 ? 144 : 120; }
  function soNgay(ngay) { return Math.round(Date.parse(ngay + 'T00:00:00Z') / 864e5); }  // '2026-12-23' thành số thứ tự ngày

  // ngay: 'yyyy-mm-dd' theo giờ Việt Nam
  function moi(ngay) {
    var la = [], qua = [], i;
    for (i = 0; i < SO_LA; i++) la.push(i < 120 && ((Math.floor(i / CANH) * 5 + i * 7) % 10) < 7 ? 3 : 0);
    for (i = 0; i < SO_QUA; i++) qua.push([0, 1, 2, 5, 3, 1][(i * 5 + Math.floor(i / 12)) % 6]);
    return { la: la.join(''), qua: qua.join(''), tot: 0, xau: 0, hai: 0, moc: 0, ngay: ngay, vang: {}, haiNgay: 0, tui: {}, so: 0, hoa: 1 };
  }

  // Cây lưu từ bản đầu còn lá khô, quả hư: đổi sang luật mới. Trả về false nếu không đọc được.
  function doiCu(s, ngay) {
    if (!s || !/^[0-5]{168}$/.test(s.la) || !/^[0-59]{24}$/.test(s.qua)) return false;
    if (s.vang) return true;
    s.la = s.la.replace(/1/g, '2'); s.qua = s.qua.replace(/9/g, '0'); s.vang = {}; s.haiNgay = 0; s.ngay = ngay;
    s.la.split('').forEach(function (x, i) { if (x === '2') s.vang[i] = soNgay(ngay); });
    delete s.rung; delete s.hu; delete s.thang;
    return true;
  }

  // Cây lưu từ trước khi có bậc hoa: cho vài chỗ trống nở hoa, chỉ một lần
  function noHoa(s) {
    if (s.hoa) return;
    var n = 0; s.qua = s.qua.replace(/0/g, function () { return n++ < 4 ? '5' : '0'; }); s.hoa = 1;
  }

  // Sang ngày mới: lá vàng đã giữ đủ ngày thì xanh lại. Trả về true nếu có sang ngày.
  function sangNgay(s, ngay, c) {
    if (!(ngay > s.ngay)) return false;
    c = cauHinh(c); var nay = soNgay(ngay), la = s.la.split('');
    Object.keys(s.vang).forEach(function (i) {
      if (la[i] !== '2') delete s.vang[i];
      else if (nay - s.vang[i] >= c.so_ngay_giu_la_vang) { la[i] = '3'; delete s.vang[i]; }
    });
    s.la = la.join(''); s.ngay = ngay; s.haiNgay = 0; noHoa(s);
    return true;
  }

  /* Góp một lượt vào cây. loai: 'tot' (nhẹ hơn) | 'xau' (vẫn vậy, nặng hơn). Gọi sangNgay trước.
     Trả về danh sách chuyện vừa xảy ra để web diễn lại:
     la (lá đổi màu) · sang (lá đang xanh sáng lên) · giu (lá vàng có sẵn được cây giữ) · qua · hai · moc */
  function gop(s, loai, c, rnd) {
    c = cauHinh(c); rnd = rnd || Math.random; noHoa(s);
    var la = s.la.split('').map(Number), qua = s.qua.split('').map(Number), ev = [];
    var cho = soCho(cap(s.moc)), n, i;

    // Đi hết 12 cành theo thứ tự xáo trộn rồi mới quay lại, để cây đều
    function canh(t) {
      var d = s.tui[t];
      if (!d || !d.length) {
        d = []; for (var k = 0; k < CANH; k++) d.push(k);
        for (k = CANH - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)), x = d[k]; d[k] = d[j]; d[j] = x; }
      }
      var r = d.pop(); s.tui[t] = d; return r;
    }
    function trongCanh(b, gioiHan, ok) {
      var r = []; for (var k = b; k < gioiHan; k += CANH) if (ok(k)) r.push(k);
      return r.length ? r[Math.floor(rnd() * r.length)] : -1;
    }
    function tim(t, gioiHan, ok) {
      for (var k = 0; k < CANH; k++) { var q = trongCanh(canh(t), gioiHan, ok); if (q >= 0) return q; }
      return -1;
    }
    function doiLa(k, v) { ev.push({ t: 'la', i: k, tu: la[k], den: v }); la[k] = v; if (v === 2) s.vang[k] = soNgay(s.ngay); else delete s.vang[k]; }
    function xanh() { return la.filter(function (x) { return x >= 3; }).length; }
    function chin() { var r = []; qua.forEach(function (q, k) { if (q === 4) r.push(k); }); return r; }
    function duHai() { return s.haiNgay < c.hai_moi_ngay; }

    s.so++;
    if (loai === 'tot') {
      s.tot++;
      for (n = 0; n < c.la_moi_luot_tot; n++) {
        // còn chỗ trống hay lá vàng thì chăm chỗ đó trước, đầy cả rồi thì làm lá xanh sáng lên
        i = tim('a', cho, function (k) { return la[k] !== 3 && !ev.some(function (e) { return e.i === k; }); });
        if (i >= 0) doiLa(i, { 0: 4, 4: 5, 5: 3, 2: 3 }[la[i]]);
        else ev.push({ t: 'sang', i: tim('a', cho, function () { return true; }) });
      }
    } else {
      s.xau++;
      for (n = 0; n < c.la_vang_moi_luot_nang; n++) {
        if (xanh() > Math.ceil(cho * c.phan_tram_la_xanh / 100)) i = tim('c', cho, function (k) { return la[k] === 3; }); else i = -1;
        if (i >= 0) doiLa(i, 2);
        else { i = tim('c', cho, function (k) { return la[k] === 2; }); if (i >= 0) ev.push({ t: 'giu', i: i }); }
      }
    }

    if (s.so % c.luot_moi_bac_qua === 0) {
      // hôm nay hái đủ rồi thì quả mới chỉ chín tới ngưỡng, chờ ngày mai
      var day = chin().length >= c.tran_qua_chin;
      i = tim('b', SO_QUA, function (k) { return qua[k] !== 4 && !(day && qua[k] === 3); });
      if (i >= 0) { ev.push({ t: 'qua', i: i, tu: qua[i], den: LON[qua[i]] }); qua[i] = LON[qua[i]]; }
    }
    var ds = chin();
    if (ds.length >= c.tran_qua_chin && duHai()) {
      ds.forEach(function (k) { qua[k] = 0; });
      s.hai += ds.length; s.haiNgay++;
      ev.push({ t: 'hai', ds: ds });
      var m = soMoc(s.hai, c);
      while (s.moc < m) {
        s.moc++;
        ev.push({ t: 'moc', moc: s.moc });
        var cho2 = soCho(cap(s.moc));      // cây lên cấp thì chỗ mới mọc sẵn chồi
        for (; cho < cho2; cho++) if (!la[cho]) la[cho] = 4;
      }
    }
    s.la = la.join(''); s.qua = qua.join('');
    return ev;
  }

  function dem(s) {
    var d = { xanh: 0, vang: 0, non: 0, trong: 0, chin: 0, dang: 0 }, cho = soCho(cap(s.moc));
    s.la.slice(0, cho).split('').forEach(function (x) { d[{ 0: 'trong', 2: 'vang', 3: 'xanh', 4: 'non', 5: 'non' }[x]]++; });
    s.qua.split('').forEach(function (x) { if (x === '4') d.chin++; else if (x !== '0') d.dang++; });
    return d;
  }

  return { CANH: CANH, SO_LA: SO_LA, SO_QUA: SO_QUA, MAC_DINH: MAC_DINH, cauHinh: cauHinh, mocs: mocs, cap: cap, soCho: soCho, soMoc: soMoc, moi: moi, doiCu: doiCu, gop: gop, sangNgay: sangNgay, dem: dem };
})();
if (typeof module !== 'undefined') module.exports = LuatCay;
