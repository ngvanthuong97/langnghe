// Chạy thử Code.gs trên máy với Google Sheet giả.
const fs = require('fs'), path = require('path'), vm = require('vm'), A = require('assert');
function moi(gio0) {
  let now = gio0, khoa = false; const cache = {}, prop = {}, tabs = {}, D = Date;
  class NgayGia extends D { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } }
  const sh = t => ({ r: [], getLastRow() { return this.r.length; }, appendRow(x) { this.r.push(x.map(v => typeof v === 'string' && v[0] === "'" ? v.slice(1) : v)); }, setFrozenRows() {}, setColumnWidth() {}, getRange(a, b, h = 1, w = 1) { const s = this; const o = { getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => (s.r[a - 1 + i] || [])[b - 1 + j] ?? '')), setValues(v) { A.equal(v.length, h); v.forEach((x, i) => { A.equal(x.length, w); s.r[a - 1 + i] = s.r[a - 1 + i] || []; x.forEach((y, j) => s.r[a - 1 + i][b - 1 + j] = y); }); return o; }, setFontWeight: () => o, setBackground: () => o, setFontColor: () => o }; return o; } });
  const ss = { getId: () => 'S', getSheetByName: t => tabs[t], insertSheet: t => tabs[t] = sh(t) };
  const ctx = { Date: NgayGia, console, module: undefined,
    SpreadsheetApp: { getActive: () => ss, openById: () => ss, flush() {} },
    PropertiesService: { getScriptProperties: () => ({ setProperty: (k, v) => prop[k] = v, getProperty: k => prop[k] }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] && cache[k].h > now ? cache[k].v : null, put(k, v, s) { A.equal(typeof v, 'string'); A(k.length < 250 && v.length < 1e5 && s <= 21600); cache[k] = { v, h: now + s * 1000 }; }, remove: k => delete cache[k], removeAll: a => a.forEach(k => delete cache[k]) }) },
    LockService: { getScriptLock: () => ({ waitLock() { A(!khoa, 'khoá lồng nhau'); khoa = true; }, releaseLock() { khoa = false; } }) },
    Utilities: { formatDate: (d, tz, f) => new D(d).toLocaleDateString('sv-SE', { timeZone: tz }).slice(0, f.length) },
    ScriptApp: { getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyDays: () => ({ atHour: () => ({ create() {} }) }) }) }) },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: s => ({ s, setMimeType() { return this; } }) } };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '../apps-script/Code.gs'), 'utf8'), ctx); ctx.setup();
  return { tabs, tien: ms => now += ms, xem: () => JSON.parse(ctx.doGet({ parameter: { cay: '1' } }).s), gui: o => JSON.parse(ctx.doPost({ postData: { contents: typeof o === 'string' ? o : JSON.stringify(o) } }).s), ctx, sach: () => Object.keys(cache).forEach(k => delete cache[k]) };
}
module.exports = moi;
if (require.main === module) {
  let n = 0; const id = () => 'id' + String(++n).padStart(10, '0'), L = (sid, truoc, sau, them) => Object.assign({ loai: 'luot', id: id(), sid, truoc, muc: 3, cach: 'tho', sau }, them);
  const t = (ten, f) => { f(); console.log('✓', ten); }; const T0 = Date.parse('2026-12-23T03:00:00Z');
  t('cây mới, đúng dạng web cần', () => { const m = moi(T0), r = m.xem(); A(r.ok && /^[0-5]{168}$/.test(r.cay.la) && /^[0-49]{24}$/.test(r.cay.qua) && r.moc.length === 6); });
  t('tốt / xấu do máy chủ quyết', () => { const m = moi(T0); [['vui', 'nang', 'tot'], ['gian', 'nhe', 'tot'], ['gian', 'vay', 'xau'], ['buon', 'nang', 'xau']].forEach(([a, b, k], i) => { const c0 = m.xem().cay, c1 = m.gui(L('may' + i + 'xxxx', a, b, { ket: 'tot' })).cay; A.equal(c1[k], c0[k] + 1); }); });
  t('gửi lại cùng một lượt không bị tính đôi', () => { const m = moi(T0), l = L('mayaaaaa', 'gian', 'nhe'), a = m.gui(l), b = m.gui(l); A.deepEqual(a, b); A.equal(m.xem().cay.so, 1); A.equal(m.tabs.LuotCamXuc.r.length, 2); });
  t('mỗi máy 3 lượt một ngày, hôm sau tính lại', () => { const m = moi(T0); for (let i = 0; i < 5; i++) { const r = m.gui(L('maybbbbb', 'gian', 'nhe')); A.equal(!!r.het, i >= 3); } A.equal(m.xem().cay.so, 3); m.tien(7 * 3600e3); A(m.gui(L('maybbbbb', 'gian', 'nhe')).het, 'hết đệm 6 giờ vẫn nhớ'); m.tien(864e5); A(!m.gui(L('maybbbbb', 'gian', 'nhe')).het); });
  t('quá 60 lượt một phút thì cây đứng yên', () => { const m = moi(T0); let d = 0; for (let i = 0; i < 90; i++) if (m.gui(L('may' + String(i).padStart(6, '0'), 'gian', 'nang')).nghen) d++; A.equal(d, 30); A.equal(m.xem().cay.so, 60); m.tien(61e3); A(!m.gui(L('mayzzzzz', 'gian', 'nhe')).het); });
  t('dữ liệu lạ bị từ chối, cây không đổi', () => { const m = moi(T0); ['x', '{}', 'x'.repeat(700), L('may ddd', 'gian', 'nhe'), L('mayddddd', 'hasOwnProperty', 'nhe'), L('mayddddd', 'gian', 'zzz'), L('mayddddd', 'gian', 'nhe', { muc: 9 }), L('mayddddd', 'gian', 'nhe', { cach: '=1+1' }), { loai: 'loi', id: id(), sid: 'mayddddd', loi: 99 }].forEach(o => A.equal(m.gui(o).ok, false)); A.equal(m.xem().cay.so, 0); });
  t('sang tháng: dọn lá rụng, cây giữ nguyên, có dòng tổng kết', () => { const m = moi(Date.parse('2026-12-31T16:30:00Z')); for (let i = 0; i < 150; i++) { m.gui(L('may' + String(i).padStart(6, '0'), 'gian', 'nang')); m.tien(2e3); } const a = m.xem().cay; A(a.rung > 0); m.tien(3600e3); const b = m.xem().cay; A.equal(b.thang, '2027-01'); A.equal(b.rung, 0); A.equal(b.la, a.la); A.equal(b.qua, a.qua); A.equal(m.tabs.TongKetThang.r.length, 2); A.deepEqual(m.tabs.TongKetThang.r[1].slice(0, 4), ['2026-12', 0, 150, a.rung]); m.xem(); A.equal(m.tabs.TongKetThang.r.length, 2); });
  t('mất bộ nhớ đệm thì cây vẫn còn trong Sheet', () => { const m = moi(T0); m.gui(L('mayeeeee', 'gian', 'nhe')); const a = m.xem().cay; m.sach(); A.deepEqual(m.xem().cay, a); });
  t('lời tử tế được lưu và gửi cho người sau', () => { const m = moi(T0); m.gui({ loai: 'loi', id: id(), sid: 'mayfffff', loi: 4 }); A.deepEqual(m.xem().loi, [4]); });
  t('anh sửa CauHinh thì cây theo ngay sau 2 phút', () => { const m = moi(T0); m.tabs.CauHinh.r.find(r => r[0] === 'luot_moi_thiet_bi_ngay')[1] = 1; m.tien(121e3); m.gui(L('mayggggg', 'gian', 'nhe')); A(m.gui(L('mayggggg', 'gian', 'nhe')).het); });
}
