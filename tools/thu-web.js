// Thử web trên khung điện thoại: mở `python3 -m http.server 8123` ở thư mục gốc rồi chạy `node tools/thu-web.js [tên bài]`
const {chromium}=require('playwright'),A=require('assert');
(async()=>{const b=await chromium.launch();let dat=0,hong=0;const U='http://localhost:8123/';
const L=process.argv[2]&&new RegExp(process.argv[2]);const mo=async(ten,f,o={})=>{if(L&&!L.test(ten))return;const c=await b.newContext({viewport:{width:o.w||390,height:o.h||720},hasTouch:true,isMobile:!o.w||o.w<500});
 // bài thử không bao giờ được chạm cây chung thật: xoá URL Apps Script
 await c.route('**/js/config.js',async r=>{const x=await r.fetch();r.fulfill({response:x,body:(await x.text()).replace(/APPS_SCRIPT_URL:\s*'[^']*'/,"APPS_SCRIPT_URL: ''")})});const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));p.on('console',m=>m.type()=='error'&&e.push(m.text()));
 if(o.gio)await p.clock.setFixedTime(new Date(o.gio));
 try{await p.goto(U+(o.q||''));await p.waitForFunction(()=>!document.getElementById('cho'));await f(p,n=>p.screenshot({path:(process.env.ANH||'/tmp/')+'s-'+n+'.png'}));A.deepEqual(e,[]);dat++;if(!o.im)console.log('✓',ten)}catch(x){hong++;console.log('✗',ten,x.message.slice(0,300))}await c.close()};
const the=(p,t=15000)=>p.waitForSelector('#ket:not([hidden])',{timeout:t});
const chon=async(p,c)=>{await p.click('#nut-hoi');await p.click('.t-'+c);await the(p)};
const cach=async(p,id,c='buon')=>{await chon(p,c);await p.click('#ket .nut >> nth=0');await p.click('text=Xem tất cả các cách');await p.click('.cach-nut >> nth='+id);await p.waitForTimeout(500)};
const xong=(p,t=6000)=>p.waitForSelector('#ket:not([hidden]) >> text=Thử một cách khác',{timeout:t});
const cay=p=>p.evaluate(()=>Api.rieng());
// 8 cảm xúc: một chạm là cây nhận, rồi mới mời giải toả
let mau=['vui','binhyen','buon','gian','lo','met','codon','khota'];
for(let i=0;i<mau.length;i+=4)await Promise.all(mau.slice(i,i+4).map(c=>mo('một chạm '+c,async(p,s)=>{const a=await cay(p),nang=!['vui','binhyen'].includes(c),v0=(await p.evaluate(()=>Cay.demLa())).vang;A(v0>0);await chon(p,c);const v1=(await p.evaluate(()=>Cay.demLa())).vang;
 const z=await cay(p);let t=await p.textContent('#ket');A.equal(z.so,a.so+1);A.equal(z.xau-a.xau,nang?1:0);A.equal(z.la.includes('2'),nang);A.equal(t.includes('đóng góp một phần năng lượng nhỏ'),!nang,t);A.equal(t.includes('Hái thêm'),!nang,t);A.equal(await p.locator('#ket .can-giup').count(),nang?1:0);A.equal(await p.locator('.muc,.sau,.ds-giup').count(),0);A.equal(t.includes('rụng xuống gốc'),nang,t);A(nang?v1===v0-1:v1>=v0,v0+'>'+v1);await p.waitForTimeout(600);if(c==='vui'||c==='buon')await s('gop-'+c);
 await p.click('#ket .nut >> nth=0');await p.waitForTimeout(400);if(c==='buon')await s('goiy');A.equal(await p.locator('.cach-nut').count(),3);await p.click('text=Xem tất cả các cách');await p.click('.cach-nut:has-text("Đọc lời tử tế")');await p.click('text=Mình đọc xong');await xong(p);await p.waitForTimeout(500);if(c==='buon')await s('sau-cach');
 t=await p.textContent('#ket');const lines=await p.evaluate(k=>ND.xong[k],nang?'xau':'tot');A(lines.some(l=>t.includes(l)),t);A.equal((await cay(p)).so,a.so+1);
})));
await Promise.all([
mo('tắt tiếng giữ nguyên khi vào Nhạc rừng, chỉ người dùng bật lại',async(p,s)=>{await p.click('#nut-am');await cach(p,3);A.equal(await p.evaluate(()=>Am.bat()),false);await s('nhac-tat');await p.click('text=Bật tiếng để nghe');A.equal(await p.evaluate(()=>Am.bat()),true);A.equal(await p.locator('text=Bật tiếng để nghe').isVisible(),false);
 await p.click('.bai-nut >> nth=0');A.equal(await p.evaluate(()=>!!Am.dangChoi()),false);await p.click('.bai-nut >> nth=3');A.equal(await p.evaluate(()=>Am.dangChoi()),'suoi');await p.click('.to-nho button >> nth=0');A.equal(await p.evaluate(()=>Am.nhacNho()),true);await s('nhac');
 await p.click('.man .nut-am');A.equal(await p.evaluate(()=>Am.bat()),false);await p.reload();await p.waitForTimeout(800);A.equal(await p.evaluate(()=>Am.bat()),false);}),
mo('gọi giúp mở được trong hoạt động; hoạt động xong thì chờ đóng bảng',async(p,s)=>{await cach(p,4);await s('viet');await p.fill('textarea','thử');await p.click('text=Thả xuống suối');await p.click('.man-nut >> text=Cần người giúp');await p.waitForTimeout(600);await s('giup-trong-hoat-dong');await p.waitForTimeout(14000);A.equal(await p.locator('.ds-giup').count(),1);await p.click('.dong');await xong(p)}),
mo('gọi giúp trong màn viết không làm mất chữ',async p=>{await cach(p,4);await p.fill('textarea','chữ của mình');await p.click('.man .can-giup button');await p.click('.dong');A.equal(await p.inputValue('textarea'),'chữ của mình')}),
mo('thả lá: Xong rồi sau 4 giây',async(p,s)=>{await cach(p,4);await p.fill('textarea','Mình làm hỏng việc và cứ nghĩ mãi');await p.click('text=Thả xuống suối');await p.waitForTimeout(600);await s('tha0');await p.waitForTimeout(2400);await s('tha1');await p.waitForTimeout(1600);await s('tha');await p.click('.du-roi');await xong(p,1500)}),
mo('trong giờ trực: Ngày Mai đứng đầu',async p=>{await p.click('.day .giup');A((await p.textContent('.ds-giup li >> nth=0')).includes('096 306 1414'))},{gio:'2026-12-23T08:00:00Z'}),
mo('21 giờ thứ Tư: 111 đứng đầu',async(p,s)=>{await p.click('.day .giup');A((await p.textContent('.ds-giup li >> nth=0')).includes('Gọi 111'));await s('giup')},{gio:'2026-12-23T14:00:00Z'}),
mo('15 giờ thứ Hai: 111 đứng đầu',async p=>{await p.click('.day .giup');A((await p.textContent('.ds-giup li >> nth=0')).includes('Gọi 111'))},{gio:'2026-12-21T08:00:00Z'}),
mo('đủ 3 lượt thì cây đứng yên, vẫn dùng được hoạt động',async p=>{for(let i=0;i<4;i++){await chon(p,'met');const t=await p.textContent('#ket');A.equal(t.includes('đủ cho cây'),i===3,t);await p.click('text=Ngồi ngắm cây')}A.equal((await cay(p)).so,3);await cach(p,6);await p.click('text=Mình đọc xong');await xong(p)}),
mo('chỉ ngồi ngắm cây rồi quay lại',async p=>{await p.click('#nut-hoi');await p.click('text=Mình chỉ muốn ngồi ngắm cây');await p.waitForTimeout(700);A(await p.evaluate(()=>document.getElementById('day').classList.contains('an')));await p.mouse.click(190,300);await p.waitForTimeout(500);A(!await p.evaluate(()=>document.getElementById('day').classList.contains('an')));A.equal((await cay(p)).so,0)}),
mo('cây cũ trên máy được đổi sang luật mới',async p=>{await p.evaluate(()=>{const s=LuatCay.moi('2026-12-20');s.la='1'.repeat(9)+s.la.slice(9);s.qua='9'+s.qua.slice(1);delete s.vang;delete s.ngay;s.thang='2026-12';s.rung=3;s.hu=1;localStorage.setItem('ln_cay_rieng',JSON.stringify(s))});await p.reload();await p.waitForTimeout(1200);const z=await cay(p);A(/^[02-5]+$/.test(z.la)&&z.vang)}),
]);
await Promise.all([
mo('đốn củi: chạm nhanh vẫn xong',async(p,s)=>{await cach(p,0,'gian');await p.waitForTimeout(400);await s('cui1');let n=0;const t=Date.now();while(Date.now()-t<40000){if(await p.evaluate(()=>{const c=document.querySelector('.choi');if(c.classList.contains('nhuong'))return 1;c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}))break;n++;if(n==25)await s('cui2');await p.waitForTimeout(260)}console.log('   chạm',n,'lần,',(Date.now()-t)/1000,'giây');await p.waitForTimeout(6500);await s('cui3');await xong(p,60000)}),
mo('đốn củi: dừng sớm vẫn tính',async p=>{await cach(p,0);for(let i=0;i<14;i++){await p.evaluate(()=>document.querySelector('.choi').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));await p.waitForTimeout(260)}await p.click('text=Đủ rồi, mình nhóm lửa thôi');await xong(p,60000)}),
mo('trống nấm',async(p,s)=>{await cach(p,1);await p.locator('.nam').first().dispatchEvent('pointerdown');await s('trong');await xong(p,80000)}),
mo('thở 1 phút',async(p,s)=>{await cach(p,2);await s('tho0');await p.click('text=1 phút');await p.waitForTimeout(5500);await s('tho');await xong(p,80000)}),
mo('thả đèn trời',async(p,s)=>{await cach(p,5);await s('den0');await p.fill('textarea','Mong cả nhà bình an');await p.click('text=Thả đèn');await p.waitForTimeout(2500);await p.mouse.click(90,500);await p.mouse.click(300,560);await p.waitForTimeout(2000);await s('den');A.equal(await p.locator('textarea').count(),0);A(!(await p.evaluate(()=>JSON.stringify(localStorage))).includes('bình an'));await p.click('.du-roi');await xong(p)}),
mo('gửi lời',async p=>{await cach(p,7);await p.click('.cau >> nth=1');await xong(p)}),
mo('gom đom đóm',async p=>{await cach(p,8);await xong(p,80000)}),
mo('lọ niềm vui',async p=>{await cach(p,9);await p.fill('textarea','Được mẹ gọi');await p.click('text=Cất vào lọ');await xong(p)}),
mo('màn chọn và thông tin',async(p,s)=>{await p.click('#nut-hoi');await p.waitForTimeout(500);await s('hoi');await p.click('.dong');await p.click('#nut-tin');await p.waitForTimeout(400);await s('tin');await p.click('.dong')}),
mo('chọn xong thì cây tự sáng',async(p,s)=>{await p.click('#nut-hoi');await p.waitForTimeout(500);await p.click('.t-buon');await p.waitForTimeout(700);await s('sang');await p.waitForTimeout(2600);await s('roi');await p.waitForTimeout(2200);await s('roi2');A.equal(await p.locator('.bay').count(),0);await the(p)}),
mo('Wisp còn thức lúc 21 giờ',async(p,s)=>{await p.waitForTimeout(600);await s('wisp21')},{gio:'2026-12-23T14:00:00Z'}),
mo('Wisp ngủ lúc 23 giờ',async(p,s)=>{await p.waitForTimeout(600);await s('wisp23')},{gio:'2026-12-23T16:00:00Z'}),
mo('rụng quá số lá vàng vẫn còn lá để rụng',async p=>{const r=await p.evaluate(()=>{const a=[];for(let i=0;i<10;i++){Cay.rung();a.push(Cay.demLa().vang)}return a});A.deepEqual(r.slice(0,8),[5,4,3,2,1,0,5,4],r.join())}),
mo('chạm nhầm thì chọn lại được, cây không đổi',async(p,s)=>{await p.click('#nut-hoi');await p.click('.t-buon');await p.waitForTimeout(600);await s('chonlai');await p.click('.chon-lai');await p.waitForTimeout(2500);A.equal((await cay(p)).so,0);A.equal(await p.locator('#ket:not([hidden])').count(),0);await p.click('.t-vui');await the(p);A.equal((await cay(p)).so,1);A.equal(await p.locator('.chon-lai').count(),0)}),
mo('màn 320px',async(p,s)=>{await chon(p,'buon');await p.waitForTimeout(500);await s('320ket');await p.click('text=Ngồi ngắm cây');await p.click('#nut-hoi');await p.waitForTimeout(400);await s('320a');await p.click('.dong');await cach(p,3);await s('320b')},{w:320,h:568}),
mo('thu hoạch và lên mốc',async(p,s)=>{await p.click('text=Xem trước');await p.click('text=Diễn thu hoạch');await p.waitForTimeout(2600);await s('hai');await p.waitForTimeout(6000);const z=await cay(p);A.equal(z.hai,4);A.equal(z.moc,0)},{q:'?xem=1'}),
]);
console.log('đạt',dat,'hỏng',hong);await b.close()})()
