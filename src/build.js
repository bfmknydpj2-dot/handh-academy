// Builds the website into /public. Run: node src/build.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SRC = __dirname, OUT = path.join(SRC, '..', 'public'), SITE = 'https://handhacademy.com';
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pages = JSON.parse(read('site.json')), ids = Object.keys(pages);
const url = (id) => (id === 'home' ? '/' : '/' + id);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.cpSync(path.join(SRC, 'static'), OUT, { recursive: true });
fs.cpSync(path.join(SRC, 'images'), path.join(OUT, 'images'), { recursive: true });

// The file name changes whenever the content does, so visitors never see an old copy.
// Practice questions: plain text files in src/bank, one question a line, checked here so a broken line stops the build.
function bank() {
  const rows = (f, n) => read('bank/' + f).split('\n').filter(Boolean).map((l, i) => { const p = l.split('|'); if (!n.includes(p.length)) throw new Error(`${f} line ${i + 1}`); return p; });
  const eng = (f) => { const o = {}; rows(f, [6]).forEach(([k, ...q]) => (o[k] = o[k] || []).push(q)); return o; };
  return 'var BANK=' + JSON.stringify({ b1: eng('b1.txt'), b2: eng('b2.txt'), uk: { one: rows('uk-one.txt', [6, 7]).map((p) => (p.length === 6 ? [...p, ''] : p)), tf: rows('uk-tf.txt', [4]), two: rows('uk-two.txt', [5]), pair: rows('uk-pair.txt', [4]) } }) + ';\n';
}
function asset(name) {
  const body = (name === 'practice.js' ? bank() : name === 'talk.js' ? talk() : '') + read(name), ext = path.extname(name), hash = crypto.createHash('sha256').update(body).digest('hex').slice(0, 10);
  const file = `/assets/${path.basename(name, ext)}.${hash}${ext}`;
  fs.writeFileSync(path.join(OUT, file), body);
  return file;
}
// Speaking and listening: the words are in src/talk, and src/talk/audio holds the sound made from them. File names carry a short code so phones can keep them.
function talk() {
  const t = JSON.parse(read('talk/talk.json').replace(/'/g, '’')); fs.mkdirSync(path.join(OUT, 'audio'), { recursive: true });
  const put = (n) => { const b = fs.readFileSync(path.join(SRC, 'talk/audio', n + '.mp3')), f = `/audio/${n}.${crypto.createHash('sha256').update(b).digest('hex').slice(0, 8)}.mp3`; fs.writeFileSync(path.join(OUT, f), b); return f; };
  const src = {}; for (const l of ['b1', 'b2']) { src['l' + l] = t.listening[l].map((_, i) => put(`l-${l}-${i + 1}`)); src['s' + l] = t.speaking[l].map((_, i) => [put(`s-${l}-${i + 1}q`), put(`s-${l}-${i + 1}a`)]); }
  return `var TALK=${JSON.stringify(t)};(function(s){["b1","b2"].forEach(function(l){TALK.listening[l].forEach(function(c,i){c.src=s["l"+l][i]});TALK.speaking[l].forEach(function(c,i){c.q=s["s"+l][i][0];c.a=s["s"+l][i][1]})})})(${JSON.stringify(src)});\n`;
}
// Checklists and revision sheets: one source, src/sheets.json, used for the pages here and for the PDFs (src/art/pdf.js).
const sheets = JSON.parse(read('sheets.json'));
const pdfLink = (f) => { if (!fs.existsSync(path.join(SRC, 'static/downloads', f + '.pdf'))) throw new Error('Missing PDF ' + f); return `/downloads/${f}.pdf`; };
const checksHtml = () => sheets.checks.map((c, n) => `<section class="ckl" data-for="${c.id}"${n ? ' hidden' : ''}><div class="ckh"><div><h2>${c.title}</h2><p>${c.sub}</p></div><a class="btn o" href="${pdfLink(c.file)}" download>Download PDF</a></div><div class="ckg">${c.parts.map(([h, L], i) => `<div class="panel soft"><h3>${h}</h3>${L.map((x, j) => `<label><input type="checkbox" data-c="${c.id}${i}${j}"><span>${x}</span></label>`).join('')}</div>`).join('')}</div></section>`).join('');
const sheetArt = ['tower', 'nelson', 'number10', 'globe'];
const sheetsHtml = () => '<nav class="rvn" aria-label="Sheets">' + sheets.sheets.map((s, i) => `<a href="#${s.id}"><img src="/images/art/spot-${sheetArt[i]}.webp" alt="" width="880" height="880"><b>${s.t}</b></a>`).join('') + '</nav><div class="rvs">' + sheets.sheets.map((s) => `<section id="${s.id}"><h2>${s.t}</h2><dl>${s.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`).join('') + '</div>';
// Fonts travel inside this stylesheet, so text is never drawn before its font has arrived.
const b64 = (f) => fs.readFileSync(path.join(SRC, 'fonts', f)).toString('base64');
function fontSheet() {
  const face = (name, weight, file, extra = '') => `@font-face{font-family:"${name}";font-style:normal;font-weight:${weight};font-display:block;${extra}src:url(data:font/woff2;base64,${b64(file)}) format("woff2")}`;
  const body = face('Cabin', '400 600', 'cabin-var.woff2', 'size-adjust:97%;') + '\n' + face('DM Sans', '400 700', 'dm-sans-opsz.woff2') + '\n';
  const file = `/assets/fonts.${crypto.createHash('sha256').update(body).digest('hex').slice(0, 10)}.css`;
  fs.writeFileSync(path.join(OUT, file), body);
  return file;
}
// Pictures carry a short code that changes with the picture, so phones can keep them.
const stamp = (html) => html.replace(/\/images\/[\w./-]+\.(?:webp|jpe?g|png|svg)|\/downloads\/[\w-]+\.pdf/g, (u) => { const f = path.join(SRC, u.startsWith('/downloads') ? 'static' : '', u); if (!fs.existsSync(f)) throw new Error('Missing picture ' + u); return `${u}?v=${crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 8)}`; });
const fonts = fontSheet(), css = asset('site.css'), core = asset('core.js'), practice = asset('practice.js'), talking = asset('talk.js'), progress = asset('progress.js');

function team() {
  const list = JSON.parse(read('teachers.json')).filter((t) => t.name);
  const has = (v) => (Array.isArray(v) ? v.some(Boolean) : !!v);
  const rows = [['Qualifications', 'qualifications'], ['Experience', 'experience'], ['Subject expertise', 'expertise'], ['Teaching approach', 'approach']];
  return `<div id="team" class="team${list.length === 1 ? ' one' : ''}">` + list.map((t) => {
    const photo = has(t.photo) ? `<div class="tph"><img src="/images/${esc(t.photo)}" alt="${esc(t.photoAlt || t.name)}" width="640" height="800" loading="lazy"></div>` : '';
    const dl = rows.filter((r) => has(t[r[1]])).map(([k, f]) => `<div><dt>${k}</dt><dd>${Array.isArray(t[f]) ? '<ul>' + t[f].filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>' : esc(t[f])}</dd></div>`).join('');
    return `<article class="tcard${photo ? ' ph1' : ''}"><div class="tfig">${photo}<div class="tnm"><h3>${esc(t.name)}</h3>${has(t.location) ? `<p class="loc">${esc(t.location)}</p>` : ''}</div></div><div class="tbody">${has(t.role) ? `<p class="role">${esc(t.role)}</p>` : ''}${has(t.bio) ? `<p>${esc(t.bio)}</p>` : ''}${dl ? `<dl>${dl}</dl>` : ''}</div></article>`;
  }).join('') + '</div>';
}

const org = { '@type': 'EducationalOrganization', '@id': SITE + '/#academy', name: 'H&H Academy', url: SITE + '/', logo: SITE + '/apple-touch-icon.png', email: 'info@handhacademy.com' };
function schema(id, p) {
  const out = [];
  if (id === 'home') out.push(org, { '@type': 'WebSite', name: 'H&H Academy', url: SITE + '/' });
  else {
    const trail = [['Home', '/']];
    if (p.parent) trail.push([pages[p.parent].crumb, url(p.parent)]);
    trail.push([p.crumb, url(id)]);
    out.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) });
  }
  if (p.course) out.push({ '@type': 'Course', name: p.course.name, description: p.description, url: SITE + url(id), provider: org, offers: { '@type': 'Offer', price: p.course.price, priceCurrency: 'GBP', category: 'Paid', url: SITE + url(id) } });
  if (p.guide) out.push({ '@type': 'Article', headline: p.guide.h1, description: p.description, image: SITE + '/' + p.share, datePublished: p.guide.published, dateModified: p.guide.checked, inLanguage: 'en-GB', mainEntityOfPage: SITE + url(id), author: org, publisher: org });
  if (id === 'faq') { const f = JSON.parse(read('faq.json')); delete f['@context']; out.push(f); }
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': out }).replace(/</g, '\\u003c')}</script>`;
}

// Links saved or shared before the site had separate pages, such as /#prices.
const oldLinks = `<script>(function(){var h=location.hash.slice(1);if(h==="home"||${JSON.stringify(ids.filter((i) => i !== 'home'))}.indexOf(h)>-1)location.replace(h==="home"?"/":"/"+h)})()</script>\n`;
// A price offer that switches itself on and off (src/offer.json). Both prices are in the page; the class "ny" on <html> picks one.
const offer = JSON.parse(read('offer.json'));
const offerScript = `<script>window.OFF={p:${JSON.stringify(offer.prices)},tag:${JSON.stringify(offer.tag)},after:${JSON.stringify(offer.after)},on:function(){var t=Date.now();return t>=${Date.parse(offer.from)}&&t<${Date.parse(offer.to)}}};if(OFF.on())document.documentElement.className="ny"</script>\n`;
const priced = (html) => html.replace(/(<(p|span) class="p">|<dt>Price<\/dt><dd>)(£\d+)</g, (m, open, tag, p) => `${open}<span class="ny-off">${p}</span><span class="ny-only"><span class="nw">${offer.prices[p]}</span> <small>${p} ${offer.after}</small></span><`);
const header = read('header.html').trim(), footer = read('footer.html').trim(), chat = read('chat.html').trim();

function render(id, p, body) {
  const nav = header.replace(/<nav[\s\S]*<\/nav>/, (n) => n.replace(`<a href="${url(id)}"`, `<a aria-current="page" href="${url(id)}"`).replace(`<a class="navcta" href="${url(id)}"`, `<a class="navcta" aria-current="page" href="${url(id)}"`));
  const share = SITE + '/' + (p.share || 'share-home-3.jpg'), address = SITE + url(id);
  return `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${id === 'home' ? oldLinks : ''}<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<meta name="robots" content="${p.noindex ? 'noindex' : 'index,follow'}">
${p.noindex ? '' : `<link rel="canonical" href="${address}">\n`}<meta name="color-scheme" content="only light"><meta name="darkreader-lock"><meta name="theme-color" content="#1B4332">
<link rel="icon" type="image/svg+xml" href="/icon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="H&amp;H Academy"><meta property="og:locale" content="en_GB">
<meta property="og:url" content="${address}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}">
<meta property="og:image" content="${share}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.title)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${fonts}">
<script>document.fonts&&document.fonts.forEach(function(f){f.load()})</script>
<link rel="stylesheet" href="${css}">
${offerScript}${p.noindex ? '' : schema(id, p) + '\n'}<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/api/*"}},{"not":{"href_matches":"/downloads/*"}}]},"eagerness":"moderate"}]}</script>
</head><body>
${nav}${offer.barOn.includes(id) ? `\n<p class="nyb ny-only">${offer.bar}</p>` : ''}
<main class="w" id="main" tabindex="-1">
<div class="pg on" id="pg-${id}">${body.trim()}</div>
</main>
${footer}
${chat}
<script src="${core}"></script>${p.practice || p.talk || p.progress ? `\n<script src="${progress}"></script>` : ''}${p.practice ? `\n<script src="${practice}"></script>` : ''}${p.talk ? `\n<script src="${talking}"></script>` : ''}
</body></html>
`;
}

for (const id of ids) {
  const body = read(`pages/${id}.html`).replace('<div id="team"></div>', team).replace('<!--checks-->', checksHtml).replace('<!--sheets-->', sheetsHtml);
  fs.writeFileSync(path.join(OUT, id === 'home' ? 'index.html' : id + '.html'), stamp(render(id, pages[id], priced(body).replace('<!--ticket-->', offer.ticket))));
}
const lost = '<article><div class="ptop sage"><h1>We cannot find that page</h1><p class="lead">The link may be old or mistyped. Try one of these instead.</p></div><div class="cta"><a class="btn" href="/">Go to the home page</a><a class="btn o" href="/courses">See our courses</a></div></article>';
fs.writeFileSync(path.join(OUT, '404.html'), stamp(render('404', { title: 'Page not found | H&H Academy', description: 'This page does not exist.', noindex: true }, lost)));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ids.filter((i) => pages[i].sitemap !== false).map((i) => `  <url><loc>${SITE}${url(i)}</loc></url>`).join('\n') + '\n</urlset>\n');
console.log(`Built ${ids.length} pages`);
