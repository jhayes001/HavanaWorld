// Havana World: drawing kit. Everything is drawn in SVG by code, so there are no image files.
// HW is the one shared object. Content packs add to HW.props, HW.clothes, HW.pets, HW.places and so on.
window.HW = { props: {}, clothes: {}, hair: {}, pets: {}, places: [], rooms: {}, quests: [], words: [], hairOrder: [] };
{
const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const E = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const R = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const L = (d, c, w = 4, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const G = (t, s) => `<g transform="${t}">${s}</g>`;
const star = (x, y, r, f, e = '') => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; p += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return P(p + 'Z', f, `stroke="${f}" stroke-width="${r * .22}" stroke-linejoin="round" ${e}`); };
const heart = (x, y, s, f, e = '') => P(`M${x} ${y + s * .9}C${x - s * 1.7} ${y - s * .2} ${x - s * .8} ${y - s * 1.2} ${x} ${y - s * .35}C${x + s * .8} ${y - s * 1.2} ${x + s * 1.7} ${y - s * .2} ${x} ${y + s * .9}Z`, f, e);
const flower = (x, y, r, f, m = '#ffd84d') => [0, 1, 2, 3, 4].map(i => C(x + r * Math.cos(i * 1.257 - 1.57), y + r * Math.sin(i * 1.257 - 1.57), r * .72, f)).join('') + C(x, y, r * .6, m);
// mix a hex colour toward black (k<0) or white (k>0)
const mix = (h, k) => { const n = parseInt(h.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')).join(''); };
const dk = (h, k = .16) => mix(h, -k), lt = (h, k = .3) => mix(h, k);
let uid = 0;
const grad = (a, b, fn) => { const id = 'g' + (++uid); return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>` + fn(`url(#${id})`); };
const face = (x, y, s = 1, ink = '#3b2a3a') => G(`translate(${x} ${y}) scale(${s})`, C(-11, 0, 4, ink) + C(11, 0, 4, ink) + L('M-5 6Q0 11 5 6', ink, 3) + E(-19, 7, 5, 3.5, '#ff8fa3', 'opacity=".6"') + E(19, 7, 5, 3.5, '#ff8fa3', 'opacity=".6"'));
// gentle looping movement. The names are CSS classes in game.css; n staggers them so nothing moves in step.
const mv = (cls, s, n = 0) => `<g class="mv ${cls}" style="animation-delay:-${(n * 1.37 % 7).toFixed(2)}s">${s}</g>`;
const flutter = (x, y, c, n = 0) => G(`translate(${x} ${y})`, mv('roam', G('scale(.8)', L('M0-9V9', '#3b2a3a', 4) + `<g class="mv flap">${P('M0-2C-10-30-34-26-26-4C-34 8-12 20 0 3C12 20 34 8 26-4C34-26 10-30 0-2Z', c)}${C(-16, -8, 4, '#fff')}${C(16, -8, 4, '#fff')}</g>`), n));
const bird = (x, y, n = 0) => G(`translate(${x} ${y})`, mv('fly', E(0, 0, 17, 11, '#4d9df2') + C(14, -7, 9, '#4d9df2') + P('M22-8l10 3-10 4Z', '#ff9a3c') + C(17, -9, 2, '#3b2a3a') + `<g class="mv flap2">${P('M-8-2Q-12-26 8-24Q12-10 4-2Z', '#2f7fd6')}</g>`, n));
Object.assign(HW, { A: { mv, flutter, bird, C, E, R, P, L, G, star, heart, flower, mix, dk, lt, grad, face } });

/* ---------- people: a 200 x 300 box, feet at y 290 ---------- */
const TORSO = 'M71 164Q72 148 100 148Q128 148 129 164L133 222L67 222Z';
HW.eyeStyles = {
  round: (x, c) => E(x, 98, 8, 11, c) + E(x, 100, 4.5, 7, '#241a2b') + C(x + 3, 93, 3.4, '#fff'),
  sparkle: (x, c) => E(x, 98, 10, 13, '#241a2b') + E(x, 103, 7.5, 7, c) + C(x + 3.5, 92, 4.4, '#fff') + C(x - 4, 104, 2.2, '#fff'),
  happy: (x) => L(`M${x - 9} 101Q${x} 88 ${x + 9} 101`, '#241a2b', 4.5),
  lash: (x, c) => { const d = x < 100 ? -1 : 1; return E(x, 98, 8.5, 11.5, c) + E(x, 100, 5, 7.5, '#241a2b') + C(x + 3, 93, 3.4, '#fff') + L(`M${x + d * 6} 89l${d * 7} -5M${x + d * 8} 94l${d * 7} -2`, '#241a2b', 3); },
  sleepy: (x) => L(`M${x - 9} 96Q${x} 107 ${x + 9} 96`, '#241a2b', 4.5),
};
HW.mouths = {
  smile: L('M88 118Q100 129 112 118', '#7a2f3d', 4),
  grin: P('M85 115Q100 119 115 115Q113 133 100 133Q87 133 85 115Z', '#7a2f3d') + P('M89 117Q100 120 111 117L110 121Q100 123 90 121Z', '#fff') + E(100, 129, 7, 3.5, '#ff7f93'),
  small: E(100, 120, 5, 4, '#7a2f3d'),
  tongue: L('M88 117Q100 127 112 117', '#7a2f3d', 4) + P('M98 122h12v6a6 6 0 0 1-12 0Z', '#ff7f93'),
  cat: L('M88 117Q94 125 100 117Q106 125 112 117', '#7a2f3d', 4),
};
const cap = 'M41 100C32 22 168 22 159 100C157 84 151 74 143 68C124 80 84 80 60 66C49 74 43 86 41 100Z';
const H = (id, name, back, front) => { HW.hair[id] = { name, back, front }; HW.hairOrder.push(id); };
H('long', 'Long', c => P('M40 92C30 14 170 14 160 92L170 194Q150 206 134 196L66 196Q50 206 30 194Z', dk(c)), c => P(cap, c));
H('bob', 'Bob', c => P('M42 80C30 16 170 16 158 80Q178 132 154 148L46 148Q22 132 42 80Z', dk(c)), c => P('M41 100C30 20 170 20 159 100L152 78Q100 86 48 78Z', c));
H('puffs', 'Puffs', c => C(42, 46, 31, c) + C(158, 46, 31, c) + C(34, 38, 9, lt(c, .12)) + C(150, 38, 9, lt(c, .12)), c => P('M42 94C36 22 164 22 158 94C150 66 122 58 100 58C78 58 50 66 42 94Z', c) + L('M100 38V56', dk(c), 3) + C(66, 58, 6, '#ff6f91') + C(134, 58, 6, '#ff6f91'));
H('curly', 'Curly', c => [[50, 62], [40, 92], [44, 124], [58, 150], [150, 62], [160, 92], [156, 124], [142, 150]].map(p => C(p[0], p[1], 24, dk(c))).join(''), c => [[58, 58, 20], [80, 44, 22], [104, 40, 23], [128, 48, 21], [146, 64, 17], [48, 76, 14]].map(p => C(p[0], p[1], p[2], c)).join(''));
H('afro', 'Afro', c => C(100, 74, 80, c) + C(70, 34, 10, lt(c, .1)) + C(134, 40, 8, lt(c, .1)), c => P('M43 92C40 34 160 34 157 92C146 64 124 60 100 60C76 60 54 64 43 92Z', c));
H('pig', 'Pigtails', c => P('M46 78Q4 84 14 156Q30 172 40 150Q36 110 52 98Z', c) + P('M154 78Q196 84 186 156Q170 172 160 150Q164 110 148 98Z', c), c => P(cap, c) + C(44, 84, 8, '#ffd84d') + C(156, 84, 8, '#ffd84d'));
H('braids', 'Braids', c => [0, 1, 2, 3, 4].map(i => E(42, 124 + i * 19, 12, 12, i % 2 ? c : dk(c, .1)) + E(158, 124 + i * 19, 12, 12, i % 2 ? c : dk(c, .1))).join('') + C(42, 214, 7, '#4cc9c0') + C(158, 214, 7, '#4cc9c0'), c => P('M42 104C32 22 168 22 158 104C154 76 128 62 100 50C72 62 46 76 42 104Z', c) + L('M100 34V50', dk(c), 3));
H('pony', 'Ponytail', c => P('M120 34Q196 14 186 104Q180 140 160 130Q172 82 134 62Z', c), c => P('M41 98C34 22 166 22 159 98C152 70 130 60 116 56C98 74 66 76 54 72C46 80 43 88 41 98Z', c) + C(136, 42, 9, '#ff6f91'));
H('bun', 'Bun', c => C(100, 20, 25, c) + C(92, 13, 7, lt(c, .14)), c => P('M42 96C34 24 166 24 158 96C150 66 126 58 100 58C74 58 50 66 42 96Z', c) + R(82, 34, 36, 9, 4.5, '#ff6f91'));
H('short', 'Short', c => P('M44 96C32 18 168 18 156 96Q160 112 150 114L50 114Q40 112 44 96Z', dk(c)), c => P('M42 92C34 18 170 14 158 92C154 78 148 70 140 66L128 72L120 60L102 74L92 60L72 74L62 64C50 70 44 82 42 92Z', c));
H('waves', 'Mermaid', c => P('M42 84C30 12 170 12 158 84Q182 116 164 150Q186 184 158 222Q140 206 136 190L64 190Q60 206 42 222Q14 184 36 150Q18 116 42 84Z', dk(c)), c => P('M41 100C32 20 168 20 159 100C158 72 128 70 108 50C96 72 46 70 41 100Z', c));
H('spiky', 'Spiky', c => P('M48 100L34 74L46 72L32 46L56 48L54 20L78 34L92 6L108 30L134 12L138 38L166 32L156 60L172 74L154 100Z', c), c => P('M44 92C44 40 156 40 156 92L142 66L128 78L114 62L100 78L86 62L72 78L58 66Z', c));

HW.skins = ['#ffe0cc', '#f9cfae', '#eab58c', '#d79a6c', '#b87849', '#935a35', '#6e4128', '#4c2c1e', '#cdb7ff', '#a9e8d0'];
HW.hairColors = ['#2a1d1d', '#4b2c20', '#7a4526', '#a9652f', '#d99a45', '#f5d37a', '#c8472f', '#ff7fb0', '#a56bf0', '#4aa8f0', '#3cc4a4', '#f3f0ec'];
HW.eyeColors = ['#6b3f22', '#3a7d5a', '#3b7fd1', '#8a62d6', '#8b8f98', '#d1609a'];
HW.dyes = ['#ff6f91', '#ff9a5a', '#ffd04d', '#6fcf6a', '#38c2b8', '#4d9df2', '#9b78ee', '#ffffff', '#4a4460', '#ffb8d2'];

HW.avatar = (k, held) => {
  const s = k.skin, w = k.wear || {}, d = dk(s, .12), hc = k.hc;
  const it = sl => { const o = w[sl], c = o && HW.clothes[o.id]; return c ? [c, o.c || c.c] : null; };
  const dr = (sl, part = 'd') => { const q = it(sl); return q && q[0][part] ? q[0][part](q[1], dk(q[1]), lt(q[1])) : ''; };
  const hr = HW.hair[k.hair] || HW.hair.long, eye = HW.eyeStyles[k.eyes] || HW.eyeStyles.round;
  return dr('back') + hr.back(hc)
    + R(76, 212, 19, 66, 8, s) + R(105, 212, 19, 66, 8, s) + R(105, 212, 6, 60, 3, d)
    + (w.shoes ? dr('shoes') : E(83, 281, 13, 8, s) + E(117, 281, 13, 8, s))
    + (w.dress ? '' : dr('bottom'))
    + P(TORSO, s)
    + L('M78 166L56 210', s, 17) + L('M122 166L144 210', s, 17)
    + (w.dress ? dr('dress') : dr('top') || P(TORSO, '#fff'))
    + R(89, 134, 22, 20, 8, d)
    + C(42, 98, 11, s) + C(158, 98, 11, s) + C(42, 98, 5, d) + C(158, 98, 5, d)
    + E(100, 92, 59, 54, s)
    + `<g class="eyes">${eye(76, k.ec)}${eye(124, k.ec)}</g>`
    + E(60, 115, 10, 6.5, '#ff7f93', 'opacity=".5"') + E(140, 115, 10, 6.5, '#ff7f93', 'opacity=".5"')
    + E(100, 109, 4, 2.8, d) + (HW.mouths[k.mouth] || HW.mouths.smile)
    + hr.front(hc) + L('M66 47Q82 38 100 38', '#fff', 5, 'opacity=".22"')
    + dr('face') + dr('hat')
    + (held && HW.props[held] ? G('translate(148 238) scale(.85)', HW.props[held].d(0)) + C(145, 212, 9.5, s) : '');
};

/* ---------- clothes. d(colour, darker, lighter) ---------- */
const W = (id, slot, name, price, c, d) => { HW.clothes[id] = { id, slot, name, price, c, d }; };
const sl = (c, len = 0) => L(len ? 'M78 166L58 206' : 'M78 166L68 187', c, 23) + L(len ? 'M122 166L142 206' : 'M122 166L132 187', c, 23);
const tee = (c, len) => sl(c, len) + P('M68 166Q70 146 88 147Q100 158 112 147Q130 146 132 166L135 224Q100 230 65 224Z', c);
W('tee', 'top', 'Tee', 0, '#38c2b8', (c) => tee(c));
W('hearttee', 'top', 'Heart tee', 0, '#ffb8d2', (c) => tee(c) + heart(100, 188, 13, '#ff4f7b'));
W('stripes', 'top', 'Stripes', 0, '#ffffff', (c, d) => tee(c) + [176, 192, 208].map(y => L(`M69 ${y}Q100 ${y + 5} 131 ${y}`, d === '#d6d6d6' ? '#ff6f91' : d, 6)).join(''));
W('hoodie', 'top', 'Hoodie', 10, '#ffd04d', (c, d) => tee(c, 1) + P('M74 158Q100 180 126 158Q118 146 100 148Q82 146 74 158Z', d) + P('M82 200h36l6 18H76Z', d) + L('M92 166v14M108 166v14', '#fff', 3));
W('starsweater', 'top', 'Star top', 12, '#4d9df2', (c) => tee(c, 1) + star(100, 188, 16, '#ffe27a'));
W('blouse', 'top', 'Bow top', 12, '#ffffff', (c, d) => tee(c, 1) + P('M100 166l-18-9v18ZM100 166l18-9v18Z', '#ff6f91') + C(100, 166, 5, '#d94c70') + C(100, 188, 3, d) + C(100, 204, 3, d));
W('rainbowtop', 'top', 'Rainbow', 20, '#fff4d6', (c) => tee(c) + ['#ff6f91', '#ffb04d', '#6fcf6a', '#4d9df2'].map((q, i) => L(`M${78 + i * 5} 206A${22 - i * 5} ${22 - i * 5} 0 0 1 ${122 - i * 5} 206`, q, 5)).join(''));
W('shorts', 'bottom', 'Shorts', 0, '#4d9df2', (c, d) => P('M66 208H134L132 244H103L100 230L97 244H68Z', c) + L('M100 222v8', d, 3));
W('pants', 'bottom', 'Pants', 0, '#4a4460', (c, d) => P('M66 208H134L128 272H104L100 232L96 272H72Z', c) + L('M73 268h22M105 268h22', d, 5));
W('skirt', 'bottom', 'Skirt', 0, '#ff6f91', (c, d) => P('M68 208H132L148 246Q100 258 52 246Z', c) + L('M84 220L76 248M100 220V252M116 220L124 248', d, 3));
W('leggings', 'bottom', 'Dots', 8, '#9b78ee', (c) => P('M66 208H134L126 274H105L100 232L95 274H74Z', c) + [[80, 226], [88, 246], [80, 264], [118, 226], [112, 246], [118, 264]].map(p => C(p[0], p[1], 3.4, '#fff')).join(''));
W('tutu', 'bottom', 'Tutu', 15, '#ffb8d2', (c, d, l) => P('M66 208H134L164 238Q150 252 136 244Q124 258 110 248Q100 258 90 248Q76 258 64 244Q50 252 36 238Z', l) + P('M68 208H132L150 228Q100 246 50 228Z', c));
const dressP = 'M70 164Q72 148 86 148Q100 160 114 148Q128 148 130 164L130 196L154 252Q100 268 46 252L70 196Z';
W('sundress', 'dress', 'Sun dress', 0, '#ffd04d', (c, d) => P(dressP, c) + L('M70 197Q100 203 130 197', d, 6) + [[72, 236], [100, 226], [128, 238], [92, 250]].map(p => flower(p[0], p[1], 6, '#fff', '#ff9a5a')).join(''));
W('overalls', 'dress', 'Overalls', 0, '#4d9df2', (c, d) => tee('#fff1c2') + P('M78 176H122V204H134L128 272H104L100 236L96 272H72L66 204H78Z', c) + L('M80 178L78 152M120 178L122 152', c, 8) + C(82, 180, 4, '#ffd84d') + C(118, 180, 4, '#ffd84d') + R(88, 188, 24, 16, 4, d));
W('party', 'dress', 'Party', 18, '#ff6f91', (c, d, l) => sl(c) + P(dressP, c) + P('M50 244Q100 260 150 244L154 254Q100 270 46 254Z', l) + star(100, 180, 9, '#ffe27a') + L('M70 198Q100 204 130 198', '#ffe27a', 6));
W('tennis', 'dress', 'Sporty', 14, '#ffffff', (c, d) => P('M70 164Q72 148 86 148Q100 158 114 148Q128 148 130 164L131 200L146 238Q100 250 54 238L69 200Z', c) + L('M69 200Q100 206 131 200', '#ff6f91', 5) + L('M58 233Q100 245 142 233', '#ff6f91', 4) + L('M84 206l-6 28M100 206v32M116 206l6 28', d, 2.5));
W('gown', 'dress', 'Royal gown', 35, '#9b78ee', (c, d, l) => sl(l) + C(68, 172, 14, l) + C(132, 172, 14, l) + P('M72 164Q74 150 86 150Q100 162 114 150Q126 150 128 164L128 198L176 280Q100 300 24 280L72 198Z', c) + P('M100 198L132 288Q100 294 68 288Z', l) + L('M72 199Q100 206 128 199', '#ffe27a', 6) + heart(100, 178, 7, '#ffe27a'));
W('mermaid', 'dress', 'Mermaid', 35, '#38c2b8', (c, d, l) => P('M74 170Q86 156 100 170Q114 156 126 170L124 190H76Z', '#ff9ec2') + P('M72 196Q100 190 128 196Q138 232 114 262L146 288Q118 296 100 278Q82 296 54 288L86 262Q62 232 72 196Z', c) + [[84, 212], [100, 212], [116, 212], [92, 228], [108, 228], [100, 244]].map(p => L(`M${p[0] - 7} ${p[1]}q7 9 14 0`, l, 3)).join(''));
W('bee', 'dress', 'Bee suit', 25, '#ffd04d', (c) => sl('#4a4460', 1) + P('M66 166Q70 146 100 146Q130 146 134 166L142 214Q140 250 100 250Q60 250 58 214Z', c) + L('M65 180Q100 188 135 180M60 206Q100 214 140 206M62 230Q100 240 138 230', '#4a4460', 10));
W('space', 'dress', 'Space suit', 40, '#ffffff', (c, d) => sl(c, 1) + P('M64 164Q68 146 100 146Q132 146 136 164L136 216L130 274H103L100 240L97 274H70L64 216Z', c) + R(82, 172, 36, 26, 6, '#4d9df2') + C(92, 185, 4, '#ff6f91') + C(104, 185, 4, '#ffd84d') + L('M66 212Q100 218 134 212', '#ff9a5a', 6));
W('dino', 'dress', 'Dino suit', 30, '#6fcf6a', (c, d, l) => P('M132 214Q176 214 184 180Q190 246 132 250Z', c) + sl(c, 1) + P('M64 164Q68 146 100 146Q132 146 136 164L138 224L130 272H103L100 246L97 272H70L62 224Z', c) + E(100, 202, 22, 32, l));
const sh = (c, h = 0) => P(`M72 ${274 - h}h22v14h-30q-2-12 8-12Z`, c) + P(`M128 ${274 - h}h-22v14h30q2-12-8-12Z`, c) + (h ? R(72, 274 - h, 22, h + 14, 4, c) + R(106, 274 - h, 22, h + 14, 4, c) : '');
W('sneakers', 'shoes', 'Sneakers', 0, '#ff6f91', (c) => sh(c) + L('M66 288h27M107 288h27', '#fff', 5) + L('M80 279h8M112 279h8', '#fff', 3));
W('flats', 'shoes', 'Flats', 0, '#9b78ee', (c, d) => sh(c) + C(80, 279, 4, '#ffe27a') + C(120, 279, 4, '#ffe27a'));
W('boots', 'shoes', 'Rain boots', 8, '#ffd04d', (c, d) => sh(c, 26) + L('M74 252h18M108 252h18', d, 5));
W('skates', 'shoes', 'Skates', 16, '#ffffff', (c, d) => sh(c, 14) + [70, 86, 114, 130].map(x => C(x, 291, 5, '#ff6f91')).join('') + L('M78 266h10M112 266h10', '#ff6f91', 3));
W('sparkleboots', 'shoes', 'Star boots', 22, '#ff6f91', (c) => sh(c, 30) + star(83, 262, 6, '#ffe27a') + star(117, 262, 6, '#ffe27a'));
W('bow', 'hat', 'Bow', 0, '#ff6f91', (c, d) => G('translate(136 44) rotate(18)', P('M0 0L-26-16Q-32 0-26 16ZM0 0L26-16Q32 0 26 16Z', c) + C(0, 0, 8, d)));
W('cap', 'hat', 'Cap', 0, '#4d9df2', (c, d) => P('M44 66C46 14 154 14 156 66Z', c) + P('M44 66Q22 66 18 78Q60 72 120 66Z', d) + C(100, 27, 5, d));
W('headband', 'hat', 'Band', 5, '#38c2b8', (c, d) => L('M46 72C56 24 144 24 154 72', c, 10) + star(138, 46, 9, '#ffe27a'));
W('beanie', 'hat', 'Beanie', 10, '#ff9a5a', (c, d, l) => C(100, 16, 14, l) + P('M44 66C44 12 156 12 156 66Z', c) + R(40, 56, 120, 18, 9, d));
W('flowercrown', 'hat', 'Flowers', 15, '#ffb8d2', (c) => L('M48 66C62 34 138 34 152 66', '#6fbf6a', 6) + [[52, 62, 7], [72, 46, 9], [100, 39, 11], [128, 46, 9], [148, 62, 7]].map((p, i) => flower(p[0], p[1], p[2], i % 2 ? '#fff' : c)).join(''));
W('catears', 'hat', 'Cat ears', 12, '#4a4460', (c) => L('M46 66C58 28 142 28 154 66', c, 6) + P('M50 52L52 6L88 34Z', c) + P('M150 52L148 6L112 34Z', c) + P('M58 42L59 19L77 34Z', '#ffb8d2') + P('M142 42L141 19L123 34Z', '#ffb8d2'));
W('bunnyears', 'hat', 'Bunny', 12, '#ffffff', (c) => L('M46 66C58 28 142 28 154 66', c, 6) + E(74, 4, 14, 38, c, 'transform="rotate(-10 74 4)"') + E(126, 4, 14, 38, c, 'transform="rotate(10 126 4)"') + E(74, 8, 7, 26, '#ffb8d2', 'transform="rotate(-10 74 4)"') + E(126, 8, 7, 26, '#ffb8d2', 'transform="rotate(10 126 4)"'));
W('unihorn', 'hat', 'Unicorn', 25, '#ffd04d', (c, d) => P('M86 42L100-22L114 42Q100 50 86 42Z', c) + L('M90 24l18-8M94 6l11-6M88 40l24-10', d, 4) + flower(76, 44, 8, '#ffb8d2') + flower(124, 44, 8, '#9fdcff'));
W('wizard', 'hat', 'Magic hat', 22, '#9b78ee', (c, d) => P('M56 54L112-34Q118-20 144 54Z', c) + E(100, 54, 72, 14, d) + star(96, 26, 9, '#ffe27a') + star(118, 6, 6, '#ffe27a'));
W('crown', 'hat', 'Crown', 40, '#ffd04d', (c, d) => P('M58 50L52 4L78 26L100-6L122 26L148 4L142 50Q100 62 58 50Z', c) + C(100, 36, 7, '#ff4f7b') + C(76, 38, 5, '#4d9df2') + C(124, 38, 5, '#4d9df2') + C(52, 4, 6, d) + C(148, 4, 6, d) + C(100, -6, 6, d));
W('helmet', 'hat', 'Helmet', 30, '#ffffff', (c) => C(100, 86, 82, '#cdefff', `opacity=".35"`) + `<circle cx="100" cy="86" r="82" fill="none" stroke="${c}" stroke-width="10"/>` + L('M44 58Q56 28 84 22', '#fff', 8, 'opacity=".9"') + R(70, 156, 60, 14, 7, c));
W('glasses', 'face', 'Glasses', 0, '#ff6f91', (c) => `<g fill="#fff" fill-opacity=".18" stroke="${c}" stroke-width="5"><circle cx="75" cy="99" r="19"/><circle cx="125" cy="99" r="19"/></g>` + L('M94 97Q100 93 106 97', c, 5));
W('freckles', 'face', 'Freckles', 0, '#b06a4a', (c) => [[58, 107], [66, 112], [74, 108], [126, 108], [134, 112], [142, 107]].map(p => C(p[0], p[1], 2.2, c)).join(''));
W('heartshades', 'face', 'Shades', 12, '#ff4f7b', (c, d, l) => heart(75, 98, 19, c) + heart(125, 98, 19, c) + L('M92 95h16', c, 5) + L('M66 92l6-4M116 92l6-4', l, 4));
W('whiskers', 'face', 'Whiskers', 8, '#4a4460', (c) => E(100, 108, 7, 5, '#ff7f93') + L('M50 108l-20-5M50 116l-20 3M150 108l20-5M150 116l20 3', c, 3));
W('starpaint', 'face', 'Star paint', 10, '#ffd04d', (c) => star(60, 114, 8, c) + star(140, 114, 8, c));
W('backpack', 'back', 'Backpack', 0, '#ff9a5a', (c, d) => R(54, 152, 92, 72, 22, c) + R(48, 184, 104, 36, 14, d));
W('cape', 'back', 'Hero cape', 15, '#ff4f7b', (c, d) => P('M74 152H126L168 270Q134 256 100 270Q66 256 32 270Z', c) + L('M88 160L74 258M112 160L126 258', d, 4));
W('fairywings', 'back', 'Fairy wings', 25, '#a9ecff', (c, d, l) => ['', 'translate(200 0) scale(-1 1)'].map(t => G(t, P('M92 184Q30 96 6 134Q-4 178 92 190Z', c, 'opacity=".9"') + P('M92 188Q22 194 28 236Q48 258 94 196Z', l, 'opacity=".9"') + L('M84 182Q44 150 22 146', '#fff', 3))).join(''));
W('butterfly', 'back', 'Butterfly', 30, '#ff9a5a', (c, d, l) => ['', 'translate(200 0) scale(-1 1)'].map(t => G(t, P('M94 184Q46 92 4 124Q-14 184 94 192Z', d) + P('M86 178Q46 114 18 136Q8 172 86 184Z', c) + P('M94 190Q16 200 34 246Q66 264 96 198Z', d) + C(34, 146, 9, l) + C(48, 232, 7, l))).join(''));
// the part of the 200 x 300 person box that each kind of clothing fills
HW.boxes = { top: '38 134 124 100', bottom: '30 196 140 90', dress: '10 134 180 168', shoes: '50 222 100 78', hat: '0 -48 200 140', face: '40 66 120 66', back: '-10 108 220 172' };
// one tappable piece of clothing hanging or standing in a w x h space whose top left is x,y. it = { id, c, price }
const sizes = {};
const sizeOf = c => { if (sizes[c.id]) return sizes[c.id]; let b = HW.boxes[c.slot].split(' ').map(Number); try { const t = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); t.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'; t.innerHTML = `<g>${c.d(c.c, dk(c.c), lt(c.c))}</g>`; document.body.append(t); const q = t.firstChild.getBBox(); t.remove(); if (q.width) b = [q.x - 5, q.y - 3, q.width + 10, q.height + 6]; } catch (e) {} return sizes[c.id] = b; };
HW.garment = (it, x, y, w, h) => { const c = HW.clothes[it.id]; if (!c) return ''; const [bx, by, bw, bh] = sizeOf(c), room = h - (it.price ? 20 : 0), k = Math.min(w / bw, room / bh), col = it.c || c.c, low = c.slot === 'shoes' || c.slot === 'hat', top = low ? y + room - bh * k : y, tag = low ? y + h - 20 : top + bh * k;
  return `<g data-wear="${it.id}" data-c="${col}" style="cursor:pointer">` + R(x, y, w, h, 8, '#fff', 'fill-opacity="0"') + G(`translate(${x + (w - bw * k) / 2} ${top}) scale(${k}) translate(${-bx} ${-by})`, c.d(col, dk(col), lt(col)))
    + (it.price ? R(x + w / 2 - 26, tag, 52, 22, 11, '#ffd04d') + star(x + w / 2 - 13, tag + 11, 6, '#fff') + `<text x="${x + w / 2 + 8}" y="${tag + 17}" font-size="16" font-weight="700" text-anchor="middle" fill="#3f2b4d">${it.price}</text>` : '') + '</g>'; };
HW.slots = [['top', 'Tops'], ['bottom', 'Bottoms'], ['dress', 'Dresses'], ['shoes', 'Shoes'], ['hat', 'Hats'], ['face', 'Face'], ['back', 'Wings']];

/* ---------- pets: bottom centre at 0,0, about 150 wide ---------- */
const pet = (id, name, price, c, b, o = {}) => { HW.pets[id] = { id, name, price, c, b, ...o }; };
pet('cat', 'Mochi', 0, '#f7a95b', '#fff1dc', { ear: 'cat', tail: 'curl', kind: 'cat' });
pet('dog', 'Biscuit', 0, '#c98d5b', '#fff1dc', { ear: 'flop', tail: 'wag', kind: 'dog' });
pet('bunny', 'Clover', 15, '#ffffff', '#ffe1ea', { ear: 'bunny', tail: 'puff', kind: 'bunny' });
pet('chick', 'Pip', 15, '#ffdc5e', '#fff3bd', { ear: 'none', bird: 1, kind: 'chick' });
pet('fox', 'Maple', 25, '#f0773f', '#ffffff', { ear: 'cat', tail: 'bush', kind: 'fox' });
pet('turtle', 'Pebble', 25, '#8fd68b', '#fff3bd', { ear: 'none', shell: 1, kind: 'turtle' });
pet('panda', 'Dumpling', 30, '#ffffff', '#ffffff', { ear: 'round', ec: '#3d3750', patch: 1, tail: 'puff', kind: 'panda' });
pet('penguin', 'Waddles', 30, '#4b5b86', '#ffffff', { ear: 'none', bird: 1, kind: 'penguin' });
pet('axolotl', 'Bubbles', 40, '#ffb3cb', '#ffe1ea', { ear: 'gill', tail: 'fin', kind: 'axolotl' });
pet('unicorn', 'Sparkle', 60, '#ffffff', '#ffeaf3', { ear: 'cat', horn: 1, tail: 'rainbow', kind: 'unicorn' });
pet('dragon', 'Ember', 60, '#67cbb3', '#fff0b8', { ear: 'spike', wing: 1, tail: 'dragon', kind: 'dragon' });
pet('mooncat', 'Luna', 70, '#8d86d9', '#d9d4ff', { ear: 'cat', tail: 'curl', moon: 1, kind: 'moon cat' });
HW.petCoats = ['', '#f7a95b', '#c98d5b', '#ffffff', '#6b5f7d', '#ffb3cb', '#9fdcff', '#b9e6a6', '#cdb7ff'];
HW.pet = (id, st = {}) => {
  const p = HW.pets[id]; if (!p) return '';
  const c = st.c || p.c, d = dk(c), b = p.b, ink = '#33263a', ec = p.ec || c;
  const T = { curl: L('M44-26Q86-30 76-70Q70-86 58-74', c, 13), wag: L('M42-34Q70-44 74-70', c, 14), puff: C(50, -26, 15, dk(c, .06)), bush: P('M36-22Q100 0 92-70Q60-72 40-40Z', c) + P('M92-70Q100-40 82-28Q72-54 92-70Z', '#fff'), fin: P('M36-34Q96-66 92-14Q66-2 36-14Z', d), rainbow: ['#ff7f9f', '#ffd04d', '#6fd0c0', '#9b78ee'].map((q, i) => L(`M40 ${-40 + i * 8}Q${76} ${-60 + i * 10} ${84 - i * 3} ${-20 + i * 5}`, q, 8)).join(''), dragon: P('M36-30Q90-20 88-62L100-52L98-80L74-68L84-60Q74-40 36-44Z', c) }[p.tail] || '';
  const ears = { cat: P('M-50-104L-48-150L-14-126Z', ec) + P('M50-104L48-150L14-126Z', ec) + P('M-42-116L-41-138L-24-126Z', '#ffb3c4') + P('M42-116L41-138L24-126Z', '#ffb3c4'), bunny: E(-22, -150, 13, 38, ec, 'transform="rotate(-8 -22 -120)"') + E(22, -150, 13, 38, ec, 'transform="rotate(8 22 -120)"') + E(-22, -148, 6, 26, '#ffb3c4', 'transform="rotate(-8 -22 -120)"') + E(22, -148, 6, 26, '#ffb3c4', 'transform="rotate(8 22 -120)"'), round: C(-42, -126, 18, ec) + C(42, -126, 18, ec), gill: ['', 'scale(-1 1)'].map(t => G(t, L('M48-104L80-126M52-92L88-94M48-80L78-64', '#ff6f91', 9))).join(''), spike: P('M-46-112L-62-150L-22-128Z', d) + P('M46-112L62-150L22-128Z', d) + P('M-14-134L0-158L14-134Z', '#ffd04d') }[p.ear] || '';
  let body = p.shell ? E(0, -40, 66, 40, '#4aa56a') + E(0, -46, 52, 28, '#66bf7f') + [[-26, -50], [0, -58], [26, -50], [0, -36]].map(q => C(q[0], q[1], 9, '#4aa56a')).join('') + E(-38, -6, 16, 10, c) + E(38, -6, 16, 10, c) : (p.wing ? P('M-30-60Q-90-110-96-50Q-76-60-70-44Q-54-54-30-34Z', d) + P('M30-60Q90-110 96-50Q76-60 70-44Q54-54 30-34Z', d) : '') + `<g class="mv tail">${T}</g>` + E(0, -36, 46, 36, p.patch ? '#3d3750' : c) + E(0, -30, 28, 26, b) + (p.bird ? E(-20, -3, 14, 6, '#ff9a3c') + E(20, -3, 14, 6, '#ff9a3c') + E(-46, -42, 12, 22, d, 'transform="rotate(24 -46 -42)"') + E(46, -42, 12, 22, d, 'transform="rotate(-24 46 -42)"') : E(-24, -8, 16, 10, p.patch ? '#3d3750' : c) + E(24, -8, 16, 10, p.patch ? '#3d3750' : c));
  const eyes = `<g class="eyes">${(p.patch ? E(-24, -90, 15, 18, '#3d3750') + E(24, -90, 15, 18, '#3d3750') : '') + E(-24, -90, 7.5, 9.5, ink) + E(24, -90, 7.5, 9.5, ink) + C(-21, -94, 3, '#fff') + C(27, -94, 3, '#fff')}</g>`;
  const headTop = p.kind === 'penguin' ? E(-20, -88, 24, 26, '#fff') + E(20, -88, 24, 26, '#fff') + E(0, -74, 34, 18, '#fff') : p.kind === 'fox' ? P('M-58-86Q-30-92 0-70Q30-92 58-86Q46-50 0-50Q-46-50-58-86Z', '#fff') : p.ear === 'none' || p.patch || p.ear === 'gill' ? '' : E(0, -72, 24, 17, b);
  return body + ears + E(0, -92, 59, 44, c) + headTop + (p.ear === 'flop' ? E(-54, -92, 15, 32, d, 'transform="rotate(14 -54 -92)"') + E(54, -92, 15, 32, d, 'transform="rotate(-14 54 -92)"') : '') + eyes
    + (p.bird ? P('M-10-82L10-82L0-70Z', '#ff9a3c') : E(0, -80, 5.5, 4, p.shell || p.ear === 'gill' ? 'none' : '#5a3a48') + L('M-7-74Q-3-68 0-74Q3-68 7-74', '#5a3a48', 3))
    + E(-40, -76, 8, 5, '#ff7f93', 'opacity=".5"') + E(40, -76, 8, 5, '#ff7f93', 'opacity=".5"')
    + (p.horn ? P('M-9-130L0-176L9-130Z', '#ff9a5a') + L('M-6-142l11-5M-4-154l7-4', '#e0a52e', 3) + P('M-10-132Q-46-142-50-108Q-28-104-10-132Z', '#ff9ec2') + P('M10-132Q32-136 36-116Q20-112 10-132Z', '#9fdcff') : '')
    + (p.moon ? P('M8-124a13 13 0 1 1-13-12a10 10 0 0 0 13 12Z', '#ffe27a') : '')
    + ((st.love || 0) >= 5 ? L('M-32-54Q0-42 32-54', '#ff4f7b', 8) + heart(0, -40, 8, '#ffd84d') : '');
};
}
