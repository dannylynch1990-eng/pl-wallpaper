// usage: node render.cjs data.json wallpaper.jpg [home|phone]
const {chromium}=require(process.env.CI?'playwright-core':'playwright'),fs=require('fs'),path=require('path');
const d=JSON.parse(fs.readFileSync(process.argv[2]));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const img=p=>'data:image/jpeg;base64,'+fs.readFileSync(p).toString('base64');
const zone=i=>i<4?'#2f7bff':i==4?'#ff9f1c':i>16?'#e4002b':'transparent';
const bg=d.photos?.[0]?`background-image:linear-gradient(90deg,rgba(4,12,38,.72),rgba(4,12,38,.45) 50%,rgba(4,12,38,.8)),url(${img(d.photos[0].file)})`:'background:linear-gradient(135deg,#0a1f5c,#040c26 60%,#3a0716)';
let day='';
const fx=d.fixtures.slice(0,10).map(f=>{const h=f.day!==day?`<h3>${esc(day=f.day)}</h3>`:'';return h+`<div class=f><b>${esc(f.home)}</b><i>${esc(f.time)}</i><b>${esc(f.away)}</b></div>`}).join('');
const home=process.argv[4]==='home',phone=process.argv[4]==='phone';
let html=`<style>*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;font-family:Inter;color:#fff;${bg};background-size:cover;background-position:center;position:relative}
.p{position:absolute;top:64px;background:rgba(5,14,44,.95);border-radius:10px;overflow:hidden}
.h{background:linear-gradient(90deg,#0b3fae,#0b2a78 65%,#d0021b 65.3%);padding:12px 22px;font-weight:800;font-size:25px}
#t{right:64px;width:680px}#x{left:64px;width:600px;padding-bottom:14px}
table{width:100%;border-collapse:collapse;font-size:20px;font-variant-numeric:tabular-nums}td,th{height:35px;text-align:center;border-bottom:1px solid rgba(255,255,255,.08)}th{font-size:15px;color:#b9c7ee}
.n{text-align:left;font-weight:600}td:first-child{border-left:6px solid var(--z);width:52px}td:last-child{font-weight:800}
h3{font-size:17px;color:#ffd23f;padding:12px 22px 5px}.f{display:grid;grid-template-columns:1fr 84px 1fr;align-items:center;height:37px;padding:0 22px;font-size:20px}.f b{font-weight:600}.f b:first-child{text-align:right}.f i{font-style:normal;font-weight:800;text-align:center;background:#0b3fae;border-radius:4px;margin:0 8px;font-size:17px;padding:3px 0}
.s{position:absolute;left:690px;top:64px;width:460px;display:grid;gap:14px}.s div{height:240px;border-radius:10px;background-size:cover;background-position:center;position:relative}.s span,#c{font-size:14px;background:rgba(4,12,38,.75);padding:4px 10px;border-radius:4px}.s span{position:absolute;left:10px;bottom:10px;font-size:16px;font-weight:600}
#c{position:absolute;right:64px;bottom:16px;color:#c9d4f3}</style>
<canvas id=cv width=1920 height=1080 style='position:absolute;left:0;top:0'></canvas><div class=p id=x><div class=h>UPCOMING FIXTURES</div>${fx}</div>
<div class=s>${(d.photos||[]).slice(1,4).map(p=>`<div style="background-image:url(${img(p.file)})"><span>${esc(p.name)}</span></div>`).join('')}</div>
<div class=p id=t><div class=h>PREMIER LEAGUE TABLE</div><table><tr><th><th class=n>Team<th>P<th>W<th>D<th>L<th>GD<th>Pts</tr>${d.table.map((r,i)=>`<tr><td style="--z:${zone(i)}">${i+1}<td class=n>${esc(r.team)}<td>${r.p}<td>${r.w}<td>${r.d}<td>${r.l}<td>${r.gd>0?'+':''}${r.gd}<td>${r.pts}</tr>`).join('')}</table></div>
<div id=c>${esc(d.note||'')}</div>`;
// Home version: keeps clear of TV Launcher's clock, two rows of app icons and its bottom-right button.
if(home){
  const half=(a,o)=>`<table><tr><th><th class=n>Team<th>P<th>GD<th>Pts</tr>${a.map((r,i)=>`<tr><td style="--z:${zone(i+o)}">${i+o+1}<td class=n>${esc(r.team)}<td>${r.p}<td>${r.gd>0?'+':''}${r.gd}<td>${r.pts}</tr>`).join('')}</table>`;
  const day=f=>esc(f.day.split(' ').map((w,i)=>i===1?w:w.slice(0,3)).join(' '));
  html=html.slice(0,html.indexOf('</style>'))+`
#t{left:740px;right:auto;top:535px;width:1116px}#t .c{display:grid;grid-template-columns:1fr 1fr;gap:16px}td,th{height:36px}
#x{left:64px;top:818px;width:640px;padding-bottom:4px}.h{padding:7px 22px;font-size:22px}
.f{grid-template-columns:110px 1fr 76px 1fr;height:35px;padding:0 14px;font-size:18px}.f span{color:#ffd23f;font-size:15px;font-weight:600}.f b:first-child{text-align:left}.f b:nth-child(2){text-align:right}
#c{left:740px;right:auto;bottom:62px}</style><canvas id=cv width=1920 height=1080 style='position:absolute;left:0;top:0'></canvas>
<div class=p id=x><div class=h>UPCOMING FIXTURES</div>${d.fixtures.slice(0,5).map(f=>`<div class=f><span>${day(f)}</span><b>${esc(f.home)}</b><i>${esc(f.time)}</i><b>${esc(f.away)}</b></div>`).join('')}</div>
<div class=p id=t><div class=h>PREMIER LEAGUE TABLE</div><div class=c>${half(d.table.slice(0,10),0)}${half(d.table.slice(10),10)}</div></div><div id=c>${esc(d.note||'')}</div>`;
}
// Phone version for a Galaxy Z Fold8 (1848x2448 inner, 1248x1972 cover): content stays in the middle 1480px so the
// narrower cover screen doesn't crop it, with clear space for the lock screen clock and bottom shortcuts.
if(phone){
  const half=(a,o)=>`<table><tr><th><th class=n>Team<th>P<th>GD<th>Pts</tr>${a.map((r,i)=>`<tr><td style="--z:${zone(i+o)}">${i+o+1}<td class=n>${esc(r.team)}<td>${r.p}<td>${r.gd>0?'+':''}${r.gd}<td>${r.pts}</tr>`).join('')}</table>`;
  const day=f=>esc(f.day.split(' ').map((w,i)=>i===1?w:w.slice(0,3)).join(' '));
  html=html.slice(0,html.indexOf('</style>'))+`
body{width:1848px;height:2448px;background:#0f4a24}#cv{position:absolute;left:-1252px;top:0;width:4352px;height:2448px}
.p{left:184px;right:auto;width:1480px}.h{padding:14px 32px;font-size:40px}
#t{top:680px;width:1480px;right:auto}#t .c{display:grid;grid-template-columns:1fr 1fr;gap:20px}table{font-size:42px}td,th{height:82px}th{height:56px;font-size:28px}td:first-child{width:86px;border-left-width:9px}.n{white-space:nowrap}
#x{left:184px;top:1650px;width:1480px;padding-bottom:8px}.f{grid-template-columns:250px 1fr 170px 1fr;height:82px;padding:0 32px;font-size:42px}.f span{color:#ffd23f;font-size:34px;font-weight:600}.f b:first-child{text-align:left}.f b:nth-child(2){text-align:right}.f i{font-size:38px;margin:0 14px;padding:6px 0}
#c{right:184px;bottom:222px;font-size:28px}</style><canvas id=cv width=1920 height=1080></canvas>
<div class=p id=t><div class=h>PREMIER LEAGUE TABLE</div><div class=c>${half(d.table.slice(0,10),0)}${half(d.table.slice(10),10)}</div></div>
<div class=p id=x><div class=h>UPCOMING FIXTURES</div>${d.fixtures.slice(0,5).map(f=>`<div class=f><span>${day(f)}</span><b>${esc(f.home)}</b><i>${esc(f.time)}</i><b>${esc(f.away)}</b></div>`).join('')}</div><div id=c>${esc(d.note||'')}</div>`;
}
(async()=>{const b=await chromium.launch(process.env.CI?{channel:'chrome'}:{}),p=await b.newPage(phone?{viewport:{width:1848,height:2448}}:{viewport:{width:1920,height:1080}});await p.setContent(html);await p.evaluate(()=>document.fonts.ready);if(!d.photos)await p.evaluate(()=>{
const c=document.getElementById('cv').getContext('2d');let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
let g=c.createLinearGradient(0,0,0,620);g.addColorStop(0,'#030818');g.addColorStop(1,'#16357f');c.fillStyle=g;c.fillRect(0,0,1920,1080);
const top=x=>330+90*Math.pow((x-960)/960,2)*-1,bot=x=>690+50*Math.pow((x-960)/960,2);
c.beginPath();c.moveTo(0,top(0));for(let x=0;x<=1920;x+=20)c.lineTo(x,top(x));for(let x=1920;x>=0;x-=20)c.lineTo(x,bot(x));c.fillStyle='#0a1638';c.fill();
for(let i=0;i<26000;i++){const x=R()*1920,v=R(),y=top(x)+44+v*(bot(x)-top(x)-50);if(Math.abs(v-.48)<.025)continue;c.fillStyle=['#c8102e','#e8ecf8','#2b5fd0','#7c8dbb','#1b2d63'][Math.floor(R()*5)];c.globalAlpha=.25+.45*R();c.fillRect(x,y,3,4)}c.globalAlpha=1;
c.lineWidth=30;c.strokeStyle='#1d2f66';c.beginPath();for(let x=0;x<=1920;x+=20)c.lineTo(x,top(x)+12);c.stroke();
c.save();c.beginPath();for(let x=0;x<=1920;x+=20)c.lineTo(x,bot(x));c.lineTo(1920,1080);c.lineTo(0,1080);c.clip();
for(let i=-12;i<12;i++){c.fillStyle=i%2?'#1c7a35':'#239043';c.beginPath();c.moveTo(960+i*95,680);c.lineTo(960+(i+1)*95,680);c.lineTo(960+(i+1)*230,1080);c.lineTo(960+i*230,1080);c.fill()}
c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=4;c.beginPath();c.moveTo(960,690);c.lineTo(960,1080);c.stroke();c.beginPath();c.ellipse(960,890,230,75,0,0,7);c.stroke();c.restore();
for(const x of[790,1050]){const y=top(x)-30;c.fillStyle='#24376f';c.fillRect(x-5,y,10,50);let q=c.createRadialGradient(x,y,0,x,y,330);q.addColorStop(0,'rgba(225,238,255,.75)');q.addColorStop(.15,'rgba(170,205,255,.28)');q.addColorStop(1,'rgba(120,170,255,0)');c.fillStyle=q;c.fillRect(x-330,y-330,660,660);c.fillStyle='#fff';for(let a=0;a<6;a++)for(let b=0;b<2;b++){c.beginPath();c.arc(x-40+a*16,y-8+b*16,6,0,7);c.fill()}}
c.fillStyle='rgba(3,8,28,.22)';c.fillRect(0,0,1920,1080)});await p.screenshot({path:process.argv[3],type:'jpeg',quality:92});await b.close()})();
