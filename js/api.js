/* Lắng Nghe · nói chuyện với cây chung.
   Mọi việc gửi và nhận dữ liệu nằm ở đây. Sau này chuyển sang Firebase thì chỉ thay file này. */
var Api = (function () {
  var C = window.LANGNGHE || {}, URL_ = /[?&]xem=1/.test(location.search) ? '' : C.APPS_SCRIPT_URL || ''; // ?xem=1: chỉ chơi thử trên máy, không đụng cây chung
  function doc(k, md) { try { var v = localStorage.getItem('ln_' + k); return v === null ? md : JSON.parse(v); } catch (e) { return md; } }
  function ghi(k, v) { try { localStorage.setItem('ln_' + k, JSON.stringify(v)); } catch (e) {} }
  function ngau(n) { var a = new Uint8Array(n), s = ''; crypto.getRandomValues(a); a.forEach(function (x) { s += (x % 36).toString(36); }); return s; }
  function thang() { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 7); }
  function ngay() { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }); }
  var sid = doc('sid', null); if (!sid) { sid = ngau(10); ghi('sid', sid); }

  function hopLe(s) { return s && /^[0-5]{168}$/.test(s.la) && /^[0-49]{24}$/.test(s.qua); }
  function goi(opt, giay) {
    var ac = new AbortController(), h = setTimeout(function () { ac.abort(); }, (giay || 15) * 1000);
    opt = opt || {}; opt.signal = ac.signal; opt.redirect = 'follow';
    return fetch(opt.method ? URL_ : URL_ + '?cay=1&t=' + Date.now(), opt).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error((j && j.loi) || 'loi'); return j; }).finally(function () { clearTimeout(h); });
  }
  function rieng() {                        // cây trên máy này, dùng khi chưa nối Sheet
    var s = doc('cay_rieng', null); if (!hopLe(s)) s = LuatCay.moi(thang());
    LuatCay.sangThang(s, thang()); return s;
  }
  function daGop() { var d = doc('dem', {}); return d.ngay === ngay() ? d.n : 0; }

  return {
    chung: !!URL_, sid: sid, doc: doc, ghi: ghi, daGop: daGop,
    tuChoi: function (v) { if (v === undefined) return !!doc('tuchoi', false); ghi('tuchoi', !!v); },
    xoaMay: function () { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('ln_') === 0) localStorage.removeItem(k); }); } catch (e) {} },

    // Trả về { cay, loi, cu }: cu = true là đang xem bản lưu cũ vì mất mạng
    layCay: function () {
      if (!URL_) return Promise.resolve({ cay: rieng(), loi: doc('loi_rieng', []) });
      return goi().then(function (j) { if (!hopLe(j.cay)) throw new Error('hong'); ghi('cay', j.cay); ghi('loi', j.loi || []); if (j.moc) ghi('moc', j.moc); return j; })
        .catch(function () { var c = doc('cay', null); return { cay: hopLe(c) ? c : LuatCay.moi(thang()), loi: doc('loi', []), cu: true }; });
    },
    mocs: function () { var m = URL_ ? doc('moc', null) : null; return m && m.length === 6 ? m : LuatCay.mocs(LuatCay.MAC_DINH); },

    /* l = { truoc, muc, cach, sau, ket: 'tot'|'xau' }. Trả về { cay, ev, het } ; het = true: đã đủ lượt hôm nay, cây không đổi */
    gop: function (l) {
      if (this.tuChoi()) return Promise.resolve({ khongGhi: true });
      if (!URL_) {
        var s = rieng(), n = daGop(), c = LuatCay.cauHinh();
        if (n >= c.luot_moi_thiet_bi_ngay && !/[?&]xem=1/.test(location.search)) return Promise.resolve({ cay: s, ev: [], het: true });
        var ev = LuatCay.gop(s, l.ket); ghi('cay_rieng', s); ghi('dem', { ngay: ngay(), n: n + 1 });
        return Promise.resolve({ cay: s, ev: ev });
      }
      var body = JSON.stringify({ loai: 'luot', id: ngau(14), sid: sid, truoc: l.truoc, muc: l.muc, cach: l.cach, sau: l.sau });
      // text/plain để không bị hỏi trước (CORS preflight); gửi lại một lần với cùng id nên không bị tính đôi
      function gui() { return goi({ method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body }, 20); }
      return gui().catch(function () { return new Promise(function (r) { setTimeout(r, 1500); }).then(gui); })
        .then(function (j) { if (!hopLe(j.cay)) throw new Error('hong'); ghi('cay', j.cay); if (!j.het) ghi('dem', { ngay: ngay(), n: daGop() + 1 }); return j; });
    },
    guiLoi: function (i) {
      if (!URL_) { var a = doc('loi_rieng', []); a.push(i); ghi('loi_rieng', a.slice(-30)); return Promise.resolve(true); }
      if (this.tuChoi()) return Promise.resolve(false);
      return goi({ method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ loai: 'loi', id: ngau(14), sid: sid, loi: i }) }, 20).then(function () { return true; }, function () { return false; });
    },
    caySua: function (s) { ghi('cay_rieng', s); }, rieng: rieng
  };
})();
