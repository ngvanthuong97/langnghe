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
