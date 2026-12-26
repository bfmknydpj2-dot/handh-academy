// Draws the pictures shown when a link is shared (WhatsApp, Facebook). Run: FONTS=fonts.css node src/art/share.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = path.join(__dirname, '../images/art'), OUT = path.join(__dirname, '../static');
const img = (f) => 'data:image/webp;base64,' + fs.readFileSync(path.join(A, f)).toString('base64');
const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(OUT, 'fonts/young-serif.woff2')).toString('base64');
const css = `@font-face{font-family:YS;src:url(${font})}*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;position:relative;overflow:hidden;background:#F9F8F6;color:#1a1a1a;font-family:"DM Sans",sans-serif}
.lg{position:absolute;left:60px;top:44px;display:flex;align-items:center;gap:16px;font:400 38px/1 YS}.lg svg{width:62px}.lg b{font-weight:400;color:#1B4332}
h1{position:absolute;left:60px;font:400 76px/1.1 YS;letter-spacing:-.01em;font-variant-numeric:lining-nums}
p{position:absolute;left:60px;font-size:35px;line-height:1.35;color:#4a4740;font-variant-numeric:lining-nums}
.tx{position:absolute;left:60px;top:116px;bottom:18px;width:640px;display:flex;flex-direction:column;justify-content:center;gap:26px}.tx h1,.tx p{position:static}
.sky{position:absolute;left:0;bottom:-14px;width:1200px}.po{position:absolute;right:0;top:0;width:480px;height:630px;object-fit:cover}
.bar{position:absolute;left:0;right:0;bottom:0;height:18px;background:#1B4332}`;
const logo = `<div class="lg"><svg viewBox="0 0 100 100"><rect width="100" height="100" rx="16" fill="#1B4332"/><g stroke="#F9F8F6" stroke-width="8" fill="none"><path d="M26 24V76M50 24V76M74 24V76"/><path d="M26 60H50M50 40H74"/></g></svg><span><b>H&amp;H</b> Academy</span></div>`;
const course = (h, p, pic, pos) => `${logo}<div class="tx"><h1>${h}</h1><p>${p}</p></div><img class="po" style="object-position:${pos}" src="${img(pic)}"><div class="bar"></div>`;
const cards = {
  'share-home-2': `<img class="sky" src="${img('skyline.webp')}">${logo}<h1 style="top:142px">The English<br>you need to<br>settle in the UK</h1>`,
  'share-b1-2': course('B1 English', '20 live online classes<br>with a real teacher', 'poster-library.webp', '50% 60%'),
  'share-b2-2': course('B2 English<br>for ILR', '20 live online classes<br>with a real teacher', 'poster-b2.webp', '50% 60%'),
  'share-uk-2': course('Life in<br>the UK test', '10 live online classes<br>with a real teacher', 'poster-uk.webp', '50% 100%'),
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const extra = process.env.FONTS ? fs.readFileSync(process.env.FONTS, 'utf8') : '';
  for (const [n, h] of Object.entries(cards)) {
    await p.setContent(`<style>${extra}${css}</style>${h}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 88 });
  }
  await b.close();
})();
