/* Lắng Nghe · vẽ cây đại thụ, khu rừng và mọi chuyển động trên một canvas.
   Muốn thay bằng tranh vẽ (Muse…): đặt ảnh vào assets/ và khai báo trong ANH ở dưới, xem README. */
var Cay = (function () {
  var W = 1000, DAT = 1000;                 // thế giới rộng 1000, mặt đất ở y = 1000
  var NGA = { x: 500, y: 640 };             // chạc cây: tán lớn dần quanh điểm này
  var CAP = { 1: { tan: .9, than: .84 }, 2: { tan: .96, than: .94 }, 3: { tan: 1.02, than: 1.06 }, 4: { tan: 1.05, than: 1.16 } };
  var ANH = {
    rung: 'assets/rung.webp', tibo: 'assets/tibo-cuoi.webp', tiboNghe: 'assets/tibo-nghe.webp', tiboChi: 'assets/tibo-chi.webp',
    wisp: 'assets/wisp-chao.webp', wispNgu: 'assets/wisp-ngu.webp', wispAn: 'assets/wisp-an.webp',
    // Để trống là vẽ bằng code. Tranh thân cây phải là PNG/WebP nền trong, khung 1000x1000, gốc cây ở giữa đáy.
    than1: '', than2: '', than3: '', than4: ''
  };

  var cv, cx, dpr = 1, vw = 0, vh = 0, S = 1, OX = 0, OY = 0, day = 0;
  var hinh = {}, s = null, dem = 0, demDich = 0, giam = false, chay = false, truoc = 0, T = 0, bongCanh = null, capCu = 0;
  var hat = [], dom = [], hieu = [], sang = [], ngheAn = 0, thoai = null;
  var la = [], quaCho = [], CANHs = [], la_sp = {}, qua_sp = {};
  var mocHien = 0;

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function tao(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function bez(p, t) {
    var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return { x: a * p[0] + b * p[2] + c * p[4] + d * p[6], y: a * p[1] + b * p[3] + c * p[5] + d * p[7] };
  }

  /* ---------- hình dáng: 12 cành, mỗi cành 14 chỗ lá và 2 chỗ quả ---------- */
  // gốc cành, hai điểm uốn, ngọn, độ dày gốc
  var DANG = [
    [494, 800, 470, 690, 300, 650, 150, 520, 34], [492, 770, 455, 620, 280, 520, 165, 345, 33],
    [494, 740, 462, 560, 350, 380, 278, 205, 33], [497, 720, 480, 540, 440, 300, 415, 125, 34],
    [503, 720, 522, 540, 570, 300, 590, 120, 34], [506, 740, 545, 560, 660, 370, 728, 195, 33],
    [508, 770, 552, 620, 740, 500, 838, 335, 33], [506, 800, 535, 690, 710, 650, 858, 512, 34],
    [495, 750, 455, 630, 350, 540, 318, 425, 23], [498, 720, 482, 580, 440, 420, 425, 300, 23],
    [502, 720, 522, 580, 565, 410, 580, 290, 23], [505, 750, 548, 630, 660, 540, 694, 420, 23]
  ];

  function dungHinh() {
    var r = rng(41), i, k, n;
    CANHs = DANG.map(function (d) { return { b: d.slice(0, 8), r: d[8] }; });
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
    1: [['#8d6a43', '#5f4329'], ['#9c7446', '#6b4a2b'], ['#7f5f40', '#553c27']],
    2: [['#d9a53a', '#a56a22'], ['#ecc04c', '#c08429'], ['#f6dc7d', '#d6a63c']],
    3: [['#4f8a47', '#26532f'], ['#74a94f', '#37703a'], ['#a9cc64', '#5a9142']],
    4: [['#d3ea8f', '#93bf56'], ['#c8e484', '#88b84f'], ['#dcefa0', '#9cc75f']],
    5: [['#b4d86f', '#68a347'], ['#a7d169', '#5c9a45'], ['#c0de7c', '#74ab4c']]
  };
  function motLa(g, L, mau, cong, kho) {
    var w = L * (kho ? .2 : .29);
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
    for (st = 1; st <= 5; st++) for (kieu = 0; kieu < 3; kieu++) for (sac = 0; sac < 3; sac++) {
      var c = tao(150 * K, 150 * K), g = c.getContext('2d'), r = rng(st * 0 + kieu * 7 + 3), i;
      g.scale(K, K); g.translate(75, 75);
      // mỗi "lá" trên cây là một nhánh nhỏ, lá mọc so le hai bên cuống
      var bo = st === 4 ? [[4, -.7, 17], [8, .6, 18], [10, 0, 22]] : st === 5 ? [[-14, -.95, 24], [-6, .9, 26], [6, -.75, 29], [14, .7, 28], [20, 0, 31]] :
        [[-34, -1.15, 27], [-27, 1.1, 29], [-14, -1, 34], [-6, .98, 35], [8, -.82, 37], [15, .8, 36], [26, -.5, 34], [30, .1, 36]];
      if (st === 1) bo = bo.filter(function (_, j) { return j !== (kieu + 1) && j !== 4; });
      g.strokeStyle = st === 1 ? '#5a4029' : '#6b7a3c'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(st < 4 ? -46 : -20, 0); g.quadraticCurveTo(0, (kieu - 1) * 5, st < 4 ? 32 : 18, 0); g.stroke();
      bo.forEach(function (b, j) {
        g.save(); g.translate(b[0] + (r() - .5) * 5, (r() - .5) * 4); g.rotate(b[1] + (r() - .5) * .5 + (st === 1 ? .35 : 0));
        g.shadowColor = 'rgba(14,34,20,.34)'; g.shadowBlur = 5 * K; g.shadowOffsetY = 2.5 * K;
        motLa(g, b[2] * (.88 + r() * .26), MAU[st][Math.min(2, Math.max(0, sac + (r() < .3 ? 1 : r() < .2 ? -1 : 0)))], (r() - .5) * 11 + (st === 1 ? 9 : 0), st === 1);
        g.restore();
      });
      la_sp[st + '' + kieu + sac] = c;
    }
    // lá lẻ để bay và nằm dưới gốc
    [1, 2, 3].forEach(function (st) {
      var c = tao(100, 60), g = c.getContext('2d'); g.translate(8, 30); motLa(g, 80, MAU[st][0], st === 1 ? 10 : 4, st === 1); la_sp['le' + st] = c;
    });
  }
  function dungQua() {
    var kieu = { 1: [11, '#b9d97a', '#6f9f45'], 2: [16, '#a6cf62', '#5b8d3c'], 3: [20, '#f6c65a', '#cf7f2c'], 4: [23, '#ff7a5c', '#c0232b'], 9: [17, '#8a6a4c', '#4a3527'] };
    Object.keys(kieu).forEach(function (st) {
      var R = kieu[st][0], c = tao(160, 160), g = c.getContext('2d'); g.scale(2, 2); g.translate(40, 40);
      if (st === '4') { var h = g.createRadialGradient(0, 0, R * .8, 0, 0, 38); h.addColorStop(0, 'rgba(255,150,90,.5)'); h.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = h; g.fillRect(-40, -40, 80, 80); }
      g.strokeStyle = '#5a4028'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -R * .7); g.quadraticCurveTo(2, -R - 5, -1, -R - 11); g.stroke();
      var gr = g.createRadialGradient(R * .35, -R * .4, R * .15, 0, 0, R * 1.15); gr.addColorStop(0, kieu[st][1]); gr.addColorStop(1, kieu[st][2]);
      g.fillStyle = gr; g.beginPath();
      if (st === '9') { g.moveTo(0, -R * .8); g.bezierCurveTo(R * 1.2, -R, R * .9, R * .5, R * .3, R * .9); g.bezierCurveTo(-R * .2, R * .7, -R * .5, R, -R * .8, R * .4); g.bezierCurveTo(-R * 1.1, -R * .3, -R * .8, -R, 0, -R * .8); }
      else { g.moveTo(0, -R * .78); g.bezierCurveTo(R * .5, -R * 1.18, R * 1.12, -R * .72, R, 0); g.bezierCurveTo(R * .92, R * .74, R * .38, R * 1.06, 0, R * .93); g.bezierCurveTo(-R * .38, R * 1.06, -R * .92, R * .74, -R, 0); g.bezierCurveTo(-R * 1.12, -R * .72, -R * .5, -R * 1.18, 0, -R * .78); }
      g.fill();
      if (st === '9') { g.fillStyle = 'rgba(35,22,14,.5)'; [[-5, 2, 4], [5, -4, 3], [2, 8, 2.6]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); }); }
      else {
        g.fillStyle = 'rgba(255,255,240,.62)'; g.beginPath(); g.ellipse(R * .42, -R * .42, R * .24, R * .14, .7, 0, 7); g.fill();
        g.save(); g.translate(0, -R - 3); g.rotate(-.5); g.scale(.3, .3); motLa(g, 50, MAU[3][0], 4); g.restore();
      }
      qua_sp[st] = c;
    });
  }

  /* ---------- thân, cành, rễ: vẽ một lần cho mỗi cấp cây ---------- */
  function khoi(g, pts, r, sac) {           // dải thuôn có khối sáng từ bên phải, đúng hướng nắng của ảnh rừng
    var tr = [], ph = [], i;
    pts.forEach(function (p, k) {
      var a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
      tr.push([p.x + nx * p.r, p.y + ny * p.r]); ph.push([p.x - nx * p.r, p.y - ny * p.r]);
    });
    g.beginPath(); g.moveTo(tr[0][0], tr[0][1]);
    for (i = 1; i < tr.length; i++) g.lineTo(tr[i][0], tr[i][1]);
    for (i = ph.length - 1; i >= 0; i--) g.lineTo(ph[i][0], ph[i][1]);
    g.closePath(); g.fillStyle = sac || '#5d4230'; g.fill();

    g.save(); g.clip(); g.lineCap = 'round';
    pts.forEach(function (p, k) {           // tối bên trái và dưới, sáng bên phải và trên
      if (!k) return; var q = pts[k - 1];
      [[-.62, .5, '#3a271c', .5, .95], [-.28, .3, '#4a3323', .45, .8], [.42, -.34, '#8b6746', .5, .75], [.66, -.55, '#b98f61', .42, .38]].forEach(function (m) {
        g.strokeStyle = m[2]; g.globalAlpha = m[3]; g.lineWidth = Math.max(.6, p.r * m[4]);
        g.beginPath(); g.moveTo(q.x + m[0] * q.r, q.y + m[1] * q.r); g.lineTo(p.x + m[0] * p.r, p.y + m[1] * p.r); g.stroke();
      });
    });
    var n = Math.min(46, Math.round(pts[0].r * 1.1));
    for (i = 0; i < n; i++) {               // thớ vỏ cây chạy dọc thân
      var o = r() * 2 - 1, k0 = Math.floor(r() * pts.length * .8), len = 3 + Math.floor(r() * pts.length * .45), wob = r() * 6;
      g.strokeStyle = r() < .55 ? '#2e1f16' : '#a47c54'; g.globalAlpha = .16 + r() * .26; g.lineWidth = .8 + r() * Math.min(3, pts[0].r * .05);
      g.beginPath();
      for (var j = k0; j < Math.min(pts.length, k0 + len); j++) {
        var p = pts[j], a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, d = o * p.r * .95 + Math.sin(j * .8 + wob) * p.r * .05;
        var X = p.x - (b.y - a.y) / l * d, Y = p.y + (b.x - a.x) / l * d; j === k0 ? g.moveTo(X, Y) : g.lineTo(X, Y);
      }
      g.stroke();
    }
    g.restore(); g.globalAlpha = 1;
  }
  function veThan(cp) {
    var K = Math.min(2, Math.max(1, S * dpr * 1.15)), c = tao(W * K, 1080 * K), g = c.getContext('2d'), r = rng(9), i, k, th = CAP[cp].than, tn = CAP[cp].tan;
    g.scale(K, K); c._k = K;
    if (hinh['than' + cp]) { g.drawImage(hinh['than' + cp], 0, 0, 1000, 1000); return c; }
    var bong = g.createRadialGradient(500, 1004, 20, 500, 1004, 330); bong.addColorStop(0, 'rgba(12,24,12,.62)'); bong.addColorStop(1, 'rgba(12,24,12,0)');
    g.save(); g.translate(0, 1004 * .84); g.scale(1, .16); g.fillStyle = bong; g.translate(0, 0); g.fillRect(100, 600, 800, 800); g.restore();
    // rễ
    [[-1, 210, 26, 1.0], [1, 220, 24, .96], [-1, 130, 34, .8], [1, 140, 34, .82], [-1, 62, 40, .5], [1, 66, 40, .5]].forEach(function (z, h) {
      var pts = [], L = z[1] * th;
      for (k = 0; k <= 16; k++) { var t = k / 16; pts.push({ x: 500 + z[0] * (30 * th + L * Math.pow(t, .9)), y: 925 + (68 + h * 2) * Math.pow(t, .55) + Math.sin(t * 7 + h) * 4, r: z[2] * th * (1 - t) * (1 - t * .35) + 2 }); }
      khoi(g, pts, r, '#523a2a');
    });
    // cành, từ sau ra trước
    var thuTu = [2, 3, 4, 5, 1, 6, 0, 7, 8, 11, 9, 10];
    function noi(p) { return { x: NGA.x + (p.x - NGA.x) * tn, y: NGA.y + (p.y - NGA.y) * tn }; }
    la.forEach(function (l, h) {            // nhánh con tới từng chỗ lá
      if (h >= LuatCay.soCho(cp)) return;
      var a = noi({ x: l.gx, y: l.gy }), b = noi(l), mx = (a.x + b.x) / 2 + (b.y - a.y) * .14, my = (a.y + b.y) / 2 - (b.x - a.x) * .1;
      g.strokeStyle = '#4a3425'; g.lineCap = 'round'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, lerp(a.x, b.x, .7), lerp(a.y, b.y, .7)); g.stroke();
      g.lineWidth = 2.4; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, b.x, b.y); g.stroke();
      g.strokeStyle = 'rgba(185,143,97,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a.x + 1, a.y - 1); g.quadraticCurveTo(mx + 1, my - 1, b.x, b.y); g.stroke();
    });
    var than = [];
    for (k = 0; k <= 34; k++) {
      var t = k / 34, y = 1000 - 330 * t, loe = Math.pow(1 - t, 4) * 50;
      than.push({ x: 500 + Math.sin(t * 3.2) * 7, y: y, r: ((60 - 10 * Math.sin(t * Math.PI * .6)) * (t > .62 ? Math.max(.05, 1 - Math.pow((t - .62) / .38, 2)) : 1) + loe) * th });
    }
    khoi(g, than, r);
    thuTu.forEach(function (b) {
      var c2 = CANHs[b], pts = [];
      for (k = 0; k <= 26; k++) { var t = k / 26, z = noi(bez(c2.b, t)); pts.push({ x: z.x + Math.sin(t * 9 + b * 2) * 5 * t, y: z.y + Math.cos(t * 8 + b) * 4 * t, r: Math.max(2.2, c2.r * th * Math.pow(1 - t * .93, 1.12) * Math.min(1, .25 + t * 5)) }); }
      khoi(g, pts, r);
    });
    // vài hốc và mắt gỗ
    [[476, 850, 10, 16], [526, 905, 7, 10]].forEach(function (m) {
      if (cp >= 3 && m[1] >= 850) return;
      g.fillStyle = 'rgba(30,18,12,.7)'; g.beginPath(); g.ellipse(m[0], m[1], m[2], m[3], .12, 0, 7); g.fill();
      g.strokeStyle = 'rgba(170,128,88,.45)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(m[0], m[1], m[2] + 4, m[3] + 5, .12, -1.4, 1.7); g.stroke();
    });
    if (cp >= 3) nhaTrongCay(g);
    // rêu và cỏ quanh gốc
    for (i = 0; i < 150; i++) {
      var a = r(), x = 500 + (r() < .5 ? -1 : 1) * Math.pow(a, .8) * 74 * th, y2 = 990 - Math.pow(r(), 2.1) * 170;
      g.fillStyle = ['rgba(122,158,74,.5)', 'rgba(86,126,58,.55)', 'rgba(158,184,92,.4)'][i % 3]; g.beginPath(); g.ellipse(x, y2, 3 + r() * 6, 2 + r() * 3, r(), 0, 7); g.fill();
    }
    for (i = 0; i < 260; i++) {
      var gx = 500 + (r() * 2 - 1) * 310, gy = 990 + r() * 26 - Math.abs(gx - 500) * .01, h2 = 9 + r() * 22;
      g.strokeStyle = ['#5f8a3e', '#77a04a', '#456e33', '#94b45a'][i % 4]; g.globalAlpha = .8; g.lineWidth = 1.2 + r() * 1.7; g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx + (r() - .5) * 8, gy - h2 * .6, gx + (r() - .5) * 20, gy - h2); g.stroke();
    }
    g.globalAlpha = 1;
    return c;
  }
  function nhaTrongCay(g) {                 // nhà của Tibo và Wisp trong hốc cây
    g.fillStyle = '#2c1c13'; g.beginPath(); g.moveTo(468, 992); g.lineTo(468, 925); g.quadraticCurveTo(500, 872, 532, 925); g.lineTo(532, 992); g.fill();
    var d = g.createLinearGradient(470, 0, 530, 0); d.addColorStop(0, '#7b4f2e'); d.addColorStop(1, '#a9713f');
    g.fillStyle = d; g.beginPath(); g.moveTo(474, 992); g.lineTo(474, 929); g.quadraticCurveTo(500, 884, 526, 929); g.lineTo(526, 992); g.fill();
    g.strokeStyle = 'rgba(50,28,16,.6)'; g.lineWidth = 1.6; [487, 500, 513].forEach(function (x) { g.beginPath(); g.moveTo(x, 908); g.lineTo(x, 992); g.stroke(); });
    g.fillStyle = '#f2c65a'; g.beginPath(); g.arc(518, 954, 3.4, 0, 7); g.fill();
    g.fillStyle = '#3a2417'; g.beginPath(); g.arc(494, 806, 31, 0, 7); g.fill();
    g.strokeStyle = '#a9794a'; g.lineWidth = 6; g.beginPath(); g.arc(494, 806, 28, 0, 7); g.stroke();
    var w = g.createRadialGradient(494, 800, 2, 494, 806, 25); w.addColorStop(0, '#fff3b8'); w.addColorStop(1, '#f0a83e');
    g.fillStyle = w; g.beginPath(); g.arc(494, 806, 24, 0, 7); g.fill();
    g.strokeStyle = '#7a5230'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(494, 782); g.lineTo(494, 830); g.moveTo(470, 806); g.lineTo(518, 806); g.stroke();
  }

  /* ---------- trang trí theo mốc ---------- */
  var DEN = [[196, 596, 74], [330, 560, 62], [622, 560, 58], [770, 590, 78], [560, 470, 52], [420, 505, 44]];
  function veDen(g, t) {
    DEN.forEach(function (d, i) {
      var p = P({ x: d[0], y: d[1] }), l = d[2], a = Math.sin(t * .9 + i * 1.7) * .05, x = p.x + Math.sin(a) * l, y = p.y + Math.cos(a) * l;
      g.strokeStyle = '#6d5236'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y - 26); g.lineTo(x, y); g.stroke();
      g.save(); g.translate(x, y); g.rotate(-a);
      g.fillStyle = '#7a5a35'; g.fillRect(-9, -3, 18, 6);
      g.fillStyle = 'rgba(255,238,170,.55)'; g.strokeStyle = 'rgba(255,255,240,.75)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-9, 3); g.quadraticCurveTo(-17, 12, -14, 26); g.quadraticCurveTo(-11, 34, 0, 34); g.quadraticCurveTo(11, 34, 14, 26); g.quadraticCurveTo(17, 12, 9, 3); g.closePath(); g.fill(); g.stroke();
      g.restore(); d.x = x; d.y = y + 18;
    });
  }
  function veXichDu(g, t) {                 // xích đu và bàn trà nấm
    var p = P({ x: 826, y: 560 }), a = Math.sin(t * .8) * .06, L = 905 - p.y;
    g.save(); g.translate(p.x, p.y); g.rotate(a); g.strokeStyle = '#8a6a43'; g.lineWidth = 3; g.beginPath(); g.moveTo(-28, -10); g.lineTo(-30, L); g.moveTo(28, -14); g.lineTo(30, L); g.stroke();
    g.fillStyle = '#6d4527'; g.fillRect(-42, L + 4, 84, 5); g.fillStyle = '#a06a3c'; g.fillRect(-42, L - 4, 84, 9); g.restore();
    function nam(x, y, w, h, mu) {
      g.fillStyle = 'rgba(12,24,12,.35)'; g.beginPath(); g.ellipse(x, y + 1, w * .75, 6, 0, 0, 7); g.fill();
      var c = g.createLinearGradient(x - w * .3, 0, x + w * .3, 0); c.addColorStop(0, '#cdb892'); c.addColorStop(1, '#f7ebcf'); g.fillStyle = c;
      g.beginPath(); g.moveTo(x - w * .2, y - h * .6); g.quadraticCurveTo(x - w * .16, y - h * .2, x - w * .28, y); g.lineTo(x + w * .28, y); g.quadraticCurveTo(x + w * .16, y - h * .2, x + w * .2, y - h * .6); g.fill();
      var m = g.createLinearGradient(0, y - h, 0, y - h * .5); m.addColorStop(0, mu[0]); m.addColorStop(1, mu[1]); g.fillStyle = m;
      g.beginPath(); g.ellipse(x, y - h * .62, w * .62, h * .4, 0, Math.PI, 0); g.quadraticCurveTo(x, y - h * .48, x - w * .62, y - h * .62); g.fill();
      g.fillStyle = 'rgba(255,250,230,.85)'; [[-.3, .78, .06], [.05, .9, .08], [.34, .76, .055]].forEach(function (d) { g.beginPath(); g.ellipse(x + d[0] * w, y - h * d[1], w * d[2], w * d[2] * .7, 0, 0, 7); g.fill(); });
    }
    nam(92, 1036, 46, 40, ['#e98a4f', '#bf5a2e']); nam(212, 1040, 44, 38, ['#e98a4f', '#bf5a2e']); nam(152, 1048, 108, 74, ['#e2685a', '#b03a36']);
    g.fillStyle = '#fff6e2'; g.beginPath(); g.ellipse(152, 972, 11, 8, 0, 0, Math.PI); g.fill(); g.fillRect(141, 968, 22, 4);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(152, 962); g.quadraticCurveTo(152 + Math.sin(t * 2) * 5, 952, 152, 942); g.stroke();
  }
  function veSuoi(g, t) {                   // Suối Gương thu nhỏ và cây cầu
    var i, r = rng(12);
    g.save(); g.translate(700, 1122);
    function ao(k) { g.beginPath(); g.moveTo(-330 * k, 4); g.bezierCurveTo(-250 * k, -30 * k, -90 * k, -20 * k, 10, -30 * k); g.bezierCurveTo(130 * k, -40 * k, 250 * k, -24 * k, 330 * k, 0); g.bezierCurveTo(260 * k, 34 * k, 120 * k, 26 * k, 10, 36 * k); g.bezierCurveTo(-110 * k, 44 * k, -260 * k, 30 * k, -330 * k, 4); g.closePath(); }
    g.fillStyle = 'rgba(38,58,30,.55)'; ao(1.06); g.fill(); g.fillStyle = 'rgba(96,82,54,.9)'; ao(1.025); g.fill();
    var c = g.createLinearGradient(0, -34, 0, 40); c.addColorStop(0, '#d7ecd9'); c.addColorStop(.45, '#8cc3bd'); c.addColorStop(1, '#3f7f86'); g.fillStyle = c; ao(1); g.fill();
    g.save(); ao(1); g.clip(); g.strokeStyle = '#fff'; g.lineWidth = 2;
    for (i = 0; i < 16; i++) { var x = ((i * 97 + t * 12) % 660) - 330, y = -22 + (i * 23 % 52); g.globalAlpha = .16 + .2 * Math.abs(Math.sin(t * .8 + i)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 16, y - 3, x + 36, y); g.stroke(); }
    g.restore(); g.globalAlpha = 1;
    for (i = 0; i < 26; i++) { var u = r() * 6.28, X = Math.cos(u) * 330, Y = Math.sin(u) * 33, R = 5 + r() * 10; g.fillStyle = ['#8f8a78', '#a7a18c', '#767264'][i % 3]; g.beginPath(); g.ellipse(X, Y, R, R * .62, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,240,.22)'; g.beginPath(); g.ellipse(X + R * .2, Y - R * .2, R * .5, R * .22, 0, 0, 7); g.fill(); }
    for (i = 0; i < 70; i++) { var v = r() * 6.28, gx = Math.cos(v) * 338, gy = Math.sin(v) * 36 + 2, h = 10 + r() * 26; g.strokeStyle = ['#5f8a3e', '#77a04a', '#456e33'][i % 3]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx, gy - h * .6, gx + (r() - .5) * 18, gy - h); g.stroke(); }
    g.translate(60, 0); g.lineCap = 'round';
    function vai(o) { g.beginPath(); for (var z = -5; z <= 5; z++) { var X = z * 17, Y = -30 + z * z * 1.5 + o; z === -5 ? g.moveTo(X, Y) : g.lineTo(X, Y); } g.stroke(); }
    function cot(o) { [-5, -2.5, 0, 2.5, 5].forEach(function (z) { var Y = -30 + z * z * 1.5 + o; g.beginPath(); g.moveTo(z * 17, Y); g.lineTo(z * 17, Y + 26); g.stroke(); }); }
    g.strokeStyle = '#5d3c22'; g.lineWidth = 4; vai(-30); cot(-30);
    for (i = -5; i <= 5; i++) { var yy = -32 + i * i * 1.5; g.fillStyle = i % 2 ? '#a57343' : '#bd8955'; g.beginPath(); g.moveTo(i * 17 - 8, yy); g.lineTo(i * 17 + 8, yy); g.lineTo(i * 17 + 9, yy + 26); g.lineTo(i * 17 - 7, yy + 26); g.fill(); }
    g.strokeStyle = '#7d5430'; g.lineWidth = 5; vai(-4); cot(-4); g.restore();
  }
  var GIO = { x: 372, y: 1040 };
  function veGio(g) {
    var x = GIO.x, y = GIO.y, n = Math.min(9, Math.ceil(s.hai / 6)), i;
    g.fillStyle = 'rgba(12,24,12,.4)'; g.beginPath(); g.ellipse(x, y + 2, 50, 9, 0, 0, 7); g.fill();
    g.strokeStyle = '#8b6238'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y - 34, 37, 40, 0, Math.PI, 0); g.stroke();
    if (s.hai > 0) for (i = 0; i < n; i++) { var c = i % 5, h = Math.floor(i / 5); g.drawImage(qua_sp[4], x - 62 + c * 15 + h * 8 + 8, y - 80 - h * 13, 58, 58); }
    var b = g.createLinearGradient(x - 42, 0, x + 42, 0); b.addColorStop(0, '#8d6137'); b.addColorStop(1, '#d9a562'); g.fillStyle = b;
    g.beginPath(); g.moveTo(x - 43, y - 38); g.lineTo(x + 43, y - 38); g.quadraticCurveTo(x + 38, y, x + 28, y); g.lineTo(x - 28, y); g.quadraticCurveTo(x - 38, y, x - 43, y - 38); g.fill();
    g.strokeStyle = 'rgba(90,56,28,.55)'; g.lineWidth = 2; for (i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x - 41 + i * 2, y - 38 + i * 9.5); g.lineTo(x + 41 - i * 2, y - 38 + i * 9.5); g.stroke(); }
    for (i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(x + i * 12, y - 36); g.lineTo(x + i * 9, y - 1); g.stroke(); }
    g.strokeStyle = '#c79255'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 43, y - 38); g.lineTo(x + 43, y - 38); g.stroke();
  }

  /* ---------- dưới gốc ---------- */
  function veDuoiGoc(g) {
    var r = rng(77), i, n = Math.min(90, s.rung), m = Math.min(9, s.hu);
    for (i = 0; i < n; i++) {
      var a = r() * 6.28, d = Math.sqrt(r()), x = 500 + Math.cos(a) * d * 400, y = 1024 + Math.sin(a) * d * 40, q = r() * 6.28, k = .42 + r() * .22, st = r() < .75 ? 1 : 2;
      g.save(); g.translate(x, y); g.rotate(q); g.scale(k, k * .72); g.globalAlpha = .95; g.drawImage(la_sp['le' + st], -50, -30); g.restore();
    }
    for (i = 0; i < m; i++) { var x2 = 500 + (r() * 2 - 1) * 330, y2 = 1012 + r() * 44; g.drawImage(qua_sp[9], x2 - 34, y2 - 40, 68, 68); }
  }

  /* ---------- vẽ một khung hình ---------- */
  function nenRung(g, w, h) {
    var a = hinh.rung; if (!a) { g.fillStyle = '#2c4a37'; g.fillRect(0, 0, w, h); return; }
    // đường chân trời trong ảnh (52% chiều cao) nằm hơi trên mặt đất của cây
    var chan = OY + (DAT - 70) * S, k = Math.max(w / a.width, chan / (a.height * .52), (h - chan) / (a.height * .48));
    g.drawImage(a, (w - a.width * k) / 2, chan - a.height * .52 * k, a.width * k, a.height * k);
    var m = g.createRadialGradient(w / 2, OY + 400 * S, 20, w / 2, OY + 400 * S, 620 * S); m.addColorStop(0, 'rgba(255,246,206,.5)'); m.addColorStop(1, 'rgba(255,246,206,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h);
  }
  function nhanVat(g, ten, x, y, h, lat, t, pha) {
    var a = hinh[ten]; if (!a) return; var w = h * a.width / a.height, tho = 1 + Math.sin(t * 1.5 + pha) * .008;
    g.fillStyle = 'rgba(12,24,12,.35)'; g.beginPath(); g.ellipse(x, y, w * .42, h * .035 + 3, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.scale(lat ? -1 : 1, tho); g.drawImage(a, -w / 2, -h, w, h); g.restore();
  }
  function veLa(g, i, t) {
    var st = +s.la[i]; if (!st) return;
    var l = la[i], p = P(l), gio = Math.sin(t * .9 + p.x * .008) * .5 + Math.sin(t * 1.7 + l.pha) * .5, a = l.goc + gio * (giam ? .01 : .05), k = l.to * (st === 4 ? .8 : 1) * .5, hu = null;
    for (var z = 0; z < hieu.length; z++) if (hieu[z].i === i && hieu[z].loai === 'la') hu = hieu[z];
    if (hu) k *= 1 + Math.sin(Math.min(1, hu.t / .7) * Math.PI) * .35;
    var c = la_sp[st + '' + l.kieu + l.sac];
    g.save(); g.translate(p.x + gio * 2.2, p.y); g.rotate(a); g.scale(k, k); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
  }
  function veQua(g, i, t) {
    var st = s.qua[i]; if (st === '0') return;
    var q = quaCho[i], p = P(q), a = Math.sin(t * 1.1 + q.pha) * .06, k = 1;
    for (var z = 0; z < hieu.length; z++) if (hieu[z].i === i && hieu[z].loai === 'qua') k = 1 + Math.sin(Math.min(1, hieu[z].t / .8) * Math.PI) * .4;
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
    veDuoiGoc(g);
    var an = thoai || {};
    nhanVat(g, ngheAn > 0 ? 'tiboNghe' : (an.tibo || 'tibo'), 268, 1050, ngheAn > 0 ? 178 : 214, false, t, 0);
    veGio(g);
    nhanVat(g, an.wisp || (dem > .6 ? 'wispNgu' : 'wisp'), 712, 1046, dem > .6 && !an.wisp ? 108 : 138, false, t, 2);
  }
  function anhSang(g, w, h, t) {
    if (dem > .01) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(' + Math.round(lerp(255, 104, dem)) + ',' + Math.round(lerp(255, 122, dem)) + ',' + Math.round(lerp(255, 178, dem)) + ',1)'; g.fillRect(0, 0, w, h); }
    g.globalCompositeOperation = 'lighter';
    function quang(x, y, R, m, a) { var X = OX + x * S, Y = OY + y * S, r = R * S, c = g.createRadialGradient(X, Y, 0, X, Y, r); c.addColorStop(0, 'rgba(' + m + ',' + a + ')'); c.addColorStop(1, 'rgba(' + m + ',0)'); g.fillStyle = c; g.fillRect(X - r, Y - r, r * 2, r * 2); }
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
      if (h.la) { g.scale(h.k, h.k * (.55 + .45 * Math.abs(Math.cos(h.w)))); g.drawImage(la_sp['le' + h.la], -50, -30); }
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
      h.vy = Math.min(h.la ? 78 : 900, h.vy + (h.la ? 60 : 900) * dt); h.w = (h.w || 0) + dt * 3; h.x += (h.la ? Math.sin(h.w) * 46 : 0) * dt; h.y += h.vy * dt; h.a = (h.a || 0) + (h.la ? Math.cos(h.w) * 1.4 : 3) * dt;
      if (h.y >= h.san) { if (h.xong) h.xong(); return false; }
      return true;
    });
    if (!giam && Math.random() < dt * .16 && hat.length < 6) hat.push({ la: 3, x: 200 + Math.random() * 600, y: 260, vy: 10, k: .26, w: Math.random() * 6, san: 1030, mo: .85 });
  }
  function ve() {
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
    dungHinh(); dungLa(); dungQua(); var r = rng(5); for (var i = 0; i < 26; i++) dom.push({ x: 30 + r() * 940, y: 420 + r() * 620, v: .7 + r() * 1.2, p: r() * 6.28 });
    var can = Object.keys(ANH).filter(function (k) { return ANH[k]; });
    var tai = Promise.all(can.map(function (k) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { hinh[k] = im; ok(); }; im.onerror = ok; im.src = ANH[k]; }); }));
    window.addEventListener('resize', coLai); document.addEventListener('visibilitychange', function () { document.hidden ? dung() : tiep(); });
    return tai.then(function () { coLai(); tiep(); });
  }
  function tiep() { if (!chay) { chay = true; truoc = performance.now(); requestAnimationFrame(khung); } }
  function dung() { chay = false; }
  function dat(st) { s = JSON.parse(JSON.stringify(st)); mocHien = s.moc; }
  function toMan(p) { return { x: (OX + p.x * S) / dpr, y: (OY + p.y * S) / dpr }; }
  function loe(p, m, R, a) { sang.push({ x: p.x, y: p.y, R: R || 70, m: m, a: a || .8, t: 0, d: 1.6 }); }

  /* Diễn lại từng chuyện trên cây rồi chốt về trạng thái mới */
  function dien(ev, moiS, xong) {
    if (!s) { dat(moiS); return xong && xong([]); }
    var cho = 0, cham = [];
    ev.forEach(function (e) {
      setTimeout(function () {
        var p;
        if (e.t === 'sang') { p = P(la[e.i]); loe(p, '226,255,160', 80); hieu.push({ loai: 'la', i: e.i, t: 0 }); }
        if (e.t === 'la') {
          p = P(la[e.i]);
          if (e.den === 0) hat.push({ la: 1, x: p.x, y: p.y, vy: 4, k: .42, w: 0, san: 1020 + Math.random() * 30, xong: function () { s.rung = Math.min(moiS.rung, s.rung + 1); } });
          else loe(p, e.den === 1 || e.den === 2 ? '255,200,110' : '200,255,150', 84);
          s.la = s.la.slice(0, e.i) + e.den + s.la.slice(e.i + 1); hieu.push({ loai: 'la', i: e.i, t: 0 });
        }
        if (e.t === 'qua') {
          p = P(quaCho[e.i]);
          if (e.tu === 9) hat.push({ qua: 9, x: p.x, y: p.y, vy: 0, san: 1022, xong: function () { s.hu = Math.min(moiS.hu, s.hu + 1); } });
          else loe(p, e.den === 9 ? '190,150,110' : '255,190,110', 90);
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
        if (e.t === 'moc') { mocHien = e.moc; loe({ x: 500, y: 420 }, '255,240,170', 760, .75); s.la = moiS.la; }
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
    khoiDong: khoiDong, dat: dat, dien: dien, tiep: tiep, dung: dung, chup: chup, hinh: hinh,
    viTri: function (loai, i) { return toMan(P(loai === 'qua' ? quaCho[i] : la[i])); },
    datDem: function (v, ngay) { demDich = v ? 1 : 0; if (ngay) dem = demDich; }, laDem: function () { return demDich > .5; },
    lang: function (g) { ngheAn = g; }
  };
})();
