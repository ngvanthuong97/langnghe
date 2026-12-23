/* Lắng Nghe · máy chủ nhỏ chạy trong Google Sheet.
   Dán toàn bộ file này vào Tiện ích mở rộng > Apps Script, chạy hàm setup một lần rồi triển khai Ứng dụng web.
   Hướng dẫn từng bước: HUONG-DAN.md */

var MUI_GIO = 'Asia/Ho_Chi_Minh';
var CAM_XUC = { vui: 1, binhyen: 1, buon: 0, gian: 0, lo: 0, met: 0, codon: 0, khota: 0 };   // 1 = cảm xúc dễ chịu
var CACH = ['donCui', 'trong', 'tho', 'nhac', 'thala', 'giacquan', 'loitute', 'guiloi', 'domdom', 'hopvui', 'khong'];
var SO_LOI = 18;                                                                               // số câu có sẵn trong js/content.js

var TAB = {
  LuotCamXuc: ['Thời gian', 'Mã máy (ẩn danh)', 'Cảm xúc', 'Mức 1-5', 'Cách giải toả', 'Sau đó', 'Kết quả', 'Có tính vào cây', 'Mã lượt'],
  TrangThaiCay: ['Tên', 'Giá trị'],
  CauHinh: ['Tên', 'Giá trị', 'Ý nghĩa'],
  KhoNhac: ['Tên bài', 'Tác giả', 'Link file nhạc', 'Giấy phép', 'Link nguồn', 'Dùng cho cảm xúc', 'Bật (x)'],
  LoiTuTe: ['Thời gian', 'Mã máy (ẩn danh)', 'Câu số', 'Mã lượt'],
  TongKetThang: ['Tháng', 'Lượt tốt', 'Lượt xấu', 'Lá rụng', 'Quả hư', 'Tổng quả đã hái', 'Lá xanh', 'Lá vàng', 'Lá khô']
};
var Y_NGHIA = {
  la_moi_luot_tot: 'Mỗi lượt tốt chạm mấy lá', luot_tot_moi_bac_qua: 'Mấy lượt tốt thì một quả lớn thêm một bậc', la_moi_luot_xau: 'Mỗi lượt xấu mấy lá xuống bậc',
  luot_xau_moi_qua_hu: 'Mấy lượt xấu thì một quả hư', tran_qua_chin: 'Đủ bấy nhiêu quả chín thì tự thu hoạch (tối đa 24)', la_toi_thieu: 'Cây không bao giờ ít lá hơn mức này',
  luot_moi_thiet_bi_ngay: 'Mỗi máy được tính tối đa mấy lượt một ngày', luot_toi_da_moi_phut: 'Quá số này trong một phút thì cây đứng yên, chống phá',
  moc_1: 'Quả đã hái để có đèn đom đóm', moc_2: 'Quả đã hái để cây lên cấp 2', moc_3: 'Quả đã hái để có xích đu và bàn trà nấm', moc_4: 'Quả đã hái để cây lên cấp 3', moc_5: 'Quả đã hái để có Suối Gương và cây cầu', moc_6: 'Quả đã hái để thành cây cổ thụ'
};

var RONG = { LuotCamXuc: [150, 130, 90, 70, 110, 70, 70, 120, 140], TrangThaiCay: [170, 420], CauHinh: [200, 80, 420], KhoNhac: [180, 150, 260, 110, 220, 150, 70], LoiTuTe: [150, 130, 70, 140], TongKetThang: [80, 80, 80, 80, 80, 120, 80, 80, 80] };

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
  if (!ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'dauThang'; })) ScriptApp.newTrigger('dauThang').timeBased().everyDays(1).atHour(0).create();
}

/* ---------- Cổng vào ---------- */
function doGet(e) {
  if (!e || !e.parameter || !e.parameter.cay) return ContentService.createTextOutput('ok');
  try {
    var c = CacheService.getScriptCache(), nhanh = c.get('cay'), cay = nhanh ? JSON.parse(nhanh) : null;
    if (!cay || cay.thang !== thang_()) cay = khoa_(function () { return docCay_(); });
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
    var cfg = LuatCay.cauHinh(docCauHinh_()), cay = docCay_(), ngay = Utilities.formatDate(new Date(), MUI_GIO, 'yyyy-MM-dd');
    var kSid = 'n_' + ngay + '_' + d.sid, kPhut = 'p_' + Math.floor(Date.now() / 60000), n = demLuot_(c.get(kSid), d.sid, ngay), p = Number(c.get(kPhut) || 0);
    var het = n >= cfg.luot_moi_thiet_bi_ngay, nghen = p >= cfg.luot_toi_da_moi_phut, tinh = !het && !nghen, ev = [];
    c.put(kPhut, String(p + 1), 120);
    if (tinh) { ev = LuatCay.gop(cay, tot ? 'tot' : 'xau', cfg); ghiCay_(cay); c.put(kSid, String(n + 1), 21600); }
    if (!nghen) sheet_('LuotCamXuc').appendRow([new Date(), "'" + d.sid, d.truoc, muc, d.cach, d.sau, tot ? 'tốt' : 'xấu', tinh ? 'x' : '', "'" + d.id]);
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
  if (!cay) { cay = LuatCay.moi(thang_()); ghiCay_(cay); }
  if (cay.thang !== thang_()) {
    var x = LuatCay.dem(cay), t0 = cay.goc || { tot: 0, xau: 0 };
    sheet_('TongKetThang').appendRow(["'" + cay.thang, cay.tot - t0.tot, cay.xau - t0.xau, cay.rung, cay.hu, cay.hai, x.xanh + x.non, x.vang, x.kho]);
    LuatCay.sangThang(cay, thang_()); cay.goc = { tot: cay.tot, xau: cay.xau }; ghiCay_(cay);
  }
  return cay;
}
function ghiCay_(cay) {
  var s = JSON.stringify(cay), x = LuatCay.dem(cay);
  sheet_('TrangThaiCay').getRange(2, 1, 9, 2).setValues([['ma_cay', s], ['Lá xanh', x.xanh + x.non], ['Lá vàng', x.vang], ['Lá khô', x.kho], ['Quả chín trên cây', x.chin], ['Tổng quả đã hái', cay.hai], ['Số mốc đã đạt', cay.moc], ['Tổng lượt tốt', cay.tot], ['Tổng lượt xấu', cay.xau]]);
  CacheService.getScriptCache().put('cay', s, 21600);
}
function dauThang() { khoa_(function () { docCay_(); }); }          // chạy mỗi đêm, chỉ dọn khi sang tháng mới

/* ---------- Việc nhỏ ---------- */
function gon_(cay) { return { la: cay.la, qua: cay.qua, tot: cay.tot, xau: cay.xau, hai: cay.hai, moc: cay.moc, rung: cay.rung, hu: cay.hu, thang: cay.thang, so: cay.so }; }
function thang_() { return Utilities.formatDate(new Date(), MUI_GIO, 'yyyy-MM'); }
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

   Mã trạng thái lá : 0 trống · 1 khô · 2 vàng · 3 xanh · 4 chồi · 5 lá non
   Mã trạng thái quả: 0 trống · 1 nhỏ · 2 to · 3 già · 4 chín đỏ · 9 hư */
var LuatCay = (function () {
  var CANH = 12, SO_LA = 168, SO_QUA = 24;

  var MAC_DINH = {
    la_moi_luot_tot: 2,        // mỗi lượt tốt chạm mấy lá
    luot_tot_moi_bac_qua: 2,   // mấy lượt tốt thì một quả lớn thêm một bậc
    la_moi_luot_xau: 1,        // mỗi lượt xấu mấy lá xuống bậc
    luot_xau_moi_qua_hu: 4,    // mấy lượt xấu thì một quả hư
    tran_qua_chin: 8,          // đủ bấy nhiêu quả chín thì tự thu hoạch
    la_toi_thieu: 36,          // cây không bao giờ ít lá hơn mức này
    luot_moi_thiet_bi_ngay: 3, // mỗi thiết bị tính tối đa mấy lượt một ngày
    luot_toi_da_moi_phut: 60,  // chặn phá: quá số này trong một phút thì cây đứng yên
    moc_1: 8, moc_2: 24, moc_3: 50, moc_4: 100, moc_5: 200, moc_6: 400
  };

  function cauHinh(c) {
    var o = {}, k;
    for (k in MAC_DINH) {
      var v = c ? Number(c[k]) : NaN;
      o[k] = (c && c[k] !== '' && c[k] !== null && isFinite(v) && v >= 0) ? Math.floor(v) : MAC_DINH[k];
    }
    ['luot_tot_moi_bac_qua', 'luot_xau_moi_qua_hu', 'tran_qua_chin'].forEach(function (n) { if (o[n] < 1) o[n] = 1; });
    if (o.tran_qua_chin > SO_QUA) o.tran_qua_chin = SO_QUA;
    return o;
  }

  function mocs(c) { return [c.moc_1, c.moc_2, c.moc_3, c.moc_4, c.moc_5, c.moc_6]; }
  function soMoc(hai, c) { return mocs(c).filter(function (m) { return hai >= m; }).length; }
  // Mốc 2, 4, 6 là lúc cây lên cấp; mốc 1, 3, 5 là trang trí
  function cap(moc) { return moc >= 6 ? 4 : moc >= 4 ? 3 : moc >= 2 ? 2 : 1; }
  function soCho(cp) { return cp >= 3 ? 168 : cp === 2 ? 144 : 120; }

  function moi(thang) {
    var la = [], qua = [], i;
    for (i = 0; i < SO_LA; i++) la.push(i < 120 && ((Math.floor(i / CANH) * 5 + i * 7) % 10) < 7 ? 3 : 0);
    for (i = 0; i < SO_QUA; i++) qua.push([0, 1, 2, 0, 3, 1][(i * 5 + Math.floor(i / 12)) % 6]);
    return { la: la.join(''), qua: qua.join(''), tot: 0, xau: 0, hai: 0, moc: 0, rung: 0, hu: 0, thang: thang || '', tui: {}, so: 0 };
  }

  // Đầu tháng: dọn lá khô và quả hư dưới gốc, trên cây giữ nguyên
  function sangThang(s, thang) {
    if (s.thang === thang) return false;
    s.thang = thang; s.rung = 0; s.hu = 0;
    return true;
  }

  /* Góp một lượt vào cây. loai: 'tot' | 'xau'. Trả về danh sách chuyện vừa xảy ra để web diễn lại. */
  function gop(s, loai, c, rnd) {
    c = cauHinh(c); rnd = rnd || Math.random;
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
    function timQua(t, ok) {
      for (var k = 0; k < CANH; k++) { var q = trongCanh(canh(t), SO_QUA, ok); if (q >= 0) return q; }
      return -1;
    }
    function doiLa(k, v) { ev.push({ t: 'la', i: k, tu: la[k], den: v }); la[k] = v; }
    function doiQua(k, v) { ev.push({ t: 'qua', i: k, tu: qua[k], den: v }); qua[k] = v; }

    if (loai === 'tot') {
      s.tot++;
      var LEN = { 0: 4, 4: 5, 5: 3, 1: 2, 2: 3 };
      for (n = 0; n < c.la_moi_luot_tot; n++) {
        i = trongCanh(canh('a'), cho, function () { return true; });
        if (la[i] === 3) ev.push({ t: 'sang', i: i }); else doiLa(i, LEN[la[i]]);
      }
      if (s.tot % c.luot_tot_moi_bac_qua === 0) {
        i = timQua('b', function (k) { return qua[k] !== 4; });
        if (i >= 0) { if (qua[i] === 9) s.hu++; doiQua(i, qua[i] === 9 ? 0 : qua[i] + 1); }
        var chin = []; qua.forEach(function (q, k) { if (q === 4) chin.push(k); });
        if (chin.length >= c.tran_qua_chin) {
          chin.forEach(function (k) { qua[k] = 0; });
          s.hai += chin.length;
          ev.push({ t: 'hai', ds: chin });
          var m = soMoc(s.hai, c);
          while (s.moc < m) {
            s.moc++;
            ev.push({ t: 'moc', moc: s.moc });
            // Cây lên cấp thì chỗ mới mọc sẵn chồi
            var cho2 = soCho(cap(s.moc));
            for (; cho < cho2; cho++) la[cho] = 4;
          }
        }
      }
    } else {
      s.xau++;
      for (n = 0; n < c.la_moi_luot_xau; n++) {
        var con = la.filter(function (x) { return x > 0; }).length, san = con <= c.la_toi_thieu;
        i = trongCanh(canh('c'), cho, function (k) { return la[k] > 0 && !(san && (la[k] === 1)); });
        if (i < 0) continue;
        if (la[i] === 1) { s.rung++; doiLa(i, 0); }
        else if (la[i] === 3 || la[i] === 5) doiLa(i, 2);
        else doiLa(i, 1);
      }
      if (s.xau % c.luot_xau_moi_qua_hu === 0) {
        i = timQua('d', function (k) { return qua[k] !== 0 && qua[k] !== 4; });
        if (i >= 0) { if (qua[i] === 9) { s.hu++; doiQua(i, 0); } else doiQua(i, 9); }
      }
    }
    s.la = la.join(''); s.qua = qua.join(''); s.so++;
    return ev;
  }

  function dem(s) {
    var d = { xanh: 0, vang: 0, kho: 0, non: 0, trong: 0, chin: 0, dang: 0, qhu: 0 }, cho = soCho(cap(s.moc));
    s.la.slice(0, cho).split('').forEach(function (x) { d[{ 0: 'trong', 1: 'kho', 2: 'vang', 3: 'xanh', 4: 'non', 5: 'non' }[x]]++; });
    s.qua.split('').forEach(function (x) { if (x === '4') d.chin++; else if (x === '9') d.qhu++; else if (x !== '0') d.dang++; });
    return d;
  }

  return { CANH: CANH, SO_LA: SO_LA, SO_QUA: SO_QUA, MAC_DINH: MAC_DINH, cauHinh: cauHinh, mocs: mocs, cap: cap, soCho: soCho, soMoc: soMoc, moi: moi, gop: gop, sangThang: sangThang, dem: dem };
})();
if (typeof module !== 'undefined') module.exports = LuatCay;
