// Chép luật của cây (js/engine.js) vào apps-script/Code.gs. Chạy lại mỗi khi sửa engine.js hoặc khung.gs.
const fs = require('fs'), path = require('path'), G = path.join(__dirname, '..');
const E = [path.join(G, 'web/js/engine.js'), path.join(G, 'js/engine.js')].find(f => fs.existsSync(f));
fs.writeFileSync(path.join(G, 'apps-script/Code.gs'), fs.readFileSync(path.join(G, 'apps-script/khung.gs'), 'utf8') + '/* ===== Từ đây trở xuống là bản chép của js/engine.js, đừng sửa tay ===== */\n' + fs.readFileSync(E, 'utf8'));
console.log('Đã ghi apps-script/Code.gs');
