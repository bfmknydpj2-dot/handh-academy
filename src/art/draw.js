// Draws the retro London artwork. Run: node src/art/draw.js  (writes src/images/art/*.webp via draw.py)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const C = { ink: '#12301F', g: '#1B4332', mid: '#3F6B55', soft: '#7FA28D', sage: '#A9C4B2', pale: '#D5E1D7', cream: '#F9F8F6', paper: '#F1E8D2', brass: '#B08D57', gold: '#D9BE8C', sun: '#EBD9B0', red: '#A5463A', redD: '#7F3229' };
const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const L = (d, s, w, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${o}/>`;
const T = (x, y, s, b) => `<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const lancet = (x, y, w, h, f) => P(`M${x} ${y + h}V${y + w * .7}Q${x} ${y + w * .2} ${x + w / 2} ${y}Q${x + w} ${y + w * .2} ${x + w} ${y + w * .7}V${y + h}Z`, f);
const spire = (x, y, w, h, f) => P(`M${x - w / 2} ${y}L${x} ${y - h}L${x + w / 2} ${y}Z`, f);

function clock(x, y, r, rim, face, ink) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${rim}"/><circle cx="${x}" cy="${y}" r="${r * .86}" fill="${face}"/>` +
    rep(12, (i) => { const a = i * Math.PI / 6, s = Math.sin(a), c = -Math.cos(a), k = i % 3 ? .7 : .62; return L(`M${x + s * r * k} ${y + c * r * k}L${x + s * r * .79} ${y + c * r * .79}`, ink, r * .055); }) +
    L(`M${x} ${y}L${x - r * .34} ${y - r * .3}M${x} ${y}L${x + r * .3} ${y - r * .55}`, ink, r * .085, 'stroke-linecap="round"') + `<circle cx="${x}" cy="${y}" r="${r * .08}" fill="${ink}"/>`;
}
// Clock tower, origin at base centre, 620 tall
function clockTower(k) {
  const { lit, body, dark, line, roof, roofD, gold, face } = k; let s = '';
  s += R(-40, -400, 80, 400, body) + R(-40, -400, 14, 400, lit) + R(14, -400, 26, 400, dark);
  s += rep(5, (i) => R(-34 + i * 15, -385, 5, 370, i > 2 ? k.deep : line));
  s += rep(6, (i) => R(-42, -62 - i * 62, 84, 5, i % 2 ? dark : lit));
  s += R(-46, -418, 92, 20, lit) + R(14, -418, 32, 20, dark);
  s += R(-48, -506, 96, 90, body) + R(-48, -506, 10, 90, lit) + R(24, -506, 24, 90, dark);
  s += clock(0, -461, 38, gold, face, k.ink);
  s += R(-52, -514, 104, 10, lit) + R(16, -514, 36, 10, dark);
  s += [-46, 46].map((x) => R(x - 4, -536, 8, 24, x < 0 ? lit : dark) + spire(x, -536, 10, 22, gold)).join('');
  s += R(-40, -548, 80, 36, body) + R(14, -548, 26, 36, dark) + rep(6, (i) => lancet(-35 + i * 12.2, -543, 7.5, 28, k.ink));
  s += P('M-46 -548L-27 -590H27L46 -548Z', roof) + P('M8 -548L6 -590H27L46 -548Z', roofD);
  s += R(-24, -604, 48, 15, gold) + rep(5, (i) => lancet(-20 + i * 8.6, -602, 5, 12, k.ink));
  s += P('M-27 -604L-3 -668H3L27 -604Z', roof) + P('M4 -604L0 -668H3L27 -604Z', roofD);
  s += R(-1.6, -694, 3.2, 28, gold) + `<circle cx="0" cy="-680" r="4.5" fill="${gold}"/>`;
  return s;
}
// Parliament range, origin bottom left
function palace(w, k) {
  const n = Math.round(w / 34); let s = R(0, -92, w, 92, k.body);
  s += P(`M0 -92L10 -108H${w - 10}L${w} -92Z`, k.roof);
  s += rep(n, (i) => { const x = i * w / n; return R(x + w / n - 9, -92, 9, 92, k.dark) + R(x, -112, 5, 112, k.lit) + spire(x + 2.5, -112, 7, 16, k.lit) + rep(3, (j) => lancet(x + 9, -84 + j * 28, 7, 20, k.ink) + lancet(x + 18, -84 + j * 28, 7, 20, k.ink)); });
  s += R(0, -60, w, 3, k.lit) + R(0, -32, w, 3, k.lit) + R(w - 5, -112, 5, 112, k.dark) + spire(w - 2.5, -112, 7, 16, k.dark);
  return s;
}
function squareTower(k) {
  return R(-34, -210, 68, 210, k.body) + R(10, -210, 24, 210, k.dark) + rep(3, (j) => rep(3, (i) => lancet(-25 + i * 18, -196 + j * 62, 11, 48, k.ink))) + [-34, 34].map((x) => R(x - 6, -228, 12, 228, x < 0 ? k.lit : k.dark) + spire(x, -228, 13, 30, k.roof)).join('') + rep(5, (i) => R(-24 + i * 11, -217, 5, 8, k.body)) + R(-.8, -262, 1.6, 52, k.ink) + P('M1 -262H24L18 -255L24 -248H1Z', k.flag || k.roof);
}
function dome(k) {
  return R(-86, -62, 172, 62, k.body) + R(40, -62, 46, 62, k.dark) + rep(9, (i) => lancet(-78 + i * 18, -50, 9, 34, k.ink)) + [-74, 74].map((x) => R(x - 11, -100, 22, 40, k.lit) + lancet(x - 4, -94, 8, 26, k.ink) + P(`M${x - 11} -100Q${x} -128 ${x + 11} -100Z`, k.roof) + R(x - 1, -132, 2, 16, k.roof)).join('') +
    R(-46, -98, 92, 38, k.lit) + rep(9, (i) => R(-42 + i * 9.6, -94, 4.5, 32, k.dark)) + R(-50, -102, 100, 5, k.lit) + P('M-44 -102C-44 -146 -22 -166 0 -166S44 -146 44 -102Z', k.roof) + P('M10 -102C14 -140 10 -158 0 -166C22 -166 44 -146 44 -102Z', k.roofD) + rep(3, (i) => L(`M${-26 + i * 14} -102Q${-24 + i * 13} -146 -2 -165`, k.roofD, 1.3)) + R(-9, -186, 18, 22, k.lit) + P('M-9 -186Q0 -202 9 -186Z', k.roof) + R(-1.2, -214, 2.4, 20, k.gold) + R(-5, -209, 10, 2.4, k.gold);
}
// Tower bridge, origin deck centre at water line; towers at +-150
function bridgeTower(k) {
  let s = P('M-48 0L-42 -34H42L48 0Z', k.stone) + P('M16 0L16 -34H42L48 0Z', k.dark);
  s += R(-32, -236, 64, 204, k.body) + R(10, -236, 22, 204, k.dark);
  s += P('M-15 -34V-74Q-15 -94 0 -100Q15 -94 15 -74V-34Z', k.ink);
  s += rep(2, (j) => rep(3, (i) => lancet(-20 + i * 15, -226 + j * 50, 9, 34, k.ink))) + R(-34, -178, 68, 4, k.lit) + R(-34, -126, 68, 4, k.lit) + R(-36, -240, 72, 6, k.lit);
  s += P('M-26 -240L-8 -292H8L26 -240Z', k.roof) + P('M4 -240L2 -292H8L26 -240Z', k.roofD) + P('M-9 -240V-258L0 -270L9 -258V-240Z', k.lit) + lancet(-3.5, -258, 7, 16, k.ink) + R(-1.2, -312, 2.4, 22, k.gold) + `<circle cx="0" cy="-306" r="3" fill="${k.gold}"/>`;
  s += [-34, 34].map((x) => R(x - 7, -256, 14, 224, x < 0 ? k.lit : k.dark) + rep(4, (j) => R(x - 1.6, -244 + j * 50, 3.2, 22, k.ink)) + spire(x, -256, 16, 34, k.roof) + R(x - .8, -298, 1.6, 10, k.gold)).join('');
  return s;
}
function towerBridge(k, open) {
  let s = '';
  s += [[-1, k], [1, k]].map(([d]) => { const a = 185 * d, b = 420 * d; return L(`M${a} -232Q${a + 120 * d} -60 ${b} -84`, k.steel, 7) + L(`M${a} -200Q${a + 100 * d} -52 ${b} -58`, k.steel, 4) + rep(11, (i) => { const t = (i + 1) / 12, x = (1 - t) ** 2 * a + 2 * t * (1 - t) * (a + 120 * d) + t * t * b, y = (1 - t) ** 2 * -232 + 2 * t * (1 - t) * -60 + t * t * -84; return R(x - 1, y, 2, Math.max(0, -44 - y), k.steel); }) + R(Math.min(a, b), -46, 235, 12, k.steel) + R(Math.min(a, b), -36, 235, 4, k.roofD) + P(`M${b - 30} 0V-112H${b + 30}V0Z`, k.body) + R(b + 8, -112, 22, 112, k.dark) + P(`M${b - 14} 0V-44Q${b} -66 ${b + 14} -44V0Z`, k.ink) + rep(4, (i) => R(b - 30 + i * 17, -122, 9, 12, k.lit)) + spire(b - 22, -122, 12, 20, k.roof) + spire(b + 22, -122, 12, 20, k.roof); }).join('');
  s += R(-120, -222, 240, 11, k.steel) + R(-120, -196, 240, 5, k.steel) + rep(12, (i) => L(`M${-118 + i * 20} -196L${-108 + i * 20} -212L${-98 + i * 20} -196`, k.steel, 2.4));
  if (open) s += P('M-108 -34L-108 -48L-38 -128L-31 -122L-84 -34Z', k.steel) + P('M108 -34L108 -48L38 -128L31 -122L84 -34Z', k.steel) + rep(4, (i) => L(`M${-101 + i * 15} ${-38 - i * 17}l12 -2M${101 - i * 15} ${-38 - i * 17}l-12 -2`, k.lit, 2.4));
  else s += R(-112, -46, 224, 11, k.steel) + P('M-112 -36Q0 -20 112 -36Z', k.steel);
  return s + T(-150, 0, 1, bridgeTower(k)) + T(150, 0, 1, bridgeTower(k));
}
function bus(k = {}) {
  const r = k.r || C.red, d = k.d || C.redD, win = k.win || C.paper, ink = k.ink || C.ink; let s = '';
  s += P('M0 -14V-100Q0 -112 12 -112H172Q184 -112 184 -98V-60L196 -52Q204 -48 204 -38V-14Z', r);
  s += R(0, -64, 184, 7, C.gold) + R(0, -22, 204, 8, d);
  s += rep(6, (i) => R(12 + i * 28, -99, 23, 26, win, 'rx="3"')) + rep(5, (i) => R(40 + i * 27, -53, 22, 23, win, 'rx="3"')) + R(5, -56, 27, 38, ink) + R(17, -56, 3, 38, C.gold) + P('M178 -52H186L194 -44V-34H178Z', win);
  s += [48, 164].map((x) => `<circle cx="${x}" cy="-13" r="15" fill="${ink}"/><circle cx="${x}" cy="-13" r="7" fill="${C.gold}"/>`).join('') + `<circle cx="201" cy="-27" r="3.4" fill="${C.sun}"/>`;
  return `<g transform="translate(204 0) scale(-1 1)">${s}</g>`; // kerb side: a British bus drives to the left
}
function lamp(f, glow, h = 150) {
  return R(-2.5, -h, 5, h, f) + R(-8, -10, 16, 10, f) + R(-5, -34, 10, 26, f) + R(-15, -h + 12, 30, 3.5, f) + P(`M-9 ${-h}L-13 ${-h - 28}H13L9 ${-h}Z`, glow) + L(`M-9 ${-h}L-13 ${-h - 28}H13L9 ${-h}Z M0 ${-h}V${-h - 28}`, f, 2.4) + P(`M-16 ${-h - 28}L0 ${-h - 42}L16 ${-h - 28}Z`, f) + `<circle cx="0" cy="${-h - 45}" r="3.4" fill="${f}"/>`;
}
const cloud = (x, y, w, f) => R(x, y, w, 9, f, 'rx="4.5"') + R(x + w * .18, y - 13, w * .5, 9, f, 'rx="4.5"') + R(x + w * .3, y + 13, w * .55, 9, f, 'rx="4.5"');
const gulls = (x, y, s, c) => T(x, y, s, L('M0 0Q8 -9 15 0Q22 -9 30 0M44 -20Q51 -28 57 -20Q63 -28 70 -20M60 14Q66 7 71 14Q76 7 82 14', c, 2.6, 'stroke-linecap="round"'));
const ripple = (x, y, w, c, o = 1) => R(x, y, w, 3, c, `rx="1.5" opacity="${o}"`);
const day = { lit: '#E6D3A6', body: '#C9A96E', dark: '#6C8A74', deep: '#4B6F5A', line: '#A98A52', roof: C.mid, roofD: C.g, gold: C.brass, face: C.cream, ink: C.g };
const far = { lit: '#D3DFD5', body: '#BACDBF', dark: '#9DB8A6', roof: '#8DAC99', roofD: '#7B9D88', gold: C.brass, ink: '#86A693', stone: '#B0C6B7', steel: '#7B9D88' };
const near = { lit: '#EAD9B0', body: '#CDB07A', dark: '#5F8069', roof: C.mid, roofD: C.g, gold: C.brass, ink: C.g, stone: '#9FB9A8', steel: C.mid, flag: C.red };

function skyline(W, H, phone) {
  const y = H - 34; let s = '';
  const tx = phone ? 560 : 1236, r = phone ? 190 : 235;
  s += `<circle cx="${tx + (phone ? -50 : 60)}" cy="${y - (phone ? 330 : 370)}" r="${r}" fill="${C.sun}"/>`;
  s += phone ? cloud(300, y - 350, 170, C.cream) + cloud(610, y - 250, 170, C.cream) : cloud(1040, y - 300, 210, C.cream) + cloud(1330, y - 420, 240, C.cream) + cloud(1370, y - 240, 170, C.cream);
  s += gulls(phone ? 210 : 1410, y - (phone ? 420 : 560), phone ? 1 : 1.1, C.mid);
  // far roofs
  const roofs = [60, 38, 74, 50, 88, 44, 66, 54, 80, 40]; let x = -10, i = 0; while (x < W) { const w = 44 + (i * 37) % 52, h = roofs[i % 10] * .72; s += R(x, y - h, w + 1, h, i % 2 ? '#DDE7DF' : '#D2DFD5') + (i % 3 ? R(x + w * .6, y - h - 13, 7, 14, '#D2DFD5') : P(`M${x} ${y - h}L${x + w / 2} ${y - h - 18}L${x + w} ${y - h}Z`, '#DDE7DF')); x += w; i++; }
  if (phone) { s += T(150, y, .62, towerBridge(far)); s += T(410, y, .92, palace(170, near)); s += T(tx, y, .84, clockTower(day)); }
  else { s += T(300, y, .62, towerBridge(far)); s += T(690, y, .82, dome(far)); s += T(852, y, .9, squareTower(near)); s += T(884, y, 1, palace(318, near)); s += T(tx, y, 1, clockTower(day)); }
  // stone bridge on the right with the bus
  const bx = phone ? tx + 34 : tx + 42, bw = W - bx + 10, n = phone ? 2 : 4, a = bw / n; s += R(bx, y - 46, bw, 46, C.mid) + R(bx, y - 54, bw, 9, C.soft) + rep(Math.ceil(bw / 12), (j) => R(bx + j * 12, y - 66, 3.5, 13, C.mid)) + R(bx, y - 68, bw, 3.5, C.mid);
  s += rep(n, (j) => P(`M${bx + j * a + 9} ${y + 2}Q${bx + j * a + a / 2} ${y - 66} ${bx + (j + 1) * a - 9} ${y + 2}Z`, C.pale) + P(`M${bx + j * a + 9} ${y + 2}Q${bx + j * a + a / 2} ${y - 66} ${bx + (j + 1) * a - 9} ${y + 2}L${bx + (j + 1) * a - 20} ${y + 2}Q${bx + j * a + a / 2} ${y - 48} ${bx + j * a + 20} ${y + 2}Z`, C.ink));
  s += T(phone ? 618 : 1382, y - 66, phone ? .62 : .72, bus()) + (phone ? '' : T(1345, y - 54, .62, lamp(C.g, C.sun)) + T(1562, y - 54, .62, lamp(C.g, C.sun)));
  // river, the same green as the countdown band below it
  s += R(0, y, W, H - y, C.g) + rep(phone ? 9 : 20, (j) => ripple((j * 173) % W, y + 8 + (j * 7) % 20, 30 + (j * 29) % 60, j % 3 ? C.mid : C.soft, .8)) + rep(4, (j) => ripple(tx - 26 + j * 5, y + 5 + j * 7, 46 - j * 9, C.gold, .8));
  s += T(phone ? 60 : 560, y + 9, phone ? .8 : .95, P('M0 0L10 16H112L128 -3H20L18 0Z', C.ink) + R(24, -16, 58, 15, C.gold) + rep(4, (j) => R(29 + j * 13, -12, 8, 7, C.g)) + R(88, -30, 11, 28, C.red) + R(88, -26, 11, 5, C.gold));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s}</svg>`;
}
// Phones: a tall picture, so the clock tower stands beside the headline
function skylineTall() {
  const W = 390, H = 700, y = 672, tx = 334; let s = `<circle cx="${tx + 6}" cy="${y - 402}" r="104" fill="${C.sun}"/>`;
  s += cloud(266, y - 338, 60, C.cream) + cloud(350, y - 455, 70, C.cream) + gulls(236, y - 560, .62, C.mid);
  const roofs = [30, 20, 36, 24, 40, 22, 32]; let x = -6, i = 0; while (x < W) { const w = 24 + (i * 17) % 22, h = roofs[i % 7]; s += R(x, y - h, w + 1, h, i % 2 ? '#DDE7DF' : '#D2DFD5') + (i % 3 ? '' : P(`M${x} ${y - h}L${x + w / 2} ${y - h - 9}L${x + w} ${y - h}Z`, '#DDE7DF')); x += w; i++; }
  s += T(92, y, .4, towerBridge(far)) + T(68, y - 17, .235, bus());
  s += T(214, y, .42, dome(far)) + T(248, y, .5, palace(124, near)) + T(tx, y, .9, clockTower(day));
  s += R(tx + 38, y - 24, 40, 24, C.mid) + R(tx + 38, y - 28, 40, 5, C.soft) + rep(4, (j) => R(tx + 41 + j * 6, y - 35, 1.8, 8, C.mid)) + R(tx + 38, y - 36, 40, 2, C.mid);
  s += R(0, y, W, H - y, C.g) + rep(9, (j) => ripple((j * 83) % W, y + 6 + (j * 5) % 16, 18 + (j * 17) % 30, j % 3 ? C.mid : C.soft, .8)) + rep(4, (j) => ripple(tx - 20 + j * 4, y + 4 + j * 6, 40 - j * 8, C.gold, .8));
  s += T(150, y + 6, .52, P('M0 0L10 16H112L128 -3H20L18 0Z', C.ink) + R(24, -16, 58, 15, C.gold) + rep(4, (j) => R(29 + j * 13, -12, 8, 7, C.g)) + R(88, -30, 11, 28, C.red) + R(88, -26, 11, 5, C.gold));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">${s}</svg>`;
}
const rays = (cx, cy, n, r, f, from, to) => rep(n, (i) => { const a = from + (to - from) * i / n, b = a + (to - from) / n / 2; return P(`M${cx} ${cy}L${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}L${cx + Math.cos(b) * r} ${cy + Math.sin(b) * r}Z`, f); });
const frame = (bg, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760" width="600" height="760">${R(0, 0, 600, 760, bg)}${b}</svg>`;
const posters = {
  b1: () => frame('#C5D6CA', rays(330, 330, 18, 900, '#D3E0D6', 0, Math.PI * 2) + cloud(40, 180, 150, C.cream) + cloud(430, 110, 150, C.cream) + cloud(20, 440, 120, C.cream) + gulls(80, 290, 1.2, C.mid) +
    T(-30, 760, 1.55, palace(260, { ...near, body: '#8FAE9B', dark: '#6E927D', lit: '#B7CDBE', roof: C.mid, ink: C.mid })) + T(355, 960, 1.42, clockTower(day)) + P('M0 760V690Q60 640 120 690Q170 650 230 700Q270 680 300 760Z', C.g) + P('M440 760Q470 670 540 690Q580 660 600 680V760Z', C.g)),
  b2wide: () => { const k = { ...near, lit: '#8FB09C', body: C.mid, dark: '#2A5541', roof: C.g, roofD: C.ink, ink: C.ink, stone: C.mid, steel: C.g };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 400" width="900" height="400">${R(0, 0, 900, 400, '#D9BE8C')}<circle cx="450" cy="235" r="300" fill="#E2CB9E"/><circle cx="450" cy="235" r="210" fill="${C.sun}"/><circle cx="450" cy="235" r="118" fill="${C.cream}"/>` + cloud(30, 70, 150, '#F1E4C6') + cloud(720, 100, 140, '#F1E4C6') + gulls(395, 62, .8, C.mid) + T(450, 338, .94, towerBridge(k, true)) + R(0, 336, 900, 64, C.g) + rep(4, (j) => ripple(450 - (110 - j * 22) / 2, 344 + j * 14, 110 - j * 22, C.gold)) + rep(18, (j) => ripple((j * 151) % 900, 346 + (j * 13) % 48, 36 + (j * 17) % 50, C.mid)) + T(416, 362, .62, P('M-4 0L8 24H100L114 0Z', C.ink) + R(52, -86, 3.5, 88, C.ink) + P('M49 -84V-8H8Q38 -40 49 -84Z', C.red) + P('M59 -78V-8H98Q70 -36 59 -78Z', C.redD)) + '</svg>'; },
  library: () => { // the old British Library reading room, with its round dome
    const pt = (u, v) => { const c = Math.cos(v * Math.PI / 2), q = Math.sin(v * Math.PI / 2), b = 330 - 74 * u * u; return [300 + (62 + 330 * c) * u, b + (44 - b) * q]; };
    const poly = (u0, u1, v0, v1, f, o = '') => { const up = rep(9, (i) => 'L' + pt(u0, v0 + (v1 - v0) * i / 8).join(' ')), dn = rep(9, (i) => 'L' + pt(u1, v1 - (v1 - v0) * i / 8).join(' ')); return P('M' + (up + dn).slice(1) + 'Z', f, o); };
    const N = 9, U = (i) => -1.22 + 2.44 * i / N; let s = R(0, 0, 600, 760, C.pale);
    for (let i = 0; i < N; i++) { const a = U(i), b = U(i + 1), m = b - a; s += poly(a, b, 0, 1, i % 2 ? '#C5D6CA' : '#D9E5DC') + poly(a + m * .12, b - m * .12, .5, .9, i % 2 ? '#D9E5DC' : '#C5D6CA');
      const [x0, y0] = pt(a + m * .22, .04), [x1, y1] = pt(b - m * .22, .04), [x2, y2] = pt(b - m * .22, .34), [x3, y3] = pt(a + m * .22, .34), [tx, ty] = pt((a + b) / 2, .45);
      s += P(`M${x0} ${y0}L${x3} ${y3}Q${tx} ${ty - 12} ${x2} ${y2}L${x1} ${y1}Z`, C.sun) + L(`M${x0} ${y0}L${x3} ${y3}Q${tx} ${ty - 12} ${x2} ${y2}L${x1} ${y1}Z M${(x0 + x1) / 2} ${(y0 + y1) / 2}L${(x2 + x3) / 2} ${Math.min(y2, y3) - 8}M${(x0 + x3) / 2} ${(y0 + y3) / 2}L${(x1 + x2) / 2} ${(y1 + y2) / 2}`, C.cream, 3.5); }
    for (let i = 0; i <= N; i++) s += L('M' + rep(13, (j) => 'L' + pt(U(i), j / 12).join(' ')).slice(1), C.brass, 5);
    s += `<ellipse cx="300" cy="44" rx="84" ry="25" fill="${C.brass}"/><ellipse cx="300" cy="44" rx="72" ry="19" fill="${C.cream}"/>` + rep(6, (i) => L(`M300 44L${300 + 72 * Math.cos(i * Math.PI / 3)} ${44 + 19 * Math.sin(i * Math.PI / 3)}`, C.gold, 2.5));
    const row = (y, k) => (x) => y - k * ((x - 300) / 330) ** 2, band = (y, k, h, f) => { const r = row(y, k); return P(`M-10 ${r(-10)}Q300 ${2 * y - r(-10)} 610 ${r(610)}V${r(610) + h}Q300 ${2 * (y + h) - r(-10) - h} -10 ${r(-10) + h}Z`, f); };
    s += band(330, 62, 300, C.g);
    const cols = [C.brass, C.red, C.mid, C.gold, C.soft, C.redD, C.sage, '#C9A96E', C.mid, C.gold];
    [[372, 52, 34], [418, 41, 34], [474, 28, 38], [522, 17, 38], [570, 6, 38]].forEach(([y, k, h], r) => { const f = row(y, k); let x = -8, i = r * 5; while (x < 606) { const w = 7 + (i * 7) % 6, hh = h - 4 - (i * 5) % 9; if (i % 13 !== 6) s += R(x, f(x) - hh, w, hh + 3, cols[(i * 3 + r) % 10]) + (i % 4 ? '' : R(x, f(x) - hh + 6, w, 2.5, C.cream)); x += w + 1.4; i++; } s += band(y, k, 5, '#C9A96E'); });
    s += band(330, 62, 12, C.cream) + band(424, 39, 14, C.cream) + rep(52, (i) => R(i * 12 - 6, row(424, 39)(i * 12) - 15, 2.4, 16, C.gold)) + band(409, 39, 3, C.gold);
    [-15, 92, 196, 404, 508, 615].forEach((x) => { const y = row(336, 61)(x); s += R(x - 9, y, 18, 260, C.cream) + R(x + 3, y, 6, 260, C.gold) + R(x - 13, y, 26, 9, C.cream); });
    s += R(0, 580, 600, 180, C.ink);
    const reader = (x, y, k, top, hair) => T(x, y, k, P('M-46 60Q-48 4 -20 -4H20Q48 4 46 60Z', top) + R(-8, -18, 16, 18, '#C99A73') + `<ellipse cx="0" cy="-34" rx="19" ry="22" fill="${hair}"/>`);
    const deskLamp = (x, y, k) => T(x, y, k, P('M-60 62L-26 -14H26L60 62Z', C.sun, 'opacity=".28"') + R(-2.5, -16, 5, 78, C.brass) + R(-17, 58, 34, 6, C.brass) + P('M-34 -10Q-30 -36 0 -36T34 -10Z', C.soft) + P('M8 -36Q30 -34 34 -10H16Z', C.mid) + R(-34, -12, 68, 4, C.gold));
    s += reader(118, 590, .72, C.mid, '#2A2320') + reader(482, 590, .72, C.gold, '#5A3B28') + R(40, 622, 520, 12, '#C9A96E') + R(40, 634, 520, 20, '#8A6A3C') + deskLamp(205, 580, .68) + deskLamp(395, 580, .68);
    s += P('M20 688H580L640 720H-40Z', '#C9A96E') + R(-40, 718, 680, 50, '#8A6A3C') + deskLamp(110, 636, 1.05) + deskLamp(490, 636, 1.05) + P('M222 700L236 674Q270 664 300 676Q330 664 364 674L378 700Q336 690 300 702Q264 690 222 700Z', C.cream) + L('M300 676V702M250 682l34 -2M248 689l36 -2M316 680l34 2M316 687l36 2', C.sage, 2.4) + reader(300, 716, 1.1, C.red, '#2A2320');
    return frame(C.pale, s); },
  b2: () => frame('#D9BE8C', `<circle cx="300" cy="400" r="330" fill="#E2CB9E"/><circle cx="300" cy="400" r="235" fill="#EBD9B0"/><circle cx="300" cy="400" r="140" fill="${C.cream}"/>` + cloud(20, 120, 170, '#F1E4C6') + cloud(420, 170, 150, '#F1E4C6') +
    T(300, 610, 1.18, towerBridge({ ...near, lit: '#8FB09C', body: C.mid, dark: '#2A5541', roof: C.g, roofD: C.ink, ink: C.ink, stone: C.mid, steel: C.g }, true)) +
    R(0, 608, 600, 152, C.g) + rep(8, (j) => ripple(300 - (120 - j * 12) / 2, 620 + j * 17, 120 - j * 12, C.gold)) + rep(16, (j) => ripple((j * 151) % 600, 624 + (j * 23) % 126, 40 + (j * 17) % 50, C.mid)) +
    T(248, 690, 1, P('M-4 0L8 24H100L114 0Z', C.ink) + R(52, -86, 3.5, 88, C.ink) + P('M49 -84V-8H8Q38 -40 49 -84Z', C.red) + P('M59 -78V-8H98Q70 -36 59 -78Z', C.redD)) + gulls(262, 60, 1.2, C.mid)),
  uk: () => { let s = `<circle cx="455" cy="130" r="58" fill="${C.sun}"/><circle cx="480" cy="116" r="52" fill="${C.g}"/>` + rep(16, (i) => `<circle cx="${(i * 137 + 30) % 600}" cy="${(i * 53) % 210 + 14}" r="${1.4 + i % 3 * .6}" fill="${C.gold}"/>`);
    s += T(150, 330, 1.05, dome({ lit: '#4C7560', body: '#3F6B55', dark: '#315A46', roof: '#2F5844', roofD: '#274E3B', gold: C.brass, ink: '#274E3B' }));
    s += rep(4, (i) => { const x = i * 156 - 14, b = i % 2 ? '#CDB07A' : '#E2CFA2', q = i % 2 ? '#A98A52' : '#C3A668'; return R(x, 330, 156, 330, b) + R(x + 148, 330, 8, 330, q) + R(x, 322, 156, 13, C.cream) + P(`M${x + 6} 322L${x + 20} 284H${x + 136}L${x + 150} 322Z`, C.ink) + R(x + 112, 246, 26, 44, q) + rep(3, (c) => R(x + 114 + c * 8, 237, 5, 10, C.red)) + R(x + 58, 294, 38, 28, i == 1 ? C.sun : C.mid) + L(`M${x + 77} 294V322M${x + 58} 308H${x + 96}`, C.cream, 2.5) + rep(2, (j) => rep(2, (c) => { const wx = x + 22 + c * 66, wy = 352 + j * 92, on = (i * 3 + j * 2 + c) % 4 == 1; return R(wx - 5, wy - 7, 52, 7, C.cream) + R(wx, wy, 42, 66, on ? C.sun : C.g) + L(`M${wx + 21} ${wy}V${wy + 66}M${wx} ${wy + 33}H${wx + 42}`, C.cream, 3) + R(wx - 5, wy + 66, 52, 5, C.cream); })) + R(x, 526, 156, 134, C.cream) + R(x + 148, 526, 8, 134, '#DAD5C8') + P(`M${x + 88} 660V566Q${x + 108} 544 ${x + 128} 566V660Z`, i % 2 ? C.red : C.mid) + R(x + 22, 556, 46, 62, C.g) + L(`M${x + 45} 556V618M${x + 22} 587H${x + 68}`, C.cream, 3); });
    s += R(0, 660, 600, 24, '#8FAE9B') + R(0, 684, 600, 76, C.ink) + rep(6, (i) => R(i * 112 - 20, 730, 60, 5, C.gold));
    return frame(C.g, s + T(80, 712, 1.62, bus()) + T(505, 684, 1.7, lamp(C.ink, C.sun))); }
};
const svg = (w, h, b, k = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * k}" height="${h * k}">${b}</svg>`;
// Home: one simple object for each course
const E = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const RR = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const obj = {
  // a cup of tea and a speech bubble
  cup: [400, 440, RR(150, 18, 210, 120, 34, C.cream) + P('M196 130L180 178L240 132Z', C.cream) + [212, 255, 298].map((x) => `<circle cx="${x}" cy="78" r="11" fill="${C.g}"/>`).join('')
    + E(182, 412, 172, 24, C.gold) + E(182, 404, 172, 24, C.cream) + E(182, 401, 104, 12, '#E3DCCB')
    + `<path d="M292 250C372 236 380 340 276 344" fill="none" stroke="${C.red}" stroke-width="22"/>`
    + P('M60 218H304C304 320 270 398 214 398H150C94 398 60 320 60 218Z', C.red) + P('M214 218H304C304 320 270 398 214 398H196C236 380 226 280 214 218Z', C.redD) + P('M63 256H301Q299 274 296 288H68Q65 274 63 256Z', C.cream) + P('M220 256H301Q299 274 296 288H224Q223 272 220 256Z', '#E3DCCB')
    + E(182, 218, 122, 17, C.cream) + E(182, 220, 108, 12, C.brass) + L('M96 330Q104 356 122 372', '#C9766A', 6)],
  // an old broadcasting microphone
  mic: [300, 440, RR(70, 412, 160, 28, 6, C.ink) + P('M100 412Q104 388 150 386Q196 388 200 412Z', C.g) + R(141, 300, 18, 92, C.brass) + R(150, 300, 9, 92, '#8E6D40')
    + `<path d="M46 150V196A104 104 0 0 0 254 196V150" fill="none" stroke="${C.ink}" stroke-width="13"/>` + RR(34, 128, 24, 40, 8, C.brass) + RR(242, 128, 24, 40, 8, C.brass) + RR(128, 292, 44, 22, 6, C.ink)
    + `<clipPath id="m"><rect x="74" y="14" width="152" height="254" rx="74"/></clipPath><g clip-path="url(#m)">` + R(74, 14, 152, 254, C.mid) + R(168, 14, 58, 254, C.g) + rep(6, (j) => R(74, 40 + j * 17, 152, 7, C.ink)) + R(74, 142, 152, 30, C.red) + R(168, 142, 58, 30, C.redD) + R(74, 138, 152, 5, C.gold) + R(74, 171, 152, 5, C.gold) + rep(5, (j) => R(74, 186 + j * 17, 152, 7, C.ink)) + R(142, 14, 16, 124, C.sage) + R(142, 176, 16, 100, C.sage) + '</g>'],
  // a guard in a bearskin hat
  guard: [360, 440, P('M20 440C22 352 70 326 140 316H220C290 326 338 352 340 440Z', C.red) + P('M220 316C290 326 338 352 340 440H262C268 380 250 340 220 316Z', C.redD)
    + P('M20 440C21 396 34 366 58 348L92 440Z', C.ink) + P('M340 440C339 396 326 366 302 348L268 440Z', C.ink) + L('M58 350L90 440M302 350L270 440', C.gold, 5)
    + P('M142 296H218V340Q180 362 142 340Z', C.ink) + L('M143 330Q180 352 217 330', C.gold, 5) + R(173, 352, 14, 88, C.cream) + [0, 1, 2].map((j) => `<circle cx="154" cy="${374 + j * 26}" r="6.5" fill="${C.gold}"/><circle cx="206" cy="${374 + j * 26}" r="6.5" fill="${C.gold}"/>`).join('')
    + P('M126 200H234V262Q230 312 180 316Q130 312 126 262Z', '#C99A73') + P('M196 200H234V262Q230 312 180 316Q206 300 204 262Z', '#B58560')
    + L('M126 236Q132 304 180 306Q228 304 234 236', C.gold, 7) + P('M174 246H190V268H170Z', '#B58560') + L('M166 285H196', '#8A5F43', 5)
    + P('M84 232C66 90 100 12 180 12S294 90 276 232Q256 246 236 236Q180 216 124 236Q104 246 84 232Z', C.ink) + P('M120 70Q132 36 168 30Q134 58 128 112Q116 96 120 70Z', '#2B4A3A')],
};
// London Eye and Battersea Power Station, so the footer has only one Tower Bridge
const londonEye = (p) => { let r = P('M-8 -150L-62 0H-52L0 -140L52 0H62L8 -150Z', p.dark); r += `<circle cx="0" cy="-150" r="118" fill="none" stroke="${p.dark}" stroke-width="7"/><circle cx="0" cy="-150" r="104" fill="none" stroke="${p.body}" stroke-width="3"/>`; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, c = Math.cos(a), q = Math.sin(a); r += L(`M0 -150L${c * 116} ${-150 + q * 116}`, p.body, 1.8) + `<circle cx="${c * 128}" cy="${-150 + q * 128}" r="7.5" fill="${p.roof}"/>`; } return r + `<circle cx="0" cy="-150" r="11" fill="${p.roofD}"/>`; };
const battersea = (p) => { const ch = (x) => R(x, -250, 26, 110, p.lit) + R(x + 17, -250, 9, 110, p.body) + R(x - 2, -254, 30, 7, p.roof) + R(x - 10, -146, 46, 146, p.body) + R(x + 22, -146, 14, 146, p.dark) + R(x - 13, -152, 52, 8, p.roof); return R(-120, -104, 240, 104, p.body) + rep(9, (i) => R(-98 + i * 23, -84, 9, 62, p.dark)) + R(-124, -110, 248, 8, p.roof) + ch(-150) + ch(124) + R(-78, -196, 22, 92, p.lit) + R(56, -196, 22, 92, p.lit); };
// The end of every page: the skyline again, running into the green footer
function strip() {
  const W = 1600, H = 190, y = 172; let s = '', x = -10, i = 0; const hs = [34, 22, 44, 28, 50, 24, 38, 30];
  while (x < W) { const w = 40 + (i * 37) % 48, h = hs[i % 8]; s += R(x, y - h, w + 1, h, i % 2 ? '#DDE7DF' : '#D2DFD5') + (i % 3 ? R(x + w * .6, y - h - 10, 6, 11, '#D2DFD5') : P(`M${x} ${y - h}L${x + w / 2} ${y - h - 14}L${x + w} ${y - h}Z`, '#DDE7DF')); x += w; i++; }
  s += T(250, y, .46, towerBridge(far)) + T(560, y, .6, dome(far)) + T(1010, y, .52, palace(210, far)) + T(1140, y, .235, clockTower({ ...far, line: '#9DB8A6', deep: '#7B9D88', face: C.cream })) + T(1262, y, .42, londonEye(far)) + T(1455, y, .42, battersea(far));
  s += T(760, y - 1, .42, bus()) + T(735, y, .5, lamp(C.g, C.sun)) + T(870, y, .5, lamp(C.g, C.sun));
  return svg(W, H, s + R(0, y, W, H - y, C.g) + rep(16, (j) => ripple((j * 173) % W, y + 5 + (j * 5) % 10, 26 + (j * 29) % 50, C.mid)));
}
const spots = {
  phonebox: () => svg(300, 440, `<circle cx="150" cy="210" r="146" fill="${C.sun}"/>` + cloud(6, 130, 80, C.cream) + cloud(214, 250, 80, C.cream) +
    R(62, 414, 176, 14, C.g) + R(72, 402, 156, 13, C.redD) + R(78, 82, 144, 322, C.red) + R(192, 82, 30, 322, C.redD) + P('M70 82V62Q150 26 230 62V82Z', C.red) + P('M192 82V48Q214 52 230 62V82Z', C.redD) + R(66, 78, 168, 8, C.redD) +
    R(92, 94, 116, 24, C.cream) + `<text x="150" y="112" text-anchor="middle" font-family="DM Sans,sans-serif" font-weight="700" font-size="15.5" letter-spacing="1.5" fill="${C.ink}">TELEPHONE</text>` +
    R(92, 128, 116, 226, C.g) + rep(8, (i) => R(92, 128 + i * 28.2, 116, 4.5, C.red)) + [92, 110, 185.5, 203].map((x) => R(x, 128, 4.8, 226, C.red)).join('') + rep(7, (i) => P(`M116 ${134 + i * 28.2}H140L122 ${156 + i * 28.2}H116Z`, C.soft, 'opacity=".55"')) + R(92, 362, 116, 30, C.redD) + R(196, 250, 6, 26, C.gold), 2),
  postbox: () => svg(300, 440, `<circle cx="150" cy="210" r="146" fill="${C.sun}"/>` + cloud(4, 110, 84, C.cream) + cloud(220, 290, 76, C.cream) +
    R(72, 392, 156, 34, C.ink) + R(84, 112, 132, 282, C.red) + R(176, 112, 40, 282, C.redD) + R(84, 112, 12, 282, '#BF5F52') + P('M72 112V96Q72 82 88 80Q96 50 150 48Q204 50 212 80Q228 82 228 96V112Z', C.red) + P('M176 112V52Q206 58 212 80Q228 82 228 96V112Z', C.redD) + R(68, 106, 164, 10, C.redD) + R(78, 376, 144, 18, C.redD) +
    R(108, 140, 84, 16, C.ink) + R(102, 134, 96, 6, C.redD) + R(116, 176, 62, 74, C.cream) + rep(5, (i) => R(124, 188 + i * 12, i % 2 ? 34 : 46, 4, C.soft)) + L('M106 262H190V362H106Z', C.redD, 3.5) + `<circle cx="182" cy="312" r="4.5" fill="${C.gold}"/>` +
    `<g transform="rotate(-9 158 134)">${R(126, 98, 66, 44, C.cream)}${L('M126 98L159 122L192 98', C.gold, 3)}</g>` + R(102, 141, 96, 15, C.ink) + R(102, 156, 96, 5, C.redD), 2)
};
// Objects for the study tools and page tops. All stand on the same line (y 424), lit from the left, in the same nine colours.
const TX = (x, y, s, t, f, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Cabin,CB,sans-serif" font-weight="500" font-size="${s}" fill="${f}" ${o}>${t}</text>`;
const shade = (cx, w) => E(cx, 424, w, 9, C.ink, 'opacity=".13"');
Object.assign(obj, {
  // a dial telephone
  speak: [440, 440, shade(220, 176) + P('M96 250Q110 196 160 186H280Q330 196 344 250L378 384Q382 420 346 420H94Q58 420 62 384Z', C.red) + P('M250 186H280Q330 196 344 250L378 384Q382 420 346 420H300Q330 380 306 262Q296 206 250 186Z', C.redD) + R(66, 398, 308, 10, C.redD)
    + `<circle cx="214" cy="302" r="80" fill="${C.redD}"/><circle cx="212" cy="298" r="76" fill="${C.cream}"/>` + rep(10, (i) => { const a = (-60 + i * 30) * Math.PI / 180; return `<circle cx="${(212 + Math.cos(a) * 55).toFixed(1)}" cy="${(298 + Math.sin(a) * 55).toFixed(1)}" r="11.5" fill="${C.g}"/>`; }) + `<circle cx="212" cy="298" r="29" fill="${C.gold}"/><circle cx="212" cy="298" r="22" fill="${C.paper}"/>` + L('M262 334L282 348', C.brass, 8, 'stroke-linecap="round"')
    + RR(146, 142, 26, 50, 6, C.brass) + RR(268, 142, 26, 50, 6, '#8E6D40') + RR(130, 150, 58, 14, 6, C.gold) + RR(252, 150, 58, 14, 6, C.brass)
    + P('M50 152C42 96 78 74 120 72H320C362 74 398 96 390 152Q388 168 368 168H330Q312 168 310 150Q308 130 290 128H150Q132 130 130 150Q128 168 110 168H72Q52 168 50 152Z', C.ink) + P('M74 112Q86 90 122 88H250Q170 94 120 104Q92 110 80 130Q70 126 74 112Z', '#2B4A3A') + R(52, 146, 78, 7, C.gold) + R(310, 146, 78, 7, C.gold)],
  // a wireless
  listen: [440, 440, shade(220, 190) + R(70, 404, 36, 18, C.ink) + R(334, 404, 36, 18, C.ink) + P('M36 408V214Q36 120 130 120H310Q404 120 404 214V408Z', C.brass) + P('M300 120H310Q404 120 404 214V408H350V214Q350 132 300 120Z', '#8E6D40') + P('M62 384V218Q62 146 134 146H302Q374 146 374 218V384Z', C.g)
    + `<clipPath id="wl"><rect x="86" y="172" width="168" height="188" rx="84"/></clipPath><g clip-path="url(#wl)">` + R(86, 172, 168, 188, C.paper) + rep(11, (i) => R(86, 180 + i * 17, 168, 7, C.gold)) + R(163, 172, 14, 188, C.brass) + '</g>'
    + RR(272, 176, 84, 84, 42, C.cream) + rep(9, (i) => { const a = (150 + i * 30) * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); return L(`M${314 + c * 30} ${218 + q * 30}L${314 + c * 37} ${218 + q * 37}`, C.g, 3.5); }) + L('M314 218L334 196', C.red, 5, 'stroke-linecap="round"') + `<circle cx="314" cy="218" r="7" fill="${C.red}"/>`
    + [290, 338].map((x) => `<circle cx="${x}" cy="318" r="19" fill="${C.gold}"/><circle cx="${x}" cy="318" r="12" fill="${C.brass}"/>` + L(`M${x} 318V307`, C.ink, 3.5)).join('') + R(272, 350, 84, 10, C.red, 'rx="5"') + R(36, 384, 368, 8, '#8E6D40') + L('M344 122L392 30', C.ink, 5) + `<circle cx="393" cy="28" r="8" fill="${C.gold}"/>`],
  // a brass gauge on a wooden stand: where you are now, and what comes next
  level: [440, 440, shade(220, 170) + P('M70 424V404Q70 392 84 392H356Q370 392 370 404V424Z', C.g) + P('M300 392H356Q370 392 370 404V424H300Z', C.ink) + P('M150 392Q158 340 146 300H294Q282 340 290 392Z', C.g) + P('M236 300H294Q282 340 290 392H250Q254 340 236 300Z', C.ink)
    + `<circle cx="220" cy="190" r="166" fill="${C.brass}"/><path d="M262 30A166 166 0 0 1 262 350A190 190 0 0 0 262 30Z" fill="#8E6D40"/><circle cx="220" cy="190" r="140" fill="${C.cream}"/>`
    + rep(17, (i) => { const a = (150 + i * 15) * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), k = i % 4 ? 112 : 100; return L(`M${(220 + c * k).toFixed(1)} ${(190 + q * k).toFixed(1)}L${(220 + c * 124).toFixed(1)} ${(190 + q * 124).toFixed(1)}`, i > 8 ? C.red : C.g, i % 4 ? 5 : 8); })
    + TX(168, 272, 50, 'B1', C.g) + TX(276, 272, 50, 'B2', C.red) + L('M206 208L270 96', C.ink, 9, 'stroke-linecap="round"') + `<circle cx="220" cy="184" r="17" fill="${C.ink}"/><circle cx="220" cy="184" r="7" fill="${C.gold}"/>` + R(196, 298, 48, 6, C.soft, 'rx="3"')],
  // a brass alarm clock
  planner: [440, 440, shade(220, 140) + P('M116 420L150 344L182 362L150 424H120Z', C.ink) + P('M324 420L290 344L258 362L290 424H320Z', C.ink) + L('M172 66Q220 14 268 66', C.brass, 11) + R(213, 84, 14, 34, C.ink) + RR(200, 74, 40, 18, 6, C.redD)
    + P('M62 146Q60 64 158 58Q176 58 180 74Z', C.red) + P('M378 146Q380 64 282 58Q264 58 260 74Z', C.redD) + L('M118 104L134 124M322 104L306 124', C.ink, 9) + clock(220, 246, 146, C.brass, C.cream, C.g) + `<path d="M220 100A146 146 0 0 1 220 392A146 146 0 0 0 310 246A146 146 0 0 0 220 100Z" fill="#8E6D40" opacity=".28"/>` + L('M220 246L276 262', C.red, 5, 'stroke-linecap="round"')],
  // an exam paper: 24 questions, one pencil
  mock: [440, 440, shade(200, 150) + `<g transform="rotate(-4 200 240)">${P('M66 40H296L336 80V416H66Z', '#D9D0B8')}${P('M58 32H288L328 72V408H58Z', C.cream)}${P('M288 32V72H328Z', '#D9D0B8')}${R(58, 32, 14, 376, C.g)}${TX(150, 134, 92, '24', C.g)}${R(98, 156, 104, 5, C.red)}${R(222, 92, 74, 7, C.soft, 'rx="3"')}${R(222, 112, 56, 7, C.sage, 'rx="3"')}`
    + rep(5, (j) => R(98, 194 + j * 40, 72 - (j % 2) * 18, 7, C.soft, 'rx="3"') + rep(4, (i) => { const on = [2, 0, 3, 1, -1][j] === i; return `<circle cx="${204 + i * 28}" cy="${197 + j * 40}" r="9" fill="${on ? C.g : 'none'}" stroke="${C.g}" stroke-width="3"/>`; })) + '</g>'
    + `<g transform="translate(-6 20) rotate(22 352 260)">${R(336, 96, 34, 250, C.red)}${R(358, 96, 12, 250, C.redD)}${R(336, 84, 34, 16, C.gold)}${P('M336 84Q336 62 353 62Q370 62 370 84Z', '#D9A79B')}${P('M336 346L353 404L370 346Z', C.paper)}${P('M346.500 382L353 404L359.500 382Z', C.ink)}</g>`],
  // postcards
  cards: [440, 440, shade(220, 170) + `<g transform="rotate(-11 150 240)">${R(36, 92, 236, 318, C.cream)}${R(50, 106, 208, 290, C.g)}${`<path d="M206 146A30 30 0 1 0 224 196A34 34 0 0 1 206 146Z" fill="${C.sun}"/>`}${T(148, 388, .4, clockTower({ ...day, face: C.cream }))}${R(50, 380, 208, 16, C.ink)}</g>`
    + `<g transform="rotate(7 290 260)">${R(166, 118, 240, 306, '#D9D0B8')}${R(160, 112, 240, 306, C.cream)}${R(174, 126, 212, 214, '#EBD9B0')}${`<circle cx="312" cy="212" r="58" fill="#F6ECD2"/>`}${T(186, 326, .98, bus())}${R(174, 324, 212, 16, C.mid)}${R(176, 362, 130, 8, C.g, 'rx="4"')}${R(176, 382, 92, 8, C.sage, 'rx="4"')}${R(340, 356, 42, 46, C.red)}${R(346, 362, 30, 34, '#D9A79B')}</g>`],
  // the bag and umbrella by the door on test day
  check: [440, 440, shade(210, 184) + L('M112 170Q120 78 196 78Q272 78 280 170', '#8E6D40', 15) + P('M34 170H358V398Q358 422 334 422H58Q34 422 34 398Z', C.brass) + P('M300 170H358V398Q358 422 334 422H300Z', '#8E6D40') + P('M26 156H366V262Q366 296 332 296H60Q26 296 26 262Z', '#C7A56C') + P('M310 156H366V262Q366 296 332 296H300Q316 260 310 156Z', C.brass) + L('M42 262Q44 280 62 280H330Q348 280 350 262', '#8E6D40', 3, 'stroke-dasharray="9 7"')
    + [104, 262].map((x) => R(x, 156, 26, 178, C.redD) + RR(x - 8, 296, 42, 40, 5, C.gold) + RR(x, 304, 26, 24, 3, C.redD) + R(x + 10, 300, 6, 30, C.gold)).join('') + R(158, 200, 78, 50, C.cream, 'rx="4"') + R(168, 212, 36, 6, C.g, 'rx="3"') + R(168, 226, 56, 6, C.soft, 'rx="3"')
    + `<g transform="translate(18 24) scale(.93) rotate(8 400 240)">${P('M384 92L372 352L394 404L416 352L404 92Z', C.g)}${P('M394 92L396 404L416 352L404 92Z', C.ink)}${L('M388 100L382 350M400 100L406 350', C.mid, 2.5)}${R(389, 60, 10, 40, C.brass)}${L('M394 64Q394 26 418 28Q438 32 432 58', C.brass, 10, 'stroke-linecap="round"')}${R(391, 402, 6, 18, C.gold)}${R(374, 250, 40, 9, C.red)}</g>`],
  // well-used books
  notes: [440, 440, shade(220, 184) + R(44, 352, 336, 70, C.g) + R(60, 362, 320, 50, C.paper) + rep(4, (i) => R(62, 370 + i * 11, 316, 2.5, C.gold)) + R(44, 352, 22, 70, C.ink) + R(100, 352, 12, 70, C.gold, 'opacity=".0"') + R(72, 286, 324, 66, C.red) + R(72, 296, 308, 46, C.cream) + rep(4, (i) => R(74, 303 + i * 10, 304, 2.5, C.gold)) + R(374, 286, 22, 66, C.redD) + R(54, 232, 300, 54, C.brass) + R(70, 240, 284, 38, C.paper) + rep(3, (i) => R(72, 248 + i * 10, 280, 2.5, C.gold)) + R(54, 232, 20, 54, '#8E6D40')
    + P('M210 228Q150 188 70 206V84Q150 68 210 108Z', C.cream) + P('M210 228Q270 188 350 206V84Q270 68 210 108Z', '#E9E0C8') + P('M210 228Q150 188 70 206V216Q150 200 210 238Q270 200 350 216V206Q270 188 210 228Z', C.g) + rep(5, (i) => L(`M92 ${112 + i * 18}Q148 ${104 + i * 18} 190 ${128 + i * 18}`, i == 1 ? C.red : C.soft, 5) + L(`M230 ${128 + i * 18}Q272 ${104 + i * 18} 328 ${112 + i * 18}`, i == 3 ? C.red : C.soft, 5)) + P('M262 92L286 88V170L274 158L262 174Z', C.red)],
  // a village signpost
  finder: [440, 440, shade(220, 60) + R(206, 62, 28, 362, C.g) + R(222, 62, 12, 362, C.ink) + R(198, 396, 44, 28, C.ink) + `<circle cx="220" cy="40" r="24" fill="none" stroke="${C.g}" stroke-width="9"/><circle cx="220" cy="40" r="6" fill="${C.red}"/>`
    + P('M210 92H384L424 134L384 176H210Z', C.cream) + L('M214 98H381L416 134L381 170H214Z', C.g, 5) + TX(300, 158, 66, 'B2', C.red) + P('M230 212H56L16 254L56 296H230Z', '#EFE6CF') + L('M226 218H59L24 254L59 290H226Z', C.g, 5) + TX(142, 278, 66, 'B1', C.g) + R(200, 84, 40, 10, C.brass) + R(200, 174, 40, 10, C.brass) + R(200, 204, 40, 10, C.brass) + R(200, 294, 40, 10, C.brass)],
});
// Scenes with clear space for words. tall: words above. wide: words on the left. banner: words on the left, short.
const bk2 = { ...near, lit: '#8FB09C', body: C.mid, dark: '#2A5541', roof: C.g, roofD: C.ink, ink: C.ink, stone: C.mid, steel: C.g };
const boat = P('M-4 0L8 24H100L114 0Z', C.ink) + R(52, -86, 3.5, 88, C.ink) + P('M49 -84V-8H8Q38 -40 49 -84Z', C.red) + P('M59 -78V-8H98Q70 -36 59 -78Z', C.redD);
const sceneB2 = (W, H, o) => { const y = H - o.w, s = o.s, cy = y - 118 * s; return svg(W, H, R(0, 0, W, H, '#D9BE8C') + [[330, '#E0C898'], [225, C.sun], [122, C.cream]].map(([r, f]) => `<circle cx="${o.cx}" cy="${cy}" r="${r * s}" fill="${f}"/>`).join('') + (o.c || []).map((c) => cloud(...c, '#F1E4C6')).join('') + (o.g ? gulls(...o.g, C.mid) : '') + T(o.cx, y + 2, s, towerBridge(bk2, true)) + R(0, y, W, o.w, C.g) + rep(4, (j) => ripple(o.cx - (100 - j * 22) * s / 2, y + o.w * (.14 + j * .2), (100 - j * 22) * s, C.gold)) + rep(Math.round(W / 42), (j) => ripple((j * 151) % W, y + 8 + (j * 13) % (o.w - 14), 24 + (j * 17) % 40, C.mid)) + T(o.cx - 54 * s * .7, y + o.w * .42, s * .7, boat), o.k); };
const house = (i) => { const b = i % 2 ? '#CDB07A' : '#E2CFA2', q = i % 2 ? '#A98A52' : '#C3A668'; return R(0, -330, 157, 330, b) + R(148, -330, 9, 330, q) + R(0, -338, 157, 13, C.cream) + P('M6 -338L20 -376H136L150 -338Z', C.ink) + R(112, -414, 26, 44, q) + rep(3, (c) => R(114 + c * 8, -423, 5, 10, C.red)) + R(58, -366, 38, 28, i % 3 == 1 ? C.sun : C.mid) + L('M77 -366V-338M58 -352H96', C.cream, 2.5) + rep(2, (j) => rep(2, (c) => { const x = 22 + c * 66, y = -308 + j * 92, on = (i * 3 + j * 2 + c) % 4 == 1; return R(x - 5, y - 7, 52, 7, C.cream) + R(x, y, 42, 66, on ? C.sun : C.g) + L(`M${x + 21} ${y}V${y + 66}M${x} ${y + 33}H${x + 42}`, C.cream, 3) + R(x - 5, y + 66, 52, 5, C.cream); })) + R(0, -134, 157, 134, C.cream) + R(148, -134, 9, 134, '#DAD5C8') + P('M88 0V-94Q108 -116 128 -94V0Z', [C.red, C.mid, C.g][i % 3]) + R(22, -106, 46, 66, C.g) + L('M45 -106V-40M22 -73H68', C.cream, 3); };
const sceneUk = (W, H, o) => { const s = o.s, y = H - o.w; let r = R(0, 0, W, H, C.g) + rep(o.st || 14, (i) => (o.q && o.q((i * 137 + 30) % W, (i * 53) % (o.sh || H * .5) + 10)) ? '' : `<circle cx="${(i * 137 + 30) % W}" cy="${(i * 53) % (o.sh || H * .5) + 10}" r="${1.2 + i % 3 * .5}" fill="${C.gold}" opacity=".7"/>`);
  if (o.m) r += `<circle cx="${o.m[0]}" cy="${o.m[1]}" r="${o.m[2]}" fill="${C.sun}"/><circle cx="${o.m[0] + o.m[2] * .43}" cy="${o.m[1] - o.m[2] * .24}" r="${o.m[2] * .9}" fill="${C.g}"/>`;
  if (o.x) { let x = -8, i = 0; while (x < o.x) { const w = 34 + (i * 37) % 34, h = [40, 26, 52, 32, 60, 30][i % 6] * o.f; r += R(x, y - h, w + 1, h, i % 2 ? '#28533F' : '#234B39') + (i % 3 ? R(x + w * .6, y - h - 9, 6, 10, '#234B39') : P(`M${x} ${y - h}L${x + w / 2} ${y - h - 13}L${x + w} ${y - h}Z`, '#28533F')); x += w; i++; } }
  if (o.d) r += T(...o.d, dome({ lit: '#4C7560', body: '#3F6B55', dark: '#315A46', roof: '#2F5844', roofD: '#274E3B', gold: C.brass, ink: '#274E3B' }));
  for (let i = 0; o.x + i * 157 * s < W; i++) r += T(o.x + i * 157 * s, y, s, house(i));
  return svg(W, H, r + R(0, y, W, o.w * .24, '#8FAE9B') + R(0, y + o.w * .24, W, o.w, C.ink) + rep(Math.ceil(W / (112 * s)), (i) => R(i * 112 * s - 10, y + o.w * .74, 60 * s, 4 * s, C.gold)) + (o.l ? T(o.l, y + o.w * .2, s * 1.55, lamp('#0C2215', C.sun)) : '') + T(o.b, y + o.w * .52, s * 1.62, bus()), o.k); };
const sceneLib = (W, H, o) => { const s = o.s, y = H - o.w, bw = o.bw, bx = o.cx - bw / 2, bh = 208 * s, wall = '#D5E1D7'; let r = R(0, 0, W, H, wall);
  // round window over the shelves, like half of the old dome
  const cy = y - bh - 12 * s, rad = o.r; r += `<path d="M${o.cx - rad} ${cy}A${rad} ${rad} 0 0 1 ${o.cx + rad} ${cy}Z" fill="${C.brass}"/><path d="M${o.cx - rad * .95} ${cy}A${rad * .95} ${rad * .95} 0 0 1 ${o.cx + rad * .95} ${cy}Z" fill="${C.sun}"/><path d="M${o.cx - rad * .66} ${cy}A${rad * .66} ${rad * .66} 0 0 1 ${o.cx + rad * .66} ${cy}Z" fill="#F3E8CB"/><path d="M${o.cx - rad * .66} ${cy}A${rad * .66} ${rad * .66} 0 0 1 ${o.cx + rad * .66} ${cy}" fill="none" stroke="${C.cream}" stroke-width="${4 * s}"/><path d="M${o.cx - rad * .24} ${cy}A${rad * .24} ${rad * .24} 0 0 1 ${o.cx + rad * .24} ${cy}Z" fill="${C.brass}"/>` + rep(9, (i) => { const a = Math.PI * (i + 1) / 10; return L(`M${o.cx - Math.cos(a) * rad * .24} ${cy - Math.sin(a) * rad * .24}L${o.cx - Math.cos(a) * rad * .96} ${cy - Math.sin(a) * rad * .96}`, C.cream, 4 * s); });
  r += R(bx - 10 * s, cy, bw + 20 * s, 14 * s, C.cream) + R(bx - 10 * s, cy + 11 * s, bw + 20 * s, 3 * s, C.gold) + R(bx, cy + 14 * s, bw, bh, C.g);
  const cols = [C.brass, C.red, C.mid, C.gold, C.soft, C.redD, C.sage, '#C9A96E', C.mid, C.gold];
  rep(5, (q) => { const b = cy + 14 * s + (q + 1) * 40 * s; let x = bx + 2, i = q * 5; while (x < bx + bw - 8 * s) { const w = (7 + (i * 7) % 6) * s, h = (33 - (i * 5) % 9) * s; if (i % 13 !== 6) r += R(x, b - h, w, h, cols[(i * 3 + q) % 10]) + (i % 4 ? '' : R(x, b - h + 6 * s, w, 2.4 * s, C.cream)); x += w + 1.3 * s; i++; } r += R(bx, b, bw, 5 * s, '#C9A96E'); return ''; });
  const n = Math.max(2, Math.round(bw / (130 * s))); r += rep(n + 1, (i) => { const x = bx + i * bw / n; return R(x - 8 * s, cy + 12 * s, 16 * s, bh, C.cream) + R(x + 3 * s, cy + 12 * s, 5 * s, bh, C.gold); });
  const rd = (x, yy, k, t, h) => T(x, yy, k, P('M-46 60Q-48 4 -20 -4H20Q48 4 46 60Z', t) + R(-8, -18, 16, 18, '#C99A73') + `<ellipse cx="0" cy="-34" rx="19" ry="22" fill="${h}"/>`);
  const dl = (x, yy, k) => T(x, yy, k, P('M-60 62L-26 -14H26L60 62Z', C.sun, 'opacity=".3"') + R(-2.5, -16, 5, 78, C.brass) + R(-17, 58, 34, 6, C.brass) + P('M-34 -10Q-30 -36 0 -36T34 -10Z', C.mid) + P('M8 -36Q30 -34 34 -10H16Z', C.g) + R(-34, -12, 68, 4, C.gold));
  r += R(0, y, W, o.w, C.ink) + rd(o.cx - 150 * s, y - 2, .8 * s, C.mid, '#2A2320') + rd(o.cx + 150 * s, y - 2, .8 * s, C.gold, '#5A3B28') + R(0, y + 34 * s, W, 14 * s, '#C9A96E') + R(0, y + 46 * s, W, o.w, '#8A6A3C') + (o.lp || []).map((d) => dl(o.cx + d * s, y - 24 * s, .9 * s)).join('');
  r += T(o.cx, y + 34 * s, s * .9, P('M-78 -4L-64 -28Q-30 -38 0 -26Q30 -38 64 -28L78 -4Q36 -12 0 0Q-36 -12 -78 -4Z', C.cream) + L('M-50 -22l34 -2M-52 -15l36 -2M16 -24l34 2M16 -17l36 2', C.sage, 2.4)) + rd(o.cx, y + 48 * s, 1.05 * s, C.red, '#2A2320');
  return svg(W, H, r, o.k); };
const scenes = {
  'tall-b1': () => sceneLib(600, 1500, { s: .92, w: 86, cx: 300, bw: 620, r: 150, lp: [-245, 245], k: .75 }),
  'tall-b2': () => sceneB2(600, 1500, { s: .76, w: 84, cx: 300, c: [[20, 1190, 110], [470, 1165, 110]], g: [265, 1135, .9], k: .75 }),
  'tall-uk': () => sceneUk(600, 1500, { s: .68, w: 66, x: 0.01, f: 0, b: 80, l: 505, m: [500, 1100, 32], d: [130, 1182, .5], st: 40, sh: 1160, q: (x, y) => y < 1085, k: .75 }),
  'wide-b1': () => sceneLib(1200, 480, { s: .92, w: 72, cx: 900, bw: 640, r: 138, lp: [-250, 250], k: 1 }),
  'wide-b2': () => sceneB2(1200, 480, { s: .84, w: 62, cx: 955, c: [[660, 90, 110], [1090, 60, 110]], g: [945, 70, .9], k: 1 }),
  'wide-uk': () => sceneUk(1200, 480, { s: .8, w: 62, x: 626, f: .8, b: 700, l: 596, m: [560, 84, 34], st: 30, sh: 300, q: (x, y) => x < 545 && y > 26, k: 1 }),
};

const bare = (h) => { let b = h.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/^<circle[^>]*\/>/, ''); for (let i = 0; i < 6; i++) b = b.replace(/^<rect[^>]*\/>/, ''); return T(-150, -427, 1, b); };
const tree = (x, y, s, a, b) => T(x, y, s, R(-5, -70, 10, 70, C.brass) + `<circle cx="0" cy="-120" r="58" fill="${a}"/><circle cx="-38" cy="-92" r="36" fill="${a}"/><circle cx="38" cy="-92" r="36" fill="${b}"/><path d="M10 -177A58 58 0 0 1 10 -63Z" fill="${b}"/>`);
const street = (W, H, o) => { const y = H - o.w; let r = R(0, 0, W, H, o.bg) + `<circle cx="${o.cx}" cy="${y - 215 * o.s}" r="${190 * o.s}" fill="${o.sun}"/>` + o.c.map((c) => cloud(...c, C.cream)).join('');
  let x = -10, i = 0; while (x < W) { const w = 46 + (i * 37) % 48, h = [58, 40, 76, 46, 84, 50][i % 6] * o.f; r += R(x, y - h, w + 1, h, i % 2 ? o.r1 : o.r2) + (i % 3 ? R(x + w * .6, y - h - 11, 7, 12, o.r2) : P(`M${x} ${y - h}L${x + w / 2} ${y - h - 16}L${x + w} ${y - h}Z`, o.r1)); x += w; i++; }
  r += o.t.map((t) => tree(t[0], y, t[1], C.mid, C.g)).join('') + rep(Math.ceil(W / 14), (j) => R(j * 14, y - 34 * o.f, 3.5, 34 * o.f, C.g)) + R(0, y - 30 * o.f, W, 4, C.g) + R(0, y - 8, W, 4, C.g);
  r += R(0, y, W, o.w + 2, '#8FAE9B') + (o.l || []).map((l) => T(l, y + 6, o.s * 1.5, lamp(C.ink, C.sun))).join('') + (o.row || [o.cx]).map((x) => T(x, y + 20, o.s, bare(spots[o.k0]()))).join('');
  return svg(W, H, r, o.k); };
const FQ = { k0: 'phonebox', bg: '#D5E1D7', sun: C.sun, r1: '#BFD1C4', r2: '#B3C8BA' }, CT = { k0: 'postbox', bg: '#EBD9B0', sun: '#F6ECD2', r1: '#DCC592', r2: '#D3BA84' };
Object.assign(scenes, {
  'tall-faq': () => street(600, 1500, { ...FQ, s: .8, w: 130, cx: 300, row: [142, 300, 458], f: 1, t: [], c: [[30, 1080, 110], [470, 1110, 96]], l: [], k: .75 }),
  'tall-con': () => street(600, 1700, { ...CT, s: .88, w: 130, cx: 420, f: 1, t: [[80, 1.05], [560, .9]], c: [[40, 1290, 110]], l: [230], k: .75 }),
  'wide-faq': () => street(1200, 560, { ...FQ, s: .9, w: 130, cx: 905, row: [728, 905, 1082], f: .9, t: [], c: [[610, 84, 120], [1070, 64, 110]], l: [], k: 1 }),
  'wide-con': () => street(1200, 560, { ...CT, s: .98, w: 130, cx: 905, f: .9, t: [[1090, 1.35], [700, .95]], c: [[660, 100, 120], [1050, 60, 110]], l: [770], k: 1 }),
});

// One soft picture that sits under the list of courses, on the page itself
const soft2 = { ...far, lit: '#C6D6CB', body: '#A9C2B1', dark: '#8FAD9B', roof: '#7FA28D', roofD: '#6E927D', ink: '#7A9D88', stone: '#9FBBA9', steel: '#7FA28D' };
const mix = (h, k, bg) => { const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), q = p(bg); return '#' + p(h).map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const softLondon = (W, H, o) => { const y = H - o.w, m = (h) => mix(h, o.f, o.bg), k = Object.fromEntries(Object.entries(soft2).map(([a, v]) => [a, m(v)])); return svg(W, H, `<circle cx="${o.sx}" cy="${y - 70}" r="${o.r}" fill="${mix(C.sun, o.f * .75, o.bg)}"/>` + T(o.bx, y, o.s, towerBridge(k)) + T(o.dx, y, o.s * 1.05, dome(k)) + R(0, y, W, o.w, m('#A9C4B2')) + rep(Math.round(W / 60), (j) => ripple((j * 151) % W, y + 8 + (j * 13) % (o.w - 14), 24 + (j * 17) % 40, m('#D3E0D6'))) + T(o.bus, y - 30 * o.s * 1.05, o.s * .62, bus({ r: mix(C.red, o.f * .55, o.bg), d: mix(C.redD, o.f * .55, o.bg), ink: mix(C.ink, o.f * .55, o.bg), win: '#F6F0E2' })), 1); };
// Brighton for the Prices page. Origin: sea end of the Palace Pier, at the water line. From the sea to the shore:
// looping coaster, helter-skelter, white Pleasure Dome, Palace of Fun with the name sign, clock at the entrance.
const unionFlag = (x, y, k, s = 1) => R(x - 1.1, y - 40 * s, 2.2, 40 * s, k.ink) + T(x + 1, y - 40 * s, s, R(0, 0, 30, 19, k.navy) + L('M0 0L30 19M30 0L0 19', k.white, 4.4) + L('M0 0L30 19M30 0L0 19', k.red, 1.6) + L('M15 0V19M0 9.500H30', k.white, 6.4) + L('M15 0V19M0 9.500H30', k.red, 3.6));
const palacePier = (k, len) => {
  const d = -60, n = Math.ceil(len / 40); let s = '';
  const legs = rep(n, (i) => { const x = 8 + i * 40; return L(`M${x + 3} -48L${x + 43} 4M${x + 43} -48L${x + 3} 4`, k.body, 1.8) + R(x, -52, 6, 74, k.dark) + R(x, -52, 2.5, 74, k.roof); });
  // coaster with its loop
  const track = `M14 ${d - 4}C34 ${d - 6} 34 -168 62 -168S88 ${d - 14} 116 ${d - 10}C156 ${d - 6} 164 -146 134 -146S108 ${d - 8} 152 ${d - 10}S196 -110 216 ${d - 4}`;
  s += [[30, -92], [40, -130], [50, -158], [62, -166], [74, -156], [84, -118], [94, -86], [200, -80]].map(([x, y]) => R(x - 1.2, y, 2.4, d - y, k.dark)).join('') + L('M31 -76L50 -112M50 -76L74 -112M74 -76L50 -112M50 -112L74 -150M74 -112L50 -150', k.dark, 1.5);
  s += L(track, k.red, 5.5) + L(track, k.white, 1.3);
  // helter-skelter: white tower like a lighthouse with the slide winding down
  s += P(`M236 ${d}L250 -196H278L292 ${d}Z`, k.white) + P(`M270 ${d}L267 -196H278L292 ${d}Z`, k.lit);
  s += rep(4, (i) => { const y = -88 - i * 29, w = 25 - i * 3.3; return P(`M${264 - w - 5} ${y + 13}Q264 ${y + 23} ${264 + w + 5} ${y - 9}V${y - 20}Q264 ${y + 10} ${264 - w - 5} ${y + 1}Z`, k.red); });
  s += R(246, -204, 36, 9, k.navy) + rep(4, (i) => R(250 + i * 8.4, -218, 3, 14, k.dark)) + P('M241 -217L264 -246L287 -217Z', k.navy) + unionFlag(264, -244, k, .72);
  // Pleasure Dome: a white geodesic dome
  const cx = 384, r = 82, sq = .92, pt = (a, q) => [cx + r * Math.cos(a) * q, d - r * sq * Math.sin(a) * q];
  s += P(`M${cx - r} ${d}A${r} ${r * sq} 0 0 1 ${cx + r} ${d}Z`, k.white) + P(`M${cx + 18} ${d}Q${cx + 44} ${d - 50} ${cx} ${d - r * sq}A${r} ${r * sq} 0 0 1 ${cx + r} ${d}Z`, k.lit);
  const rows = [[0, 9], [.27, 8], [.53, 7], [.77, 5], [1, 1]].map(([h, c]) => { const w = r * Math.sqrt(1 - h * h); return Array.from({ length: c }, (_, i) => c === 1 ? [cx, d - r * sq] : [cx - w * Math.cos(Math.PI * i / (c - 1)), d - r * sq * h]); });
  s += rows.map((q, i) => L('M' + q.map((v) => v.map((z) => z.toFixed(1)).join(' ')).join('L'), k.body, 1.7) + (rows[i + 1] ? q.map((a) => rows[i + 1].slice().sort((b, c) => Math.abs(b[0] - a[0]) - Math.abs(c[0] - a[0])).slice(0, 2).map((b) => L(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`, k.body, 1.5)).join('')).join('') : '')).join('');
  s += L(`M${cx - r} ${d}A${r} ${r * sq} 0 0 1 ${cx + r} ${d}`, k.dark, 3) + unionFlag(cx, d - r * sq, k, .8);
  // Palace of Fun: long halls either side of a round middle, with the name in big letters
  const x0 = 486, w = 356, m = x0 + w / 2;
  s += P(`M${x0} ${d - 82}Q${x0 + 8} ${d - 104} ${x0 + 34} ${d - 106}H${x0 + w - 34}Q${x0 + w - 8} ${d - 104} ${x0 + w} ${d - 82}Z`, k.roof) + R(x0, d - 84, w, 84, k.wall);
  s += R(m - 62, d - 122, 124, 24, k.wall) + rep(9, (i) => R(m - 56 + i * 13, d - 117, 8, 15, k.navy)) + P(`M${m - 68} ${d - 122}Q${m - 52} ${d - 158} ${m} ${d - 162}Q${m + 52} ${d - 158} ${m + 68} ${d - 122}Z`, k.roof) + P(`M${m + 14} ${d - 122}Q${m + 22} ${d - 150} ${m} ${d - 162}Q${m + 52} ${d - 158} ${m + 68} ${d - 122}Z`, k.roofD) + R(m - 11, d - 174, 22, 14, k.lit) + P(`M${m - 14} ${d - 174}Q${m} ${d - 190} ${m + 14} ${d - 174}Z`, k.gold) + unionFlag(m, d - 181, k);
  s += rep(15, (i) => { const x = x0 + 10 + i * 22.8; return P(`M${x} ${d}V${d - 27}A8.500 10 0 0 1 ${x + 17} ${d - 27}V${d}Z`, k.navy) + R(x + 7.6, d - 37, 1.8, 37, k.white); });
  s += R(x0 - 5, d - 84, w + 10, 38, k.red) + R(x0 - 5, d - 84, w + 10, 3, k.gold) + R(x0 - 5, d - 49, w + 10, 3, k.gold) + `<text x="${m}" y="${d - 56.500}" text-anchor="middle" textLength="${w - 18}" lengthAdjust="spacingAndGlyphs" font-family="Cabin,DM Sans,sans-serif" font-weight="700" font-size="29" fill="${k.white}">BRIGHTON PALACE PIER</text>`;
  s += [x0 + 6, x0 + w - 6].map((x) => unionFlag(x, d - 92, k, .8)).join('');
  // the entrance: flat arch, mansard roof and the clock tower
  const e = 914;
  s += R(e - 48, d - 62, 96, 62, k.wall) + R(e + 30, d - 62, 18, 62, k.lit) + R(e - 34, d - 50, 68, 50, k.white) + R(e - 26, d - 44, 52, 44, k.navy) + R(e - 1.5, d - 44, 3, 44, k.white) + P(`M${e - 54} ${d - 62}L${e - 42} ${d - 86}H${e + 42}L${e + 54} ${d - 62}Z`, k.roof) + P(`M${e + 16} ${d - 62}L${e + 14} ${d - 86}H${e + 42}L${e + 54} ${d - 62}Z`, k.roofD);
  s += R(e - 19, d - 136, 38, 52, k.wall) + R(e + 7, d - 136, 12, 52, k.lit) + clock(e, d - 110, 15.5, k.gold, k.white, k.ink) + R(e - 23, d - 140, 46, 5, k.gold) + R(e - 13, d - 158, 26, 18, k.white) + rep(3, (i) => R(e - 10 + i * 7.6, d - 156, 4.6, 16, k.navy)) + P(`M${e - 18} ${d - 157}C${e - 17} ${d - 172} ${e - 4} ${d - 174} ${e} ${d - 190}C${e + 4} ${d - 174} ${e + 17} ${d - 172} ${e + 18} ${d - 157}Z`, k.roof) + R(e - 1, d - 206, 2, 18, k.gold) + `<circle cx="${e}" cy="${d - 191}" r="3" fill="${k.gold}"/>` + P(`M${e - 13} ${d - 207}L${e - 4} ${d - 202}H${e + 6}V${d - 206}L${e + 14} ${d - 201}L${e + 6} ${d - 196}V${d - 200}H${e - 4}L${e - 13} ${d - 195}Z`, k.gold);
  // strings of lights, railings, deck
  const px = [2, 226, 300, 474]; s += px.map((x) => R(x - 1.2, d - 44, 2.4, 44, k.ink) + `<circle cx="${x}" cy="${d - 46}" r="4.6" fill="${k.sun}" stroke="${k.gold}" stroke-width="1.5"/>`).join('');
  s += R(0, d - 12, len, 2.2, k.roofD) + rep(Math.ceil(len / 8), (i) => R(i * 8, d - 11, 1.4, 11, k.dark));
  return legs + s + R(-4, d, len + 8, 9, k.roofD) + R(-4, d, len + 8, 2.6, k.white) + rep(Math.ceil(len / 20), (i) => P(`M${i * 20} ${d + 9}Q${i * 20 + 10} ${d + 18} ${i * 20 + 20} ${d + 9}Z`, k.dark) + `<circle cx="${i * 20}" cy="${d + 12}" r="2.3" fill="${k.sun}"/>`);
};
// The West Pier: the bare iron frame left standing in the sea, with the starlings that fly over it
const westPier = (k) => {
  const c = k.iron, hs = [34, 58, 74, 84, 88, 86, 78, 66, 40]; let s = '';
  s += rep(10, (i) => R(i * 13 - 1, -30, 2.4, 40, c)) + rep(9, (i) => L(`M${i * 13} -28L${i * 13 + 13} 4M${i * 13 + 13} -28L${i * 13} 4`, c, .9)) + R(-6, -34, 130, 4, c);
  s += hs.map((h, i) => R(i * 14.4, -34 - h * .62, 2, h * .62, c)).join('') + L('M0 -55C16 -84 40 -91 60 -91S104 -84 117 -58', c, 2.4) + L('M10 -56C26 -76 42 -80 60 -80S92 -76 106 -58M0 -55H72M84 -55H117M14 -44H58M72 -44H100', c, 1.6) + L('M43 -89V-34M58 -91L72 -56M29 -86L44 -56M86 -88L74 -56', c, 1.2);
  s += rep(150, (i) => { const a = i * 2.39996, q = Math.sqrt(i / 150), u = Math.cos(a) * q, v = Math.sin(a) * q; return `<circle cx="${(62 + u * 66 + v * 16).toFixed(1)}" cy="${(-142 + v * 19 - u * 14 + Math.sin(u * 3.4) * 13).toFixed(1)}" r="${(.9 + (i * 7 % 5) * .17).toFixed(2)}" fill="${k.ink}"/>`; });
  return s;
};
const deckchair = (k) => L('M-13 0L9 -32M13 0L-10 -20M-4 0L10 -14', k.wood, 2.6, 'stroke-linecap="round"') + P('M-12 -20Q-2 -6 9 -32L18 -30Q4 2 -4 -17Z', k.white) + P('M-9 -18Q0 -5 12 -31.500L15 -31Q3 0 -7 -17.500Z', k.navy);
const brighton = (W, H, o) => {
  const y = H - o.w, m = (h, f = o.f) => mix(h, f, o.bg), k = Object.fromEntries(Object.entries(soft2).map(([a, v]) => [a, m(v)]));
  Object.assign(k, { white: '#FFFDF6', wall: '#E9EFE6', lit: m('#C9DACF', .1), red: m(C.red, .16), navy: m('#456F69', .22), gold: m(C.brass, .1), sun: '#F1DCA6', ink: m('#4E7566'), iron: m('#5F8071', .3), wood: m('#9A7A4E', .1) });
  const bx = o.beach;
  return svg(W, H, `<circle cx="${o.sx}" cy="${y - o.r * .5}" r="${o.r}" fill="${m(C.sun, .12)}"/>` + T(o.wx, y, o.ws, westPier(k)) + T(o.x, y, o.s, palacePier(k, (W - o.x) / o.s + 10)) + P(`M0 ${y + 3}` + rep(Math.ceil(W / 40), () => 'q10 -7 20 0t20 0') + `V${H}H0Z`, m('#A9C4B2', .28)) +
    rep(Math.round(W / 60), (j) => ripple((j * 151) % W, y + 12 + (j * 13) % (o.w - 18), 24 + (j * 17) % 40, m('#D3E0D6'))) +
    P(`M${bx} ${H}C${bx + 60} ${H - 6} ${bx + 90} ${y + 8} ${bx + 170} ${y + 2}S${W} ${y - 10} ${W} ${y - 10}V${H}Z`, m('#E3D2AC', .05)) + rep(90, (i) => { const px = bx + 60 + (i * 97) % (W - bx - 60), f = (px - bx) / (W - bx), top = y + 12 - f * 16 + Math.max(0, .45 - f) * 60; return `<ellipse cx="${px}" cy="${(top + ((i * 53) % 100) / 100 * (H - top - 3)).toFixed(1)}" rx="${2 + i % 3 * .7}" ry="${1.3 + i % 2 * .5}" fill="${['#C9B083', '#F3E8CE', '#B9A98A'][i % 3]}"/>`; }) + o.chairs.map((c) => T(c, H - o.w * .34, o.cs, deckchair(k))).join(''), 1);
};
// The White Cliffs of Dover for the Courses page. Origin: left end of the cliffs, at the water line.
const gull = (x, y, s, c) => L(`M${x - 13 * s} ${y - 4 * s}Q${x - 6 * s} ${y - 9 * s} ${x} ${y}Q${x + 6 * s} ${y - 9 * s} ${x + 13 * s} ${y - 4 * s}`, c, 2.2 * s, 'stroke-linecap="round"');
const crenel = (x, y, w, n, h, f) => { const u = w / (n * 2 - 1); return rep(n, (i) => R((x + i * 2 * u).toFixed(2), y - h, u.toFixed(2), h + .5, f)); };
// Dover Castle: the square great tower with four corner turrets, inside its ring of towers. Origin: bottom centre.
const doverCastle = (k) => {
  const tw = (x, w, h) => R(x, -h, w, h, k.lit) + R(x + w * .62, -h, w * .38, h, k.body) + crenel(x - 1.5, -h, w + 3, 3, 5, k.lit) + R(x + w * .38, -h + 9, 2.2, 8, k.ink);
  let s = R(-34, -82, 68, 82, k.lit) + R(12, -82, 22, 82, k.body) + crenel(-34, -82, 68, 7, 6, k.lit) + [-20, -2, 14].map((x) => R(x, -82, 5, 82, k.dark, 'opacity=".45"')).join('');
  s += [[-41, k.lit, k.body], [25, k.body, k.dark]].map(([x, a, b]) => R(x, -97, 16, 97, a) + R(x + 10, -97, 6, 97, b) + crenel(x - 1.5, -97, 19, 3, 5.5, a) + R(x + 5.5, -86, 2.4, 9, k.ink) + R(x + 5.5, -62, 2.4, 9, k.ink)).join('');
  s += [[-14, -70], [5, -70], [-14, -48], [5, -48]].map(([x, y]) => lancet(x, y, 6.5, 13, k.ink)).join('') + R(-34, -56, 68, 2, k.dark);
  s += R(-92, -26, 184, 26, k.body) + crenel(-92, -26, 184, 23, 4.5, k.body) + [-98, -66, -34, 18, 50, 82].map((x, i) => tw(x, 16, i % 5 ? 36 : 40)).join('') + R(-11, -30, 22, 30, k.dark) + crenel(-12, -30, 24, 4, 4.5, k.dark) + P('M-6 0V-13Q-6 -20 0 -20T6 -13V0Z', k.ink);
  return s + unionFlag(0, -82, k, .95);
};
// South Foreland Lighthouse, with its battlements
const foreland = (k) => R(-48, -24, 34, 24, k.white) + R(-48, -24, 34, 24, k.lit, 'opacity=".45"') + P('M-52 -24L-46 -35H-16L-12 -24Z', k.roofD) + R(-41, -16, 6, 8, k.ink) + R(-28, -16, 6, 8, k.ink) + R(14, -20, 26, 20, k.lit) + P('M12 -20L17 -29H37L42 -20Z', k.roofD) + R(23, -13, 6, 7, k.ink) +
  P('M-15 0L-12 -66H12L15 0Z', k.white) + P('M4 0L4 -66H12L15 0Z', k.lit) + L('M-15 0L-12 -66', k.body, 1.4) + R(-16, -72, 32, 7, k.white) + R(4, -72, 12, 7, k.lit) + crenel(-16, -72, 32, 5, 5, k.lit) + R(-9, -92, 18, 20, k.sun) + rep(4, (i) => R(-9 + i * 5.500, -92, 1.6, 20, k.ink)) + P('M-12 -91Q-10 -102 0 -104Q10 -102 12 -91Z', k.navy) + R(-1, -112, 2, 9, k.navy) + `<circle cx="0" cy="-113" r="2.4" fill="${k.gold}"/>` + R(-3, -50, 5, 9, k.ink) + R(-3, -28, 5, 9, k.ink);
const ferry = (k) => R(-40, -33, 74, 12, k.white) + R(-30, -43, 52, 11, k.white) + R(-40, -22, 74, 1.6, k.body) + R(-30, -33, 52, 1.6, k.body) + rep(9, (i) => R(-35 + i * 7.6, -30, 4.4, 4.4, k.navy)) + rep(6, (i) => R(-26 + i * 7.6, -40.500, 4.4, 4.2, k.navy)) + P('M4 -43L6 -58H19L17 -43Z', k.red) + P('M5.500 -54L6 -58H19L18.500 -54Z', k.navy) + R(-22, -56, 1.8, 13, k.ink) + P('M-54 -21H46L40 4H-44Z', k.white) + P('M-52 -14H44.500L43 -8H-49Z', k.red) + P('M-47.500 -4H42L40 5H-44Z', k.navy);
const dover = (W, H, o) => {
  const y = H - o.w, m = (h, f = .2) => mix(h, f, o.bg), k = Object.fromEntries(Object.entries(soft2).map(([a, v]) => [a, m(v)])), len = Math.ceil((W - o.x) / o.s) + 30;
  Object.assign(k, { white: '#FFFDF6', lit: m('#C9DACF', .1), red: m(C.red, .12), navy: m('#456F69', .2), gold: m(C.brass, .1), sun: '#F1DCA6', ink: m('#4E7566') });
  const cs = o.castle, top = (x) => -(70 + 34 * Math.min(1, x / 150) + 5 * Math.sin(x / 38) + 3 * Math.sin(x / 13 + 1)), grass = (x) => 9 + 4 * Math.sin(x / 27 + 2) + 3 * Math.sin(x / 9);
  const hill = (x) => top(x) - 7 - 24 * Math.exp(-(((x - cs) / 118) ** 4)) - 8 * Math.exp(-(((x - o.light) / 60) ** 2));
  const xs = Array.from({ length: Math.ceil(len / 6) + 1 }, (_, i) => i * 6), pts = (f) => xs.map((x) => `${x} ${f(x).toFixed(1)}`).join('L');
  let s = '', x = 0, i = 0; const cols = ['#FFFDF6', '#E3E9DF', '#FAF7EC', '#CFDBD0', '#FFFDF6', '#EEF0E6', '#D8E2D8'];
  s += P(`M0 6L${pts(top)}L${len} 6Z`, '#FAF7EC');
  const rnd = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  while (x < len) {
    const w = 9 + rnd(i) * rnd(i + 50) * 46, a = top(x), b = top(x + w), c1 = .74 - rnd(i + 9) * .3, c2 = .4 - rnd(i + 21) * .26, j1 = (rnd(i + 3) - .5) * 9, j2 = (rnd(i + 5) - .5) * 12, sh = i % 2;
    const face = (f) => P(`M${x.toFixed(1)} ${a.toFixed(1)}L${(x + w + .8).toFixed(1)} ${b.toFixed(1)}L${(x + w + j1 + 1).toFixed(1)} ${(b * c1).toFixed(1)}L${(x + w + j2 + 2).toFixed(1)} ${(b * c2).toFixed(1)}L${(x + w + 2).toFixed(1)} 6H${(x - 3).toFixed(1)}L${(x - j2 * .4).toFixed(1)} ${(a * c2).toFixed(1)}Z`, f);
    s += face(sh ? ['#DCE5DB', '#E8ECE2', '#D2DED4'][Math.floor(rnd(i + 7) * 3)] : ['#FFFDF6', '#FBF8ED'][Math.floor(rnd(i + 8) * 2)]);
    // a ledge catching the shade, and a lit chip lower down
    if (w > 15) s += P(`M${(x + w * .3).toFixed(1)} ${(a * c1).toFixed(1)}L${(x + w * .95).toFixed(1)} ${(b * (c1 + .1)).toFixed(1)}L${(x + w * .8).toFixed(1)} ${(b * c2).toFixed(1)}L${(x + w * .52).toFixed(1)} ${(b * (c2 - .1)).toFixed(1)}Z`, sh ? '#F5F3E8' : '#E2E9DF');
    x += w; i++;
  }
  // bands of flint, and fallen chalk at the foot
  s += [.3, .56, .76].map((f, j) => rep(Math.ceil(len / 52), (n) => { const u = n * 52 + (n * 23 + j * 19) % 41, v = 6 + (n * 5 + j * 3) % 9; return L(`M${u} ${(top(u) * f).toFixed(1)}L${u + v} ${(top(u + v) * f).toFixed(1)}`, m('#9DB3A4', .25), 1.1); })).join('');
  s += rep(Math.ceil(len / 46), (n) => { const u = n * 46 + (n * 17) % 23, h = 9 + (n * 7) % 9; return P(`M${u - 20} 7Q${u - 8} ${-h * .5} ${u} ${-h}Q${u + 10} ${-h * .4} ${u + 24} 7Z`, n % 2 ? '#F6F3E7' : '#E3E9DF'); });
  // grass on top, hanging over the edge
  s = P(`M0 ${top(0)}L${pts(hill)}L${len} ${top(len)}L${pts((u) => top(u)).split('L').reverse().join('L')}Z`, m('#8DB096', .1)) + s + P(`M${pts((u) => top(u) - 7.5)}L${xs.slice().reverse().map((u, n) => `${u} ${(top(u) + grass(u) * (.42 + .3 * rnd(n + 70))).toFixed(1)}`).join('L')}Z`, m('#7FA58B', .08));
  const back = P(`M-150 6L-146 -22L-120 -30L-86 -34L-60 -42L-30 -46L20 -52V6Z`, '#EDF0E7') + P('M-146 -22L-120 -30L-86 -34L-60 -42L-30 -46L20 -52V-44L-28 -39L-62 -35L-88 -28L-120 -24Z', m('#A9C4B2', .1)) + rep(6, (n) => L(`M${-128 + n * 24} ${-20 - n * 3.500}L${-131 + n * 24} 2`, k.lit, 2.4));
  return svg(W, H, `<circle cx="${o.sx}" cy="${y - o.r * .8}" r="${o.r}" fill="${m(C.sun, .12)}"/>` + T(o.x, y, o.s, back + T(cs, hill(cs) + 6, .78, doverCastle(k)) + T(o.light, hill(o.light) + 3, .82, foreland(k)) + s) + T(o.fx, y + 1, o.fs, ferry(k)) + P(`M0 ${y + 3}` + rep(Math.ceil(W / 40), () => 'q10 -7 20 0t20 0') + `V${H}H0Z`, m('#A9C4B2', .28)) +
    rep(Math.round(W / 60), (j) => ripple((j * 151) % W, y + 12 + (j * 13) % (o.w - 18), 24 + (j * 17) % 40, m('#D3E0D6'))) + o.gulls.map((g) => gull(...g, k.ink)).join(''), 1);
};
(async () => {
  const out = path.join(__dirname, 'png'); fs.mkdirSync(out, { recursive: true });
  const art = { 'skyline-dover': dover(1200, 330, { w: 50, x: 560, s: .98, castle: 195, light: 470, sx: 905, r: 104, fx: 330, fs: .72, bg: '#F9F8F6', gulls: [[590, 136, 1], [632, 114, .75], [905, 118, .9]] }), 'skyline-dover-phone': dover(720, 262, { w: 48, x: 128, s: .96, castle: 200, light: 480, sx: 462, r: 98, fx: 70, fs: .84, bg: '#F9F8F6', gulls: [[62, 92, 1], [102, 70, .75], [468, 66, .85]] }), 'skyline-pier': brighton(1200, 330, { w: 50, x: 470, s: .67, sx: 700, r: 118, wx: 330, ws: .66, beach: 880, chairs: [1022, 1060], cs: .8, bg: '#F9F8F6', f: .2 }), 'skyline-pier-phone': brighton(720, 256, { w: 52, x: 98, s: .635, sx: 330, r: 118, wx: 8, ws: .62, beach: 440, chairs: [596, 640], cs: .85, bg: '#F9F8F6', f: .2 }), 'strip': strip(), ...Object.fromEntries(Object.entries(obj).map(([k, [w, h, b]]) => ['spot-' + k, svg(w, h, b, 1)])), ...Object.fromEntries([['spot-post', svg(300, 440, T(150, 424, .97, bare(spots.postbox())), 1)]]), ...Object.fromEntries(Object.entries(require('./london.js')({ C, R, P, L, T, E, RR, rep, lancet, spire, shade, cloud, near, towerBridge, clockTower, londonEye, bus, TX, phonebox: bare(spots.phonebox()) })).map(([k, [w, h, b]]) => ['spot-' + k, svg(w, h, b, 1)])), 'skyline': skyline(1600, 760), 'skyline-phone': skylineTall(), 'poster-library': posters.library(), 'poster-b2': posters.b2(), 'poster-uk': posters.uk(), 'skyline-list-phone': softLondon(720, 250, { w: 46, sx: 560, r: 100, bx: 250, dx: 610, s: .6, bus: 180, bg: '#F9F8F6', f: .45 }), 'skyline-list': softLondon(1200, 330, { w: 46, sx: 960, r: 135, bx: 850, dx: 1125, s: .78, bus: 765, bg: '#F9F8F6', f: .45 }), ...Object.fromEntries(Object.entries(scenes).map(([k, f]) => [k, f()])) };
  const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 });
  for (const [n, svg] of Object.entries(art)) { if (process.env.ONLY && !process.env.ONLY.split(',').includes(n)) continue; const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/); await p.setViewportSize({ width: +w, height: +h }); await p.setContent('<style>' + (process.env.FONTS ? fs.readFileSync(process.env.FONTS, 'utf8') : '') + '</style><style>*{margin:0}svg{display:block}</style>' + svg); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/${n}.png`, omitBackground: true }); }
  await b.close();
})();
