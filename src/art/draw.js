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
    `<g transform="rotate(-9 158 134)">${R(126, 98, 66, 44, C.cream)}${L('M126 98L159 122L192 98', C.gold, 3)}</g>` + R(102, 141, 96, 15, C.ink) + R(102, 156, 96, 5, C.redD), 2),
  finder: () => icon(R(76, 34, 8, 104, C.g) + P('M58 44H122L136 57L122 70H58Z', C.red) + P('M102 78H42L28 91L42 104H102Z', C.mid) + R(70, 57, 38, 4, C.cream) + R(52, 89, 38, 4, C.cream) + `<circle cx="80" cy="32" r="6" fill="${C.brass}"/>`),
  planner: () => icon(clock(80, 82, 46, C.brass, C.cream, C.g)),
  mock: () => icon(`<g transform="rotate(-5 80 80)">${R(46, 34, 66, 92, C.cream)}${rep(4, (i) => L(`M54 ${50 + i * 19}l5 5l9 -10`, C.red, 3.4) + R(74, 48 + i * 19, i % 2 ? 22 : 30, 4, C.soft))}</g><g transform="rotate(38 116 96)">${R(111, 52, 11, 66, C.brass)}${R(111, 46, 11, 8, C.red)}${P('M111 118L116.500 133L122 118Z', C.ink)}</g>`),
  cards: () => icon(`<g transform="rotate(-13 70 86)">${R(36, 50, 60, 78, C.mid)}${R(42, 56, 48, 66, C.soft)}</g><g transform="rotate(9 96 84)">${R(66, 40, 60, 80, C.cream)}${T(66, 104, .235, bus())}${R(76, 56, 40, 4, C.soft)}${R(76, 65, 26, 4, C.soft)}</g>`),
  level: () => icon(P('M30 128V108H54V88H78V68H102V48H128V128Z', C.g) + P('M30 108H54V113H30ZM54 88H78V93H54ZM78 68H102V73H78ZM102 48H128V53H102Z', C.gold) + R(113, 16, 3.5, 33, C.ink) + P('M116 17H138L132 25L138 33H116Z', C.red))
};
const icon = (b) => svg(160, 160, `<circle cx="80" cy="80" r="76" fill="${C.pale}"/>` + b, 1.5);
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
  r += R(0, y, W, o.w, '#8FAE9B') + R(0, y + o.w * .5, W, o.w, C.g) + (o.l || []).map((l) => T(l, y + 6, o.s * 1.5, lamp(C.ink, C.sun))).join('') + T(o.cx, y + o.w * .34, o.s, bare(spots[o.k0]())) ;
  return svg(W, H, r, o.k); };
const FQ = { k0: 'phonebox', bg: '#D5E1D7', sun: C.sun, r1: '#BFD1C4', r2: '#B3C8BA' }, CT = { k0: 'postbox', bg: '#EBD9B0', sun: '#F6ECD2', r1: '#DCC592', r2: '#D3BA84' };
Object.assign(scenes, {
  'tall-faq': () => street(600, 1500, { ...FQ, s: .88, w: 60, cx: 420, f: 1, t: [[90, 1.15], [215, .85]], c: [[40, 1170, 110]], l: [560], k: .75 }),
  'tall-con': () => street(600, 1700, { ...CT, s: .88, w: 60, cx: 420, f: 1, t: [[80, 1.05], [560, .9]], c: [[70, 1400, 110]], l: [230], k: .75 }),
  'wide-faq': () => street(1200, 480, { ...FQ, s: .98, w: 58, cx: 905, f: .9, t: [[690, 1.2], [1130, 1.35]], c: [[640, 90, 120], [1050, 70, 110]], l: [1035], k: 1 }),
  'wide-con': () => street(1200, 480, { ...CT, s: .98, w: 58, cx: 905, f: .9, t: [[1090, 1.35], [700, .95]], c: [[660, 100, 120], [1050, 60, 110]], l: [770], k: 1 }),
});

// One soft picture that sits under the list of courses, on the page itself
const soft2 = { ...far, lit: '#C6D6CB', body: '#A9C2B1', dark: '#8FAD9B', roof: '#7FA28D', roofD: '#6E927D', ink: '#7A9D88', stone: '#9FBBA9', steel: '#7FA28D' };
const mix = (h, k, bg) => { const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), q = p(bg); return '#' + p(h).map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const softLondon = (W, H, o) => { const y = H - o.w, m = (h) => mix(h, o.f, o.bg), k = Object.fromEntries(Object.entries(soft2).map(([a, v]) => [a, m(v)])); return svg(W, H, `<circle cx="${o.sx}" cy="${y - 70}" r="${o.r}" fill="${mix(C.sun, o.f * .75, o.bg)}"/>` + T(o.bx, y, o.s, towerBridge(k)) + T(o.dx, y, o.s * 1.05, dome(k)) + R(0, y, W, o.w, m('#A9C4B2')) + rep(Math.round(W / 60), (j) => ripple((j * 151) % W, y + 8 + (j * 13) % (o.w - 14), 24 + (j * 17) % 40, m('#D3E0D6'))) + T(o.bus, y - 30 * o.s * 1.05, o.s * .62, bus({ r: mix(C.red, o.f * .55, o.bg), d: mix(C.redD, o.f * .55, o.bg), ink: mix(C.ink, o.f * .55, o.bg), win: '#F6F0E2' })), 1); };
// Brighton's Palace Pier for the Prices page. Origin: sea end of the deck, at the water line. The shore is off to the right.
const pier = (k, len) => {
  const d = -64, flag = (x, y, c) => R(x - 1, y - 30, 2, 30, k.ink) + P(`M${x + 1} ${y - 30}L${x + 21} ${y - 24}L${x + 1} ${y - 17}Z`, c);
  const onion = (x, y, r) => P(`M${x - r} ${y}C${x - r * 1.12} ${y - r * .85} ${x - r * .35} ${y - r * 1.05} ${x} ${y - r * 1.75}C${x + r * .35} ${y - r * 1.05} ${x + r * 1.12} ${y - r * .85} ${x + r} ${y}Z`, k.roof) + P(`M${x + r * .25} ${y}C${x + r * .5} ${y - r * .8} ${x + r * .2} ${y - r * 1.1} ${x} ${y - r * 1.75}C${x + r * .35} ${y - r * 1.05} ${x + r * 1.12} ${y - r * .85} ${x + r} ${y}Z`, k.roofD);
  const post = (x, w, h) => R(x - w / 2, d - h, w, h, k.lit) + R(x + w * .1, d - h, w * .4, h, k.dark) + lancet(x - w * .22, d - h + 10, w * .44, h * .42, k.ink) + R(x - w / 2 - 3, d - h - 4, w + 6, 5, k.roof);
  let s = '';
  // iron legs and cross-bracing
  const n = Math.ceil(len / 44);
  s += rep(n, (i) => { const x = 10 + i * 44; return L(`M${x + 4} -52L${x + 44} 2M${x + 44} -52L${x + 4} 2`, k.body, 2) + R(x, -56, 7, 70, k.dark) + R(x, -56, 3, 70, k.roof); });
  s += L(`M10 -24H${len}`, k.body, 2.5);
  // roller coaster at the sea end
  const c = 'M22 -66C40 -66 44 -150 74 -150S104 -84 126 -84S150 -122 172 -122S196 -70 222 -70';
  s += rep(13, (i) => { const x = 34 + i * 14, y = [-88, -128, -146, -150, -140, -108, -86, -86, -106, -121, -119, -100, -76][i]; return R(x, y, 2.4, d - y, k.body) + (i < 12 ? L(`M${x + 1} ${d}L${x + 15} ${Math.max(y, -112)}`, k.body, 1.4) : ''); }) + L(c, k.red, 5.5) + L(c, k.cream, 1.4);
  // helter skelter
  s += P(`M262 ${d}L276 -178H304L318 ${d}Z`, k.cream) + P(`M296 ${d}L292 -178H304L318 ${d}Z`, k.lit);
  s += rep(4, (i) => { const y = -90 - i * 25, w = 24 - i * 3.2; return P(`M${290 - w - 7} ${y + 14}Q290 ${y + 22} ${290 + w + 7} ${y - 6}V${y - 16}Q290 ${y + 10} ${290 - w - 7} ${y + 3}Z`, k.red); });
  s += R(273, -188, 34, 11, k.roof) + rep(4, (i) => R(276 + i * 8, -200, 3, 13, k.body)) + P('M268 -199L290 -228L312 -199Z', k.red) + P('M293 -199L290 -228L312 -199Z', k.redD) + flag(290, -226, k.roof);
  // the great domed pavilion
  const x0 = 366, w = 300, m = x0 + w / 2;
  s += R(x0, d - 58, w, 58, k.body) + R(x0, d - 58, w, 7, k.lit) + rep(14, (i) => lancet(x0 + 9 + i * 20.6, d - 44, 13, 40, k.ink));
  s += P(`M${x0 - 6} ${d - 58}Q${x0 + 20} ${d - 84} ${m - 62} ${d - 86}H${m + 62}Q${x0 + w - 20} ${d - 84} ${x0 + w + 6} ${d - 58}Z`, k.roof) + L(`M${x0 - 4} ${d - 59}H${x0 + w + 4}`, k.roofD, 3);
  s += R(m - 50, d - 104, 100, 46, k.lit) + R(m + 18, d - 104, 32, 46, k.dark) + rep(6, (i) => lancet(m - 43 + i * 15.4, d - 98, 9, 32, k.ink)) + R(m - 54, d - 108, 108, 6, k.roof);
  s += onion(m, d - 107, 42) + flag(m, d - 178, k.red) + [x0 + 2, x0 + w - 2].map((x) => post(x, 26, 84) + onion(x, d - 88, 14) + flag(x, d - 111, k.red)).join('');
  // kiosks, then the clock tower
  s += rep(2, (i) => { const x = 716 + i * 150; return R(x, d - 34, 44, 34, k.lit) + R(x + 28, d - 34, 16, 34, k.dark) + lancet(x + 8, d - 27, 11, 27, k.ink) + rep(5, (j) => R(x - 5 + j * 10.8, d - 42, 10.9, 11, j % 2 ? k.cream : k.red)) + onion(x + 22, d - 42, 13); });
  s += post(812, 30, 104) + `<circle cx="812" cy="${d - 86}" r="11.5" fill="${k.cream}" stroke="${k.gold}" stroke-width="2.5"/>` + L(`M812 ${d - 86}V${d - 93}M812 ${d - 86}L817 ${d - 83}`, k.ink, 1.8) + onion(812, d - 108, 17) + flag(812, d - 136, k.red);
  // deck, railings and lamps
  s += rep(Math.ceil(len / 9), (i) => R(i * 9, d - 11, 1.6, 11, k.dark)) + R(0, d - 12, len, 2.4, k.roofD);
  s += [6, 240, 340, 692, 784, 842, 930].map((x) => R(x - 1.3, d - 46, 2.6, 46, k.ink) + `<circle cx="${x}" cy="${d - 49}" r="5.5" fill="${k.sun}" stroke="${k.gold}" stroke-width="1.6"/>`).join('');
  return s + R(-4, d, len + 4, 9, k.roofD) + R(-4, d, len + 4, 3, k.ink) + rep(Math.ceil(len / 22), (i) => P(`M${i * 22} ${d + 9}Q${i * 22 + 11} ${d + 19} ${i * 22 + 22} ${d + 9}Z`, k.dark));
};
const gull = (x, y, s, c) => L(`M${x - 13 * s} ${y - 4 * s}Q${x - 6 * s} ${y - 9 * s} ${x} ${y}Q${x + 6 * s} ${y - 9 * s} ${x + 13 * s} ${y - 4 * s}`, c, 2.4 * s, 'stroke-linecap="round"');
const brighton = (W, H, o) => {
  const y = H - o.w, m = (h, f = o.f) => mix(h, f, o.bg), k = Object.fromEntries(Object.entries(soft2).map(([a, v]) => [a, m(v)]));
  Object.assign(k, { red: m(C.red, o.f * .7), redD: m(C.redD, o.f * .7), cream: '#FBF7EC', sun: m('#F3DFAE', .1), gold: m(C.brass), ink: m('#6B8E7D') });
  return svg(W, H, `<circle cx="${o.sx}" cy="${y - o.r * .55}" r="${o.r}" fill="${m(C.sun, o.f * .75)}"/>` + T(o.x, y, o.s, pier(k, (W - o.x) / o.s + 10)) + P(`M0 ${y + 3}` + rep(Math.ceil(W / 40), () => 'q10 -7 20 0t20 0') + `V${H}H0Z`, m('#A9C4B2')) +
    rep(Math.round(W / 60), (j) => ripple((j * 151) % W, y + 12 + (j * 13) % (o.w - 18), 24 + (j * 17) % 40, m('#D3E0D6'))) + o.gulls.map((g) => gull(...g, m('#6B8E7D'))).join(''), 1);
};
(async () => {
  const out = path.join(__dirname, 'png'); fs.mkdirSync(out, { recursive: true });
  const art = { 'skyline-pier': brighton(1200, 330, { w: 46, x: 500, s: .74, sx: 690, r: 105, bg: '#F9F8F6', f: .36, gulls: [[560, 118, 1], [604, 92, .75], [1010, 60, .9]] }), 'skyline-pier-phone': brighton(720, 270, { w: 44, x: 26, s: .72, sx: 160, r: 92, bg: '#F9F8F6', f: .36, gulls: [[54, 62, 1], [96, 36, .75], [560, 58, .9]] }), 'strip': strip(), ...Object.fromEntries(Object.entries(obj).map(([k, [w, h, b]]) => ['spot-' + k, svg(w, h, b, 1)])), ...Object.fromEntries(Object.entries(spots).filter(([k]) => !k.endsWith('box')).map(([k, f]) => ['spot-' + k, f()])), 'skyline': skyline(1600, 760), 'skyline-phone': skylineTall(), 'poster-library': posters.library(), 'poster-b2': posters.b2(), 'poster-uk': posters.uk(), 'skyline-list-phone': softLondon(720, 250, { w: 46, sx: 560, r: 100, bx: 250, dx: 610, s: .6, bus: 180, bg: '#F9F8F6', f: .45 }), 'skyline-list': softLondon(1200, 330, { w: 46, sx: 960, r: 135, bx: 850, dx: 1125, s: .78, bus: 765, bg: '#F9F8F6', f: .45 }), ...Object.fromEntries(Object.entries(scenes).map(([k, f]) => [k, f()])) };
  const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 });
  for (const [n, svg] of Object.entries(art)) { const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/); await p.setViewportSize({ width: +w, height: +h }); await p.setContent('<style>' + (process.env.FONTS ? fs.readFileSync(process.env.FONTS, 'utf8') : '') + '</style><style>*{margin:0}svg{display:block}</style>' + svg); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/${n}.png`, omitBackground: true }); }
  await b.close();
})();
