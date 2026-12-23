// Chạy thử luật của cây: node tools/mo-phong.js
const L=require('../js/engine.js');
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const N=8,avg=a=>a.reduce((x,y)=>x+y,0)/a.length,med=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const pd of [20,60])for(const p of [.8,.65,.5,.35]){
  const R=[];
  for(let k=0;k<N;k++){const r=rng(k*77+pd+p*100),s=L.moi('0');const moc={};let d3,rung3,lech=0;
    for(let d=1;d<=(pd==20?720:360);d++){L.sangThang(s,String(Math.floor((d-1)/30)));
      for(let j=0;j<pd;j++)L.gop(s,r()<p?'tot':'xau',null,r).forEach(e=>{if(e.t=='moc')moc[e.moc]=moc[e.moc]||d});
      if(d==90){d3=L.dem(s);rung3=s.rung;const c=Array(12).fill(0);[...s.la.slice(0,120)].forEach((x,i)=>{if(x!='0')c[i%12]++});lech=Math.max(...c)-Math.min(...c)}}
    R.push({d3,rung3,moc,lech,h:s.hai})}
  console.log(pd,p,'T3:',['xanh','vang','kho','non','trong','chin','qhu'].map(k=>k+' '+avg(R.map(x=>x.d3[k])).toFixed(0)).join(', '),'| rụng',avg(R.map(x=>x.rung3)).toFixed(0),'| lệch cành',avg(R.map(x=>x.lech)).toFixed(1),'| mốc (ngày):',[1,2,3,4,5,6].map(m=>med(R.map(x=>x.moc[m]||9999))).join(' '));
}
