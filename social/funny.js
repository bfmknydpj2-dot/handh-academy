// node social/funny.js posts.json outdir   -> one 1080x1350 picture for each post (made at double size)
// Types: board (station departures), dictionary (a page from a dictionary), quiz (one silly question)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const P=JSON.parse(fs.readFileSync(process.argv[2])),O=path.resolve(process.argv[3]);fs.mkdirSync(O,{recursive:true});
const ff=(n,f,w=400,s='normal')=>`@font-face{font-family:${n};font-weight:${w};font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname,'fonts',f)).toString('base64')})}`;
const css=ff('Cas','libre-caslon-text-latin-400-normal.woff2')+ff('Cas','libre-caslon-text-latin-400-italic.woff2',400,'italic')+ff('Cas','libre-caslon-text-latin-700-normal.woff2',700)+ff('CasD','libre-caslon-display-latin-400-normal.woff2')+ff('Dot','doto-latin-full-normal.woff2','100 900')+ff('Cab','cabin-latin-wght-normal.woff2','400 700')+`*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative}`;
const mark=(s,a,b,r=16)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect width="100" height="100" rx="${r}" fill="${a}"/><g stroke="${b}" stroke-width="8" fill="none"><path d="M26 24V76M50 24V76M74 24V76"/><path d="M26 60H50M50 40H74"/></g></svg>`;
const sign=(c,a,b)=>`<div class="sg" style="color:${c}">${mark(58,a,b)}<span>H&amp;H Academy</span><i>handhacademy.com</i></div><style>.sg{position:absolute;left:72px;right:72px;bottom:54px;display:flex;align-items:center;gap:18px;font:500 31px Cab}.sg i{margin-left:auto;font-style:normal;font-weight:450}</style>`;
const T={
board:p=>{const c={ok:'#FFB531',late:'#FFB531',no:'#FF6A4D'};return `<style>
body{background:#143726}.wall{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0c2618 0 3px,transparent 3px 216px),repeating-linear-gradient(0deg,#0c2618 0 3px,transparent 3px 108px),linear-gradient(180deg,#235440,#143726 55%,#0f2c1e)}.wall:after{content:"";position:absolute;inset:0;background:radial-gradient(120% 60% at 50% 38%,rgba(255,196,96,.16),transparent 70%),linear-gradient(180deg,rgba(255,255,255,.07),transparent 30%)}
h1{position:absolute;left:72px;right:72px;top:74px;font:500 76px/1.06 Cab;letter-spacing:-1.6px;color:#FBF7EC;text-wrap:balance}
.rod{position:absolute;top:292px;height:58px;width:14px;background:linear-gradient(90deg,#1a1a1a,#777 45%,#222)}
.bx{position:absolute;left:48px;right:48px;top:348px;height:842px;border-radius:20px;background:linear-gradient(180deg,#3a3d3d,#1b1d1d 12%,#121313);box-shadow:0 50px 70px -20px rgba(0,0,0,.65),inset 0 2px 0 rgba(255,255,255,.25),inset 0 -3px 0 #000;padding:20px}
.sc{height:100%;border-radius:8px;background:#0a0806;box-shadow:inset 0 0 50px #000;padding:28px 34px 0;font-family:Dot;font-weight:900;color:#FFB531;text-shadow:0 0 9px rgba(255,160,30,.5);position:relative;overflow:hidden}
.sc:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.075) 0 24%,transparent 24.3%)}
.hd{display:flex;justify-content:space-between;font-size:40px;color:#FFE3AE;padding-bottom:16px;border-bottom:3px solid #3a2c12}
.r{display:grid;grid-template-columns:152px 1fr auto;gap:18px;align-items:baseline;font-size:50px;line-height:1.02;padding:23px 0 0}.r b{font-weight:900}.r u{text-decoration:none;font-size:38px;text-align:right}
.nt{position:absolute;left:34px;right:34px;bottom:26px;padding-top:18px;border-top:3px solid #3a2c12;font-size:36px;line-height:1.12;color:#FFE3AE}</style>
<div class=wall></div><h1>${p.title}</h1><div class=rod style="left:200px"></div><div class=rod style="right:200px"></div><div class=bx><div class=sc><div class=hd><span>${p.head}</span><span>${p.clock}</span></div>${p.rows.map(r=>`<div class=r><span>${r[0]}</span><b>${r[1]}</b><u style="color:${c[r[3]||'ok']}">${r[2]}</u></div>`).join('')}<div class=nt>${p.note}</div></div></div>${sign('#FBF7EC','#FBF7EC','#143726')}`},
dictionary:p=>`<style>
body{background:#143726}.pg{position:absolute;left:54px;right:0;top:54px;bottom:142px;background:linear-gradient(90deg,#d8ceb6 0,#f3ecdb 5%,#fbf6ea 22%,#fbf6ea);border-radius:6px 0 0 6px;box-shadow:-26px 30px 60px rgba(0,0,0,.45),-8px 0 0 -2px #e9dfc8,-14px 6px 0 -4px #d8cdb2;padding:52px 76px 0 84px;color:#1b1b18;font-family:Cas}
.rn{display:flex;justify-content:space-between;align-items:baseline;font:700 30px Cas;border-bottom:2px solid #1b1b18;padding-bottom:14px}.rn i{font-weight:400;font-size:25px}
h1{font:400 84px/1 CasD;letter-spacing:-1px;margin:36px 0 34px}
.e{margin-bottom:calc(25px*var(--k,1));font-size:calc(32px*var(--k,1));line-height:1.38;padding-left:34px;text-indent:-34px}.e b{font-size:1.125em}.e i{font-size:.875em;color:#5c5a4e}.e .x{font-style:italic;color:#3d4a3f}
.hl{background:linear-gradient(transparent 6%,#F6DC8C 6% 92%,transparent 92%);box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:0 6px;margin:0 -6px}</style>
<div class=pg><div class=rn><span>${p.from}</span><i>${p.page}</i><span>${p.to}</span></div><h1>${p.title}</h1>${p.entries.map(e=>`<div class=e><span class="${e.mark?'hl':''}"><b>${e.word}</b> <i>${e.kind}</i> ${e.text}</span></div>`).join('')}</div>${sign('#FBF7EC','#FBF7EC','#143726')}`,
quiz:p=>`<style>
body{background:radial-gradient(90% 55% at 50% 40%,#22523d,#143726 75%);color:#FBF7EC}
h1{position:absolute;left:72px;right:72px;top:72px;font:500 88px/1.04 Cab;letter-spacing:-2px;text-wrap:balance}
.dr{position:absolute;left:0;right:0;top:${p.top||310}px;height:430px;display:flex;justify-content:center}.dr svg{height:100%;overflow:visible}
.op{position:absolute;left:72px;right:72px;bottom:168px;display:grid;gap:16px}.o{display:flex;align-items:center;gap:26px;height:92px;border-radius:46px;background:rgba(251,247,236,.07);box-shadow:inset 0 0 0 2px rgba(221,191,128,.45);padding:0 34px 0 18px;font:480 42px Cab}.o em{flex:none;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font:600 30px Cab;box-shadow:inset 0 0 0 2px #DDBF80;color:#DDBF80}
.o.y{background:#DDBF80;color:#143726;box-shadow:0 18px 34px -14px rgba(0,0,0,.6)}.o.y em{background:#143726;color:#DDBF80}.o.y svg{margin-left:auto}</style>
<h1>${p.title}</h1><div class=dr>${fs.readFileSync(path.join(__dirname,'funny',p.drawing+'.svg'),'utf8')}</div><div class=op>${p.options.map((o,i)=>`<div class="o ${i===p.answer?'y':''}"><em>${'ABCD'[i]}</em>${o}${i===p.answer?'<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#143726" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>':''}</div>`).join('')}</div>${sign('#FBF7EC','#FBF7EC','#143726')}`};
(async()=>{const b=await chromium.launch(),g=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
for(const p of P){await g.setContent(`<style>${css}</style>${T[p.type](p)}`);await g.evaluate(()=>document.fonts.ready);await g.waitForTimeout(200);
 // fill the space: bigger words on the page, even gaps between the rows on the board
 await g.evaluate(()=>{const pg=document.querySelector('.pg');if(pg){const E=[...document.querySelectorAll('.e')],end=()=>E[E.length-1].getBoundingClientRect().bottom,lim=pg.getBoundingClientRect().bottom-62;pg.style.setProperty('--k',1);for(let k=1.32;k>=.8;k-=.02){pg.style.setProperty('--k',k);if(end()<=lim)break}const gap=Math.min(26,(lim-end())/E.length);if(gap>0)E.forEach(e=>e.style.marginBottom=parseFloat(getComputedStyle(e).marginBottom)+gap+'px')}
  const nt=document.querySelector('.nt');if(nt){const R=[...document.querySelectorAll('.r')],f=nt.getBoundingClientRect().top-R[R.length-1].getBoundingClientRect().bottom-34;if(f>0)R.forEach(e=>e.style.paddingTop=23+f/R.length+'px')}});
 const bad=await g.evaluate(()=>{const o=[];for(const e of document.querySelectorAll('.r b'))if(e.getClientRects()[0].height>70)o.push('two lines on the board: '+e.textContent);for(const e of document.querySelectorAll('h1,.r b,.r u,.e,.o,.nt')){const r=e.getBoundingClientRect();if(r.right>1080||r.bottom>1350||e.scrollWidth>e.clientWidth+2)o.push(e.textContent.slice(0,30))}
  const S=document.querySelector('.nt'),R=[...document.querySelectorAll('.r')].pop();if(S&&R.getBoundingClientRect().bottom>S.getBoundingClientRect().top)o.push('board rows run into the note');
  const pg=document.querySelector('.pg'),E=[...document.querySelectorAll('.e')].pop();if(pg&&E.getBoundingClientRect().bottom>pg.getBoundingClientRect().bottom-20)o.push('dictionary page is too full');return o});
 await g.screenshot({path:path.join(O,p.name+'.png')});console.log(p.name,bad.length?'FIX: '+bad.join(' | '):'ok')}
await b.close()})();
