/* Lắng Nghe · vẽ cây đại thụ, khu rừng và mọi chuyển động trên một canvas.
   Thân cây, quả và đồ trang trí là ảnh dựng khối sẵn trong assets/ (cách dựng: tools/ve-hinh). Lá, cỏ, ánh sáng vẽ bằng code. */
var Cay = (function () {
  var W = 1000, DAT = 1000;                 // thế giới rộng 1000, mặt đất ở y = 1000
  var NGA = { x: 500, y: 640 };             // chạc cây: tán lớn dần quanh điểm này
  var CAP = { 1: { tan: .9, than: .8 }, 2: { tan: .96, than: .95 }, 3: { tan: 1.02, than: 1.12 }, 4: { tan: 1.05, than: 1.32 } };
  var ANH = {
    rung: 'assets/rung.webp', tibo: 'assets/tibo-cuoi.webp', tiboNghe: 'assets/tibo-nghe.webp', tiboChi: 'assets/tibo-chi.webp',
    wisp: 'assets/wisp-chao.webp', wispNgu: 'assets/wisp-ngu.webp', wispAn: 'assets/wisp-an.webp',
    // khung 1000x1040, cùng toạ độ với cây
    than1: 'assets/than-1.webp', than2: 'assets/than-2.webp', than3: 'assets/than-3.webp', than4: 'assets/than-4.webp',
    qua1: 'assets/qua-1.webp', qua2: 'assets/qua-2.webp', qua3: 'assets/qua-3.webp', qua4: 'assets/qua-4.webp',
    den: 'assets/do-den.webp', du: 'assets/do-du.webp', ban: 'assets/do-ban.webp', cau: 'assets/do-cau.webp', gio1: 'assets/do-gio-day.webp'
  };

  var cv, cx, dpr = 1, vw = 0, vh = 0, S = 1, OX = 0, OY = 0, day = 0;
  var hinh = {}, s = null, dem = 0, demDich = 0, giam = false, chay = false, truoc = 0, T = 0, bongCanh = null, capCu = 0;
  var hat = [], dom = [], hieu = [], sang = [], ngheAn = 0, thoai = null;
  var la = [], quaCho = [], CANHs = [], la_sp = {}, qua_sp = {};
  var mocHien = 0, ngu = false;            // giờ Wisp ngủ, tách khỏi lúc trời tối

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function tao(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function bez(p, t) {
    var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return { x: a * p[0] + b * p[2] + c * p[4] + d * p[6], y: a * p[1] + b * p[3] + c * p[5] + d * p[7] };
  }

  /* ---------- hình dáng: 12 cành, mỗi cành 14 chỗ lá và 2 chỗ quả ---------- */
  // gốc cành, hai điểm uốn, ngọn. Ảnh thân cây được dựng theo đúng bảng này, đổi ở đây thì phải dựng lại ảnh.
  var DANG = [
    [486, 850, 440, 700, 300, 735, 150, 520], [405, 712, 330, 650, 250, 520, 165, 345], [492, 720, 450, 600, 390, 430, 278, 205], [470, 610, 455, 480, 390, 300, 415, 125],
    [505, 700, 545, 560, 520, 330, 590, 120], [528, 590, 590, 520, 640, 360, 728, 195], [600, 695, 690, 650, 745, 520, 838, 335], [514, 830, 570, 680, 700, 720, 858, 512],
    [440, 590, 400, 560, 350, 520, 318, 425], [492, 690, 500, 560, 450, 440, 425, 300], [524, 560, 560, 480, 560, 400, 580, 290], [565, 540, 610, 560, 650, 520, 694, 420]
  ];

  function dungHinh() {
    var r = rng(41), i, k, n;
    CANHs = DANG.map(function (d) { return { b: d }; });
    la = []; quaCho = [];
    var chon = [];
    CANHs.forEach(function (c, b) {
      var g = { x: c.b[6], y: c.b[7] }, ds = [];
      for (n = 0; n < 14; n++) {
        var tot = null, diem = -1;
        for (k = 0; k < 40; k++) {
          var a = r() * Math.PI * 2, R = Math.sqrt(r()) * (b < 8 ? 122 : 108);
          var p = { x: g.x + Math.cos(a) * R * 1.05, y: g.y + Math.sin(a) * R * .92 + (b < 8 ? 6 : 14) };
          var gan = 1e9;
          for (i = 0; i < chon.length; i++) gan = Math.min(gan, Math.hypot(chon[i].x - p.x, chon[i].y - p.y));
          if (gan > diem) { diem = gan; tot = p; }
        }
        chon.push(tot); ds.push(tot);
      }
      ds.forEach(function (p, h) {
        // nhánh con nối từ điểm gần nhất trên cành
        var q = null, m = 1e9;
        for (k = 9; k <= 20; k++) { var z = bez(c.b, k / 20), dd = Math.hypot(z.x - p.x, z.y - p.y) + (20 - k) * 2; if (dd < m) { m = dd; q = z; } }
        la[b + h * 12] = { x: p.x, y: p.y, gx: q.x, gy: q.y, goc: Math.atan2(p.y - q.y, p.x - q.x), kieu: Math.floor(r() * 3), to: .88 + r() * .3, pha: r() * 6.28, sau: r() < .42, sac: Math.max(0, Math.min(2, Math.round(.95 + (p.x - 500) / 620 - (p.y - 340) / 420 + (r() - .5) * 1.1))) };
      });
      for (n = 0; n < 2; n++) {
        var qx = g.x + (n ? 46 : -44) + (r() - .5) * 24, qy = g.y + (n ? 62 : 34) + r() * 26, z2 = bez(c.b, .9);
        quaCho[b + n * 12] = { x: qx, y: qy, gx: lerp(qx, z2.x, .5), gy: qy - 26, pha: r() * 6.28 };
      }
    });
  }
  function cap() { return s ? LuatCay.cap(mocHien) : 1; }
  function ti() { return CAP[cap()].tan; }
  function P(p) { var k = ti(); return { x: NGA.x + (p.x - NGA.x) * k, y: NGA.y + (p.y - NGA.y) * k }; }

  /* ---------- lá và quả: vẽ sẵn ra ảnh nhỏ ---------- */
  var MAU = {
    2: [['#d9a53a', '#a56a22'], ['#ecc04c', '#c08429'], ['#f6dc7d', '#d6a63c']],
    3: [['#4f8a47', '#26532f'], ['#74a94f', '#37703a'], ['#a9cc64', '#5a9142']],
    4: [['#d3ea8f', '#93bf56'], ['#c8e484', '#88b84f'], ['#dcefa0', '#9cc75f']],
    5: [['#b4d86f', '#68a347'], ['#a7d169', '#5c9a45'], ['#c0de7c', '#74ab4c']]
  };
  function motLa(g, L, mau, cong) {
    var w = L * .29;
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(L * .22, -w * 1.25, L * .68, -w * 1.1, L, cong);
    g.bezierCurveTo(L * .7, w * .95, L * .25, w * 1.2, 0, 0);
    var gr = g.createLinearGradient(L * .2, -w, L * .5, w); gr.addColorStop(0, mau[0]); gr.addColorStop(1, mau[1]);
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    g.globalAlpha = .3; g.fillStyle = '#fffbd0'; g.beginPath(); g.ellipse(L * .45, -w * .62, L * .36, w * .34, .05, 0, 7); g.fill();
    g.restore();
    g.globalAlpha = .38; g.strokeStyle = mau[1]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, 0); g.quadraticCurveTo(L * .5, -cong * .25, L * .93, cong * .9); g.stroke();
    g.globalAlpha = 1;
  }
  function dungLa() {
    var K = 2, st, kieu, sac;
    for (st = 2; st <= 5; st++) for (kieu = 0; kieu < 3; kieu++) for (sac = 0; sac < 3; sac++) {
      var c = tao(150 * K, 150 * K), g = c.getContext('2d'), r = rng(kieu * 7 + 3), i;
      g.scale(K, K); g.translate(75, 75);
      // mỗi "lá" trên cây là một nhánh nhỏ, lá mọc so le hai bên cuống
      var bo = st === 4 ? [[4, -.7, 17], [8, .6, 18], [10, 0, 22]] : st === 5 ? [[-14, -.95, 24], [-6, .9, 26], [6, -.75, 29], [14, .7, 28], [20, 0, 31]] :
        [[-34, -1.15, 27], [-27, 1.1, 29], [-14, -1, 34], [-6, .98, 35], [8, -.82, 37], [15, .8, 36], [26, -.5, 34], [30, .1, 36]];
      g.strokeStyle = '#6b7a3c'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(st < 4 ? -46 : -20, 0); g.quadraticCurveTo(0, (kieu - 1) * 5, st < 4 ? 32 : 18, 0); g.stroke();
      bo.forEach(function (b, j) {
        g.save(); g.translate(b[0] + (r() - .5) * 5, (r() - .5) * 4); g.rotate(b[1] + (r() - .5) * .5);
        g.shadowColor = 'rgba(14,34,20,.34)'; g.shadowBlur = 5 * K; g.shadowOffsetY = 2.5 * K;
        motLa(g, b[2] * (.88 + r() * .26), MAU[st][Math.min(2, Math.max(0, sac + (r() < .3 ? 1 : r() < .2 ? -1 : 0)))], (r() - .5) * 11);
        g.restore();
      });
      la_sp[st + '' + kieu + sac] = c;
    }
    var le = tao(100, 60), lg = le.getContext('2d'); lg.translate(8, 30); motLa(lg, 80, MAU[3][0], 4); la_sp.le = le;   // lá lẻ thỉnh thoảng bay
  }
  function dungQua() {
    [1, 2, 3, 4].forEach(function (st) {
      var c = tao(160, 160), g = c.getContext('2d'); g.scale(2, 2); g.translate(40, 40);
      if (st === 4) { var h = g.createRadialGradient(0, 0, 18, 0, 0, 38); h.addColorStop(0, 'rgba(255,150,90,.5)'); h.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = h; g.fillRect(-40, -40, 80, 80); }
      if (hinh['qua' + st]) g.drawImage(hinh['qua' + st], -40, -40, 80, 80);
      qua_sp[st] = c;
    });
  }

  /* ---------- thân, cành, rễ: vẽ một lần cho mỗi cấp cây ---------- */
  function veThan(cp) {
    var K = Math.min(2, Math.max(1, S * dpr * 1.15)), c = tao(W * K, 1080 * K), g = c.getContext('2d'), r = rng(9), i, k, th = CAP[cp].than, tn = CAP[cp].tan;
    g.scale(K, K); c._k = K;
    var bong = g.createRadialGradient(500, 1004, 20, 500, 1004, 330); bong.addColorStop(0, 'rgba(12,24,12,.62)'); bong.addColorStop(1, 'rgba(12,24,12,0)');
    g.save(); g.translate(0, 1004 * .84); g.scale(1, .16); g.fillStyle = bong; g.translate(0, 0); g.fillRect(100, 600, 800, 800); g.restore();
    function noi(p) { return { x: NGA.x + (p.x - NGA.x) * tn, y: NGA.y + (p.y - NGA.y) * tn }; }
    la.forEach(function (l, h) {            // nhánh con tới từng chỗ lá
      if (h >= LuatCay.soCho(cp)) return;
      var a = noi({ x: l.gx, y: l.gy }), b = noi(l), mx = (a.x + b.x) / 2 + (b.y - a.y) * .14, my = (a.y + b.y) / 2 - (b.x - a.x) * .1;
      g.strokeStyle = '#5b3a24'; g.lineCap = 'round'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, lerp(a.x, b.x, .7), lerp(a.y, b.y, .7)); g.stroke();
      g.lineWidth = 2.4; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, b.x, b.y); g.stroke();
      g.strokeStyle = 'rgba(185,143,97,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a.x + 1, a.y - 1); g.quadraticCurveTo(mx + 1, my - 1, b.x, b.y); g.stroke();
    });
    if (hinh['than' + cp]) g.drawImage(hinh['than' + cp], 0, 0, 1000, 1040);
    // rêu và cỏ quanh gốc
    for (i = 0; i < 150; i++) {
      var a = r(), x = 500 + (r() < .5 ? -1 : 1) * Math.pow(a, .8) * 74 * th, y2 = 994 - Math.pow(r(), 2.1) * 120; if (cp >= 3 && Math.abs(x - 500) < 46) continue;
      g.fillStyle = ['rgba(122,158,74,.5)', 'rgba(86,126,58,.55)', 'rgba(158,184,92,.4)'][i % 3]; g.beginPath(); g.ellipse(x, y2, 3 + r() * 6, 2 + r() * 3, r(), 0, 7); g.fill();
    }
    for (i = 0; i < 300; i++) {
      var gx = 500 + (r() * 2 - 1) * 310, gy = 994 + r() * 26 - Math.abs(gx - 500) * .01, h2 = (cp >= 3 && Math.abs(gx - 500) < 46 ? 5 : 9) + r() * (cp >= 3 && Math.abs(gx - 500) < 46 ? 7 : 22);
      g.strokeStyle = ['#5f8a3e', '#77a04a', '#456e33', '#94b45a'][i % 4]; g.globalAlpha = .8; g.lineWidth = 1.2 + r() * 1.7; g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx + (r() - .5) * 8, gy - h2 * .6, gx + (r() - .5) * 20, gy - h2); g.stroke();
    }
    g.globalAlpha = 1;
    return c;
  }
  /* ---------- trang trí theo mốc ---------- */
  var DEN = [[196, 596, 74], [330, 560, 62], [622, 560, 58], [770, 590, 78], [560, 470, 52], [420, 505, 44]];
  function veDen(g, t) {
    DEN.forEach(function (d, i) {
      var p = P({ x: d[0], y: d[1] }), l = d[2], a = Math.sin(t * .9 + i * 1.7) * .05, x = p.x + Math.sin(a) * l, y = p.y + Math.cos(a) * l;
      g.strokeStyle = '#6d5236'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y - 26); g.lineTo(x, y); g.stroke();
      if (hinh.den) { g.save(); g.translate(x, y); g.rotate(-a); g.drawImage(hinh.den, -25, -8, 50, 56); g.restore(); }
      d.x = x; d.y = y + 25;
    });
  }
  function bong(g, x, y, rx, ry) { g.save(); g.translate(x, y); g.scale(1, ry / rx); var c = g.createRadialGradient(0, 0, rx * .2, 0, 0, rx); c.addColorStop(0, 'rgba(10,22,10,.5)'); c.addColorStop(1, 'rgba(10,22,10,0)'); g.fillStyle = c; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }
  function veXichDu(g, t) {                 // xích đu và bàn trà nấm
    var p = P({ x: 826, y: 560 }), a = Math.sin(t * .8) * .06, L = 905 - p.y;
    g.save(); g.translate(p.x, p.y); g.rotate(a);
    [['#7d5f3a', 5], ['#c3a067', 2.4]].forEach(function (m) { g.strokeStyle = m[0]; g.lineWidth = m[1]; g.lineCap = 'round'; g.beginPath(); g.moveTo(-28, -14); g.lineTo(-30, L - 8); g.moveTo(28, -22); g.lineTo(30, L - 8); g.stroke(); });
    if (hinh.du) g.drawImage(hinh.du, -47, L - 19, 94, 31); g.restore();
    bong(g, 142, 1038, 82, 9); if (hinh.ban) g.drawImage(hinh.ban, 62, 948, 162, 92);
  }
  function veSuoi(g, t) {                   // Suối Gương thu nhỏ và cây cầu
    var i, r = rng(12);
    g.save(); g.translate(690, 1094);
    function ao(k) { g.beginPath(); g.moveTo(-330 * k, 4); g.bezierCurveTo(-250 * k, -30 * k, -90 * k, -20 * k, 10, -30 * k); g.bezierCurveTo(130 * k, -40 * k, 250 * k, -24 * k, 330 * k, 0); g.bezierCurveTo(260 * k, 34 * k, 120 * k, 26 * k, 10, 36 * k); g.bezierCurveTo(-110 * k, 44 * k, -260 * k, 30 * k, -330 * k, 4); g.closePath(); }
    g.fillStyle = 'rgba(38,58,30,.55)'; ao(1.06); g.fill(); g.fillStyle = 'rgba(96,82,54,.9)'; ao(1.025); g.fill();
    var c = g.createLinearGradient(0, -34, 0, 40); c.addColorStop(0, '#d7ecd9'); c.addColorStop(.45, '#8cc3bd'); c.addColorStop(1, '#3f7f86'); g.fillStyle = c; ao(1); g.fill();
    g.save(); ao(1); g.clip(); g.strokeStyle = '#fff'; g.lineWidth = 2;
    for (i = 0; i < 16; i++) { var x = ((i * 97 + t * 12) % 660) - 330, y = -22 + (i * 23 % 52); g.globalAlpha = .16 + .2 * Math.abs(Math.sin(t * .8 + i)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 16, y - 3, x + 36, y); g.stroke(); }
    g.restore(); g.globalAlpha = 1;
    for (i = 0; i < 26; i++) { var u = r() * 6.28, X = Math.cos(u) * 330, Y = Math.sin(u) * 33, R = 5 + r() * 10; g.fillStyle = ['#8f8a78', '#a7a18c', '#767264'][i % 3]; g.beginPath(); g.ellipse(X, Y, R, R * .62, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,240,.22)'; g.beginPath(); g.ellipse(X + R * .2, Y - R * .2, R * .5, R * .22, 0, 0, 7); g.fill(); }
    for (i = 0; i < 70; i++) { var v = r() * 6.28, gx = Math.cos(v) * 338, gy = Math.sin(v) * 36 + 2, h = 10 + r() * 26; g.strokeStyle = ['#5f8a3e', '#77a04a', '#456e33'][i % 3]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx, gy - h * .6, gx + (r() - .5) * 18, gy - h); g.stroke(); }
    if (hinh.cau) g.drawImage(hinh.cau, -56, -72, 232, 85); g.restore();
  }
  var GIO = { x: 372, y: 1040 };
  function veGio(g) {
    var a = hinh.gio1; bong(g, GIO.x, GIO.y, 62, 11);
    if (a) g.drawImage(a, GIO.x - 52, GIO.y - 96, 104, 98);
  }

  /* ---------- vẽ một khung hình ---------- */
  function nenRung(g, w, h) {
    var a = hinh.rung; if (!a) { g.fillStyle = '#2c4a37'; g.fillRect(0, 0, w, h); return; }
    // gốc cây đứng trên gò cỏ, ở khoảng 74% chiều cao ảnh
    var chan = OY + DAT * S, k = Math.max(w / a.width, chan / (a.height * .74), (h - chan) / (a.height * .26));
    g.drawImage(a, (w - a.width * k) / 2, chan - a.height * .74 * k, a.width * k, a.height * k);
    var m = g.createRadialGradient(w / 2, OY + 400 * S, 20, w / 2, OY + 400 * S, 620 * S); m.addColorStop(0, 'rgba(255,246,206,.5)'); m.addColorStop(1, 'rgba(255,246,206,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h);
  }
  function nhanVat(g, ten, x, y, h, lat, t, pha) {
    var a = hinh[ten]; if (!a) return; var w = h * a.width / a.height, tho = 1 + Math.sin(t * 1.5 + pha) * .008;
    bong(g, x, y, w * .62, h * .06 + 4);
    g.save(); g.translate(x, y); g.scale(lat ? -1 : 1, tho); g.drawImage(a, -w / 2, -h, w, h); g.restore();
  }
  /* Lá vàng trên hình là sẵn có, chỉ vài lá ở những chỗ cố định. Ai góp điều nặng thì một lá rụng xuống gốc rồi tan,
     cây không vàng thêm (nên lá "vàng" trong dữ liệu vẫn vẽ màu xanh). */
  var SO_LA_VANG = 6, daRung = {};
  function choVang(i) {                     // trong những chỗ đang có lá, lấy vài chỗ theo một thứ tự xáo cố định
    function hang(k) { return (k * 67 + 29) % 173; }
    if (s.la[i] === '0') return false;
    var truoc = 0, k, cho = LuatCay.soCho(cap()); for (k = 0; k < cho; k++) if (s.la[k] !== '0' && hang(k) < hang(i)) truoc++;
    return truoc < SO_LA_VANG;
  }
  function mauLa(i) { var st = +s.la[i]; if (!st || daRung[i]) return 0; return choVang(i) ? 2 : st === 2 ? 3 : st; }
  function demLa() { var d = { xanh: 0, vang: 0 }, cho = LuatCay.soCho(cap()), i, m; for (i = 0; i < cho; i++) { m = mauLa(i); if (m === 2) d.vang++; else if (m) d.xanh++; } return d; }
  function rung() {
    if (!s) return;
    var cho = LuatCay.soCho(cap()), ds = [], i; function tim() { for (i = 0; i < cho; i++) if (mauLa(i) === 2) ds.push(i); }
    tim(); if (!ds.length) { daRung = {}; tim(); }    // rụng hết thì vài lá vàng có lại, lúc nào cũng còn lá để rụng
    if (!ds.length) return;
    ds.sort(function (a, b) { return P(la[a]).y - P(la[b]).y; });           // chọn lá ở lưng chừng tán cho dễ thấy
    i = ds[Math.floor(ds.length * (.3 + Math.random() * .4))]; daRung[i] = 1;
    if (giam) { if (!chay) ve(); return; }
    var p = P(la[i]); loe(p, '255,214,110', 70, .7);
    hat.push({ roi: 1, x: p.x, y: p.y, vy: 0, w: 0, a: la[i].goc, k: la[i].to * .9, hinh: '2' + la[i].kieu + la[i].sac, san: 1028 + Math.random() * 14, nam: 0, mo: 1 });
  }
  function veLa(g, i, t) {
    var st = mauLa(i); if (!st) return;
    var l = la[i], p = P(l), gio = Math.sin(t * .9 + p.x * .008) * .5 + Math.sin(t * 1.7 + l.pha) * .5, a = l.goc + gio * (giam ? .01 : .05), k = l.to * (st === 4 ? .8 : 1) * .5, hu = null;
    for (var z = 0; z < hieu.length; z++) if (hieu[z].i === i && hieu[z].loai === 'la') hu = hieu[z];
    if (hu) k *= 1 + Math.sin(Math.min(1, hu.t / .7) * Math.PI) * .35;
    var c = la_sp[st + '' + l.kieu + l.sac];
    g.save(); g.translate(p.x + gio * 2.2, p.y); g.rotate(a); g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
  }
  function veCumHoa(g, x, y, k) {
    var j, m, o = [[0, -4, 12], [-17, 8, 9.5], [15, 11, 9]];
    for (j = 0; j < 3; j++) { var X = x + o[j][0] * k, Y = y + o[j][1] * k, R = o[j][2] * k;
      g.fillStyle = j === 1 ? '#fff7e2' : '#ffc4d4'; g.strokeStyle = 'rgba(150,60,90,.45)'; g.lineWidth = 1;
      for (m = 0; m < 5; m++) { var a = m * 1.2566 + j; g.beginPath(); g.ellipse(X + Math.cos(a) * R * .7, Y + Math.sin(a) * R * .7, R * .62, R * .46, a, 0, 7); g.fill(); g.stroke(); }
      g.fillStyle = '#f4ac2c'; g.beginPath(); g.arc(X, Y, R * .36, 0, 7); g.fill(); }
  }
  function veQua(g, i, t) {
    var st = s.qua[i]; if (st === '0') return;
    var q = quaCho[i], p = P(q), a = Math.sin(t * 1.1 + q.pha) * .06, k = 1;
    for (var z = 0; z < hieu.length; z++) if (hieu[z].i === i && hieu[z].loai === 'qua') k = 1 + Math.sin(Math.min(1, hieu[z].t / .8) * Math.PI) * .4;
    if (st === '5') { veCumHoa(g, p.x + a * 30, p.y - 8, k); return; }
    g.strokeStyle = '#5a4028'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y - 44); g.lineTo(p.x, p.y - 26); g.stroke();
    g.save(); g.translate(p.x, p.y - 30); g.rotate(a); g.scale(k, k); g.drawImage(qua_sp[st], -40, -10, 80, 80); g.restore();
  }
  function canhGioi(g, t, chup) {
    var i, cho = LuatCay.soCho(cap());
    if (cap() !== capCu || !bongCanh) { bongCanh = veThan(cap()); capCu = cap(); }
    if (mocHien >= 5) veSuoi(g, t);
    g.drawImage(bongCanh, 0, 0, W, 1080);
    for (i = 0; i < cho; i++) if (la[i].sau) veLa(g, i, t);
    if (mocHien >= 1) veDen(g, t);
    for (i = 0; i < cho; i++) if (!la[i].sau) veLa(g, i, t);
    for (i = 0; i < 24; i++) veQua(g, i, t);
    if (mocHien >= 3) veXichDu(g, t);
    var an = thoai || {};
    nhanVat(g, ngheAn > 0 ? 'tiboNghe' : (an.tibo || 'tibo'), 268, 1050, ngheAn > 0 ? 178 : 214, false, t, 0);
    veGio(g);
    nhanVat(g, an.wisp || (ngu ? 'wispNgu' : 'wisp'), 712, 1046, ngu && !an.wisp ? 108 : 138, false, t, 2);
  }
  function anhSang(g, w, h, t) {
    if (dem > .01) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(' + Math.round(lerp(255, 172, dem)) + ',' + Math.round(lerp(255, 186, dem)) + ',' + Math.round(lerp(255, 226, dem)) + ',1)'; g.fillRect(0, 0, w, h); }
    g.globalCompositeOperation = 'lighter';
    function quang(x, y, R, m, a) { var X = OX + x * S, Y = OY + y * S, r = R * S, c = g.createRadialGradient(X, Y, 0, X, Y, r); c.addColorStop(0, 'rgba(' + m + ',' + a + ')'); c.addColorStop(1, 'rgba(' + m + ',0)'); g.fillStyle = c; g.fillRect(X - r, Y - r, r * 2, r * 2); }
    if (dem > .01) quang(500, 520, 520, '255,222,160', .2 * dem);     // ánh trăng ấm quanh cây, để đêm vẫn nhìn rõ
    if (mocHien >= 1) DEN.forEach(function (d, i) { if (d.x) quang(d.x, d.y, 60 + 34 * dem, '255,206,96', (.28 + .4 * dem) * (.85 + .15 * Math.sin(t * 2 + i))); });
    if (cap() >= 3) quang(494, 806, 90, '255,190,90', .2 + .5 * dem);
    if (cap() >= 4) { quang(500, 380, 520, '196,255,190', .06 + .16 * dem); for (var k = 0; k < 26; k++) { var f = (t * .05 + k * .137) % 1; quang(140 + (k * 173 % 720) + Math.sin(t * .5 + k) * 18, 980 - f * 860, 13, '226,255,190', Math.sin(f * Math.PI) * .75); } }
    if (dem > .3) dom.forEach(function (d) { var a = Math.max(0, Math.sin(t * d.v + d.p)) * dem; quang(d.x + Math.sin(t * .4 + d.p) * 40, d.y + Math.cos(t * .33 + d.p) * 26, 17, '236,255,140', a * .85); });
    sang.forEach(function (z) { quang(z.x, z.y, z.R, z.m, Math.sin(Math.min(1, z.t / z.d) * Math.PI) * z.a); });
    g.globalCompositeOperation = 'source-over';
  }
  function veHat(g) {
    hat.forEach(function (h) {
      if (h.cho > 0) return;
      g.save(); g.globalAlpha = Math.min(1, h.mo === undefined ? 1 : h.mo); g.translate(h.x, h.y); g.rotate(h.a || 0);
      if (h.roi) { var c = la_sp[h.hinh]; g.scale(h.k, h.k); g.drawImage(c, -c.width / 2, -c.height / 2); }
      else if (h.la) { g.scale(h.k, h.k * (.55 + .45 * Math.abs(Math.cos(h.w)))); g.drawImage(la_sp.le, -50, -30); }
      else g.drawImage(qua_sp[h.qua], -40, -40, 80, 80);
      g.restore();
    });
  }
  function buoc(dt) {
    T += dt; if (Math.abs(dem - demDich) > .002) dem = lerp(dem, demDich, Math.min(1, dt * 1.4)); else dem = demDich;
    if (ngheAn > 0) ngheAn -= dt;
    if (thoai && (thoai.t -= dt) <= 0) thoai = null;
    hieu = hieu.filter(function (h) { h.t += dt; return h.t < 1; });
    sang = sang.filter(function (z) { z.t += dt; return z.t < z.d; });
    hat = hat.filter(function (h) {
      if (h.cho > 0) { h.cho -= dt; return true; }
      if (h.den) {                          // quả bay vào giỏ
        h.t += dt / h.d; var u = Math.min(1, h.t), e = u * u * (3 - 2 * u); h.x = lerp(h.x0, h.den.x, e); h.y = lerp(h.y0, h.den.y, e) - Math.sin(u * Math.PI) * 130; h.a = u * 5;
        if (u >= 1) { if (h.xong) h.xong(); return false; } return true;
      }
      if (h.roi) {                          // lá vàng rụng, nằm dưới gốc một lát rồi tan
        if (h.y < h.san) { h.vy = Math.min(300, h.vy + 260 * dt); h.w += dt * 3.2; h.x += Math.sin(h.w) * 60 * dt; h.y = Math.min(h.san, h.y + h.vy * dt); h.a += Math.cos(h.w) * 1.8 * dt; return true; }
        if (!h.nam) loe({ x: h.x, y: h.y }, '255,214,110', 90, .8);     // đốm sáng chỗ lá chạm đất
        h.nam += dt; h.mo = 1 - Math.max(0, h.nam - .9) / 1.1; return h.mo > 0;
      }
      h.vy = Math.min(78, h.vy + 60 * dt); h.w += dt * 3; h.x += Math.sin(h.w) * 46 * dt; h.y += h.vy * dt; h.a = (h.a || 0) + Math.cos(h.w) * 1.4 * dt;   // lá bay
      if (h.y >= h.san) return false;
      return true;
    });
    if (!giam && Math.random() < dt * .16 && hat.length < 6) hat.push({ la: 1, x: 200 + Math.random() * 600, y: 260, vy: 10, k: .26, w: Math.random() * 6, san: 1030, mo: .85 });
  }
  function ve() {
    if (!s || !qua_sp[1]) return;          // ảnh chưa tải xong
    cx.setTransform(1, 0, 0, 1, 0, 0);
    nenRung(cx, cv.width, cv.height);
    if (!s) return;
    cx.setTransform(S, 0, 0, S, OX, OY); canhGioi(cx, T); veHat(cx);
    cx.setTransform(1, 0, 0, 1, 0, 0); anhSang(cx, cv.width, cv.height, T);
  }
  function khung(ts) {
    if (!chay) return; requestAnimationFrame(khung);
    if (ts - truoc < 30) return; var dt = Math.min(.1, (ts - truoc) / 1000 || .03); truoc = ts; buoc(dt); ve();
  }
  function coLai() {
    dpr = Math.min(2, window.devicePixelRatio || 1); vw = cv.clientWidth; vh = cv.clientHeight; if (!vw) return;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    var tren = 92, duoi = Math.min(210, vh * .24), k = Math.min(vw * 1.13 / 960, (vh - tren - duoi) / 1010);
    S = k * dpr; OX = cv.width / 2 - 500 * S;
    var goc = Math.min(vh - duoi, tren + 1010 * k + (vh - tren - duoi - 1010 * k) * .8); OY = goc * dpr - 1060 * S;
    capCu = 0; if (!chay) ve();
  }

  /* ---------- giao tiếp với app ---------- */
  function khoiDong(canvas) {
    cv = canvas; cx = cv.getContext('2d'); giam = matchMedia('(prefers-reduced-motion: reduce)').matches;
    dungHinh(); dungLa(); var r = rng(5); for (var i = 0; i < 26; i++) dom.push({ x: 30 + r() * 940, y: 420 + r() * 620, v: .7 + r() * 1.2, p: r() * 6.28 });
    var can = Object.keys(ANH).filter(function (k) { return ANH[k]; });
    var tai = Promise.all(can.map(function (k) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { hinh[k] = im; ok(); }; im.onerror = ok; im.src = ANH[k]; }); }));
    window.addEventListener('resize', coLai); document.addEventListener('visibilitychange', function () { document.hidden ? dung() : tiep(); });
    return tai.then(function () { dungQua(); coLai(); tiep(); });
  }
  function tiep() { if (!chay) { chay = true; truoc = performance.now(); requestAnimationFrame(khung); } }
  function dung() { chay = false; }
  function dat(st) { s = JSON.parse(JSON.stringify(st)); mocHien = s.moc; }
  function toMan(p) { return { x: (OX + p.x * S) / dpr, y: (OY + p.y * S) / dpr }; }
  function loe(p, m, R, a) { sang.push({ x: p.x, y: p.y, R: R || 70, m: m, a: a || .8, t: 0, d: 1.6 }); }

  function toa() {                          // cả cây ấm sáng lên khi nhận một lượt góp
    loe({ x: 500, y: 470 }, '255,214,110', 560, .48); loe({ x: 500, y: 540 }, '255,244,190', 300, .28);
    sang.slice(-2).forEach(function (z) { z.d = 2.8; }); if (!chay) ve();
  }

  /* Diễn lại từng chuyện trên cây rồi chốt về trạng thái mới */
  function dien(ev, moiS, xong) {
    if (!s) { dat(moiS); return xong && xong([]); }
    var cho = 0, cham = [];
    ev.forEach(function (e) {
      setTimeout(function () {
        var p;
        if (e.t === 'sang') { p = P(la[e.i]); loe(p, '226,255,160', 84); hieu.push({ loai: 'la', i: e.i, t: 0 }); }
        if (e.t === 'la') {
          p = P(la[e.i]);
          s.la = s.la.slice(0, e.i) + e.den + s.la.slice(e.i + 1);
          if (e.den !== 2) { loe(p, '200,255,150', 84); hieu.push({ loai: 'la', i: e.i, t: 0 }); }
        }
        if (e.t === 'qua') {
          p = P(quaCho[e.i]);
          loe(p, '255,190,110', 90);
          s.qua = s.qua.slice(0, e.i) + e.den + s.qua.slice(e.i + 1); hieu.push({ loai: 'qua', i: e.i, t: 0 });
        }
        if (e.t === 'hai') {
          thoai = { tibo: 'tiboChi', wisp: 'wispAn', t: 5 };
          e.ds.forEach(function (k, n) {
            var q = P(quaCho[k]);
            s.qua = s.qua.slice(0, k) + '0' + s.qua.slice(k + 1);
            hat.push({ qua: 4, x: q.x, y: q.y, x0: q.x, y0: q.y, t: 0, d: 1.1, cho: n * .18, den: { x: GIO.x, y: GIO.y - 48 }, xong: function () { s.hai++; loe({ x: GIO.x, y: GIO.y - 50 }, '255,200,110', 70, .5); if (window.Am) Am.dinh(n); } });
          });
        }
        if (e.t === 'moc') { if (window.Am) Am.moc(); mocHien = e.moc; loe({ x: 500, y: 420 }, '255,240,170', 760, .75); s.la = moiS.la; }
      }, cho);
      if (e.i !== undefined) cham.push(e);
      cho += e.t === 'hai' ? 1300 + e.ds.length * 180 : e.t === 'moc' ? 1600 : 620;
    });
    setTimeout(function () { dat(moiS); if (xong) xong(cham); }, cho + 1500);
  }
  function chup(w, h) {                     // ảnh cây để chia sẻ
    var c = tao(w, h), g = c.getContext('2d'), cu = [S, OX, OY, cx, cv];
    S = Math.min(w / 960, h * .74 / 1010); OX = w / 2 - 500 * S; OY = h * .8 - 1060 * S;
    nenRung(g, w, h); capCu = 0; g.setTransform(S, 0, 0, S, OX, OY); canhGioi(g, T); g.setTransform(1, 0, 0, 1, 0, 0); anhSang(g, w, h, T);
    S = cu[0]; OX = cu[1]; OY = cu[2]; capCu = 0; return c;
  }
  return {
    khoiDong: khoiDong, dat: dat, dien: dien, toa: toa, rung: rung, demLa: demLa, tiep: tiep, dung: dung, chup: chup, hinh: hinh,
    viTri: function (loai, i) { return toMan(P(loai === 'qua' ? quaCho[i] : la[i])); },
    datNgu: function (v) { ngu = !!v; if (!chay && s) ve(); },
    datDem: function (v, ngay) { demDich = v ? 1 : 0; if (ngay) dem = demDich; }, laDem: function () { return demDich > .5; },
    lang: function (g) { ngheAn = g; }
  };
})();
