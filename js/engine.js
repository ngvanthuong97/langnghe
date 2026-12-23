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
