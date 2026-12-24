/* Lắng Nghe · dẫn người dùng đi từ câu hỏi, qua một cách giải toả, về lại cây. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, C = window.LANGNGHE;
  var day = $('day'), phu = $('phu'), to = $('to'), man = $('man'), ket = $('ket');
  var cay = null, loi = [], luot = null, donDep = null, dangDien = false, truocFocus = null, choDong = null;
  var XEM = /[?&]xem=1/.test(location.search);

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; }
  function nut(ch, f, phuNut) { var b = el('button', phuNut ? 'nut phu' : 'nut', ch); b.type = 'button'; b.onclick = f; return b; }
  function anh(n) { var i = el('img'); i.src = 'assets/' + n + '.webp'; i.alt = ''; return i; }
  function chon(a) { return a[Math.floor(Math.random() * a.length)]; }
  function baoTin(s, giay) { var t = $('thong-bao'); t.textContent = s; t.hidden = !s; clearTimeout(baoTin.h); if (s && giay) baoTin.h = setTimeout(function () { t.hidden = true; }, giay * 1000); }

  /* ---------- Khung trượt lên ---------- */
  // Nút Quay lại của điện thoại đóng bảng hoặc dừng hoạt động thay vì rời trang
  function nhoBuoc() { if (!(history.state && history.state.ln)) history.pushState({ ln: 1 }, ''); }
  addEventListener('popstate', function () { if (!phu.hidden) moTo.dong(); else if (!man.hidden) thoiLam(); else return; if (!phu.hidden || !man.hidden) nhoBuoc(); });
  function moTo(tieu, phuDe, noi, dong) {
    nhoBuoc();
    var d = el('div', 'to-dau'), chu = el('div'), h = el('h2', '', tieu); h.id = 'to-ten'; chu.appendChild(h); if (phuDe) chu.appendChild(el('p', 'phu-de', phuDe));
    var x = el('button', 'dong'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'; x.onclick = dong || dongTo; moTo.dong = x.onclick;
    var am = nutAm(); am.classList.add('am-bang'); d.append(chu, am, x); to.replaceChildren(d); veAm(); [].concat(noi).forEach(function (n) { to.appendChild(n); });
    to.setAttribute('aria-labelledby', 'to-ten'); if (phu.hidden) truocFocus = document.activeElement; phu.hidden = false; day.classList.add('an'); ket.hidden = true; to.scrollTop = 0; to.focus({ preventScroll: true });
  }
  function dongTo() {
    phu.hidden = true; if (choDong) { var f = choDong; choDong = null; return f(); }   // hoạt động vừa xong trong lúc bảng gọi giúp đang mở
    if (man.hidden && ket.hidden) day.classList.remove('an'); if (truocFocus && truocFocus.isConnected) truocFocus.focus({ preventScroll: true }); }
  phu.addEventListener('click', function (e) { if (e.target === phu) moTo.dong(); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!phu.hidden) moTo.dong(); else if (!man.hidden) thoiLam(); }
    if (e.key === 'Tab' && !phu.hidden) { var f = to.querySelectorAll('button,a,input'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === to)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });

  /* ---------- 1. Đang thấy thế nào ---------- */
  function hoi() {
    if (dangDien) return;
    ketDong(); luot = {}; var g = el('div', 'mats');
    ND.camXuc.forEach(function (c) { var b = mat(c); b.onclick = function () { luot = { c: c }; gop(); }; g.appendChild(b); });
    var ghi = el('p', 'nho ghi-chu'); ghi.append(Api.tuChoi() ? 'Bạn đã chọn không góp dữ liệu, cây sẽ không đổi. ' : Api.chung ? 'Câu trả lời được góp vào cây chung, không kèm tên bạn. ' : 'Câu trả lời chỉ nằm trên máy bạn. '); var a = el('a', '', 'Tìm hiểu thêm'); a.href = 'chinh-sach.html'; ghi.appendChild(a);
    moTo('Hôm nay bạn đang thấy thế nào?', 'Chọn khuôn mặt giống bạn nhất lúc này.', [g, lien('Mình chỉ muốn ngồi ngắm cây', ngam), ghi]);
  }
  function ngam() {                         // chỉ ngồi đây, không hỏi gì, không tính lượt
    dongTo(); day.classList.add('an'); baoTin('Cứ ngồi đây bao lâu tuỳ bạn. Chạm vào cây khi muốn quay lại.', 6);
    setTimeout(function () { $('canh').addEventListener('click', function () { if (phu.hidden && man.hidden && ket.hidden && !dangDien) day.classList.remove('an'); }, { once: true }); }, 300);
  }
  function mat(c, the) { var b = el(the || 'button', 'mat t-' + c.id); if (!the) b.type = 'button'; var s = el('span'); s.appendChild(anh(c.mat)); b.append(s, c.ten); return b; }

  function lien(t, f) { var b = el('button', 'lien', t); b.type = 'button'; b.onclick = f; return b; }

  /* ---------- 3. Chọn một cách (nếu muốn) ---------- */
  var HINH = {
    donCui: '<path d="M12 40h28" stroke="#8a6040" stroke-width="9"/><path d="M18 8l17 25" stroke="#b28558" stroke-width="5"/><path d="M12 15L24 6l7 9-9 7z" fill="#90a0aa"/>',
    trong: '<path d="M20 28h12l2 16H18z" fill="#e8d3a6"/><path d="M6 29C6 14 15 8 26 8s20 6 20 21z" fill="#d95f4d"/><circle cx="19" cy="18" r="3.200" fill="#fff6e0"/><circle cx="32" cy="21" r="3.800" fill="#fff6e0"/>',
    tho: '<circle cx="26" cy="26" r="19" fill="#d6e6c0"/><circle cx="26" cy="26" r="12" fill="#a9cc84"/><circle cx="26" cy="26" r="5.500" fill="#5a9142"/>',
    nhac: '<path d="M19 38V13l20-5v25" fill="none" stroke="#2d5240" stroke-width="4"/><circle cx="14" cy="38" r="6" fill="#5a9142"/><circle cx="34" cy="33" r="6" fill="#5a9142"/>',
    thala: '<path d="M7 24C16 6 36 6 45 17 37 35 18 38 7 24z" fill="#7bb055"/><path d="M8 24q18-7 36-7" stroke="#3f7434" stroke-width="2" fill="none"/><path d="M6 43q7-5 13 0t13 0 13 0" stroke="#5a9aa0" stroke-width="3" fill="none"/>',
    dentroi: '<rect width="52" height="52" rx="14" fill="#2d4a55"/><path d="M19 38C11 23 13 10 26 10s15 13 7 28z" fill="#ffb259"/><path d="M19 38h14" stroke="#7a4a22" stroke-width="3"/><circle cx="26" cy="33" r="4" fill="#fff1b0"/><circle cx="11" cy="13" r="1.800" fill="#fff"/><circle cx="42" cy="20" r="1.500" fill="#fff"/>',
    loitute: '<rect x="6" y="12" width="40" height="28" rx="5" fill="#f1dca6"/><path d="M7 15l19 14 19-14" fill="none" stroke="#a87b2c" stroke-width="3"/>',
    guiloi: '<path d="M26 44C4 28 8 10 18 10c5 0 8 4 8 7 0-3 3-7 8-7 10 0 14 18-8 34z" fill="#dc7060"/>',
    domdom: '<circle cx="26" cy="26" r="20" fill="#2d4a55"/><circle cx="18" cy="20" r="4" fill="#eaff9c"/><circle cx="34" cy="26" r="5" fill="#eaff9c"/><circle cx="23" cy="36" r="3" fill="#eaff9c"/>',
    hopvui: '<rect x="12" y="16" width="28" height="29" rx="7" fill="#d5e6ea" stroke="#5a8f98" stroke-width="2.500"/><rect x="15" y="8" width="22" height="7" rx="2" fill="#a87642"/><path d="M26 23l2.600 5.200 5.800.8-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.8z" fill="#e2ab34"/>'
  };
  function theCach(id) { var c = ND.cach[id], b = el('button', 'cach-nut'); b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 52 52" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + HINH[id] + '</svg>'; b.append(el('b', '', c.ten), el('em', '', c.phut), el('small', '', c.mota)); b.onclick = function () { lam(id); }; return b; }
  function goiY(tatCa) {
    var ds = tatCa === true ? Object.keys(ND.cach) : luot.c.goi, d = el('div', 'cach'); ds.forEach(function (id) { d.appendChild(theCach(id)); });
    var noi = [d]; if (tatCa !== true) noi.push(lien('Xem tất cả các cách', function () { goiY(true); }));
    if (!luot.c.tot) noi.push(lien('Mình cần người giúp', function () { giup(); }));
    moTo(luot.c.tot ? 'Giữ cảm giác này lâu thêm chút nhé' : 'Mình thử một cách nhé', luot.c.tot ? '' : 'Chọn cái nào bạn thấy vừa sức lúc này.', noi);
  }

  /* ---------- 4. Làm ---------- */
  function lam(id) {
    nhoBuoc(); phu.hidden = true; ket.hidden = true; day.classList.add('an'); Am.mo(); Am.nen(false); Cay.dung();
    var dau = el('div', 'man-dau'), nh = el('div', 'man-nut'), am = nutAm(), g = el('button', '', 'Cần người giúp'), san = el('div', 'san'); g.type = 'button'; g.onclick = function () { giup(); };
    nh.append(am, g, nutThoi()); dau.append(el('h2', '', ND.cach[id].ten), nh); man.replaceChildren(san, dau); man.hidden = false; var xongRoi = false;
    function ket1() { dongMan(); xongCach(); }
    donDep = Cach[id](san, function () { if (xongRoi) return; xongRoi = true; if (phu.hidden) ket1(); else choDong = ket1; }, loi, function () { giup(); }) || function () {};
  }
  function nutThoi() { var b = el('button', '', 'Dừng lại'); b.type = 'button'; b.onclick = thoiLam; return b; }
  function dongMan() { if (donDep) { donDep(); donDep = null; } man.hidden = true; man.replaceChildren(); Am.nen(true); Cay.tiep(); }
  function thoiLam() { choDong = null; dongMan(); goiY(); }            // bỏ giữa chừng thì cây không đổi

  /* ---------- 2. Cây nhận ngay, rồi mới hỏi có muốn giải toả ---------- */
  function gop() {
    if (dangDien) return;
    var tot = luot.c.tot, L = luot;
    // muc, cach, sau: máy chủ vẫn đòi đủ trường nên gửi giá trị cố định
    var l = { truoc: L.c.id, muc: 3, cach: 'khong', sau: tot ? 'nhe' : 'vay', ket: tot ? 'tot' : 'xau' };
    function cho(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    phu.hidden = true; day.classList.add('an'); dangDien = true; Cay.toa(); Cay.lang(3); if (window.Am) Am.mo();
    baoTin('Cây đang lắng nghe bạn…');
    // lỡ chạm nhầm thì còn 2 giây để chọn lại, sau đó mới góp vào cây
    var lai = el('button', 'chon-lai'); lai.type = 'button'; lai.append('Bạn chọn ' + L.c.ten + ' · ', el('b', '', 'Chọn lại'));
    var hen = setTimeout(gui, 2000); lai.onclick = function () { clearTimeout(hen); lai.remove(); dangDien = false; baoTin(''); hoi(); }; document.body.appendChild(lai);
    function gui() {
    lai.remove();
    // góp điều nặng thì một lá vàng rụng; chờ lá chạm đất và tan rồi mới hiện thẻ
    // hết lượt trong ngày (hoặc không góp) thì cây giữ nguyên, không diễn lá vàng rụng
    var rung = !tot && !Api.tuChoi() && (XEM || Api.daGop() < LuatCay.MAC_DINH.luot_moi_thiet_bi_ngay);
    var toi = rung ? (Cay.rung(), cho(4500)) : Promise.resolve();
    var roi = !rung ? '' : 'Một chiếc lá vàng vừa rụng xuống gốc rồi tan đi. ';
    function xong(dau, chu) { dangDien = false; baoTin(''); hienGop(L, dau, roi + chu); }
    Promise.all([Api.gop(l), toi]).then(function (a) {
      var r = a[0];
      if (r.khongGhi) return xong('Cây nghe bạn rồi.', 'Bạn đã chọn không góp dữ liệu nên cây giữ nguyên.');
      if (r.het) { Cay.dat(cay = r.cay); return xong('Cây nghe bạn rồi.', r.nghen ? 'Đang có rất nhiều người ghé cây nên lượt này chưa được tính.' : 'Hôm nay bạn đã góp đủ cho cây rồi. Bạn vẫn dùng các cách thư giãn bao lâu tuỳ thích.'); }
      cay = r.cay; if (window.Am) Am.baNot(!tot); baoTin('');
      var chu = tot ? ke(r.ev) : roi.trim(), hien = false;   // lúc đang buồn thì không kèm số đếm quả
      function the() { if (hien) return; hien = true; dangDien = false; hienGop(L, tot ? 'Bạn vừa đóng góp một phần năng lượng nhỏ vào cây cảm xúc.' : 'Cảm ơn bạn đã chia sẻ với cây.', chu); }
      Cay.dien(r.ev, r.cay, function () { dangDien = false; viet(); the(); });
      setTimeout(the, tot ? 1400 : 0);      // đủ để thấy lá sáng lên, không bắt chờ cả màn diễn
    }).catch(function () { xong('Cây nghe bạn rồi.', 'Mạng đang yếu nên lượt này chưa tới được cây chung.'); });
    }
  }
  function ke(ev) {                         // kể đúng những gì vừa đổi trên cây
    var n = { them: 0, sang: 0 }, qua = '', hai = 0, moc = 0, p = [];
    ev.forEach(function (e) {
      if (e.t === 'sang') n.sang++; if (e.t === 'la' && e.den !== 2) n.them++;
      if (e.t === 'qua') qua = e.den === 4 ? 'một quả vừa chín đỏ' : e.den === 5 ? 'một bông hoa vừa nở' : e.den === 1 ? 'một bông hoa vừa kết quả non' : 'một quả lớn thêm'; if (e.t === 'hai') hai = e.ds.length; if (e.t === 'moc') moc = e.moc;
    });
    if (n.them) p.push('thêm ' + n.them + ' chiếc lá'); if (n.sang) p.push(n.sang + ' chiếc lá sáng lên');
    if (qua) p.push(qua); var s = p.join(', '); s = s ? s.charAt(0).toUpperCase() + s.slice(1) + '.' : '';
    if (hai) s += ' Tibo và Wisp vừa hái ' + hai + ' quả chín.'; if (moc) s += ' Cây có thêm: ' + ND.moc[moc - 1] + '!'; else if (cay.moc < 6) s += ' ' + conLai() + '.'; return s;
  }
  function conLai() { var k = cay.moc, t = ND.moc[k]; return 'Hái thêm ' + Math.max(1, Api.mocs()[k] - cay.hai) + ' quả chín là có ' + (t.indexOf('Hồ Gương') ? t.charAt(0).toLowerCase() + t.slice(1) : t); }
  function theKet(noi) { var d = el('div'); noi.forEach(function (n) { d.appendChild(n); }); ket.replaceChildren(d); ket.setAttribute('role', 'status'); ket.hidden = false; day.classList.add('an'); }
  function canGiup(L) {                     // cảm xúc nặng: luôn có đường tới người giúp
    if (L.c.tot) return el('span');
    var k = el('p', 'nho can-giup', 'Thấy quá sức, hay đang nghĩ đến việc làm hại mình? '), g = el('button', '', 'Mình cần người giúp');
    g.type = 'button'; g.onclick = function () { giup(); }; k.appendChild(g); return k;
  }
  function hienGop(L, dau, chu) {
    if (luot !== L || !man.hidden || !phu.hidden) return;
    var h = el('div', 'hang');
    h.append(nut(L.c.tot ? 'Có, tiếp thêm cho mình' : 'Có, giúp mình nhẹ bớt', function () { luot = L; goiY(); }), nut('Ngồi ngắm cây', ketDong, true));
    theKet([el('p', 'loi-dan', dau), el('p', 'nho', chu), el('p', 'hoi-them', L.c.tot ? (L.c.id === 'binhyen' ? 'Bạn có muốn ở lại với sự bình yên này thêm chút không?' : 'Bạn có muốn thêm chút động lực, giữ niềm vui này lâu hơn không?') : L.c.dap + ' Bạn có muốn giải toả một chút không?'), h, canGiup(L)]);
  }
  function xongCach() {
    var L = luot, h = el('div', 'hang');
    h.append(nut('Thử một cách khác', function () { luot = L; goiY(); }), nut('Ngồi ngắm cây', ketDong, true));
    theKet([el('p', 'loi-dan', chon(ND.xong[L.c.tot ? 'tot' : 'xau'])), h, lien('Lưu ảnh cây', chiaSe), canGiup(L)]);
  }
  function ketDong() { ket.hidden = true; day.classList.remove('an'); }

  /* ---------- Cần người giúp ---------- */
  function ngayMaiTruc(d) { var v = new Date(d.getTime() + 7 * 36e5), t = v.getUTCDay(), p = v.getUTCHours() * 60 + v.getUTCMinutes(); return (t === 0 || t >= 3) && p >= 780 && p < 1230; }   // giờ Việt Nam
  function giup(tu) {
    var u = el('ul', 'ds-giup');
    // Giờ trực đối chiếu với duongdaynongngaymai.vn ngày 23/12/2026
    var mo = ngayMaiTruc(new Date()), nm = ['tel:0963061414', '096 306 1414', 'Đường dây nóng Ngày Mai, hỗ trợ tâm lý. 13:00 đến 20:30, thứ Tư đến Chủ nhật. ' + (mo ? 'Đang trong giờ trực' : 'Lúc này đang ngoài giờ trực')], tdt = ['tel:111', '111', 'Tổng đài bảo vệ trẻ em, miễn phí, 24/7. Dành cho bạn dưới 16 tuổi, hoặc khi bạn lo cho một em nhỏ'];
    (mo ? [nm, tdt] : [tdt, nm]).concat([['tel:115', '115', 'Cấp cứu, khi bạn hoặc ai đó đang gặp nguy hiểm']]).forEach(function (x) { var l = el('li'), a = el('a'); a.href = x[0]; a.append(el('b', '', 'Gọi ' + x[1]), el('span', '', x[2])); l.appendChild(a); u.appendChild(l); });
    var kq = !ket.hidden; moTo('Bạn không phải chịu một mình', 'Nếu bạn đang nghĩ tới việc làm đau mình hoặc thấy không an toàn, hãy gọi ngay hoặc tới bên một người bạn tin.', [u, el('p', 'nho ghi-chu', 'Lắng Nghe là nơi thư giãn, không thay thế bác sĩ hay nhà tâm lý.')], function () { dongTo(); if (tu === true || kq) { ket.hidden = false; day.classList.add('an'); } });
  }

  /* ---------- Về cây ---------- */
  function tin() {
    var d = el('div', 'tin'), m = Api.mocs(), s = LuatCay.dem(cay), dl = Cay.demLa(), u = el('ul', 'moc-ds');
    d.append(el('p', '', 'Cả rừng chỉ có một cây này. Ai ghé cũng để lại một chút. Bạn góp niềm vui hay bình yên, cây thêm lá xanh. Bạn góp điều đang nặng, một chiếc lá vàng rụng xuống gốc rồi tan đi. Bạn không làm cây đau đâu.'),
      el('p', '', 'Lượt kể nào cũng góp sức cho cây, dù bạn vui hay buồn: đủ lượt thì một bông hoa nở, rồi hoa kết thành quả. Quả lớn dần từ xanh sang cam, chín thì đỏ. Đủ quả chín, Tibo và Wisp sẽ hái, cây lớn thêm và quanh gốc có thêm chỗ ngồi chơi.'),
      el('h3', '', 'Cây lúc này'), el('p', '', dl.xanh + ' lá xanh, ' + dl.vang + ' lá vàng. ' + s.dang + ' quả đang lớn, ' + s.chin + ' quả đã chín. Đã hái ' + cay.hai + ' quả.'), el('h3', '', 'Những mốc của cây'));
    ND.moc.forEach(function (t, i) { var l = el('li'); l.append(el('span', '', t), cay.moc > i ? el('span', 'roi', 'Đã có') : el('span', '', m[i] + ' quả')); u.appendChild(l); }); d.append(u, el('h3', '', 'Dữ liệu của bạn'));
    var lb = el('label', 'cong-tac'), ip = el('input'); ip.type = 'checkbox'; ip.checked = !Api.tuChoi(); ip.onchange = function () { Api.tuChoi(!ip.checked); }; lb.append(ip, 'Góp cảm xúc ẩn danh của mình vào cây'); d.appendChild(lb);
    var p = el('p', 'nho'); p.append('Những gì bạn viết không bao giờ rời khỏi máy. '); var a = el('a', '', 'Chính sách dữ liệu'); a.href = 'chinh-sach.html'; p.appendChild(a); d.appendChild(p);
    var h = el('div', 'hang'); h.style.margin = '20px 0 0'; h.append(nut('Lưu ảnh cây', chiaSe), nut('Mình cần người giúp', function () { giup(); }, true)); d.appendChild(h);
    d.append(el('p', 'nho ghi-chu', 'Lắng Nghe thuộc Rừng Thì Thầm của Tibo Studio.')); moTo('Cây Lắng Nghe', '', [d]);
  }
  function viet() {
    $('moc-chu').textContent = cay.moc < 6 ? conLai() : 'Đã hái ' + cay.hai + ' quả';
  }

  /* ---------- Ảnh chia sẻ ---------- */
  function chiaSe() {
    Promise.all(['600 62px Lora', '500 30px "Be Vietnam Pro"'].map(function (f) { return document.fonts.load(f, 'Lắng Nghe Cây của mọi người'); })).then(veAnh, veAnh);
  }
  function veAnh() {
    var W = 1080, H = 1350, c = Cay.chup(W, H), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 250); q.addColorStop(0, 'rgba(14,34,24,.72)'); q.addColorStop(1, 'rgba(14,34,24,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 250);
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '600 62px Lora,serif'; g.fillText('Lắng Nghe', W / 2, 104); g.font = '500 30px "Be Vietnam Pro",sans-serif'; g.fillText(Api.chung ? 'Cây chung của mọi người, hôm nay' : 'Cây của mình, hôm nay', W / 2, 156);
    q = g.createLinearGradient(0, H - 150, 0, H); q.addColorStop(0, 'rgba(14,34,24,0)'); q.addColorStop(1, 'rgba(14,34,24,.8)'); g.fillStyle = q; g.fillRect(0, H - 150, W, 150); g.fillStyle = '#fff'; g.font = '500 28px "Be Vietnam Pro",sans-serif'; g.fillText(C.SITE_LABEL, W / 2, H - 42);
    c.toBlob(function (b) {
      var f = new File([b], 'cay-lang-nghe.jpg', { type: 'image/jpeg' }), chamTay = matchMedia('(pointer: coarse)').matches;
      if (chamTay && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: 'Lắng Nghe', url: C.SITE_URL }).catch(function () {});
      var a = el('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 9000); baoTin('Đã lưu ảnh cây', 3);
    }, 'image/jpeg', .9);
  }

  /* ---------- Âm thanh, ngày đêm ---------- */
  function veAm() { var v = Am.bat(); document.querySelectorAll('.nut-am').forEach(function (b) { b.classList.toggle('tat', !v); b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', v ? 'Tắt tiếng' : 'Bật tiếng'); }); Api.ghi('am', v); }
  // chạm loa khi chưa có tiếng nào thì là để nghe, không phải để tắt
  function doiAm() { if (Am.bat() && !Am.daKhoi()) return Am.batNen(); Am.bat(!Am.bat()); if (Am.bat()) Am.batNen(); dispatchEvent(new Event('ln-am')); }
  function chamDau(e) { if (e.target.closest && e.target.closest('.nut-am')) return; if (Am.bat()) Am.batNen(); }
  ['click', 'touchend', 'keydown'].forEach(function (k) { addEventListener(k, chamDau); });
  document.addEventListener('visibilitychange', function () { document.hidden ? Am.nghi() : Am.thuc(); });
  function nutAm() { var b = $('nut-am').cloneNode(true); b.removeAttribute('id'); b.onclick = doiAm; return b; }
  $('nut-am').onclick = doiAm; addEventListener('ln-am', veAm);
  function gio(ngayLap) { if (XEM && gio.khoa) return; var h = new Date().getHours() + new Date().getMinutes() / 60; Cay.datDem(h >= 18.25 || h < 5.5, ngayLap); Cay.datNgu(h >= 22 || h < 6); }

  $('nut-hoi').onclick = hoi; $('nut-tin').onclick = function () { if (cay && !dangDien) tin(); };
  document.querySelector('[data-mo=giup]').onclick = function () { giup(); };

  /* ---------- Bảng xem trước: thêm ?xem=1 vào địa chỉ. Chỉ đổi cây trên máy này ---------- */
  function bangXem() {
    var x = $('xem'); x.hidden = false; function n(t, f) { var b = el('button', '', t); b.type = 'button'; b.onclick = f; x.appendChild(b); }
    function luu() { Api.caySua(cay); Cay.dat(cay); viet(); }
    function nhieu(k, loai) { for (var i = 0; i < k; i++) LuatCay.gop(cay, loai); luu(); }
    function ngayToi(k) { LuatCay.sangNgay(cay, new Date(Date.parse(cay.ngay + 'T00:00:00Z') + k * 864e5).toISOString().slice(0, 10)); }
    function dien(loai) { if (dangDien) return; dangDien = true; if (loai !== 'tot') Cay.rung(); var ev = LuatCay.gop(cay, loai); Api.caySua(cay); Am.baNot(loai !== 'tot'); Cay.dien(ev, cay, function () { dangDien = false; viet(); }); }
    n('Xem trước ▾', function () { x.classList.toggle('gon'); }); x.className = 'xem gon'; n('1 lượt nhẹ hơn', function () { dien('tot'); }); n('1 lượt còn nặng', function () { dien('xau'); }); n('20 lượt nhẹ hơn', function () { nhieu(20, 'tot'); }); n('20 lượt còn nặng', function () { nhieu(20, 'xau'); });
    n('Diễn thu hoạch', function () { if (dangDien) return; cay.qua = '444300000000000000000000'; cay.haiNgay = 0; cay.so |= 1; var q = cay.qua; for (var i = 0; i < 400; i++) { var t = JSON.parse(JSON.stringify(cay)); t.so = LuatCay.MAC_DINH.luot_moi_bac_qua - 1; var ev = LuatCay.gop(t, 'tot'); if (ev.some(function (e) { return e.t === 'hai'; })) { Cay.dat(cay); cay = t; Api.caySua(cay); if (!dangDien) { dangDien = true; Cay.dien(ev, cay, function () { dangDien = false; viet(); }); } return; } } cay.qua = q; luu(); });
    n('Tới mốc kế', function () { if (cay.moc < 6) { var c0 = LuatCay.soCho(LuatCay.cap(cay.moc)); cay.hai = Api.mocs()[cay.moc]; cay.moc++; var c1 = LuatCay.soCho(LuatCay.cap(cay.moc)); cay.la = cay.la.slice(0, c0) + '3'.repeat(c1 - c0) + cay.la.slice(c1); luu(); } });
    n('Ngày / đêm', function () { gio.khoa = true; Cay.datDem(!Cay.laDem()); }); n('Qua 3 ngày', function () { ngayToi(3); luu(); }); n('Cây ban đầu', function () { cay = LuatCay.moi(cay.ngay); luu(); });
  }

  /* ---------- Bắt đầu ---------- */
  Am.bat(Api.doc('am', true)); Am.nhacNho(Api.doc('nho', false)); veAm(); if (Am.bat()) Am.taiNen();
  function tai() { return Api.layCay().then(function (r) { loi = r.loi || []; if (dangDien) return r; cay = r.cay; var than = Cay.dat(cay); viet(); return than.then(function () { return r; }); }); }
  Promise.all([Cay.khoiDong($('canh')), tai()]).then(function (a) {
    gio(true); $('cho').classList.add('xong'); setTimeout(function () { $('cho').remove(); }, 700); if (XEM) bangXem();
    baoTin(XEM ? '' : a[1].cu ? 'Chưa nối được với cây chung. Đây là hình cây lần cuối bạn thấy.' : !Api.chung ? 'Bản thử: cây này mới nằm trên máy bạn, chưa phải cây chung.' : Am.bat() && !Am.daKhoi() ? 'Chạm vào màn hình để nghe nhạc rừng' : '', 7);
    setInterval(function () { if (!document.hidden && !dangDien && man.hidden && Api.chung) tai(); gio(); }, C.LAM_MOI * 1000);
    // trang thử: thu/?tro=riu vào thẳng trò đốn củi
    if (/\/thu\//.test(location.pathname) && /[?&]tro=riu/.test(location.search)) { luot = { c: ND.camXuc[3] }; lam('donCui'); }
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () {});
})();
