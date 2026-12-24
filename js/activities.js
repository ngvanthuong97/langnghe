/* Lắng Nghe · các cách giải toả. Mỗi cách nhận khung (hop) và hàm xong(); trả về hàm dọn dẹp. */
var Cach = (function () {
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; }
  function nut(ch, f, phu) { var b = el('button', phu ? 'nut phu' : 'nut', ch); b.type = 'button'; b.onclick = f; return b; }
  function img(n, c, alt) { var i = el('img', c); i.src = 'assets/' + n + '.webp'; i.alt = alt || ''; return i; }
  function rung(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
  function bang(hop) {                      // canvas phủ khung, toạ độ CSS px
    var c = el('canvas', 'choi'), g = c.getContext('2d'), o = { c: c, g: g, w: 0, h: 0, song: true, t: 0 };
    hop.appendChild(c);
    function co() { var d = Math.min(2, devicePixelRatio || 1), r = c.getBoundingClientRect(); o.w = r.width; o.h = r.height; c.width = r.width * d; c.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); }
    co(); addEventListener('resize', co); var tr = performance.now();
    o.chay = function (f) { (function k(ts) { if (!o.song) return; requestAnimationFrame(k); if (document.hidden) { tr = ts; return; } var dt = Math.min(.05, Math.max(0, (ts - tr) / 1000)); tr = ts; o.t += dt; g.clearRect(0, 0, o.w, o.h); f(dt, o.t); })(tr); };
    o.dong = function () { o.song = false; removeEventListener('resize', co); };
    return o;
  }

  /* ---------- Thở: hít, hít thêm một nhịp, thở ra dài ---------- */
  function vongTho(hop, soVong, hinh, xong) {
    var khung = el('div', 'tho'), v = el('div', 'tho-vong'), im = hinh ? el('div', 'tho-hinh') : null, chu = el('p', 'tho-chu', 'Ngồi thoải mái nhé'), dem = el('p', 'nho', ''); chu.setAttribute('aria-live', 'polite');
    v.appendChild(el('i')); v.appendChild(el('i')); if (im) { im.append(img(hinh + '-vao', 'vao', 'Wisp đang cùng thở'), img(hinh + '-ra', 'ra')); v.appendChild(im); } khung.append(v, chu, dem); hop.appendChild(khung);
    var h = [], song = true, n = 0;
    function doi(f, s) { h.push(setTimeout(function () { if (song) f(); }, s * 1000)); }
    function ra(co) { if (im) im.classList.toggle('dang-ra', co); }
    function phong(k, s) { v.style.transition = 'transform ' + s + 's cubic-bezier(.4,0,.4,1)'; v.style.transform = 'scale(' + k + ')'; }
    function vong() {
      if (n >= soVong) { chu.textContent = 'Xong rồi, giỏi lắm'; dem.textContent = ''; Am.het(); return doi(xong, 1.8); }
      n++; dem.textContent = 'Nhịp ' + n + ' trên ' + soVong;
      chu.textContent = 'Hít vào bằng mũi'; ra(false); phong(1.34, 3); Am.tho(true, 3);
      doi(function () { chu.textContent = 'Hít thêm một chút'; phong(1.52, 1); Am.tho(true, 1); }, 3);
      doi(function () { chu.textContent = 'Thở ra thật dài'; ra(true); phong(.86, 6); Am.tho(false, 6); }, 4.2);
      doi(vong, 10.8);
    }
    phong(.86, .1); doi(vong, 2);
    return function () { song = false; h.forEach(clearTimeout); khung.remove(); };
  }
  function tho(hop, xong) {
    var don = null, chon = el('div', 'giua'); chon.append(img('wisp-tho-vao', 'hinh-lon', 'Wisp ngồi thở'), el('p', 'loi-dan', 'Bạn muốn thở cùng Wisp bao lâu?'), el('p', 'nho', 'Thấy chóng mặt thì cứ mở mắt và thở bình thường nhé.'));
    var d = el('div', 'hang'); [[1, 6], [2, 11], [3, 17]].forEach(function (p) { d.appendChild(nut(p[0] + ' phút', function () { Am.mo(); chon.remove(); don = vongTho(hop, p[1], 'wisp-tho', xong); }, p[0] !== 1)); }); chon.appendChild(d); hop.appendChild(chon);
    return function () { don && don(); };
  }

  /* ---------- Đốn củi ---------- */
  function donCui(hop, xong) {
    var b = bang(hop), g = b.g, nhac = el('p', 'chi-dan', 'Chạm vào khúc củi khô để bổ'), con = el('div', 'con-lai'), du = nut('Đủ rồi, mình nhóm lửa thôi', som, true); con.setAttribute('aria-hidden', 'true'); du.classList.add('du-roi'); du.hidden = true; if (window.LANGNGHE && window.LANGNGHE.riuTay) du.classList.add('len-tren'); hop.append(nhac, con, du); nhac.setAttribute('aria-live', 'polite');
    // số nhát mỗi khúc và thời gian chờ giữa hai nhát: nhịp chậm dần
    var KHUC = [[3, .1], [3, .1], [3, .22], [2, .6], [2, 1], [2, 1.6]], k = 0, nhat = 0, cho = 0, choMax = 1, riu = 0, dap = 0, manh = [], doi = [], bui = [], rungMan = 0, dong = 0, pha = 'bo', donLua = null, donTho = null, vaoMoi = 1, lua = [], doiBo = false;
    // bản thử: hai tay cầm rìu nhìn từ phía người chơi (ảnh Bin vẽ); chưa bật thì dùng rìu cũ
    var TAY = window.LANGNGHE && window.LANGNGHE.riuTay, tay = null, giu = 0;
    var bongTay = null, dau = null, bongDau = null;   // bóng của tay và rìu: dựng một lần ở cỡ nhỏ nên viền tự mềm
    var MOI = TAY && window.LANGNGHE.riuMoi, YG = TAY && window.LANGNGHE.riuMoi ? .72 : TAY ? .6 : .7, rm = null, bongRm = null;   // bản thử: chỉ cây rìu (ảnh Bin vẽ), không có tay
    if (MOI) { var anhMoi = new Image(); anhMoi.onload = function () { rm = anhMoi; bongRm = document.createElement('canvas'); bongRm.width = bongRm.height = 90; var q = bongRm.getContext('2d'); q.drawImage(anhMoi, 0, 0, 90, 90); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#04100a'; q.fillRect(0, 0, 90, 90); }; anhMoi.src = 'assets/riu-moi.webp'; }
    if (TAY) con.classList.add('tay');
    if (TAY && !MOI) { var anhTay = new Image(); anhTay.onload = function () { tay = anhTay; bongTay = document.createElement('canvas'); bongTay.width = 90; bongTay.height = 177; var q = bongTay.getContext('2d'); q.drawImage(anhTay, 0, 0, 90, 177); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#04100a'; q.fillRect(0, 0, 90, 177); };
      var anhDau = new Image(); anhDau.onload = function () { dau = anhDau; bongDau = document.createElement('canvas'); bongDau.width = bongDau.height = 40; var q = bongDau.getContext('2d'); q.drawImage(anhDau, 0, 0, 40, 40); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#04100a'; q.fillRect(0, 0, 40, 40); }; anhDau.src = 'assets/riu-dau.webp'; anhTay.src = 'assets/riu-tay.webp'; }
    // Tay + cán (ảnh 1440x2838, tính theo cỡ gốc) và đầu rìu (496x496) vẽ rời: lúc giơ lưỡi quay về phía khúc củi, lúc bổ lưỡi chúc xuống,
    // nhìn từ phía sau hơi lệch phải nên bề ngang lưỡi thu hẹp lại. Tay dưới là trục vung.
    function veTay(x) {
      var k = Math.min(Math.min(b.w, 520) / 1152 * .66, (b.h - 215) / 2120), tx = 560, ty = 2240, dinh = b.h * .6 - 112 + (vaoMoi < .9 ? 108 : 0);   // dinh: mặt trên khúc củi
      var pBo = b.h - 8, mx = 78 * k, my = 2036 * k, R = -.4, C = Math.cos(R), S = Math.sin(R);   // (mx, my): lỗ tra cán so với trục vung
      var sBo = (pBo - (dinh - 60) + mx * S) / (my * C), xBo = x - 16 - (mx * C + my * sBo * S), xGio = x + Math.min(b.w, 520) * .23, yGio = b.h - 46;
      var u = Math.max(0, riu), nhac_ = Math.max(0, -riu);   // nhac_: lấy đà, nhấc rìu lên trước khi bổ
      var cam = riu > .9;   // lưỡi đang cắm trong khúc củi
      var px = xGio + (xBo - xGio) * u, py = yGio + (pBo - yGio) * u, th = .1 + (R - .1) * u + nhac_ * .2, sy = 1 + (sBo - 1) * u + nhac_ * .25;
      var ex = px + mx * Math.cos(th) + my * sy * Math.sin(th), ey = py + mx * Math.sin(th) - my * sy * Math.cos(th);   // lỗ tra trên màn hình
      function ve(anh, dx, dy, mo) { g.save(); g.globalAlpha = mo; g.translate(px + dx, py + dy); g.rotate(th); g.scale(1, sy); g.drawImage(anh, -tx * k, -ty * k, 1440 * k, 2838 * k); g.restore(); }
      function veDau(anh, dx, dy, mo) { var v = u * u; g.save(); g.globalAlpha = mo; g.translate(ex + dx, ey + dy); g.scale(1 - .22 * v, 1); g.rotate(.1 + (-1.52 - .1) * v + nhac_ * .5); g.drawImage(anh, -373 * k, -160 * k, 496 * k, 496 * k); g.restore(); }
      g.save();
      if (cam) {   // khe lưỡi cắm: vệt tối ở mép lưỡi, hai bên dăm gỗ tươi bật lên
        g.lineCap = 'round'; g.strokeStyle = '#3a2413'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 40, dinh + 5); g.lineTo(x + 42, dinh + 5); g.stroke();
        g.fillStyle = '#f6dcab'; [[-40, -1], [42, 1]].forEach(function (p) { g.beginPath(); g.moveTo(x + p[0], dinh + 4); g.lineTo(x + p[0] + p[1] * 9, dinh - 7); g.lineTo(x + p[0] + p[1] * 3, dinh + 7); g.fill(); g.beginPath(); g.moveTo(x + p[0], dinh + 7); g.lineTo(x + p[0] + p[1] * 11, dinh + 8); g.lineTo(x + p[0] - p[1] * 5, dinh + 11); g.fill(); });
      }
      ve(bongTay, 16 - 8 * u, 16 - 8 * u, .3); ve(tay, 0, 0, 1);
      g.save(); if (cam) { g.beginPath(); g.rect(0, 0, b.w, b.h); g.rect(x - 80, dinh + 5, 160, 90); g.clip('evenodd'); }   // mép lưỡi lút vào mặt củi, cán vẫn nằm phía trước
      veDau(bongDau, 16 - 8 * u, 16 - 8 * u, cam ? 0 : .3); veDau(dau, 0, 0, 1); g.restore();
      g.restore();
    }
    // Rìu giơ chếch 45 độ bên phải khúc củi, chạm thì bổ vòng quanh chuôi xuống nằm ngang, lưỡi cắm mặt củi.
    // Ảnh 1152x1152: lỗ tra ở (475, 425), chuôi cách 730 về phía dưới phải (xoay -0.853 thì cán nằm ngang), mép lưỡi sâu 320 dưới lỗ tra.
    function veMoi(x) {
      var k = Math.min(Math.min(b.w, 520) / 390 * .2, b.h / 3400), L = 730 * k, ha = vaoMoi < .9 ? 108 : 0, dinh = b.h * YG - 112 + ha;
      var u = Math.max(0, riu), da_ = Math.max(0, -riu), cam = riu > .9;
      var r = Math.PI / 4 * (1 - u * u) + da_ * .9, px = x + L, py = dinh + 8 - 320 * k;   // chuôi đứng yên, đầu rìu đi theo cung tròn
      var ex = px - L * Math.cos(r), ey = py - L * Math.sin(r);
      function ve(anh, dx, dy, mo) { g.save(); g.globalAlpha = mo; g.translate(ex + dx, ey + dy); g.rotate(r - .853); g.drawImage(anh, -475 * k, -425 * k, 1152 * k, 1152 * k); g.restore(); }
      var mep = 48;
      g.save();
      if (cam) { g.lineCap = 'round'; g.strokeStyle = '#3a2413'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - mep, dinh + 1); g.lineTo(x + mep, dinh + 1); g.stroke(); }
      else ve(bongRm, 10, 14, .28);
      if (cam) { g.beginPath(); g.rect(0, 0, b.w, b.h); g.rect(x - 90, dinh + 2, 180, 90); g.clip('evenodd'); }   // mép lưỡi lút vào củi
      ve(rm, 0, 0, 1); g.restore();
      if (cam) { g.fillStyle = '#f6dcab'; [-1, 1].forEach(function (p) { var X = x + p * mep; g.beginPath(); g.moveTo(X, dinh + 1); g.lineTo(X + p * 11, dinh - 9); g.lineTo(X + p * 5, dinh + 4); g.fill(); g.beginPath(); g.moveTo(X, dinh + 4); g.lineTo(X + p * 14, dinh + 6); g.lineTo(X - p * 3, dinh + 9); g.fill(); }); }
    }
    function khucGo(x, y, w, h, nut) {
      var c = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); c.addColorStop(0, '#4c3322'); c.addColorStop(.6, '#8a6040'); c.addColorStop(1, '#b28558'); g.fillStyle = c;
      g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w / 2, y); g.ellipse(x, y, w / 2, w * .13, 0, 0, Math.PI); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,24,14,.45)'; g.lineWidth = 2; for (var i = 1; i < 6; i++) { var X = x - w / 2 + w * i / 6; g.beginPath(); g.moveTo(X, y - h + 4); g.quadraticCurveTo(X + (i % 2 ? 4 : -4), y - h / 2, X, y + 5); g.stroke(); }
      g.fillStyle = '#e3bd85'; g.beginPath(); g.ellipse(x, y - h, w / 2, w * .15, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(140,95,55,.65)'; g.lineWidth = 1.6; [.38, .26, .13].forEach(function (r) { g.beginPath(); g.ellipse(x, y - h, w * r, w * r * .3, 0, 0, 7); g.stroke(); });
      if (nut && MOI) { var r_ = w / 2 * Math.min(1, .4 + nut * .8), sau = h * Math.max(0, nut - .25) * .7;
        g.strokeStyle = '#3a2413'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 2 + nut * 5; g.beginPath(); g.moveTo(x - r_, y - h + 1); g.lineTo(x - r_ * .4, y - h - 1); g.lineTo(x + r_ * .3, y - h + 2); g.lineTo(x + r_, y - h); g.stroke();
        if (sau) { g.lineWidth = 2 + nut * 3; [-1, 1].forEach(function (p) { g.beginPath(); g.moveTo(x + p * r_, y - h); g.lineTo(x + p * (r_ - 5), y - h + sau * .5); g.lineTo(x + p * (r_ - 3), y - h + sau); g.stroke(); }); } return; }
      if (nut && TAY) { g.fillStyle = '#3a2413'; g.beginPath(); g.moveTo(x - 3 - nut * 9, y - h); g.lineTo(x + 3 + nut * 9, y - h); g.lineTo(x + 4, y - h + h * nut * .55); g.lineTo(x - 3, y - h + h * nut * .95); g.lineTo(x - 2, y - h + h * nut * .4); g.closePath(); g.fill(); }
      if (nut) { g.strokeStyle = '#4c2f1b'; g.lineWidth = 2 + nut * 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 3, y - h - w * .1); g.lineTo(x + 4, y - h + w * .12); g.lineTo(x - 2, y - h + h * nut * .75); g.stroke(); }
    }
    function nua(m) {
      g.save(); g.translate(m.x, m.y); g.rotate(m.a); var d = m.d, c = g.createLinearGradient(0, 0, d * 46, 0); c.addColorStop(0, '#f0cf9b'); c.addColorStop(.5, '#d9ab6e'); c.addColorStop(.52, '#7d5637'); c.addColorStop(1, '#4c3322'); g.fillStyle = c;
      g.beginPath(); g.moveTo(0, -56); g.lineTo(d * 44, -56); g.lineTo(d * 44, 52); g.lineTo(0, 58); g.closePath(); g.fill(); g.fillStyle = '#e8c48c'; g.beginPath(); g.ellipse(d * 22, -56, 22, 8, 0, 0, 7); g.fill(); g.restore();
    }
    function veRiu(x, y, a) {
      g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
      var c = g.createLinearGradient(0, -7, 0, 9); c.addColorStop(0, '#c98f56'); c.addColorStop(1, '#7e5230'); g.strokeStyle = c; g.lineWidth = 13; g.beginPath(); g.moveTo(10, 0); g.quadraticCurveTo(110, 12, 205, -4); g.stroke();
      var m = g.createLinearGradient(-30, 0, 30, 60); m.addColorStop(0, '#dfe6ea'); m.addColorStop(1, '#7f8d96'); g.fillStyle = m; g.beginPath(); g.moveTo(-15, -20); g.lineTo(24, -18); g.lineTo(26, 16); g.quadraticCurveTo(36, 44, 40, 58); g.quadraticCurveTo(2, 74, -36, 58); g.quadraticCurveTo(-22, 36, -15, 14); g.closePath(); g.fill();
      g.strokeStyle = '#fbfdff'; g.lineWidth = 3; g.beginPath(); g.moveTo(39, 58); g.quadraticCurveTo(2, 73, -35, 58); g.stroke(); g.fillStyle = '#b4432f'; g.fillRect(28, -9, 14, 19); g.restore();
    }
    function bo() {
      if (pha !== 'bo' || dap > 0) return;
      if (cho > 0 || vaoMoi < .9) { doiBo = cho < .6; if (!doiBo) nhac.textContent = 'Từ từ thôi, đợi vòng sáng khép rồi chạm nhé'; return; }   // chạm hơi sớm vẫn tính: rìu tự hạ khi vòng sáng khép
      dap = 1; doiBo = false; if (TAY) Am.vut();
    }
    function demKhuc() { con.replaceChildren.apply(con, KHUC.map(function (_, i) { return el('i', i < k ? 'xong' : i === k ? 'dang' : ''); })); }
    // chấm của khúc đang bổ đầy dần theo từng nhát
    function veCham(p) { var i = con.children[k]; if (i) i.style.background = 'linear-gradient(0deg, #e6bd85 ' + p * 100 + '%, transparent ' + p * 100 + '%)'; }
    function som() { if (pha !== 'bo') return; pha = 'nghi'; du.hidden = true; nhac.textContent = 'Vậy là đủ củi rồi. Mình nhóm lửa nhé'; setTimeout(function () { if (b.song) nhom(); }, 1200); }
    function trung() {
      nhat++; giu = TAY ? .3 : .09; if (TAY) veCham(nhat / KHUC[k][0]); var K = KHUC[k], nhe = K[1] > .4 ? .6 : 1; rungMan = 9 * nhe; Am.bo(nhe); rung(nhe > .7 ? 26 : 14); var x = b.w / 2, y = b.h * YG - 118;
      for (var i = 0; i < 9; i++) bui.push({ x: x, y: y, vx: (Math.random() - .5) * 420, vy: -120 - Math.random() * 300, t: .8, a: Math.random() * 6, s: 5 + Math.random() * 9 });
      choMax = Math.max(.12, K[1]); cho = K[1];
      if (nhat >= K[0]) {
        Am.nut(); rung(40); if (MOI) doi.push({ p: 0 }); else manh.push({ x: x - 4, y: b.h * YG - 60, vx: -210, vy: -190, a: 0, va: -3.2, d: -1 }, { x: x + 4, y: b.h * YG - 60, vx: 210, vy: -190, a: 0, va: 3.2, d: 1 });
        k++; nhat = 0; vaoMoi = TAY ? -1.3 : 0; dong++; doiBo = false; demKhuc(); if (k === 1) du.hidden = false;
        if (k === 3) nhac.textContent = TAY ? 'Không cần vội. Chờ vòng sáng khép lại rồi bổ' : 'Nào, chậm lại một chút. Chờ vòng sáng khép lại rồi bổ';
        if (k === 4) nhac.textContent = TAY ? 'Thở ra, mỗi nhát là một lần buông xuống' : 'Thở ra mỗi lần rìu hạ xuống';
        if (k >= KHUC.length) { pha = 'nghi'; du.hidden = true; nhac.textContent = 'Đủ củi rồi. Mình nhóm lửa nhé'; setTimeout(function () { if (b.song) nhom(); }, 1900); }
      }
    }
    function nhom() { pha = 'lua'; con.hidden = true; b.c.classList.add('nhuong'); nhac.textContent = 'Củi đã thành bếp lửa ấm'; donLua = Am.lua(); hop.appendChild(img('tibo-lua', 'ngoi-lua', 'Tibo ngồi bên bếp lửa')); setTimeout(function () { if (!b.song) return; nhac.textContent = ''; var o = el('div', 'tho-tren'); hop.appendChild(o); donTho = vongTho(o, 4, null, xong); }, 3200); }
    b.c.addEventListener('pointerdown', function (e) { e.preventDefault(); Am.mo(); bo(); }); demKhuc();
    b.chay(function (dt, t) {
      var x = b.w / 2, y = b.h * YG; if (cho > 0) cho -= dt; if (doiBo && cho <= 0 && vaoMoi >= .9) bo(); rungMan *= Math.pow(.001, dt); vaoMoi = Math.min(1, vaoMoi + dt * 2.6);
      g.save(); if (rungMan > .3) g.translate((Math.random() - .5) * rungMan, (Math.random() - .5) * rungMan);
      if (pha !== 'lua') {
        // đống củi đã bổ
        for (var i = 0; i < dong; i++) { var hx = TAY ? 30 + (i % 4) * 26 : b.w * .5 - 160 + (i % 4) * 26, hy = (TAY ? y - 30 : y + 118) - Math.floor(i / 4) * 24; g.fillStyle = '#6b4a30'; g.beginPath(); g.arc(hx, hy, 14, 0, 7); g.fill(); g.fillStyle = '#e3bd85'; g.beginPath(); g.arc(hx, hy, 11, 0, 7); g.fill(); g.strokeStyle = 'rgba(140,95,55,.6)'; g.beginPath(); g.arc(hx, hy, 6, 0, 7); g.stroke(); }
        if (TAY) { g.save(); g.translate(x, y + 82); g.scale(1, .26); var dat = g.createRadialGradient(0, 0, 40, 0, 0, 230); dat.addColorStop(0, 'rgba(92,66,40,.75)'); dat.addColorStop(.6, 'rgba(70,58,34,.45)'); dat.addColorStop(1, 'rgba(60,60,34,0)'); g.fillStyle = dat; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.fill(); g.restore();   // nền đất dưới thớt
          g.strokeStyle = 'rgba(120,150,80,.55)'; g.lineWidth = 2; for (var c_ = 0; c_ < 14; c_++) { var cx = x + (c_ % 2 ? 1 : -1) * (100 + c_ * 7), cy = y + 80 + (c_ * 13 % 22) - 8; g.beginPath(); g.moveTo(cx - 5, cy - 8); g.lineTo(cx, cy); g.lineTo(cx + 2, cy - 11); g.moveTo(cx, cy); g.lineTo(cx + 7, cy - 7); g.stroke(); } }
        g.fillStyle = 'rgba(8,18,10,.4)'; g.beginPath(); g.ellipse(x, y + 78, 118, 20, 0, 0, 7); g.fill(); khucGo(x, y + 70, 172, 70);
        if (pha === 'bo') { var hien = Math.max(0, vaoMoi), len = (1 - hien) * -60; g.globalAlpha = hien; khucGo(x, y + len, 92, 112, nhat / KHUC[k][0]); g.globalAlpha = 1;
          if (k === 0 && nhat === 0) { var hu = (t * .9) % 1; g.strokeStyle = 'rgba(255,226,150,' + (1 - hu) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 58, 50 + hu * 50, 0, 7); g.stroke(); }   // chỉ chỗ chạm cho nhát đầu
          if (KHUC[k][1] > .4) { var u = Math.max(0, cho / choMax), R = 74 + u * 90; g.strokeStyle = u > 0 ? 'rgba(255,226,150,.55)' : 'rgba(255,226,150,1)'; g.lineWidth = u > 0 ? 3 : 6; g.beginPath(); g.arc(x, y - 58, R, 0, 7); g.stroke(); } }
        doi = doi.filter(function (m) { m.p += dt * 1.1; var q = Math.min(1, m.p * 1.5), mo = Math.min(1, (1.15 - m.p) * 3); if (mo <= 0) return false;
        var X = x, Y = y;
        function nuaKhuc(truoc) { g.save(); g.globalAlpha = mo; g.translate(X + (truoc ? -96 : 92) * q, Y + (truoc ? 66 : -26) * q); g.rotate((truoc ? -1.05 : .8) * q); g.scale(1 + (truoc ? .08 : -.1) * q, 1 - q * .22);
          if (truoc) { khucGo(0, 0, 92, 112, 0); } else { var c = g.createLinearGradient(-46, 0, 46, 0); c.addColorStop(0, '#d9ab6e'); c.addColorStop(.5, '#f0cf9b'); c.addColorStop(1, '#d9ab6e'); g.fillStyle = c; g.fillRect(-46, -112, 92, 112); g.strokeStyle = 'rgba(140,95,55,.55)'; g.lineWidth = 2; [-24, -4, 18].forEach(function (z) { g.beginPath(); g.moveTo(z, -106); g.quadraticCurveTo(z + 7, -60, z, -6); g.stroke(); }); g.strokeStyle = '#4c3322'; g.lineWidth = 5; g.strokeRect(-46, -112, 92, 112); }
          g.restore(); }
        nuaKhuc(false); nuaKhuc(true); return true; });
        if (dap > 0) { var cu = dap; dap -= dt * (TAY ? 3.3 : 6.5); if (cu > .35 && dap <= .35) trung(); }
        giu -= dt; var lay = TAY && dap > .7; riu += ((lay ? -.3 : dap > .35 || giu > 0 ? 1 : 0) - riu) * Math.min(1, dt * (TAY ? (lay ? 20 : dap > .35 || giu > 0 ? 34 : 7) : 34)); if (pha === 'bo') TAY ? MOI ? rm && veMoi(x) : tay && dau && veTay(x) : veRiu(x + 8 + (1 - riu) * 46, y - 172 + riu * 6 - (1 - riu) * 84, (1 - riu) * -.95 + .08);
      } else {
        var n = b.h * .84; for (i = 0; i < 3; i++) { var q = g.createRadialGradient(x, n - 40, 10, x, n - 40, 260); q.addColorStop(0, 'rgba(255,170,70,' + (.2 + .04 * Math.sin(t * 7 + i)) + ')'); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = q; g.fillRect(0, n - 320, b.w, b.h); }
        [[-1, .5], [1, -.5], [0, .08]].forEach(function (z) { g.save(); g.translate(x + z[0] * 26, n); g.rotate(z[1]); g.fillStyle = '#5b3c26'; g.fillRect(-66, -10, 132, 20); g.fillStyle = '#e3bd85'; g.beginPath(); g.ellipse(66, 0, 5, 10, 0, 0, 7); g.fill(); g.restore(); });
        if (lua.length < 46) lua.push({ x: (Math.random() - .5) * 74, y: 0, v: 60 + Math.random() * 90, t: 1, s: 14 + Math.random() * 18 });
        g.globalCompositeOperation = 'lighter'; lua = lua.filter(function (f) { f.t -= dt * 1.05; f.y -= f.v * dt; f.x *= 1 - dt * .9; if (f.t <= 0) return false; var r = f.s * f.t; var q = g.createRadialGradient(x + f.x, n - 12 + f.y, 0, x + f.x, n - 12 + f.y, r); q.addColorStop(0, 'rgba(255,' + Math.round(110 + 120 * f.t) + ',60,.75)'); q.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = q; g.beginPath(); g.arc(x + f.x, n - 12 + f.y, r, 0, 7); g.fill(); return true; }); g.globalCompositeOperation = 'source-over';
      }
      manh = manh.filter(function (m) { m.vy += 900 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.va * dt; nua(m); return m.y < b.h + 120; });
      bui = bui.filter(function (p) { p.t -= dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.t * 6); g.globalAlpha = Math.max(0, p.t); g.fillStyle = '#ecc991'; g.fillRect(-p.s / 2, -2, p.s, 4); g.restore(); return p.t > 0; });
      g.restore();
    });
    return function () { b.dong(); donLua && donLua(); donTho && donTho(); };
  }

  /* ---------- Trống Nấm ---------- */
  function trong(hop, xong) {
    var nhac = el('p', 'chi-dan', 'Gõ thỏa thích đi, mạnh bao nhiêu cũng được'), luoi = el('div', 'nam-luoi'), h = [], song = true, nams = []; nhac.setAttribute('aria-live', 'polite');
    [1, 2, 3, 4].forEach(function (so, i) {
      var b = el('button', 'nam'); b.type = 'button'; b.setAttribute('aria-label', 'Trống nấm ' + (i + 1));
      b.appendChild(img('trong-' + so + '-cau'));
      ['diu', 'nghich'].forEach(function (m) { new Image().src = 'assets/trong-' + so + '-' + m + '.webp'; });
      b.onpointerdown = function (e) { e.preventDefault(); danh(i); }; b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); danh(i); } }; luoi.appendChild(b); nams.push(b);
    });
    hop.append(nhac, luoi);
    // nấm cáu kỉnh lúc đầu, dịu lại khi vào nhịp, rồi tinh nghịch khi nhịp chậm
    function mat(i, m) { nams[i].firstChild.src = 'assets/trong-' + (i + 1) + '-' + m + '.webp'; }
    function caNhom(m) { nams.forEach(function (x, i) { mat(i, m); }); }
    function danh(i) { Am.trong(i); rung(18); nams[i].classList.remove('go'); void nams[i].offsetWidth; nams[i].classList.add('go'); }
    function hen(f, s) { h.push(setTimeout(function () { if (song) f(); }, s * 1000)); }
    hen(function () {
      nhac.textContent = 'Giờ gõ theo cây nấm đang sáng nhé'; caNhom('diu'); var n = 0, tong = 26;
      (function tiep() { if (n >= tong) { nhac.textContent = 'Nghe tim mình đập chậm lại'; caNhom('nghich'); return hen(xong, 3.2); }
        var i = [0, 2, 1, 3][n % 4], nhip = .62 + 1.5 * Math.pow(n / tong, 1.3); nams.forEach(function (x) { x.classList.remove('sang'); }); nams[i].classList.add('sang'); if (n >= 16) mat(i, 'nghich'); if (n === 16) nhac.textContent = 'Chậm thôi, gõ nhẹ dần'; n++; hen(tiep, nhip); })();
    }, 18);
    return function () { song = false; h.forEach(clearTimeout); };
  }

  /* ---------- Nhạc rừng ---------- */
  function nhac(hop, xong) {
    var w = el('div', 'giua'), im = img('wisp-ngu', 'hinh-lon tho-nhe', 'Wisp đang ngủ'), ds = el('div', 'bai'), ghi = el('p', 'nho', 'Không có tiếng? Tắt chế độ im lặng và tăng âm lượng.');
    var dangId = null, tieng = nut('Bật tiếng để nghe', function () { Am.bat(true); dispatchEvent(new Event('ln-am')); }), to = el('div', 'to-nho'); to.setAttribute('role', 'group'); to.setAttribute('aria-label', 'Độ to của nhạc');
    Object.keys(Am.BAI).forEach(function (id) { var b = el('button', 'bai-nut'); b.type = 'button'; b.append(el('b', '', Am.BAI[id].ten), el('span', '', Am.BAI[id].mota), el('em', '')); b.onclick = function () { chon(id); }; b.dataset.id = id; ds.appendChild(b); });
    [['Nhỏ', true], ['Vừa', false]].forEach(function (x) { var b = el('button', '', x[0]); b.type = 'button'; b.onclick = function () { Am.nhacNho(x[1]); Api.ghi('nho', x[1]); ve(); }; b.dataset.nho = x[1]; to.appendChild(b); });
    function chon(id) { if (dangId === id) { Am.dungNhac(); dangId = null; } else { Am.choiNhac(id); dangId = id; } ve(); }   // chạm lại bài đang phát là tạm dừng
    function ve() {
      tieng.hidden = Am.bat();                 // đã tắt tiếng thì giữ im lặng, chỉ người dùng mới bật lại
      ds.querySelectorAll('button').forEach(function (b) { var d = b.dataset.id === dangId; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); b.lastChild.textContent = !d ? 'Chạm để nghe' : Am.bat() ? 'Chạm để tạm dừng' : 'Đang tắt tiếng'; });
      to.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.nho === 'true') === Am.nhacNho()); });
    }
    addEventListener('ln-am', ve); w.append(im, tieng, ds, to, ghi, nut('Mình nghe xong rồi', xong)); hop.appendChild(w); chon('rung');
    return function () { removeEventListener('ln-am', ve); Am.dungNhac(); };
  }

  /* ---------- Viết rồi thả lá ---------- */
  // Con suối nhìn xiên từ bờ. z = 0 là sát chân mình, z = 1 là khuất xa trong rừng.
  function canhSuoi(troi, chu) {
    var b = bang(troi), g = b.g, rung = new Image(); rung.src = 'assets/rung.webp';
    var sd = 7; function r() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    function lerp(a, c, t) { return a + (c - a) * t; }
    function cao() { return b.h * .43; }
    function Y(z) { return cao() + (b.h * 1.06 - cao()) * Math.pow(1 - z, 1.7); }
    // suối chảy chéo: gần và rộng ở góc trái dưới, xa dần về góc phải trên
    function giua(z) { return b.w * (.08 + .82 * (1 - Math.pow(1 - z, 1.7)) + Math.sin(z * 6.28) * .07 * (1 - z)); }
    function nua(z) { return lerp(b.w * .6, b.w * .035, Math.pow(z, .6)); }
    var gon = [], da = [], co = [], lap = [], vong = [], i;
    for (i = 0; i < 230; i++) gon.push({ z: r(), x: r() * 2 - 1, d: .05 + r() * .13, p: r() * 6.28, s: r() < .7 });
    for (i = 0; i < 12; i++) da.push({ z: Math.pow(r(), 1.2) * .93, b: i % 2 ? 1 : -1, lech: r() * .14 - .03, to: .5 + r(), mau: (r() * 3) | 0 });
    for (i = 0; i < 260; i++) co.push({ z: r() * .95, b: i % 2 ? 1 : -1, lech: -.05 + r() * .4, h: .5 + r(), p: r() * 6, hoa: r() < .08 });
    for (i = 0; i < 40; i++) lap.push({ z: .12 + r() * .8, x: r() * 1.6 - .8, p: r() * 6.28, v: 1.5 + r() * 2.5 });
    var cum = [], ca = [], con = [];
    for (i = 0; i < 16; i++) cum.push({ z: i / 16 * .85 + r() * .04, b: i % 2 ? 1 : -1, lech: .12 + r() * .35, mau: ['#f7a8bd', '#fff6dc', '#ffd257', '#c9a8f0', '#ff9a76'][(r() * 5) | 0], n: 5 + (r() * 5 | 0), p: r() * 6 });
    for (i = 0; i < 2; i++) ca.push({ z: .38 + i * .2, x: i ? .4 : -.4, p: r() * 6.28, v: .35 + r() * .35, mau: ['#f08a3c', '#f4f0e6', '#e8623a', '#f2b23e'][i % 4] });
    [['buom', .2, .6, '#ffb347'], ['chuon', .86, .54, '#5fd0d8']].forEach(function (c) { con.push({ loai: c[0], x: c[1], y: c[2], mau: c[3], p: r() * 6.28 }); });
    cum.sort(function (a, c) { return c.z - a.z; });
    function veCa(o, t) {
      var z = o.z + Math.sin(t * o.v * .5 + o.p) * .05, x = giua(z) + (o.x + Math.sin(t * o.v + o.p) * .25) * nua(z), y = Y(z), s = (1 - z * .82) * b.w / 390;
      var dz = .03, huong = Math.atan2(Y(z + dz) - y, giua(z + dz) - giua(z)); if (Math.cos(t * o.v * .5 + o.p) < 0) huong += Math.PI;
      var vay = Math.sin(t * 7 * o.v + o.p) * 6;
      g.save(); g.translate(x, y); g.rotate(huong); g.scale(s, s * .8);
      g.fillStyle = 'rgba(6,34,38,.3)'; g.beginPath(); g.ellipse(2, 16, 24, 7, 0, 0, 7); g.fill();
      g.globalAlpha = .55; g.fillStyle = o.mau;
      g.beginPath(); g.moveTo(27, 0); g.quadraticCurveTo(10, -13, -16, -3); g.lineTo(-33, -11 + vay); g.quadraticCurveTo(-27, vay * .7, -33, 11 + vay); g.lineTo(-16, 3); g.quadraticCurveTo(10, 13, 27, 0); g.fill();
      g.beginPath(); g.moveTo(6, -7); g.lineTo(-4, -18); g.lineTo(-6, -6); g.moveTo(6, 7); g.lineTo(-4, 18); g.lineTo(-6, 6); g.fill();
      g.fillStyle = o.mau === '#f4f0e6' ? '#e8623a' : 'rgba(255,245,220,.75)'; g.beginPath(); g.ellipse(2, 0, 9, 4, 0, 0, 7); g.fill();
      g.fillStyle = '#23302c'; g.beginPath(); g.arc(19, -3.5, 1.8, 0, 7); g.arc(19, 3.5, 1.8, 0, 7); g.fill(); g.restore();
    }
    function veCum(o, t) {
      var x = mep(o.z, 1.12 + o.lech, o.b), y = Y(o.z), s = (1 - o.z * .84) * b.w / 390;
      g.globalAlpha = Math.min(1, (1 - o.z) * 2.2);
      for (var i = 0; i < o.n; i++) { var hx = x + Math.cos(i * 2.4 + o.p) * (6 + i * 3.4) * s, hy = y + Math.sin(i * 2.4 + o.p) * (3 + i) * s, cy = (13 + (i * 7) % 12) * s, lay = Math.sin(t * 1.4 + o.p + i) * 2 * s, R = 5.2 * s;
        g.strokeStyle = '#4f7d34'; g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx, hy - cy * .6, hx + lay, hy - cy); g.stroke();
        g.fillStyle = o.mau; for (var k = 0; k < 5; k++) { var a = k * 1.2566 + i; g.beginPath(); g.ellipse(hx + lay + Math.cos(a) * R * .8, hy - cy + Math.sin(a) * R * .55, R * .75, R * .52, a, 0, 7); g.fill(); }
        g.fillStyle = '#f2a81d'; g.beginPath(); g.arc(hx + lay, hy - cy, R * .42, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    function veCon(o, t) {
      var s = b.w / 390;
      if (o.loai === 'buom') {
        var x = (o.x + Math.sin(t * .37 + o.p) * .14 + Math.sin(t * .9 + o.p * 2) * .04) * b.w, y = (o.y + Math.sin(t * .53 + o.p) * .06 + Math.sin(t * 2.3 + o.p) * .008) * b.h, mo = .25 + .75 * Math.abs(Math.sin(t * 9 + o.p));
        g.save(); g.translate(x, y); g.rotate(Math.cos(t * .37 + o.p) * .35); g.scale(s, s);
        [-1, 1].forEach(function (k) { g.save(); g.scale(k * mo, 1); g.fillStyle = o.mau; g.strokeStyle = 'rgba(70,45,30,.65)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(1, -2); g.bezierCurveTo(8, -20, 25, -16, 17, -2); g.bezierCurveTo(14, 1, 6, 1, 1, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(1, 1); g.bezierCurveTo(18, 0, 17, 17, 7, 13); g.quadraticCurveTo(2, 9, 1, 1); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(14, -7, 2.4, 0, 7); g.fill(); g.restore(); });
        g.strokeStyle = '#4a3222'; g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -5); g.lineTo(0, 9); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(0, -5); g.lineTo(-5, -13); g.moveTo(0, -5); g.lineTo(5, -13); g.stroke(); g.restore();
      } else {
        var n = t * .45 + o.p, nhay = Math.floor(n) + Math.min(1, (n % 1) * 3);   // đứng một chỗ rồi vụt sang chỗ khác
        var cx = (o.x + Math.sin(nhay * 2.7 + o.p) * .2) * b.w, cy = (o.y + Math.cos(nhay * 1.9 + o.p) * .07) * b.h + Math.sin(t * 6) * 1.5, huong = Math.cos(nhay * 2.7 + o.p) < 0 ? -1 : 1, dap = Math.sin(t * 38) * .16;
        g.save(); g.translate(cx, cy); g.scale(huong * s, s); g.rotate(-.12);
        g.fillStyle = 'rgba(230,250,255,.62)'; g.strokeStyle = 'rgba(90,140,150,.6)'; g.lineWidth = .7;
        [[-1.9, 0], [-1.25, 3], [1.9, 0], [1.25, 3]].forEach(function (c) { g.save(); g.translate(c[1], 0); g.rotate(c[0] + dap); g.beginPath(); g.ellipse(12, 0, 13, 3.6, 0, 0, 7); g.fill(); g.stroke(); g.restore(); });
        g.strokeStyle = o.mau; g.lineCap = 'round'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(8, 0); g.lineTo(-22, 2); g.stroke(); g.fillStyle = o.mau; g.beginPath(); g.arc(9, -.5, 4, 0, 7); g.fill(); g.fillStyle = '#24343a'; g.beginPath(); g.arc(11, -2, 1.7, 0, 7); g.fill(); g.restore();
      }
    }
    da.sort(function (a, c) { return c.z - a.z; }); co.sort(function (a, c) { return c.z - a.z; });
    function mep(z, k, s) { return giua(z) + s * nua(z) * (k + (Math.sin(z * 41 + s * 2) * .05 + Math.sin(z * 97 + s) * .03) * (k > 1 ? 1.6 : 1)); }
    function bo(k) {                        // đường viền lòng suối lồi lõm tự nhiên, k > 1 là mép rộng hơn
      g.beginPath(); var i, z; for (i = 0; i <= 80; i++) { z = i / 80; g[i ? 'lineTo' : 'moveTo'](mep(z, k, -1), Y(z)); } for (i = 80; i >= 0; i--) { z = i / 80; g.lineTo(mep(z, k, 1), Y(z)); } g.closePath();
    }
    // vài kiểu đá vẽ sẵn: hình không đều, mặt sáng tối, lốm đốm, rêu, chân đá ướt
    var mauDa = [0, 1, 2, 3, 4].map(function (kieu) {
      var cv = document.createElement('canvas'); cv.width = 200; cv.height = 150; var c = cv.getContext('2d'), n = 8 + (r() * 4 | 0), d = [], i;
      for (i = 0; i < n; i++) { var a = i / n * 6.283, R = .72 + r() * .28; d.push([100 + Math.cos(a) * 92 * R, 86 + Math.sin(a) * (Math.sin(a) > 0 ? 44 : 74) * R]); }
      function hinh() { c.beginPath(); c.moveTo((d[n - 1][0] + d[0][0]) / 2, (d[n - 1][1] + d[0][1]) / 2); d.forEach(function (p, i) { var q = d[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] * .62 + q[0] * .38 + (p[0] + q[0]) / 2) / 2, (p[1] * .62 + q[1] * .38 + (p[1] + q[1]) / 2) / 2); c.lineTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); c.closePath(); }
      var m = c.createLinearGradient(50, 10, 140, 140), mau = [['#c9c2ad', '#8d8874', '#4a493d'], ['#b9b7a6', '#7d8070', '#40473a'], ['#cbb99a', '#94836a', '#544a3a'], ['#b4b9b0', '#767f79', '#3c4744'], ['#c4bca6', '#857d66', '#484232']][kieu];
      m.addColorStop(0, mau[0]); m.addColorStop(.45, mau[1]); m.addColorStop(1, mau[2]); hinh(); c.fillStyle = m; c.fill(); c.save(); hinh(); c.clip();
      for (i = 0; i < 4; i++) { c.fillStyle = i % 2 ? 'rgba(255,250,225,.16)' : 'rgba(30,30,20,.17)'; c.beginPath(); var x = 30 + r() * 140, y = 25 + r() * 90; c.moveTo(x, y); c.lineTo(x + 20 + r() * 60, y - 10 + r() * 30); c.lineTo(x - 10 + r() * 50, y + 25 + r() * 35); c.fill(); }   // mặt đá gãy
      for (i = 0; i < 420; i++) { c.fillStyle = r() < .5 ? 'rgba(255,250,230,.22)' : 'rgba(25,28,15,.24)'; c.fillRect(r() * 200, r() * 150, 1 + r() * 2.5, 1 + r() * 2.5); }
      for (i = 0; i < 190; i++) { c.fillStyle = ['rgba(96,128,44,.55)', 'rgba(140,164,62,.5)', 'rgba(70,102,36,.5)'][i % 3]; c.beginPath(); c.arc(55 + r() * 90 + (kieu - 2) * 12, 14 + Math.pow(r(), 2) * 50, 1 + r() * 4.5, 0, 7); c.fill(); }
      var uot = c.createLinearGradient(0, 92, 0, 135); uot.addColorStop(0, 'rgba(14,34,30,0)'); uot.addColorStop(1, 'rgba(14,34,30,.7)'); c.fillStyle = uot; c.fillRect(0, 92, 200, 58); c.restore();
      return cv;
    });
    // chiếc lá, vẽ sẵn một lần
    var la = document.createElement('canvas'); la.width = 640; la.height = 420;
    (function () {
      var c = la.getContext('2d'); c.translate(320, 210);
      function hinh() { c.beginPath(); c.moveTo(-250, 8); c.bezierCurveTo(-170, -150, 70, -190, 268, -6); c.bezierCurveTo(90, 180, -160, 160, -250, 8); c.closePath(); }
      var m = c.createLinearGradient(-200, -150, 160, 160); m.addColorStop(0, '#b9d86a'); m.addColorStop(.45, '#7fae45'); m.addColorStop(1, '#46762f'); hinh(); c.fillStyle = m; c.fill();
      c.save(); hinh(); c.clip();
      c.fillStyle = 'rgba(30,60,20,.18)'; c.beginPath(); c.moveTo(-250, 8); c.quadraticCurveTo(0, -14, 268, -6); c.lineTo(268, 200); c.lineTo(-250, 200); c.fill();
      for (var i = 0; i < 260; i++) { c.fillStyle = r() < .5 ? 'rgba(255,255,200,.10)' : 'rgba(30,60,10,.10)'; c.beginPath(); c.arc(r() * 520 - 260, r() * 320 - 160, r() * 7 + 1, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(226,240,160,.75)'; c.lineCap = 'round';
      for (i = 0; i < 6; i++) { var x = -175 + i * 68; [-1, 1].forEach(function (s) { c.lineWidth = 4 - i * .4; c.beginPath(); c.moveTo(x, -3); c.quadraticCurveTo(x + 36, s * 34, x + 90, s * (108 - i * 11)); c.stroke(); }); }
      var sang = c.createRadialGradient(-60, -90, 10, -60, -90, 220); sang.addColorStop(0, 'rgba(255,255,225,.45)'); sang.addColorStop(1, 'rgba(255,255,225,0)'); c.fillStyle = sang; c.fillRect(-270, -200, 540, 400); c.restore();
      c.strokeStyle = '#d9e79a'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-312, 30); c.quadraticCurveTo(-270, 6, -238, 6); c.quadraticCurveTo(0, -20, 240, -8); c.stroke();
      c.strokeStyle = 'rgba(40,70,25,.55)'; c.lineWidth = 3; hinh(); c.stroke();
    })();
    var dong = [], tu = (chu || '…').split(/\s+/), t0 = '';
    var c2 = la.getContext('2d'); c2.font = 'italic 500 30px "Lora",serif';
    tu.forEach(function (x) { var t = t0 ? t0 + ' ' + x : x; if (c2.measureText(t).width > 330 && t0) { dong.push(t0); t0 = x; } else t0 = t; }); if (t0) dong.push(t0);
    if (dong.length > 4) { dong.length = 4; dong[3] += '…'; }

    function nen(t) {
      var H = cao(), w = b.w, h = b.h; g.fillStyle = '#8fb56a'; g.fillRect(0, 0, w, h);
      // cả ảnh rừng vẽ một lần cùng một tỉ lệ, bãi cỏ (từ 67% ảnh trở xuống) bắt đầu đúng chỗ cuối suối nên không có vệt cắt
      if (rung.complete && rung.width) { var k = Math.max((h - H) / (rung.height * .33), H / (rung.height * .67), w / rung.width); g.drawImage(rung, (w - rung.width * k) / 2, H - rung.height * .67 * k, rung.width * k, rung.height * k); }
      function mau(a, c, d) { var q = g.createLinearGradient(0, H, 0, H + (h - H) * .22); q.addColorStop(0, 'rgba(' + a + ',0)'); q.addColorStop(1, 'rgba(' + a + ',' + c + ')'); return q; }   // xa thì mờ dần vào rừng
      // bờ đất ẩm rồi tới mặt nước
      bo(1.2); g.fillStyle = mau('70,92,36', .28); g.fill(); bo(1.11); g.fillStyle = mau('98,86,48', .5); g.fill(); bo(1.04); g.fillStyle = mau('50,56,32', .8); g.fill();
      var n = g.createLinearGradient(0, H, 0, h); n.addColorStop(0, 'rgba(198,232,222,0)'); n.addColorStop(.14, 'rgba(150,204,192,.95)'); n.addColorStop(.45, '#4f9092'); n.addColorStop(1, '#24565c'); bo(1); g.fillStyle = n; g.fill();
      g.save(); bo(1); g.clip();
      if (rung.complete && rung.width) {    // bóng rừng soi xuống nước, lay theo sóng
        var sh = rung.height * .3, k2 = w * 1.2 / rung.width, cd = (h - H) * .7, buoc = 6;
        for (var y = 0; y < cd; y += buoc) { var f = y / cd; g.globalAlpha = .34 * (1 - f); g.drawImage(rung, 0, rung.height * .66 - (f + buoc / cd) * sh, rung.width, buoc / cd * sh, -w * .1 + Math.sin(y * .13 + t * 2.1) * (1 + f * 7), H + y, rung.width * k2, buoc + 1); }
        g.globalAlpha = 1;
      }
      // mép nước tối hơn cho thấy độ sâu
      [-1, 1].forEach(function (s) { g.beginPath(); for (var i = 0; i <= 30; i++) { var z = i / 30; g[i ? 'lineTo' : 'moveTo'](giua(z) + s * nua(z) * .97, Y(z)); } g.strokeStyle = mau('10,36,32', .35); g.lineWidth = 26; g.stroke(); g.lineWidth = 9; g.stroke(); });
      ca.forEach(function (o) { veCa(o, t); });
      g.lineCap = 'round';
      gon.forEach(function (o) { var z = (o.z + t * o.d * .35) % 1, hw = nua(z), x = giua(z) + o.x * hw, y = Y(z), dai = hw * (.05 + o.d * .7), dx = giua(z + .02) - giua(z), dy = Y(z + .02) - Y(z), dd = Math.hypot(dx, dy) || 1, ux = dx / dd * dai, uy = dy / dd * dai, a = (.14 + .2 * Math.sin(t * 2 + o.p)) * Math.sin(z * Math.PI); if (a <= 0) return;
        g.strokeStyle = o.s ? 'rgba(235,255,250,' + a + ')' : 'rgba(6,40,44,' + a * 1.3 + ')'; g.lineWidth = .8 + (1 - z) * 2.2; g.beginPath(); g.moveTo(x - ux, y - uy); g.quadraticCurveTo(x - uy * .12, y + ux * .12 * (o.s ? 1 : -1), x + ux, y + uy + Math.sin(t * 3 + o.p) * 1.5); g.stroke(); });
      lap.forEach(function (o) { var a = Math.pow(Math.max(0, Math.sin(t * o.v + o.p)), 8); if (a < .05) return; var x = giua(o.z) + o.x * nua(o.z), y = Y(o.z), R = 2 + (1 - o.z) * 5; g.strokeStyle = 'rgba(255,255,235,' + a + ')'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - R, y); g.lineTo(x + R, y); g.moveTo(x, y - R * .6); g.lineTo(x, y + R * .6); g.stroke(); });
      g.restore();
      co.forEach(function (o) { g.globalAlpha = Math.min(1, (1 - o.z) * 2.2); var hw = nua(o.z), x = giua(o.z) + o.b * hw * (1.04 + o.lech), y = Y(o.z), s = (1 - o.z * .85), cy = 30 * o.h * s, lay = Math.sin(t * 1.3 + o.p) * 4 * s;
        g.strokeStyle = ['#4f7d34', '#6c9a40', '#86ad4c'][(o.p | 0) % 3]; g.lineWidth = 1 + 2.4 * s; [-.45, 0, .5].forEach(function (l) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * cy * .4, y - cy * .7, x + l * cy + lay, y - cy * (1 - Math.abs(l) * .35)); g.stroke(); });
        if (o.hoa) { g.fillStyle = (o.p | 0) % 2 ? '#fff4d6' : '#f6c1c8'; g.beginPath(); g.arc(x + lay, y - cy, 2 + 3.5 * s, 0, 7); g.fill(); } });
      da.forEach(function (o) { var x = mep(o.z, 1.01 + o.lech, o.b), y = Y(o.z), R = (5 + 13 * o.to * o.to) * (1 - o.z * .86), a = Math.min(1, (1 - o.z) * 2.2);
        g.globalAlpha = a; g.fillStyle = 'rgba(18,30,14,.34)'; g.beginPath(); g.ellipse(x + R * .2, y + R * .3, R * 1.2, R * .42, 0, 0, 7); g.fill();   // bóng đổ
        g.drawImage(mauDa[(o.mau + (o.to * 7 | 0)) % 5], x - R, y - R * .98, R * 2, R * 1.5);
        if (o.lech < .03) { g.strokeStyle = 'rgba(235,255,250,' + (.25 + .14 * Math.sin(t * 3 + o.to * 9)) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y + R * .27, R * 1.02, R * .24, 0, .1, 3.04); g.stroke(); }
        else { g.strokeStyle = 'rgba(96,126,48,.9)'; g.lineWidth = 1 + 1.4 * (1 - o.z); for (var i = 0; i < 6; i++) { var gx = x - R + i * R * .4; g.beginPath(); g.moveTo(gx, y + R * .42); g.quadraticCurveTo(gx + (i % 3 - 1) * R * .14, y + R * .1, gx + (i % 3 - 1) * R * .32, y - R * (.02 + (i % 2) * .2)); g.stroke(); } } });   // cỏ lấn chân đá
      g.globalAlpha = 1;
      cum.forEach(function (o) { veCum(o, t); });
    }
    var tha = 0, tiep = 0, yen = false, loiNhac;
    b.chay(function (dt, t) {
      nen(t); tha += dt; loiNhac = loiNhac || troi.querySelector('.chi-dan');
      // lá trôi chậm lúc đầu rồi nhanh dần: tính theo chỗ đi được trên màn hình (bù phần xa bị thu ngắn), không theo độ sâu
      var roi = Math.min(1, tha / .9), di = Math.min(1, Math.max(0, tha - 1.2) / 10), q = .1 * di + .9 * Math.pow(di, 2.6), xa = Math.pow(.87, 1.7), z = 1 - Math.pow(xa - (xa - Math.pow(.07, 1.7)) * q, 1 / 1.7);
      var x = giua(z) + Math.sin(tha * .7) * nua(z) * .16, y = Y(z) + Math.sin(tha * 2.1) * 2.5 * (1 - z), co2 = Math.min(1.15, nua(z) / (b.w * .5)) * b.w / 640 * .82;
      tiep -= dt; if (roi >= 1 && di < 1 && tiep <= 0) { vong.push({ x: x, y: y, t: 0, k: co2 }); tiep = vong.length < 2 ? .35 : 1.5; }
      vong = vong.filter(function (v) { v.t += dt; var p = v.t / 2.6; if (p >= 1) return false; g.strokeStyle = 'rgba(235,255,250,' + .55 * (1 - p) + ')'; g.lineWidth = 2.5 * (1 - p) + .5; g.beginPath(); g.ellipse(v.x, v.y, (170 + 260 * p) * v.k, (58 + 100 * p) * v.k, 0, 0, 7); g.stroke(); return true; });
      var nhac = (1 - roi) * (1 - roi) * b.h * .16, quay = Math.sin(tha * .55) * .24 - .55 + (1 - roi) * .7, mo = 1 - Math.max(0, di - .9) / .1;
      if (di >= 1 && !yen) { yen = true; if (loiNhac) loiNhac.textContent = 'Thở ra một hơi. Điều đó đã trôi đi rồi.'; }   // để mặt nước yên vài giây cho cảm xúc lắng lại
      g.save(); g.globalAlpha = Math.max(0, mo) * .4; g.fillStyle = '#062a2c'; g.beginPath(); g.ellipse(x + 8 * co2, y + 26 * co2, 255 * co2, 82 * co2, quay * .6, 0, 7); g.fill(); g.restore();
      g.save(); g.globalAlpha = Math.max(0, mo) * Math.min(1, tha / .25); g.translate(x, y - nhac); g.scale(co2, co2 * .66); g.rotate(quay); g.drawImage(la, -320, -210);
      var ro = 1 - Math.max(0, tha - 5) / 3.5; if (ro > 0) { g.globalAlpha *= ro; g.fillStyle = '#1c3a14'; g.font = 'italic 500 30px "Lora",serif'; g.textAlign = 'center'; dong.forEach(function (d, i) { g.fillText(d, 0, (i - (dong.length - 1) / 2) * 38 - 4); }); }
      g.restore();
      con.forEach(function (o) { veCon(o, t); });
    });
    return b;
  }
  function thaLa(hop, xong, loi, giup) {
    var w = el('div', 'giua viet'), ta = el('textarea'), h = [], canh = null; ta.placeholder = 'Điều đang nặng trong lòng mình là…'; ta.maxLength = 400; ta.rows = 5; ta.setAttribute('aria-label', 'Điều bạn muốn thả đi');
    var n = nut('Thả xuống suối', tha), canGiup = el('p', 'nho can-giup', 'Nếu bạn đang muốn làm đau mình, đừng ở một mình với điều đó. '), g2 = el('button', '', 'Mình cần người giúp'); g2.type = 'button'; g2.onclick = giup; canGiup.appendChild(g2); w.append(el('p', 'loi-dan', 'Viết ra điều đang nặng lòng. Không cần hay, không cần đúng.'), el('p', 'nho', 'Chỉ viết điều bạn thấy an toàn khi viết ra, không ghi tên hay thông tin riêng.'), ta, el('p', 'nho', 'Chỉ mình bạn thấy. Thả lá xong, chữ sẽ biến mất.'), n, canGiup); hop.appendChild(w); Am.mo(); Am.choiNhac('suoi', .55);
    function tha() {
      var chu = ta.value.trim(); ta.value = ''; ta.blur(); w.remove();
      var s = el('div', 'suoi'); hop.appendChild(s); canh = canhSuoi(s, chu); s.appendChild(el('p', 'chi-dan', 'Nhìn chiếc lá trôi đi. Không cần đuổi theo nó.'));
      var x = nut('Xong rồi', xong, true); x.classList.add('du-roi'); x.hidden = true; hop.appendChild(x); Am.giot();
      h.push(setTimeout(function () { x.hidden = false; }, 4000), setTimeout(xong, 14000));
    }
    return function () { h.forEach(clearTimeout); ta.value = ''; if (canh) canh.dong(); Am.dungNhac(); };
  }

  /* ---------- Thả đèn trời ---------- */
  function denTroi(hop, xong) {
    var troi = el('div', 'troi-dem'); hop.appendChild(troi);
    var b = bang(troi), g = b.g, den = [], sao = [], h = [], song = true;
    for (var i = 0; i < 70; i++) sao.push({ x: Math.random(), y: Math.random() * .8, r: .6 + Math.random() * 1.5, p: Math.random() * 6 });
    var w = el('div', 'giua viet den-viet'), ta = el('textarea'); ta.placeholder = 'Điều mình mong, hoặc điều muốn gửi lên trời… (để trống cũng được)'; ta.maxLength = 120; ta.rows = 3; ta.setAttribute('aria-label', 'Điều ước gửi theo đèn');
    w.append(el('p', 'loi-dan', 'Thả một chiếc đèn lên trời'), ta, el('p', 'nho', 'Chỉ mình bạn thấy. Đèn bay đi, chữ sẽ biến mất.'), nut('Thả đèn', tha)); hop.appendChild(w);
    Am.mo(); Am.choiNhac('dem', .6);
    function them(x, y, to, chu) { den.push({ x: x, y: y, to: to, chu: chu || '', t: 0, p: Math.random() * 6, v: 34 + Math.random() * 14 }); }
    function tha() {
      var chu = ta.value.trim(); ta.value = ''; ta.blur(); w.remove(); Am.baNot();
      them(b.w / 2, b.h * .72, 1, chu.length > 34 ? chu.slice(0, 33) + '…' : chu);
      var nhac = el('p', 'chi-dan duoi', 'Chạm vào trời đêm để thả thêm đèn'); hop.appendChild(nhac);
      var x = nut('Xong rồi', xong, true); x.classList.add('du-roi'); x.hidden = true; hop.appendChild(x);
      b.c.addEventListener('pointerdown', function (e) { e.preventDefault(); if (den.length > 14) return; var r = b.c.getBoundingClientRect(); them(e.clientX - r.left, e.clientY - r.top, .5 + Math.random() * .25); Am.dinh(den.length); rung(8); });
      h.push(setTimeout(function () { if (song) x.hidden = false; }, 4000), setTimeout(function () { if (song) xong(); }, 22000));
    }
    function veSao(d) {                       // đèn lên cao thì chớp thành đốm sáng hình sao rồi tắt
      var u = d.sao / 1.3; if (u >= 1) return;
      var a = Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * (1 - u * u) * (.82 + .18 * Math.sin(d.sao * 26)), R = (34 + 22 * Math.sin(u * Math.PI)) * Math.max(.6, d.to);
      g.save(); g.translate(d.x + Math.sin(d.t * .8 + d.p) * 14, d.y); g.globalAlpha = Math.max(0, a);
      var q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.18, 'rgba(255,236,170,.8)'); q.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = q; g.fillRect(-R, -R, R * 2, R * 2);
      g.fillStyle = '#fffbe8'; g.beginPath(); g.moveTo(0, -R); g.quadraticCurveTo(0, 0, R * .75, 0); g.quadraticCurveTo(0, 0, 0, R); g.quadraticCurveTo(0, 0, -R * .75, 0); g.quadraticCurveTo(0, 0, 0, -R); g.fill(); g.restore();
    }
    function veDen(d) {
      if (d.sao !== undefined) return veSao(d);
      var k = d.to * Math.max(.3, 1 - d.t * .11);
      g.save(); g.globalAlpha = Math.min(1, d.t / .6); g.translate(d.x + Math.sin(d.t * .8 + d.p) * 14, d.y); g.scale(k, k); g.rotate(Math.sin(d.t * .9 + d.p) * .05);
      var q = g.createRadialGradient(0, 0, 10, 0, 0, 120); q.addColorStop(0, 'rgba(255,190,90,.55)'); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = q; g.fillRect(-120, -120, 240, 240);
      var c = g.createLinearGradient(0, -52, 0, 46); c.addColorStop(0, '#e8743a'); c.addColorStop(.55, '#ffb259'); c.addColorStop(1, '#ffe7a3'); g.fillStyle = c;
      g.beginPath(); g.moveTo(-24, 42); g.bezierCurveTo(-46, -6, -44, -52, 0, -54); g.bezierCurveTo(44, -52, 46, -6, 24, 42); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(160,70,30,.45)'; g.lineWidth = 1.5; [-14, 0, 14].forEach(function (X) { g.beginPath(); g.moveTo(X * .9, 42); g.quadraticCurveTo(X * 1.9, -8, X * .3, -52); g.stroke(); });
      g.fillStyle = '#7a4a22'; g.fillRect(-25, 40, 50, 5); g.fillStyle = '#fff6c8'; g.beginPath(); g.ellipse(0, 40 - 4, 7, 9 + Math.sin(d.t * 11 + d.p) * 2, 0, 0, 7); g.fill();
      if (d.chu) { g.globalAlpha *= Math.max(0, 1 - Math.max(0, d.t - 3.5) / 2); g.fillStyle = '#fff3d6'; g.font = '500 17px "Be Vietnam Pro",sans-serif'; g.textAlign = 'center'; g.fillText(d.chu, 0, 76); }
      g.restore();
    }
    b.chay(function (dt, t) {
      g.fillStyle = '#fff'; sao.forEach(function (s) { g.globalAlpha = .35 + .35 * Math.sin(t * 1.3 + s.p); g.beginPath(); g.arc(s.x * b.w, s.y * b.h, s.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
      den.forEach(function (d) {          // lúc đầu bay chậm, càng lên càng nhanh
        if (d.sao !== undefined) d.sao += dt;
        else { d.t += dt; d.y -= d.v * (.3 + d.t * d.t * .17) * dt; if (d.t > 1.5 && (d.y < b.h * .13 || d.t > 6.5)) d.sao = 0; }
        veDen(d);
      });
    });
    return function () { song = false; h.forEach(clearTimeout); ta.value = ''; b.dong(); Am.dungNhac(); };
  }

  /* ---------- Lời tử tế ---------- */
  function loiTuTe(hop, xong, loi) {
    var w = el('div', 'giua'), the = el('blockquote', 'the-loi'), tu = el('p', 'nho'), ds = loi.slice().reverse().filter(function (x, i, a) { return ND.loi[x] && a.indexOf(x) === i; }), co = ds.length, k = 0;
    var them = ND.loi.map(function (_, i) { return i; }).filter(function (i) { return ds.indexOf(i) < 0; }).sort(function () { return Math.random() - .5; }); ds = ds.concat(them);
    function ve() { the.textContent = ND.loi[ds[k % ds.length]]; tu.textContent = k % ds.length < co ? 'Một người ghé gốc cây đã để lại câu này' : 'Lời của rừng'; the.classList.remove('hien'); void the.offsetWidth; the.classList.add('hien'); Am.dinh(k); }
    w.append(img('tibo-nghe', 'hinh-lon', 'Tibo ngồi nghe'), the, tu); var d = el('div', 'hang'); d.append(nut('Đọc câu khác', function () { k++; ve(); }, true), nut('Mình đọc xong rồi', xong)); w.appendChild(d); hop.appendChild(w); ve(); return function () {};
  }
  function guiLoi(hop, xong) {
    var w = el('div', 'giua'), d = el('div', 'chon-loi'), ds = ND.loi.map(function (_, i) { return i; }).sort(function () { return Math.random() - .5; }).slice(0, 5), da = false;
    w.append(el('p', 'loi-dan', 'Chọn một câu cho người sẽ ghé gốc cây sau bạn')); ds.forEach(function (i) { var b = el('button', 'cau', ND.loi[i]); b.type = 'button'; b.onclick = function () { if (da) return; da = true; b.classList.add('chon'); Am.baNot();
      Api.guiLoi(i).then(function (ok) { if (!w.isConnected) return; w.replaceChildren(img('tibo-cuoi', 'hinh-lon'), el('p', 'loi-dan', !Api.chung ? 'Bản thử: câu này mới nằm trên máy bạn. Khi có cây chung, người khác sẽ đọc được.' : ok ? 'Câu của bạn đang treo trên cành, chờ người cần nó.' : 'Chưa gửi được câu này vì mạng yếu. Tấm lòng của bạn vẫn ở đây.')); setTimeout(function () { if (w.isConnected) xong(); }, 3000); }); }; d.appendChild(b); }); w.appendChild(d); hop.appendChild(w); return function () {};
  }
  function hopVui(hop, xong) {
    var w = el('div', 'giua viet'), ta = el('textarea'), cu = Api.doc('vui', []); ta.placeholder = 'Hôm nay mình vui vì…'; ta.maxLength = 200; ta.rows = 3; ta.setAttribute('aria-label', 'Điều làm bạn vui');
    var ds = el('ul', 'vui-ds'); function ve() { ds.replaceChildren.apply(ds, cu.slice(-4).reverse().map(function (x) { var l = el('li', '', x.c); var b = el('button', 'xoa', 'Xoá'); b.type = 'button'; b.onclick = function () { cu = cu.filter(function (y) { return y !== x; }); Api.ghi('vui', cu); ve(); }; l.appendChild(b); return l; })); }
    w.append(el('p', 'loi-dan', 'Cất một điều vui vào lọ để dành cho ngày buồn'), ta, el('p', 'nho', 'Lọ này chỉ nằm trên máy bạn, không ai khác đọc được.'), nut('Cất vào lọ', function () { var c = ta.value.trim(); if (!c) { ta.focus(); return; } cu.push({ c: c, n: Date.now() }); cu = cu.slice(-60); Api.ghi('vui', cu); ta.value = ''; Am.baNot(); ve(); this.textContent = 'Đã cất'; this.disabled = true; setTimeout(function () { if (w.isConnected) xong(); }, 1800); }), ds); hop.appendChild(w); ve(); return function () {};
  }

  /* ---------- Gom đom đóm ---------- */
  function domDom(hop, xong) {
    var b = bang(hop), g = b.g, nhac = el('p', 'chi-dan', 'Chạm nhẹ vào đom đóm, không cần vội'), ds = [], lo = [], con = 55, het = false; hop.appendChild(nhac); Am.mo(); Am.choiNhac('dem', .7);
    function moi() { return { x: Math.random() * b.w, y: b.h * (.16 + Math.random() * .52), a: Math.random() * 6.28, p: Math.random() * 6.28, v: 16 + Math.random() * 20 }; }
    for (var i = 0; i < 9; i++) ds.push(moi());
    b.c.addEventListener('pointerdown', function (e) { e.preventDefault(); var r = b.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, gan = null, m = 58; ds.forEach(function (d) { if (d.vao) return; var k = Math.hypot(d.x - x, d.y - y); if (k < m) { m = k; gan = d; } }); if (gan) { gan.vao = 1; gan.x0 = gan.x; gan.y0 = gan.y; gan.t = 0; Am.dinh(lo.length); rung(8); } });
    function dom(x, y, R, a) { var q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(250,255,190,' + a + ')'); q.addColorStop(.25, 'rgba(224,255,120,' + a * .55 + ')'); q.addColorStop(1, 'rgba(200,255,100,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
    b.chay(function (dt, t) {
      var X = b.w / 2, Y = b.h * .83; con -= dt; if (con <= 0 && !het) { het = true; nhac.textContent = lo.length ? 'Chiếc lọ lá sáng này là của bạn' : 'Ngồi ngắm thôi cũng vui rồi'; setTimeout(function () { if (b.song) xong(); }, 3200); }
      dom(X, Y, 60 + Math.min(130, lo.length * 8), Math.min(.5, .1 + lo.length * .025));
      ds.forEach(function (d, i) {
        if (d.vao) { d.t += dt / .9; var u = Math.min(1, d.t), e = u * u * (3 - 2 * u); d.x = d.x0 + (X - d.x0) * e; d.y = d.y0 + (Y - d.y0) * e - Math.sin(u * Math.PI) * 50; if (u >= 1) { lo.push({ x: (Math.random() - .5) * 60, y: (Math.random() - .5) * 64, p: Math.random() * 6 }); ds[i] = moi(); if (het) ds[i].x = -999; } }
        else { d.a += (Math.random() - .5) * dt * 3; d.x += Math.cos(d.a) * d.v * dt; d.y += Math.sin(d.a) * d.v * dt * .7; if (d.x < 20 || d.x > b.w - 20) d.a = Math.PI - d.a; if (d.y < b.h * .13 || d.y > b.h * .7) d.a = -d.a; d.x = Math.max(12, Math.min(b.w - 12, d.x)); d.y = Math.max(b.h * .1, Math.min(b.h * .72, d.y)); }
        dom(d.x, d.y, d.vao ? 56 : 34, d.vao ? .95 : .6 + .35 * Math.sin(t * 2.4 + d.p));
      });
      // lọ mở nắp, có cành lá bên trong: là chỗ nghỉ của đom đóm, không nhốt
      g.save(); g.translate(X, Y - 6); g.scale(1.3, 1.3); g.translate(-X, -(Y - 6));
      g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); than(); g.fill();
      g.strokeStyle = '#6f5a34'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - 6, Y + 44); g.quadraticCurveTo(X - 12, Y + 4, X - 24, Y - 34); g.moveTo(X - 9, Y + 22); g.quadraticCurveTo(X + 12, Y + 6, X + 26, Y - 20); g.stroke();
      [[-24, -34, -2.1], [-20, -14, -3.3], [-11, -2, -.8], [-9, 24, -2.8], [26, -20, -.9], [15, -2, .25], [6, 10, -1.7], [-2, 38, -.2], [-14, 40, 3.3]].forEach(function (l, i) {
        g.save(); g.translate(X + l[0], Y + l[1]); g.rotate(l[2] + Math.sin(t * .8 + i) * .04); g.fillStyle = ['#5f9444', '#7bab52', '#4c7f39'][i % 3]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(11, -10, 25, 0); g.quadraticCurveTo(11, 10, 0, 0); g.fill();
        g.strokeStyle = 'rgba(225,245,190,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(20, 0); g.stroke(); g.restore();
      });
      lo.slice(-26).forEach(function (l) { dom(X + l.x * .9 + Math.sin(t + l.p) * 4, Y + l.y * .9 + Math.cos(t * .8 + l.p) * 4, 10, .6 + .3 * Math.sin(t * 2 + l.p)); });
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); than(); g.stroke();
      g.beginPath(); g.ellipse(X, Y - 60, 28, 6, 0, 0, 7); g.stroke(); g.restore();
      function than() { g.moveTo(X - 26, Y - 58); g.quadraticCurveTo(X - 46, Y - 44, X - 44, Y - 20); g.lineTo(X - 42, Y + 36); g.quadraticCurveTo(X - 40, Y + 50, X - 24, Y + 50); g.lineTo(X + 24, Y + 50); g.quadraticCurveTo(X + 40, Y + 50, X + 42, Y + 36); g.lineTo(X + 44, Y - 20); g.quadraticCurveTo(X + 46, Y - 44, X + 26, Y - 58); }
    });
    return function () { b.dong(); Am.dungNhac(); };
  }
  return { donCui: donCui, trong: trong, tho: tho, nhac: nhac, thala: thaLa, dentroi: denTroi, loitute: loiTuTe, guiloi: guiLoi, hopvui: hopVui, domdom: domDom };
})();
