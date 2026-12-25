/* Lắng Nghe · âm thanh. Nhạc và tiếng động tạo bằng Web Audio, riêng bài nào có `tep` là file thu sẵn, nguồn ghi trong README. */
var Am = (function () {
  var ac = null, chinh, vang, nhacBus, bat = true, nho = false, dang = null;
  function mo() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return ac; }
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    // iPhone để im lặng thì tắt luôn Web Audio; 'playback' cho phát như app nghe nhạc (iOS 16.4 trở lên), muốn tắt thì bấm nút loa
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    ac = new A(); chinh = ac.createGain(); chinh.gain.value = bat ? .9 : 0;
    // ra: mức to chung của cả app, đặt sau bộ nén (bộ nén tự bù âm lượng nên hạ trước nó không ăn thua). Muốn to nhỏ thì chỉnh số này
    var nen = ac.createDynamicsCompressor(), ra = ac.createGain(); ra.gain.value = .22; chinh.connect(nen); nen.connect(ra); ra.connect(ac.destination);
    var n = ac.sampleRate * 3.2, ir = ac.createBuffer(2, n, ac.sampleRate);
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c), t = 0; for (var i = 0; i < n; i++) { t = t * .6 + (Math.random() * 2 - 1) * .4; d[i] = t * Math.pow(1 - i / n, 2.6); } }
    vang = ac.createConvolver(); vang.buffer = ir; var g = ac.createGain(); g.gain.value = .9; vang.connect(g); g.connect(chinh);
    nhacBus = ac.createGain(); nhacBus.gain.value = nho ? .45 : 1; nhacBus.connect(chinh);
    return ac;
  }
  function not(f, t, dai, to, kieu, ra, am) {   // một nốt gảy mềm
    var o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter();
    o.type = kieu || 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.003; var g2 = ac.createGain(); g2.gain.value = .22;
    l.type = 'lowpass'; l.frequency.value = am || 2400; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dai);
    o.connect(l); o2.connect(g2); g2.connect(l); l.connect(g); g.connect(ra || chinh); g.connect(vang); o.start(t); o2.start(t); o.stop(t + dai + .05); o2.stop(t + dai + .05);
  }
  function tamNen(f, t, dai, to, ra) {          // âm nền kéo dài
    [1, 1.004, .5].forEach(function (k, i) {
      var o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = i === 2 ? 'sine' : 'triangle'; o.frequency.value = f * k; l.type = 'lowpass'; l.frequency.value = 620;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + dai * .4); g.gain.linearRampToValueAtTime(0, t + dai); o.connect(l); l.connect(g); g.connect(ra); g.connect(vang); o.start(t); o.stop(t + dai + .1);
    });
  }
  var nhieuBuf = null;
  function nhieu(ra, loc, tan, Q, to) {
    if (!nhieuBuf) { nhieuBuf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate); var d = nhieuBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = ac.createBufferSource(); s.buffer = nhieuBuf; s.loop = true; var f = ac.createBiquadFilter(); f.type = loc; f.frequency.value = tan; f.Q.value = Q || .7; var g = ac.createGain(); g.gain.value = to; s.connect(f); f.connect(g); g.connect(ra); s.start(); return { s: s, f: f, g: g };
  }
  function tiengNgan(tan, dai, to, loc) { if (!mo()) return; var n = nhieu(chinh, loc || 'bandpass', tan, 1.2, 0), t = ac.currentTime; n.g.gain.setValueAtTime(to, t); n.g.gain.exponentialRampToValueAtTime(.0001, t + dai); n.s.stop(t + dai + .05); }
  function chim(t, ra) { var f0 = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4); for (var i = 0; i < n; i++) { var o = ac.createOscillator(), g = ac.createGain(), s = t + i * .13; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f0 * (1.15 + Math.random() * .35), s + .07); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.022, s + .02); g.gain.linearRampToValueAtTime(0, s + .1); o.connect(g); g.connect(ra); g.connect(vang); o.start(s); o.stop(s + .12); } }
  function de(t, ra) { for (var i = 0; i < 4; i++) { var o = ac.createOscillator(), g = ac.createGain(), s = t + i * .055; o.frequency.value = 4300; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.007, s + .012); g.gain.linearRampToValueAtTime(0, s + .04); o.connect(g); g.connect(ra); o.start(s); o.stop(s + .05); } }

  // Đô, Mi, Son và Mi, Rê, Đô: giai điệu 3 nốt của Rừng Thì Thầm
  var N = { C3: 130.8, E3: 164.8, F3: 174.6, G3: 196, A3: 220, C4: 261.6, D4: 293.7, E4: 329.6, G4: 392, A4: 440, C5: 523.3, D5: 587.3, E5: 659.3, G5: 784 };
  // can: chỉnh để bốn bài cùng to khoảng -20 LUFS (đo 3 phút mỗi bài)
  var BAI = {
    // tep: phát file thu sẵn thay vì tạo bằng code. Suối hạt là bản ghi-ta tạo trên Google Flow Music, không phải CC0, xem README (-16 LUFS nên hạ can cho bằng các bài khác)
    rung: { can: .7, ten: 'Suối hạt', mota: 'Ghi-ta nhẹ nhàng', tep: 'assets/nhac/suoi-hat-ghita.mp3' },
    mua: { can: .86, ten: 'Mưa trên mái lá', mota: 'Mưa đều, đàn thưa', nen: [['highpass', 2600, .02], ['bandpass', 900, .055]], ho: ['A3', 'F3', 'C3', 'G3'], cau: [['E4', 'D4', 'C4'], ['C4', 'E4', 'G4'], ['A4', 'G4', 'E4']], nhip: 1.7, phu: null },
    dem: { ten: 'Đêm đom đóm', mota: 'Dế kêu và hộp nhạc nhỏ', nen: [['lowpass', 260, .06]], ho: ['C3', 'F3', 'A3', 'G3'], cau: [['E5', 'D5', 'C5'], ['C5', 'E5', 'G5'], ['G4', 'C5', 'D5']], nhip: 1.35, phu: de, dayPhu: 1.1 },
    suoi: { can: 1.11, ten: 'Suối Gương', mota: 'Nước chảy chậm qua đá', nen: [['bandpass', 520, .07], ['bandpass', 1500, .022]], ho: ['F3', 'C3', 'G3', 'A3'], cau: [['G4', 'E4', 'C4'], ['C4', 'D4', 'E4']], nhip: 2.1, phu: null, gon: 1 }
  };
  function dungNhac(nhanh) {
    if (!dang) return; var d = dang, t = ac.currentTime, g = d.g; dang = null; clearInterval(d.h); g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + (nhanh ? .4 : 1.6)); setTimeout(function () { d.n.forEach(function (x) { try { x.s.stop(); } catch (e) {} }); g.disconnect(); }, 2200);
  }
  var tepBuf = {};
  var thoBuf = {};
  function taiTep(tep) { return thoBuf[tep] || (thoBuf[tep] = fetch(tep).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function (e) { delete thoBuf[tep]; throw e; })); }
  function giaiTep(tep) {
    if (tepBuf[tep]) return Promise.resolve(tepBuf[tep]);
    return taiTep(tep).then(function (m) { return new Promise(function (ok, loi) { ac.decodeAudioData(m.slice(0), ok, loi); }); }).then(function (buf) { tepBuf[tep] = buf; return buf; });
  }
  function lap(buf, g) {   // phát lặp, bỏ khoảng lặng hai đầu do nén mp3 để không hở chỗ nối
      var x = buf.getChannelData(0), a = 0, z = x.length - 1; while (a < z && Math.abs(x[a]) < .0005) a++; while (z > a && Math.abs(x[z]) < .0005) z--;
      var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = a / buf.sampleRate; s.loopEnd = (z + 1) / buf.sampleRate; s.connect(g); s.start(0, s.loopStart); return s;
  }
  function choiTep(b, g, d) {
    function phat(buf) { if (dang === d) d.n.push({ s: lap(buf, g) }); }
    if (tepBuf[b.tep]) return phat(tepBuf[b.tep]);
    giaiTep(b.tep).then(function (buf) { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(d.to, ac.currentTime + 2.5); phat(buf); })
      .catch(function () { if (dang === d) { dang = null; veNen(); } });
  }
  // Nhạc nền ở màn cây. Điện thoại chỉ cho phát tiếng sau cú chạm đầu tiên
  var NEN = 'assets/nhac/suoi-hat-ghita.mp3', nenG = null, nenMuon = true, nenKhoi = false;
  function mucNen() { return nenMuon && !dang ? .4 : 0; }
  function veNen() { if (!nenG) return; var t = ac.currentTime; nenG.gain.cancelScheduledValues(t); nenG.gain.setValueAtTime(nenG.gain.value, t); nenG.gain.linearRampToValueAtTime(mucNen(), t + 1.2); }
  function batNen() {
    if (!mo()) return; nenKhoi = true; if (nenG) return;
    var g = nenG = ac.createGain(); g.gain.value = 0; g.connect(nhacBus);
    giaiTep(NEN).then(function (buf) { lap(buf, g); veNen(); }).catch(function () { if (nenG === g) nenG = null; });
  }
  function choiNhac(id, to) {
    if (!mo()) return; dungNhac(true); var b = BAI[id], g = ac.createGain(), t0 = ac.currentTime; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime((to || 1) * (b.can || 1), t0 + 2.5); g.connect(nhacBus);
    if (b.tep) { dang = { g: g, n: [], id: id, to: (to || 1) * (b.can || 1) }; veNen(); return choiTep(b, g, dang); }
    var ns = b.nen.map(function (x) { return nhieu(g, x[0], x[1], .7, x[2]); }), sau = t0 + .8, ho = 0, cau = 0, phu = t0 + 2;
    if (b.gon) ns.forEach(function (n, i) { var l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .23 + i * .31; lg.gain.value = n.f.frequency.value * .35; l.connect(lg); lg.connect(n.f.frequency); l.start(); ns.push({ s: l }); });
    function len() {
      if (ac.currentTime > sau + 4) sau = ac.currentTime + .2;  // quay lại từ nền: bỏ phần đã lỡ
      while (sau < ac.currentTime + 2.5) {
        var goc = N[b.ho[ho % b.ho.length]], d = b.nhip * 6; tamNen(goc, sau, d * 1.25, .05, g); tamNen(goc * 1.5, sau + .3, d * 1.2, .028, g);
        b.cau[cau % b.cau.length].forEach(function (n, i) { if (i < 2 || Math.random() < .9) not(N[n], sau + i * b.nhip + Math.random() * .05, 3.4, .085, 'sine', g); });
        if (Math.random() < .45) not(N[b.cau[cau % b.cau.length][0]] * 2, sau + b.nhip * 4, 3, .03, 'sine', g);
        cau += Math.random() < .3 ? 2 : 1; ho++; sau += d;
      }
      if (b.phu && phu < ac.currentTime + 1) { b.phu(Math.max(phu, ac.currentTime), g); phu = Math.max(phu, ac.currentTime) + b.dayPhu * (.5 + Math.random()); }
    }
    len(); dang = { g: g, n: ns, h: setInterval(len, 500), id: id }; veNen();
  }
  return {
    BAI: BAI, mo: mo, choiNhac: choiNhac, dungNhac: function (n) { if (ac) { dungNhac(n); veNen(); } },
    batNen: batNen, taiNen: function () { taiTep(NEN).catch(function () {}); }, nen: function (v) { nenMuon = v; veNen(); }, daKhoi: function () { return nenKhoi; }, mucNen: function () { return nenG ? mucNen() : 0; },
    nghi: function () { if (ac) ac.suspend(); }, thuc: function () { if (ac) mo(); }, dangChoi: function () { return dang && dang.id; },
    bat: function (v) { if (v === undefined) return bat; bat = v; if (ac) chinh.gain.linearRampToValueAtTime(v ? .9 : 0, ac.currentTime + .2); },
    nhacNho: function (v) { if (v === undefined) return nho; nho = v; if (ac) nhacBus.gain.linearRampToValueAtTime(v ? .45 : 1, ac.currentTime + .3); },
    bo: function (manh) { if (!mo()) return; var t = ac.currentTime; tiengNgan(1100 + Math.random() * 500, .09, .55 * manh); not(105 + Math.random() * 20, t, .16, .55 * manh, 'triangle', null, 500); },
    vut: function () { if (!mo()) return; var n = nhieu(chinh, 'bandpass', 500, 1.4, 0), t = ac.currentTime; n.g.gain.setValueAtTime(0, t); n.g.gain.linearRampToValueAtTime(.3, t + .07); n.g.gain.linearRampToValueAtTime(0, t + .16); n.f.frequency.linearRampToValueAtTime(1600, t + .14); n.s.stop(t + .2); },
    nut: function () { if (!mo()) return; tiengNgan(2300, .16, .4); tiengNgan(700, .22, .5); },
    trong: function (i, to) { if (!mo()) return; var f = [98, 130.8, 164.8, 196][i], t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); g.gain.setValueAtTime(.7 * (to || 1), t); g.gain.exponentialRampToValueAtTime(.0001, t + .55); o.connect(g); g.connect(chinh); g.connect(vang); o.start(t); o.stop(t + .6); tiengNgan(500, .04, .2); },
    dinh: function (i) { if (!mo()) return; not([N.C5, N.D5, N.E5, N.G5, N.A4 * 2][(i || 0) % 5], ac.currentTime, 1.6, .1); },
    baNot: function (buon) { if (!mo()) return; var t = ac.currentTime; (buon ? ['E4', 'D4', 'C4'] : ['C5', 'E5', 'G5']).forEach(function (n, i) { not(N[n], t + i * .3, 2.4, .11); }); },
    moc: function () { if (!mo()) return; var t = ac.currentTime + .1; ['C4', 'E4', 'G4', 'C5', 'E5', 'G5'].forEach(function (n, i) { not(N[n], t + i * .17, 3.4, .085); }); },
    het: function () { if (!mo()) return; not(N.G4, ac.currentTime, 3, .06); not(N.C5, ac.currentTime + .35, 3.4, .06); },
    giot: function () { if (!mo()) return; var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(980, t + .09); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g); g.connect(chinh); g.connect(vang); o.start(t); o.stop(t + .25); tiengNgan(900, .5, .07); },
    tho: function (len, dai) { if (!mo()) return; var n = nhieu(chinh, 'bandpass', len ? 500 : 900, .8, 0), t = ac.currentTime; n.g.gain.setValueAtTime(0, t); n.g.gain.linearRampToValueAtTime(.05, t + dai * .45); n.g.gain.linearRampToValueAtTime(0, t + dai); n.f.frequency.linearRampToValueAtTime(len ? 1100 : 380, t + dai); n.s.stop(t + dai + .1); },
    lua: function () { if (!mo()) return function () {}; var g = ac.createGain(); g.gain.value = 1; g.connect(chinh); var n = nhieu(g, 'lowpass', 300, .7, .1), h = setInterval(function () { if (Math.random() < .6) tiengNgan(1800 + Math.random() * 2000, .03 + Math.random() * .04, .1 + Math.random() * .12); }, 190); return function () { clearInterval(h); g.gain.linearRampToValueAtTime(0, ac.currentTime + 1); setTimeout(function () { n.s.stop(); }, 1200); }; }
  };
})();
window.Am = Am;
