// Chạy thử luật của cây: node tools/mo-phong.js
// Cột mốc là số ngày (trung vị của 7 lần chạy) để tới từng mốc; 0 là chưa tới trong 720 ngày.
const L = require('../js/engine.js');
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const giua = a => a.sort((x, y) => x - y)[a.length >> 1], ngay = d => new Date(Date.UTC(2026, 11, 22 + d)).toISOString().slice(0, 10);
for (const luot of [8, 20, 60, 500]) for (const p of [.65, .35, 0]) {
  const R = [];
  for (let k = 0; k < 7; k++) {
    const r = rng(k * 77 + luot + p * 100), s = L.moi(ngay(1)), moc = {}; let d90, itNhat = 999;
    for (let d = 1; d <= 720 && (d <= 90 || s.moc < 6); d++) {
      L.sangNgay(s, ngay(d));
      for (let j = 0; j < luot; j++) { L.gop(s, r() < p ? 'tot' : 'xau', null, r).forEach(e => { if (e.t === 'moc') moc[e.moc] = d; }); const x = L.dem(s); itNhat = Math.min(itNhat, (x.xanh + x.non) / L.soCho(L.cap(s.moc))); }
      if (d === 90) d90 = L.dem(s);
    }
    R.push({ moc, d90, itNhat });
  }
  console.log(`${luot} lượt/ngày, ${p * 100}% nhẹ hơn | ngày 90: ${R[0].d90.xanh + R[0].d90.non} xanh, ${R[0].d90.vang} vàng, ${R[0].d90.trong} trống | ít xanh nhất ${Math.round(Math.min(...R.map(x => x.itNhat)) * 100)}% | mốc: ${[1, 2, 3, 4, 5, 6].map(m => giua(R.map(x => x.moc[m] || 0))).join(' ')}`);
}
