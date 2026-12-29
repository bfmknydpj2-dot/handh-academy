// Draws the pictures shown when a link is shared (WhatsApp, Facebook). Run: FONTS=fonts.css node src/art/share.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = path.join(__dirname, '../images/art'), OUT = path.join(__dirname, '../static');
const img = (f) => 'data:image/webp;base64,' + fs.readFileSync(path.join(A, f)).toString('base64');
const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(OUT, '../fonts/cabin.woff2')).toString('base64');
const css = `@font-face{font-family:CB;src:url(${font})}*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;position:relative;overflow:hidden;background:#F9F8F6;color:#1a1a1a;font-family:"DM Sans",sans-serif}
.lg{position:absolute;left:60px;top:44px;display:flex;align-items:center;gap:16px;font:400 38px/1 CB}.lg svg{width:62px}.lg b{font-weight:400;color:#1B4332}
h1{position:absolute;left:60px;font:400 76px/1.1 CB;letter-spacing:-.01em;font-variant-numeric:lining-nums}
p{position:absolute;left:60px;font-size:35px;line-height:1.35;color:#4a4740;font-variant-numeric:lining-nums}
.tx{position:absolute;left:60px;top:116px;bottom:18px;width:640px;display:flex;flex-direction:column;justify-content:center;gap:26px}.tx h1,.tx p{position:static}
.sky{position:absolute;left:0;bottom:-14px;width:1200px}.po{position:absolute;right:0;top:0;width:480px;height:630px;object-fit:cover}
.pn{position:absolute;right:0;top:0;width:480px;height:612px;display:flex;align-items:center;justify-content:center}.pn img{width:400px;display:block}.pn.cu img{width:330px}
.q4{display:grid;grid-template-columns:1fr 1fr;gap:20px}.q4 img{width:204px}.te{display:grid;grid-template-columns:1fr 1fr;gap:20px}.te img{width:206px;height:270px;object-fit:cover;border-radius:20px}
.fl{position:absolute;left:60px;top:138px;width:520px}.fl h1,.fl p{position:static}.fl p{color:#2B2A26;margin-top:18px}.sc h1{top:142px}.sc p{top:250px;width:640px}.full{position:absolute;inset:0;width:1200px;height:630px;object-fit:cover}
.bar{position:absolute;left:0;right:0;bottom:0;height:18px;background:#1B4332}`;
const logo = `<div class="lg"><svg viewBox="0 0 100 100"><rect width="100" height="100" rx="16" fill="#1B4332"/><g stroke="#F9F8F6" stroke-width="8" fill="none"><path d="M26 24V76M50 24V76M74 24V76"/><path d="M26 60H50M50 40H74"/></g></svg><span><b>H&amp;H</b> Academy</span></div>`;
const course = (h, p, pic, pos) => `${logo}<div class="tx"><h1>${h}</h1><p>${p}</p></div><img class="po" style="object-position:${pos}" src="${img(pic)}"><div class="bar"></div>`;
const C = { sand: '#F1E4C6', blue: '#D3E2EA', blush: '#F1DBCF', sage: '#C4D6CA' };
const spot = (h, p, f, c, k = '') => `${logo}<div class="tx"><h1>${h}</h1><p>${p}</p></div><div class="pn ${k}" style="background:${C[c]}">${f}</div><div class="bar"></div>`;
const one = (f) => `<img src="${img('spot-' + f + '.webp')}">`, face = (f) => `<img src="data:image/jpeg;base64,${fs.readFileSync(path.join(A, '..', f + '.jpg')).toString('base64')}">`;
const scene = (h, p, f) => `<img class="sky" src="${img(f)}">${logo}<div class="sc"><h1>${h}</h1><p>${p}</p></div>`;
const full = (h, p, f) => `<img class="full" style="object-position:100% 60%" src="${img(f)}">${logo}<div class="fl"><h1>${h}</h1><p>${p}</p></div>`;
const cards = {
  'share-courses-1': scene('Our courses', 'B1 English, B2 English and<br>Life in the UK, taught live online', 'skyline-dover.webp'),
  'share-prices-1': scene('Course prices', 'One price for the whole course', 'skyline-pier.webp'),
  'share-about-1': spot('Meet your<br>teachers', 'Live online classes for<br>B1, B2 and Life in the UK', `<div class="te">${face('anamul-haque-sabbir')}${face('ka-faisal')}</div>`, 'blush'),
  'share-faq-2': full('Questions<br>people ask us', 'About the courses,<br>classes and tests', 'wide-faq.webp'),
  'share-contact-2': full('Write to us', 'Ask about our courses,<br>classes or your level', 'wide-con.webp'),
  'share-enrol-2': spot('Enrol in<br>a course', 'Choose your course and<br>send us your details', one('post'), 'sand', 'cu'),
  'share-level-2': spot('Free<br>level test', 'Ten questions, then a list<br>of topics to work on', one('level'), 'sand'),
  'share-tools-2': spot('Free<br>study tools', 'Practise for B1, B2 and<br>the Life in the UK test', `<div class="q4">${['speak', 'listen', 'mock', 'cards'].map(one).join('')}</div>`, 'blue'),
  'share-speaking-2': spot('Free speaking<br>practice', 'Hear a question, record your<br>answer and play it back', one('speak'), 'blush'),
  'share-listening-2': spot('Free listening<br>practice', 'Short conversations in<br>British English, with questions', one('listen'), 'sage'),
  'share-checklist-2': spot('Test day<br>checklist', 'For your English or<br>Life in the UK test', one('check'), 'sand'),
  'share-sheets-2': spot('Life in the UK<br>revision sheets', 'Key dates, people and places,<br>free to download', one('notes'), 'blush'),
  'share-finder-2': spot('Which course<br>do I need?', 'Answer four quick questions', one('finder'), 'blue'),
  'share-planner-2': spot('How much time<br>do you have?', 'Free study planner for<br>B2 English', one('planner'), 'blue'),
  'share-mock-2': spot('Free Life in the<br>UK mock test', '24 questions in 45 minutes', one('mock'), 'blue'),
  'share-cards-2': spot('Life in the UK<br>flashcards', 'A new question every day', one('cards'), 'sand'),
  'share-guides-2': spot('Free guides', 'Plain answers about B1, B2, ILR<br>and the Life in the UK test', `<div class="q4">${['finder', 'mic', 'planner', 'guard'].map(one).join('')}</div>`, 'sage'),
  'share-g-level-2': spot('Do I need B1<br>or B2 for ILR?', 'It depends on the date<br>you apply', one('finder'), 'sand'),
  'share-g-speaking-1': spot('What happens in<br>the B2 test?', 'The three parts of the<br>speaking and listening test', one('mic'), 'blush'),
  'share-g-time-2': spot('B1 to B2: how<br>long does it take?', 'An honest answer, and a plan<br>for your week', one('planner'), 'blue'),
  'share-g-uk-1': spot('Pass the Life<br>in the UK test', 'A simple four-week plan', one('guard'), 'sage'),
  'share-home-3': `<img class="sky" src="${img('skyline.webp')}">${logo}<h1 style="top:142px">The English<br>you need to<br>settle in the UK</h1>`,
  'share-b1-3': course('B1 English', '20 live online classes<br>with a real teacher', 'poster-library.webp', '50% 60%'),
  'share-b2-3': course('B2 English<br>for ILR', '20 live online classes<br>with a real teacher', 'poster-b2.webp', '50% 60%'),
  'share-uk-3': course('Life in<br>the UK test', '10 live online classes<br>with a real teacher', 'poster-uk.webp', '50% 100%'),
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const extra = process.env.FONTS ? fs.readFileSync(process.env.FONTS, 'utf8') : '';
  for (const [n, h] of Object.entries(cards)) {
    await p.setContent(`<style>${extra}${css}</style>${h}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    const bad = await p.evaluate(() => { const x = document.querySelector('.tx,.sc,.fl'); if (!x) return ''; const lim = document.querySelector('.pn,.po') ? 712 : document.querySelector('.fl') ? 590 : 760; return [...x.children].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right > lim; }).map((e) => e.textContent).join(' / '); });
    if (bad) throw new Error(n + ' text too wide: ' + bad);
    await p.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 88 });
  }
  await b.close();
})();
