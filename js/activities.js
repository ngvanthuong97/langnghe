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
    var khung = el('div', 'tho'), v = el('div', 'tho-vong'), im = hinh ? img(hinh, 'tho-hinh') : null, chu = el('p', 'tho-chu', 'Ngồi thoải mái nhé'), dem = el('p', 'nho', ''); chu.setAttribute('aria-live', 'polite');
    v.appendChild(el('i')); v.appendChild(el('i')); if (im) v.appendChild(im); khung.append(v, chu, dem); hop.appendChild(khung);
    var h = [], song = true, n = 0;
    function doi(f, s) { h.push(setTimeout(function () { if (song) f(); }, s * 1000)); }
    function phong(k, s) { v.style.transition = 'transform ' + s + 's cubic-bezier(.4,0,.4,1)'; v.style.transform = 'scale(' + k + ')'; }
    function vong() {
      if (n >= soVong) { chu.textContent = 'Xong rồi, giỏi lắm'; dem.textContent = ''; Am.het(); return doi(xong, 1.8); }
      n++; dem.textContent = 'Nhịp ' + n + ' trên ' + soVong;
      chu.textContent = 'Hít vào bằng mũi'; phong(1.34, 3); Am.tho(true, 3);
      doi(function () { chu.textContent = 'Hít thêm một chút'; phong(1.52, 1); Am.tho(true, 1); }, 3);
      doi(function () { chu.textContent = 'Thở ra thật dài'; phong(.86, 6); Am.tho(false, 6); }, 4.2);
      doi(vong, 10.8);
    }
    phong(.86, .1); doi(vong, 2);
    return function () { song = false; h.forEach(clearTimeout); khung.remove(); };
  }
  function tho(hop, xong) {
    var don = null, chon = el('div', 'giua'); chon.append(img('wisp-ngu', 'hinh-lon', 'Wisp cuộn tròn'), el('p', 'loi-dan', 'Bạn muốn thở cùng Wisp bao lâu?'), el('p', 'nho', 'Thấy chóng mặt thì cứ mở mắt và thở bình thường nhé.'));
    var d = el('div', 'hang'); [[1, 6], [2, 11], [3, 17]].forEach(function (p) { d.appendChild(nut(p[0] + ' phút', function () { Am.mo(); chon.remove(); don = vongTho(hop, p[1], 'wisp-ngu', xong); }, p[0] !== 1)); }); chon.appendChild(d); hop.appendChild(chon);
    return function () { don && don(); };
  }

  /* ---------- Đốn củi ---------- */
  function donCui(hop, xong) {
    var b = bang(hop), g = b.g, nhac = el('p', 'chi-dan', 'Chạm vào khúc củi khô để bổ'), con = el('div', 'con-lai'), du = nut('Đủ rồi, mình nhóm lửa thôi', som, true); con.setAttribute('aria-hidden', 'true'); du.classList.add('du-roi'); du.hidden = true; hop.append(nhac, con, du); nhac.setAttribute('aria-live', 'polite');
    // số nhát mỗi khúc và thời gian chờ giữa hai nhát: nhịp chậm dần
    var KHUC = [[3, .1], [3, .1], [3, .22], [2, .6], [2, 1], [2, 1.6]], k = 0, nhat = 0, cho = 0, choMax = 1, riu = 0, dap = 0, manh = [], bui = [], rungMan = 0, dong = 0, pha = 'bo', donLua = null, donTho = null, vaoMoi = 1, lua = [], doiBo = false;
    function khucGo(x, y, w, h, nut) {
      var c = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); c.addColorStop(0, '#4c3322'); c.addColorStop(.6, '#8a6040'); c.addColorStop(1, '#b28558'); g.fillStyle = c;
      g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w / 2, y); g.ellipse(x, y, w / 2, w * .13, 0, 0, Math.PI); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,24,14,.45)'; g.lineWidth = 2; for (var i = 1; i < 6; i++) { var X = x - w / 2 + w * i / 6; g.beginPath(); g.moveTo(X, y - h + 4); g.quadraticCurveTo(X + (i % 2 ? 4 : -4), y - h / 2, X, y + 5); g.stroke(); }
      g.fillStyle = '#e3bd85'; g.beginPath(); g.ellipse(x, y - h, w / 2, w * .15, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(140,95,55,.65)'; g.lineWidth = 1.6; [.38, .26, .13].forEach(function (r) { g.beginPath(); g.ellipse(x, y - h, w * r, w * r * .3, 0, 0, 7); g.stroke(); });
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
      if (cho > 0 || vaoMoi < .9) { doiBo = cho < .6; return; }   // chạm hơi sớm vẫn tính: rìu tự hạ khi vòng sáng khép
      dap = 1; doiBo = false;
    }
    function demKhuc() { con.replaceChildren.apply(con, KHUC.map(function (_, i) { return el('i', i < k ? 'xong' : i === k ? 'dang' : ''); })); }
    function som() { if (pha !== 'bo') return; pha = 'nghi'; du.hidden = true; nhac.textContent = 'Vậy là đủ củi rồi. Mình nhóm lửa nhé'; setTimeout(function () { if (b.song) nhom(); }, 1200); }
    function trung() {
      nhat++; var K = KHUC[k], nhe = K[1] > .4 ? .6 : 1; rungMan = 9 * nhe; Am.bo(nhe); rung(nhe > .7 ? 26 : 14); var x = b.w / 2, y = b.h * .7 - 118;
      for (var i = 0; i < 9; i++) bui.push({ x: x, y: y, vx: (Math.random() - .5) * 420, vy: -120 - Math.random() * 300, t: .8, a: Math.random() * 6, s: 5 + Math.random() * 9 });
      choMax = Math.max(.12, K[1]); cho = K[1];
      if (nhat >= K[0]) {
        Am.nut(); rung(40); manh.push({ x: x - 4, y: b.h * .7 - 60, vx: -210, vy: -190, a: 0, va: -3.2, d: -1 }, { x: x + 4, y: b.h * .7 - 60, vx: 210, vy: -190, a: 0, va: 3.2, d: 1 });
        k++; nhat = 0; vaoMoi = 0; dong++; doiBo = false; demKhuc(); if (k === 1) du.hidden = false;
        if (k === 3) nhac.textContent = 'Nào, chậm lại một chút. Chờ vòng sáng khép lại rồi bổ';
        if (k === 4) nhac.textContent = 'Thở ra mỗi lần rìu hạ xuống';
        if (k >= KHUC.length) { pha = 'nghi'; du.hidden = true; nhac.textContent = 'Đủ củi rồi. Mình nhóm lửa nhé'; setTimeout(function () { if (b.song) nhom(); }, 1900); }
      }
    }
    function nhom() { pha = 'lua'; con.hidden = true; b.c.classList.add('nhuong'); nhac.textContent = 'Củi đã thành bếp lửa ấm'; donLua = Am.lua(); hop.appendChild(img('tibo-lua', 'ngoi-lua', 'Tibo ngồi bên bếp lửa')); setTimeout(function () { if (!b.song) return; nhac.textContent = ''; var o = el('div', 'tho-tren'); hop.appendChild(o); donTho = vongTho(o, 4, null, xong); }, 3200); }
    b.c.addEventListener('pointerdown', function (e) { e.preventDefault(); Am.mo(); bo(); }); demKhuc();
    b.chay(function (dt, t) {
      var x = b.w / 2, y = b.h * .7; if (cho > 0) cho -= dt; if (doiBo && cho <= 0 && vaoMoi >= .9) bo(); rungMan *= Math.pow(.001, dt); vaoMoi = Math.min(1, vaoMoi + dt * 2.6);
      g.save(); if (rungMan > .3) g.translate((Math.random() - .5) * rungMan, (Math.random() - .5) * rungMan);
      if (pha !== 'lua') {
        // đống củi đã bổ
        for (var i = 0; i < dong; i++) { var hx = b.w * .5 - 160 + (i % 4) * 26, hy = y + 118 - Math.floor(i / 4) * 24; g.fillStyle = '#6b4a30'; g.beginPath(); g.arc(hx, hy, 14, 0, 7); g.fill(); g.fillStyle = '#e3bd85'; g.beginPath(); g.arc(hx, hy, 11, 0, 7); g.fill(); g.strokeStyle = 'rgba(140,95,55,.6)'; g.beginPath(); g.arc(hx, hy, 6, 0, 7); g.stroke(); }
        g.fillStyle = 'rgba(8,18,10,.4)'; g.beginPath(); g.ellipse(x, y + 78, 118, 20, 0, 0, 7); g.fill(); khucGo(x, y + 70, 172, 70);
        if (pha === 'bo') { var len = (1 - vaoMoi) * -60; g.globalAlpha = vaoMoi; khucGo(x, y + len, 92, 112, nhat / KHUC[k][0]); g.globalAlpha = 1;
          if (k === 0 && nhat === 0) { var hu = (t * .9) % 1; g.strokeStyle = 'rgba(255,226,150,' + (1 - hu) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 58, 50 + hu * 50, 0, 7); g.stroke(); }   // chỉ chỗ chạm cho nhát đầu
          if (KHUC[k][1] > .4) { var u = Math.max(0, cho / choMax), R = 74 + u * 90; g.strokeStyle = u > 0 ? 'rgba(255,226,150,.55)' : 'rgba(255,226,150,1)'; g.lineWidth = u > 0 ? 3 : 6; g.beginPath(); g.arc(x, y - 58, R, 0, 7); g.stroke(); } }
        if (dap > 0) { var cu = dap; dap -= dt * 6.5; if (cu > .35 && dap <= .35) trung(); }
        riu += ((dap > .35 ? 1 : 0) - riu) * Math.min(1, dt * 34); if (pha === 'bo') veRiu(x + 8 + (1 - riu) * 46, y - 172 + riu * 6 - (1 - riu) * 84, (1 - riu) * -.95 + .08);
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
      b.appendChild(img('trong-' + so));
      b.onpointerdown = function (e) { e.preventDefault(); danh(i); }; b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); danh(i); } }; luoi.appendChild(b); nams.push(b);
    });
    hop.append(nhac, luoi);
    function danh(i) { Am.trong(i); rung(18); nams[i].classList.remove('go'); void nams[i].offsetWidth; nams[i].classList.add('go'); }
    function hen(f, s) { h.push(setTimeout(function () { if (song) f(); }, s * 1000)); }
    hen(function () {
      nhac.textContent = 'Giờ gõ theo cây nấm đang sáng nhé'; var n = 0, tong = 26;
      (function tiep() { if (n >= tong) { nhac.textContent = 'Nghe tim mình đập chậm lại'; return hen(xong, 3.2); }
        var i = [0, 2, 1, 3][n % 4], nhip = .62 + 1.5 * Math.pow(n / tong, 1.3); nams.forEach(function (x) { x.classList.remove('sang'); }); nams[i].classList.add('sang'); if (n === 16) nhac.textContent = 'Chậm thôi, gõ nhẹ dần'; n++; hen(tiep, nhip); })();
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
      ds.querySelectorAll('button').forEach(function (b) { var d = b.dataset.id === dangId; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); b.lastChild.textContent = d ? 'Chạm để tạm dừng' : 'Chạm để nghe'; });
      to.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.nho === 'true') === Am.nhacNho()); });
    }
    addEventListener('ln-am', ve); w.append(im, tieng, ds, to, ghi, nut('Mình nghe xong rồi', xong)); hop.appendChild(w); chon('rung');
    return function () { removeEventListener('ln-am', ve); Am.dungNhac(); };
  }

  /* ---------- Viết rồi thả lá ---------- */
  function thaLa(hop, xong, loi, giup) {
    var w = el('div', 'giua viet'), ta = el('textarea'), h = []; ta.placeholder = 'Điều đang nặng trong lòng mình là…'; ta.maxLength = 400; ta.rows = 5; ta.setAttribute('aria-label', 'Điều bạn muốn thả đi');
    var n = nut('Thả xuống suối', tha), canGiup = el('p', 'nho can-giup', 'Nếu bạn đang muốn làm đau mình, đừng ở một mình với điều đó. '), g2 = el('button', '', 'Mình cần người giúp'); g2.type = 'button'; g2.onclick = giup; canGiup.appendChild(g2); w.append(el('p', 'loi-dan', 'Viết ra điều đang nặng lòng. Không cần hay, không cần đúng.'), el('p', 'nho', 'Chỉ viết điều bạn thấy an toàn khi viết ra, không ghi tên hay thông tin riêng.'), ta, el('p', 'nho', 'Không ai đọc được chữ này: nó không gửi đi và không được lưu lại.'), n, canGiup); hop.appendChild(w); Am.mo(); Am.choiNhac('suoi', .55);
    function tha() {
      var chu = ta.value.trim(); ta.value = ''; ta.blur(); w.remove();
      var s = el('div', 'suoi'), l = el('div', 'la-troi'); l.innerHTML = '<svg viewBox="0 0 320 170" aria-hidden="true"><defs><linearGradient id="lt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9cc64"/><stop offset="1" stop-color="#4d8640"/></linearGradient></defs><path d="M6 92C58 8 214-14 314 74 236 172 74 184 6 92z" fill="url(#lt)"/><path d="M6 92Q150 60 306 75" fill="none" stroke="#37703a" stroke-width="3" opacity=".6"/></svg>';
      l.appendChild(el('span', '', chu || '…')); for (var i = 0; i < 7; i++) { var v = el('i'); v.style.cssText = 'top:' + (12 + i * 12) + '%;animation-delay:' + (-i * 1.3) + 's'; s.appendChild(v); } s.append(l, el('p', 'chi-dan duoi', 'Nhìn chiếc lá trôi đi. Không cần đuổi theo nó.')); hop.appendChild(s);
      var x = nut('Xong rồi', xong, true); x.classList.add('du-roi'); x.hidden = true; hop.appendChild(x); Am.giot();
      h.push(setTimeout(function () { l.classList.add('di'); }, 900), setTimeout(function () { x.hidden = false; }, 4000), setTimeout(xong, 13500));
    }
    return function () { h.forEach(clearTimeout); ta.value = ''; Am.dungNhac(); };
  }

  /* ---------- Năm giác quan ---------- */
  function giacQuan(hop, xong) {
    var B = [[5, 'thứ bạn nhìn thấy', 'Một góc bàn, một vệt nắng, màu áo của ai đó'], [4, 'thứ bạn chạm được', 'Vải áo, mặt ghế, hơi ấm bàn tay mình'], [3, 'âm thanh bạn nghe thấy', 'Tiếng quạt, tiếng xe xa, tiếng mình thở'], [2, 'mùi bạn ngửi thấy', 'Cà phê, xà phòng, không khí sau mưa'], [1, 'vị trong miệng bạn', 'Hoặc một ngụm nước vừa uống']], k = 0;
    var w = el('div', 'giua'); hop.appendChild(w);
    function ve() {
      if (k >= B.length) { w.replaceChildren(img('wisp-chao', 'hinh-lon'), el('p', 'loi-dan', 'Bạn đang ở đây, ngay lúc này.')); return setTimeout(function () { if (w.isConnected) xong(); }, 2600); }
      var b = B[k], c = 0, d = el('div', 'cham'); w.replaceChildren(el('p', 'so-lon', String(b[0])), el('p', 'loi-dan', b[1]), el('p', 'nho', b[2]), d);
      for (var i = 0; i < b[0]; i++) { var n = el('button'); n.type = 'button'; n.setAttribute('aria-label', 'Đã tìm thấy thứ ' + (i + 1)); n.onclick = function () { if (this.classList.contains('co')) return; this.classList.add('co'); Am.dinh(c++); if (c >= b[0]) { k++; setTimeout(function () { if (w.isConnected) ve(); }, 700); } }; d.appendChild(n); }
      w.appendChild(el('p', 'nho', 'Tìm được thứ nào thì chạm một chiếc lá.'));
    }
    ve(); return function () {};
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
      var X = b.w / 2, Y = b.h * .83; con -= dt; if (con <= 0 && !het) { het = true; nhac.textContent = lo.length ? 'Chiếc lọ sáng này là của bạn' : 'Ngồi ngắm thôi cũng vui rồi'; setTimeout(function () { if (b.song) xong(); }, 3200); }
      dom(X, Y, 60 + Math.min(130, lo.length * 8), Math.min(.5, .1 + lo.length * .025));
      ds.forEach(function (d, i) {
        if (d.vao) { d.t += dt / .9; var u = Math.min(1, d.t), e = u * u * (3 - 2 * u); d.x = d.x0 + (X - d.x0) * e; d.y = d.y0 + (Y - d.y0) * e - Math.sin(u * Math.PI) * 50; if (u >= 1) { lo.push({ x: (Math.random() - .5) * 54, y: (Math.random() - .5) * 60, p: Math.random() * 6 }); ds[i] = moi(); if (het) ds[i].x = -999; } }
        else { d.a += (Math.random() - .5) * dt * 3; d.x += Math.cos(d.a) * d.v * dt; d.y += Math.sin(d.a) * d.v * dt * .7; if (d.x < 20 || d.x > b.w - 20) d.a = Math.PI - d.a; if (d.y < b.h * .13 || d.y > b.h * .7) d.a = -d.a; d.x = Math.max(12, Math.min(b.w - 12, d.x)); d.y = Math.max(b.h * .1, Math.min(b.h * .72, d.y)); }
        dom(d.x, d.y, 34, .6 + .35 * Math.sin(t * 2.4 + d.p));
      });
      lo.slice(-26).forEach(function (l) { dom(X + l.x + Math.sin(t + l.p) * 4, Y + l.y + Math.cos(t * .8 + l.p) * 4, 17, .55 + .3 * Math.sin(t * 2 + l.p)); });
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.fillStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X - 26, Y - 56); g.quadraticCurveTo(X - 46, Y - 44, X - 44, Y - 20); g.lineTo(X - 42, Y + 36); g.quadraticCurveTo(X - 40, Y + 50, X - 24, Y + 50); g.lineTo(X + 24, Y + 50); g.quadraticCurveTo(X + 40, Y + 50, X + 42, Y + 36); g.lineTo(X + 44, Y - 20); g.quadraticCurveTo(X + 46, Y - 44, X + 26, Y - 56); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#a87642'; g.fillRect(X - 30, Y - 68, 60, 12);
    });
    return function () { b.dong(); Am.dungNhac(); };
  }
  return { donCui: donCui, trong: trong, tho: tho, nhac: nhac, thala: thaLa, giacquan: giacQuan, loitute: loiTuTe, guiloi: guiLoi, hopvui: hopVui, domdom: domDom };
})();
