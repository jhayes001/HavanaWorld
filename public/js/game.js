// Havana World: the game itself. Content lives in art.js, props.js and places.js; saves in save.js.
{
const { C, E, R, P, L, G, star, heart } = HW.A, Save = HW.Save, S = () => Save.data;
const $ = q => document.querySelector(q), stage = $('#stage'), sheet = $('#sheet'), card = $('#card'), FLOOR = HW.FLOOR;
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), rnd = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const svgi = (s, v = '-20 -20 40 40') => `<svg viewBox="${v}" aria-hidden="true">${s}</svg>`;
const STAR = star(0, 0, 14, '#ffc21f'), price = n => `<span class="pr">${svgi(STAR)}${n}</span>`;
const pic = id => { const p = HW.props[id], w = p.w + 16, h = p.h + 16; return `<svg class="pic" style="width:100%;height:100%" viewBox="${-w / 2} ${-p.h - 8} ${w} ${h}">${p.d(0)}</svg>`; };
const I = {
  map: P('M-15-10L-5-14L5-10L15-14V10L5 14L-5 10L-15 14Z', '#58bb8c') + L('M-5-14V10M5-10V14', '#fff', 2.5), quest: R(-12, -14, 24, 28, 5, '#4d9df2') + L('M-6-6l3 3 6-6M-6 5l3 3 6-6', '#fff', 3),
  book: R(-14, -13, 28, 26, 6, '#ff9a5a') + star(0, 0, 8, '#fff'), gear: [0, 1, 2, 3, 4, 5].map(i => G(`rotate(${i * 60})`, R(-3.5, -15, 7, 9, 2, '#8a7a95'))).join('') + C(0, 0, 10, '#8a7a95') + C(0, 0, 4, '#fff'),
  friends: C(-7, -5, 7, '#ff8fb0') + P('M-18 13Q-18 3-7 3Q4 3 4 13Z', '#ff8fb0') + C(9, -3, 6, '#4cc9c0') + P('M0 14Q0 5 9 5Q18 5 18 14Z', '#4cc9c0'), paint: P('M-13 4L4-13L13-4L-4 13Q-16 15-13 4Z', '#ff9a5a') + C(-9, 10, 6, '#4d9df2'), tidy: L('M8-14L-2 2', '#a96d3e', 4) + P('M-8-1L6 7L-2 15L-15 9Z', '#ffd04d'),
  play: P('M-8-13L14 0L-8 13Z', '#0f857b', 'stroke="#0f857b" stroke-width="4" stroke-linejoin="round"'), door: R(-10, -15, 20, 30, 4, '#c98a55') + C(5, 1, 2.4, '#fff'), x: L('M-9-9L9 9M9-9L-9 9', '#3f2b4d', 5), gift: G('translate(0 14) scale(.42)', HW.props.gift.d()), dress: G('translate(-19 -37) scale(.185)', HW.clothes.sundress.d('#ff6f91', '#d94c70')), pet: C(0, 5, 8, '#c98d5b') + C(-11, -3, 4.5, '#c98d5b') + C(11, -3, 4.5, '#c98d5b') + C(-5, -10, 4.5, '#c98d5b') + C(5, -10, 4.5, '#c98d5b'),
  sound: P('M-13-5H-6L3-13V13L-6 5H-13Z', '#4d9df2') + L('M8-6Q12 0 8 6', '#4d9df2', 3), mute: P('M-13-5H-6L3-13V13L-6 5H-13Z', '#a899ab') + L('M8-5L16 5M16-5L8 5', '#a899ab', 3) };

/* ---------- sound ---------- */
let ac; const tone = (f, t, d = .12, ty = 'sine', v = .13) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, ac.currentTime + t); g.gain.setValueAtTime(0, ac.currentTime + t); g.gain.linearRampToValueAtTime(v, ac.currentTime + t + .01); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + d); o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d + .02); };
const TUNES = { tap: [[520, 0]], pop: [[660, 0], [880, .06]], drop: [[330, 0, .1]], good: [[523, 0], [659, .09], [784, .18, .2]], win: [[523, 0], [659, .1], [784, .2], [1047, .3, .4]], no: [[240, 0, .15], [200, .12, .18]], eat: [[300, 0, .07, 'triangle'], [340, .12, .07, 'triangle'], [420, .24, .1, 'triangle']], pet: [[620, 0, .1], [740, .1, .16]] };
const sound = n => { if (!S().sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); TUNES[n].forEach(t => tone(...t)); } catch (e) {} };
const say = (t, force) => { if (!S().sound && !force) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .85; u.pitch = 1.15; u.lang = 'en-US'; speechSynthesis.speak(u); } catch (e) {} };

/* ---------- stars, stats, toasts ---------- */
let tt; const toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2300); };
const burst = (x, y, n = 6) => { const t = $('#hud .stars'), r = t ? t.getBoundingClientRect() : { left: innerWidth - 80, top: 10 }; for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.className = 'fx'; d.innerHTML = svgi(STAR); const a = x + Math.random() * 60 - 45, b = y + Math.random() * 60 - 45; d.style.cssText = `left:${a}px;top:${b}px;--dx:${r.left - a}px;--dy:${r.top - b}px;animation-delay:${i * .05}s`; document.body.append(d); setTimeout(() => d.remove(), 1400); } };
const earn = (n, x = innerWidth / 2, y = innerHeight / 2) => { S().stars += n; Save.touch(); burst(x, y, Math.min(10, n)); hud(); };
const spend = n => { if (S().stars < n) { sound('no'); const k = n - S().stars; toast(`You need ${k} more star${k > 1 ? 's' : ''}. Play a game to get some!`); return false; } S().stars -= n; Save.touch(); sound('win'); hud(); return true; };
const ready = () => HW.quests.filter(q => !S().done[q.id] && q.f(S()) >= q.n);
let known = null; const quests = () => { const r = ready().map(q => q.id); if (known && r.some(i => !known.includes(i))) setTimeout(() => { if (sheet.hidden) { toast('You did a challenge!'); sound('good'); } }, 700); known = r; hud(); };
const stat = (k, n = 1) => { S().stats[k] = (S().stats[k] || 0) + n; Save.touch(); quests(); };
const isOpen = p => !p.soon && (!p.price || S().open[p.id]), owns = c => !c || !c.price || S().own['wear:' + c.id];

/* ---------- people ---------- */
const char = id => S().chars.find(c => c.id === id);
const newLook = () => ({ skin: rnd(HW.skins.slice(0, 8)), hair: rnd(HW.hairOrder), hc: rnd(HW.hairColors.slice(0, 7)), eyes: rnd(['round', 'sparkle', 'lash']), ec: rnd(HW.eyeColors), mouth: rnd(['smile', 'grin', 'cat']), wear: { top: { id: rnd(['tee', 'hearttee', 'stripes']), c: rnd(HW.dyes) }, bottom: { id: rnd(['shorts', 'pants', 'skirt']), c: rnd(HW.dyes) }, shoes: { id: 'sneakers', c: rnd(HW.dyes) } } });
const starter = () => { const s = S(); if (s.chars.length) return;
  s.chars = [{ id: 'me', name: 'Havana', look: { skin: HW.skins[2], hair: 'long', hc: HW.hairColors[2], eyes: 'sparkle', ec: HW.eyeColors[0], mouth: 'smile', wear: { dress: { id: 'sundress', c: '#ff6f91' }, shoes: { id: 'flats', c: '#ffd04d' }, hat: { id: 'bow', c: '#ffd04d' } } } },
    { id: 'mimi', name: 'Mimi', look: { skin: HW.skins[5], hair: 'puffs', hc: HW.hairColors[0], eyes: 'lash', ec: HW.eyeColors[0], mouth: 'grin', wear: { top: { id: 'hearttee', c: '#ffd04d' }, bottom: { id: 'skirt', c: '#38c2b8' }, shoes: { id: 'sneakers', c: '#ff6f91' } } } },
    { id: 'theo', name: 'Theo', look: { skin: HW.skins[1], hair: 'spiky', hc: HW.hairColors[3], eyes: 'round', ec: HW.eyeColors[2], mouth: 'smile', wear: { top: { id: 'stripes', c: '#ffffff' }, bottom: { id: 'shorts', c: '#4d9df2' }, shoes: { id: 'sneakers', c: '#38c2b8' }, face: { id: 'glasses', c: '#4a4460' } } } }];
  s.pets = { cat: { love: 0 } }; s.where = { 'c:mimi': { r: 'park', x: 520, y: 740 }, 'c:theo': { r: 'park', x: 830, y: 760 }, 'p:cat': { r: 'bedroom', x: 860, y: 720 } }; };
const petName = id => (S().pets[id] && S().pets[id].name) || HW.pets[id].name;

/* ---------- the stage: camera, entities, dragging ---------- */
let view = 'map', room = null, cam = 0, W = HW.MAP_W, k = 1, vw = 0, y0 = 0, ents = new Map(), sel = null, layer = null;
const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; k = Math.max(h / 880, w / W); vw = w / k; const vh = h / k; y0 = 865 - vh; cam = clamp(cam, 0, W - vw); stage.setAttribute('viewBox', `${cam} ${y0} ${vw} ${vh}`); };
const pan = x => { cam = clamp(x, 0, Math.max(0, W - vw)); fit(); };
const pt = e => { const r = stage.getBoundingClientRect(); return { x: cam + (e.clientX - r.left) / k, y: y0 + (e.clientY - r.top) / k }; };
const screen = (x, y) => [(x - cam) * k, (y - y0) * k];
const rs = () => { const s = S().rooms; return s[room] = s[room] || { p: {}, e: [] }; };
const idle = o => { const m = o.t === 'char' || o.t === 'pet' ? 'breathe' : HW.props[o.id].move, a = rawArt(o); return m ? HW.A.mv(m, a, [...o.key].reduce((n, c) => n + c.charCodeAt(0), 0) % 11) : a; };
const artOf = o => idle(o), rawArt = o => o.t === 'char' ? (c => c ? G('translate(-100 -290)', HW.avatar(c.look, (S().where[o.key] || {}).h)) : '')(char(o.id)) : o.t === 'pet' ? HW.pet(o.id, S().pets[o.id]) : HW.props[o.id].d(o.s || 0, o.stock && o.stock.map(q => ({ ...q, price: owns(HW.clothes[q.id]) ? 0 : HW.clothes[q.id].price })));
const place = o => o.el.setAttribute('transform', `translate(${o.x} ${o.y})`);
const anim = (o, c) => { const i = o.el.firstChild; i.classList.remove('jig', 'hop', 'dance', 'shake'); void i.getBoundingClientRect(); i.classList.add(c); };
const put = o => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.k = o.key; g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', o.t === 'char' ? char(o.id).name : o.t === 'pet' ? petName(o.id) : o.id); g.innerHTML = `<g class="in">${artOf(o)}</g>`; o.el = g; layer.append(g); ents.set(o.key, o); place(o); return o; };
const redraw = o => { if (o && o.el) o.el.firstChild.innerHTML = artOf(o); };
const drop = key => { const o = ents.get(key); if (o) { o.el.remove(); ents.delete(key); } };

/* ---------- clothes on racks, shelves and in closets ---------- */
const mixed = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// n things from these slots, at least "sure" of them already hers, none the same as what was there
const pickClothes = (slots, n, sure, old = []) => { const had = old.map(q => q.id), all = mixed(Object.values(HW.clothes).filter(c => slots.includes(c.slot))), fresh = all.filter(c => !had.includes(c.id)).concat(all.filter(c => had.includes(c.id))), mine = fresh.filter(owns).slice(0, sure); return mixed(mine.concat(fresh.filter(c => !mine.includes(c)).slice(0, n - mine.length))).map(c => ({ id: c.id, c: Math.random() < .5 ? c.c : rnd(HW.dyes) })); };
const HANG = ['top', 'bottom', 'dress'];
const stockUp = o => { const old = o.stock; if (o.id === 'rack') o.stock = pickClothes(HANG, 3, 2, old); else if (o.id === 'shoeshelf') o.stock = pickClothes(['shoes', 'hat'], 6, 3, old); else if (o.id === 'wardrobe') { const my = slots => mixed(Object.values(HW.clothes).filter(c => slots.includes(c.slot) && owns(c))).sort((a, b) => (old || []).some(q => q.id === a.id) - (old || []).some(q => q.id === b.id)).slice(0, 2).map(c => ({ id: c.id, c: Math.random() < .5 ? c.c : rnd(HW.dyes) })); o.stock = my(HANG).concat(my(['hat', 'shoes'])); } };
const putOn = (look, id, c) => { const t = HW.clothes[id].slot, w = look.wear; w[t] = { id, c }; if (t === 'top' || t === 'bottom') { delete w.dress; w.top = w.top || { id: 'tee' }; w.bottom = w.bottom || { id: 'shorts' }; } };
function wearIt(who, id, c) { const look = char(who.id).look, t = HW.clothes[id].slot, on = look.wear[t]; look.wear = look.wear || {};
  if (on && on.id === id && (on.c || HW.clothes[id].c) === c) { if (t === 'hat') { delete look.wear.hat; bubble(who, 'All done!'); } else bubble(who, 'I have it on!'); }
  else { putOn(look, id, c); bubble(who, rnd(['I love it!', 'So pretty!', 'Ta-da!', 'How do I look?'])); sound('good'); stat('tryon'); if (t === 'hat') stat('wear:hat'); }
  redraw(who); anim(who, 'hop'); Save.touch(); }
// tapping one piece: she comes over if she is far away, then puts it on
function fromRack(o, id, c) { const who = (sel && sel[0] === 'c' && ents.get(sel)) || ents.get('c:me'); if (!who) return; const item = HW.clothes[id]; select(null); anim(o, 'jig'); sound('pop');
  if (!owns(item)) { const look = JSON.parse(JSON.stringify(char(who.id).look)); putOn(look, id, c); const ok = S().stars >= item.price; HW._want = { key: who.key, id, c }; return open(item.name, `<div class="center"><svg viewBox="-10 -45 220 345" style="height:min(280px,44vh);max-width:100%">${HW.avatar(look)}</svg><p style="font-size:20px;margin:8px 0 16px">${ok ? 'Do you want it?' : `You have ${S().stars} stars. You need ${item.price}.`}</p><div class="row center">${ok ? `<button class="big" data-a="getwear">Get it: ${item.price} stars</button><button class="big alt" data-a="close">Not now</button>` : '<button class="big" data-a="games">Get more stars</button>'}</div></div>`); }
  if (Math.abs(who.x - o.x) < 330) return wearIt(who, id, c);
  const from = who.x, x = clamp(o.x + (who.x < o.x ? -190 : 190), 60, W - 60), y = FLOOR + 170; walk(who, x, y, 420, 0, () => wearIt(who, id, c)); if (who.key === 'c:me') heel(x, y, from); }

/* ---------- walking ---------- */
const still = matchMedia('(prefers-reduced-motion:reduce)'), walkers = new Map(); let stepping = 0;
const follows = id => { const p = S().pets[id]; return !!p && (p.f === undefined ? id === 'cat' : !!p.f); }, pack = () => Object.keys(S().pets).filter(id => HW.pets[id] && follows(id)).slice(0, 3);
const halt = o => { walkers.delete(o.key); o.el.firstChild.classList.remove('walk'); };
const order = o => { const next = [...$('#mov').children].find(e => { const q = ents.get(e.dataset.k); return q && q !== o && q.y > o.y; }) || null; if (o.el.nextElementSibling !== next) $('#mov').insertBefore(o.el, next); };
function walk(o, x, y, speed = 340, wait = 0, then = null) {
  x = clamp(x, 60, W - 60); y = clamp(y, FLOOR + 45, 815); if (Math.hypot(x - o.x, y - o.y) < 12) return then && then();
  const w = S().where[o.key]; if (w) Object.assign(w, { r: room, x, y }); Save.touch();   // saved as already there, so leaving mid-walk is fine
  if (still.matches) { o.x = x; o.y = y; place(o); order(o); return then && then(); }
  walkers.set(o.key, { o, x, y, speed, wait, then }); if (!stepping) { stepping = performance.now(); requestAnimationFrame(step); }
}
function step(t) {
  const dt = Math.min(.05, (t - stepping) / 1000); stepping = t;
  walkers.forEach((w, key) => { const o = w.o; if (ents.get(key) !== o) return walkers.delete(key); if ((w.wait -= dt) > 0) return;
    o.el.firstChild.classList.add('walk'); const dx = w.x - o.x, dy = w.y - o.y, d = Math.hypot(dx, dy), s = w.speed * dt;
    if (d <= s) { o.x = w.x; o.y = w.y; halt(o); if (w.then) w.then(); } else { o.x += dx / d * s; o.y += dy / d * s; } place(o); order(o);
    if (key === 'c:me' && !drags.size) { const m = Math.min(170, vw * .25); if (o.x < cam + m) pan(cam - Math.min(9, cam + m - o.x)); else if (o.x > cam + vw - m) pan(cam + Math.min(9, o.x - cam - vw + m)); } });
  if (walkers.size) requestAnimationFrame(step); else stepping = 0;
}
// pets that follow line up behind wherever Havana is going
function heel(x, y, from) { const side = x >= from ? -1 : 1, near = pack().map(id => ents.get('p:' + id)).filter(o => o && ![...drags.values()].some(d => d.o === o)); near.forEach((o, i) => { let tx = x + side * (125 + i * 105); if (tx < 60 || tx > W - 60) tx = x - side * (125 + i * 105); walk(o, tx, y + 12 - i * 14, 310, .15 + i * .14); }); if (near.length) stat('petwalk'); }
function stroll(p) { const o = (sel && ents.get(sel)) || ents.get('c:me'); select(null); if (!o) return; const y = clamp(p.y, FLOOR + 45, 815), from = o.x, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${p.x} ${y})`); g.setAttribute('pointer-events', 'none'); g.innerHTML = `<ellipse class="mv ring" rx="38" ry="14" fill="none" stroke="#fff" stroke-width="7"/>`; $('#fix').append(g); setTimeout(() => g.remove(), 600);
  sound('tap'); walk(o, p.x, y); if (o.key === 'c:me') heel(clamp(p.x, 60, W - 60), y, from); }
let spot = [455, 545], going = false; const walkerAt = () => `translate(${spot[0]} ${spot[1]}) scale(.42) translate(-100 -290)`;
function goTo(p, then) { const [x0, y1] = spot, x = p.x + 74, y = p.y + 6, el = $('#walker'), ms = Math.min(800, 250 + Math.hypot(x - x0, y - y1) * 1.1); if (still.matches || !el) { spot = [x, y]; return then(); } if (going) return; going = true; const t0 = performance.now();
  const f = t => { const k2 = clamp((t - t0) / ms, 0, 1), e = k2 * k2 * (3 - 2 * k2); spot = [x0 + (x - x0) * e, y1 + (y - y1) * e]; el.setAttribute('transform', walkerAt()); if (k2 < 1 && el.isConnected) return requestAnimationFrame(f); spot = [x, y]; going = false; if (el.isConnected && sheet.hidden) then(); }; requestAnimationFrame(f); }

function showMap() {
  view = 'map'; room = null; W = HW.MAP_W; ents.clear(); select(null);
  stage.innerHTML = HW.mapBg() + HW.places.slice().sort((a, b) => a.y - b.y).map(p => { const o = isOpen(p); return `<g data-place="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}" transform="translate(${p.x} ${p.y})" style="cursor:pointer">${E(0, 0, 118, 15, '#3f6b3a', 'opacity=".22"')}<g class="in"><g ${o || p.soon ? '' : 'class="shut"'}>${p.draw()}</g></g>${o || p.soon ? '' : R(-52, -98, 104, 48, 24, '#fff') + G('translate(-24 -74)', STAR) + `<text x="14" y="-65" font-size="29" font-weight="700" text-anchor="middle" fill="#3f2b4d">${p.price}</text>`}${R(-p.name.length * 6.6 - 14, 12, p.name.length * 13.2 + 28, 34, 17, '#fff')}<text y="36" font-size="22" font-weight="600" text-anchor="middle" fill="#3f2b4d">${esc(p.name)}</text></g>`; }).join('') + `<g id="walker" transform="${walkerAt()}" pointer-events="none">${char('me') ? HW.A.mv('bounce', HW.avatar(char('me').look)) : ''}</g><g pointer-events="none">${HW.mapTop()}</g>`;
  fit(); hud(); dock();
}
function enter(id) {
  const place = HW.places.find(p => p.rooms && p.rooms.includes(id)), from = room, def = HW.rooms[id]; view = 'room'; room = id; W = HW.ROOM_W; ents.clear(); walkers.clear(); select(null);
  if (!from || !place.rooms.includes(from)) pan(0);
  const wh = S().where, st = rs(), wall = def.walls[(S().look[id] || 0) % def.walls.length];
  stage.innerHTML = `<g id="bg">${def.bg(wall)}</g><g id="fix"></g><g id="mov"></g><g id="top"></g>`;
  const seen = {}, keyed = f => { seen[f[0]] = (seen[f[0]] || 0) + 1; return f[0] + (seen[f[0]] > 1 ? seen[f[0]] : ''); };
  layer = $('#fix'); def.fixed.map(f => ({ key: keyed(f), t: 'fix', id: f[0], x: f[1], y: f[2] })).sort((a, b) => (HW.props[b.id].hang || HW.props[b.id].flat ? 1 : 0) - (HW.props[a.id].hang || HW.props[a.id].flat ? 1 : 0) || a.y - b.y).forEach(o => { o.s = (st.p[o.key] || {}).s || 0; if (HW.props[o.id].tap === 'restock') stockUp(o); put(o); });
  for (const n in seen) delete seen[n];
  layer = $('#mov'); def.loose.forEach(f => { const key = 'l:' + keyed(f), q = st.p[key] || {}; if (!q.g) put({ key, t: 'loose', id: f[0], x: q.x ?? f[1], y: q.y ?? f[2] }); });
  st.e.forEach(q => HW.props[q.p] && put({ key: 'e:' + q.i, t: 'extra', id: q.p, x: q.x, y: q.y }));
  const me = wh['c:me'] = wh['c:me'] || {}; if (me.r !== id) Object.assign(me, { r: id, x: clamp(cam + vw * .5, 200, 1200), y: 745 });
  pack().forEach((q, i) => { const key = 'p:' + q; if (!wh[key] || wh[key].r !== id) wh[key] = { r: id, x: clamp(me.x + (me.x > 340 ? -1 : 1) * (130 + i * 100), 60, W - 60), y: 760 - i * 14 }; });
  for (const key in wh) if (wh[key].r === id) { const t = key[0] === 'c' ? 'char' : 'pet', i = key.slice(2); if (t === 'char' ? char(i) : S().pets[i] && HW.pets[i]) put({ key, t, id: i, x: wh[key].x, y: wh[key].y }); }
  hud(); dock();
  if (place && !S().stats['go:' + place.id]) { setTimeout(() => { earn(5); toast('A new place! 5 stars for you.'); }, 600); }
  if (place) stat('go:' + place.id);
}
const refresh = () => view === 'map' ? showMap() : (c => { enter(room); pan(c); })(cam);
const store = o => { if (o.t === 'char' || o.t === 'pet') Object.assign(S().where[o.key], { r: room, x: o.x, y: o.y }); else if (o.t === 'loose') rs().p[o.key] = { x: o.x, y: o.y }; else if (o.t === 'extra') { const q = rs().e.find(q => 'e:' + q.i === o.key); if (q) { q.x = o.x; q.y = o.y; } } Save.touch(); };
const addExtra = (p, x, y) => { const e = rs().e; if (e.length >= 16) { const old = e.shift(); drop('e:' + old.i); } const i = Date.now().toString(36) + (Math.random() * 1e4 | 0), q = { i, p, x: clamp(x, 40, W - 40), y: clamp(y, 600, 800) }; e.push(q); layer = $('#mov'); const o = put({ key: 'e:' + i, t: 'extra', id: p, x: q.x, y: q.y }); anim(o, 'hop'); Save.touch(); return o; };
const remove = o => { drop(o.key); if (o.t === 'extra') rs().e = rs().e.filter(q => 'e:' + q.i !== o.key); else if (o.t === 'loose') rs().p[o.key] = { g: 1 }; Save.touch(); };
const bubble = (o, t) => { const top = o.t === 'char' ? 300 : 190, w = t.length * 13 + 40, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${clamp(o.x, cam + w / 2 + 8, cam + vw - w / 2 - 8)} ${Math.max(y0 + 130, o.y - top)})`); g.setAttribute('pointer-events', 'none'); g.innerHTML = R(-w / 2, -50, w, 50, 25, '#fff') + P('M-12-4H12L0 14Z', '#fff') + `<text y="-16" font-size="25" font-weight="600" text-anchor="middle" fill="#3f2b4d">${esc(t)}</text>`; $('#top').replaceChildren(g); setTimeout(() => g.remove(), 2200); };

function settle(o) {
  o.x = clamp(o.x, 40, W - 40); o.y = clamp(o.y, 140, 830);
  if (o.y < FLOOR + 15) { let best = FLOOR + 40;
    ents.forEach(f => { const s = f.t === 'fix' && HW.props[f.id].surf; if (!s) return; const y = f.y - s[0]; if (Math.abs(o.x - f.x) <= s[1] + 15 && y >= o.y - 45 && y < best) best = y; }); o.y = best; }
  else ents.forEach(f => { const s = f.t === 'fix' && HW.props[f.id].surf; if (s && Math.abs(o.x - f.x) <= s[1] && Math.abs(o.y - (f.y - s[0])) < 30) o.y = f.y - s[0]; });
  place(o);
}
const near = o => { let hit = null; ents.forEach(f => { if (f === o || f.t !== 'char' && f.t !== 'pet') return; const h = f.t === 'char' ? 290 : 150, w = f.t === 'char' ? 75 : 70; if (Math.abs(o.x - f.x) < w && o.y > f.y - h && o.y < f.y + 45) hit = f; }); return hit; };
function release(o) {
  if (o.t === 'loose' || o.t === 'extra') { const who = near(o), p = HW.props[o.id];
    if (who && p.kind === 'food') { remove(o); sound('eat'); anim(who, 'hop'); bubble(who, rnd(['Yum!', 'So good!', 'More, please!', 'Thank you!'])); if (who.t === 'pet') love(who.id, 1); return stat('eat'); }
    if (who && who.t === 'char') { const w = S().where[who.key]; if (w.h) { const old = w.h; w.h = ''; addExtra(old, who.x + 90, who.y + 10); } w.h = o.id; remove(o); redraw(who); anim(who, 'hop'); sound('good'); bubble(who, 'For me? Thanks!'); return stat('hold'); }
    if (who && who.t === 'pet') { anim(who, 'dance'); bubble(who, 'Let us play!'); love(who.id, 1); } }
  settle(o); sound('drop'); anim(o, 'jig'); store(o); if (o.key === 'c:me') heel(o.x, Math.max(o.y, FLOOR + 60), o.x - 1);
}
const love = (id, n) => { const p = S().pets[id]; if (!p) return; const was = p.love || 0; p.love = Math.min(5, was + n); if (was < 5 && p.love >= 5) { earn(10); toast(petName(id) + ' is your best friend now!'); sound('win'); redraw(ents.get('p:' + id)); } if (sel === 'p:' + id) select(sel); };
function tapped(o) {
  if (o.t === 'char') { anim(o, 'hop'); sound('pop'); const t = rnd(HW.says); bubble(o, t); return select(o.key); }
  if (o.t === 'pet') { anim(o, 'hop'); sound('pet'); return select(o.key); }
  const p = HW.props[o.id]; anim(o, p.move === 'sway' && o.t === 'fix' ? 'shake' : 'jig'); sound('tap'); select(null); if (o.t !== 'fix') return;
  const sec = (HW.rooms[room].secret || {})[o.key]; const sheetSoon = sec && !S().stickers[sec]; if (sheetSoon) { S().stickers[sec] = Date.now(); const [x, y] = screen(o.x, o.y - 80); setTimeout(() => { sound('win'); earn(3, x, y); open('You found a sticker!', `<div class="center"><div style="height:min(200px,34vh)">${pic(sec)}</div><p style="margin:12px 0 16px">It is in your sticker book now.</p><button class="big" data-a="close">Yay!</button></div>`); quests(); }, 350); }
  if (p.tap === 'closet') { o.s = o.s ? 0 : 1; if (o.s) stockUp(o); return redraw(o); } if (p.tap === 'restock') { stockUp(o); return redraw(o); }
  if (p.tap === 'wardrobe' && sheetSoon) return; if (p.tap === 'wardrobe') return setTimeout(() => dressUp('me'), 250); if (p.tap === 'game') return setTimeout(() => play(HW.rooms[room].game), 250);
  if (p.tap) { o.s = o.s ? 0 : 1; redraw(o); if (p.tap === 'toggle') { rs().p[o.key] = { s: o.s }; Save.touch(); } }
  if (p.give) { addExtra(rnd(p.give), o.x + (Math.random() * 160 - 80), Math.max(o.y + 60, 690) + Math.random() * 60); sound('pop'); }
}

const drags = new Map(); let panning = null;
addEventListener('pointerdown', () => stage.classList.add('tapped'), true); addEventListener('keydown', () => stage.classList.remove('tapped'), true);
stage.addEventListener('pointerdown', e => { const g = e.target.closest('[data-k]'), o = g && ents.get(g.dataset.k), p = pt(e), b = e.target.closest('[data-place]'); try { stage.setPointerCapture(e.pointerId); } catch (x) {}
  const d = { o, x: e.clientX, y: e.clientY, cx: e.clientX, moved: false, cam, b: b && b.dataset.place, wear: e.target.closest('[data-wear]') }; if (o && o.t !== 'fix' && ![...drags.values()].some(q => q.o === o)) { d.grab = { x: p.x - o.x, y: p.y - o.y }; } else if (panning === null) { panning = e.pointerId; } drags.set(e.pointerId, d); });
stage.addEventListener('pointermove', e => { const d = drags.get(e.pointerId); if (!d) return; d.cx = e.clientX; d.cy = e.clientY; if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) return;
  if (!d.moved) { d.moved = true; if (d.grab && ents.get(d.o.key) === d.o) { halt(d.o); $('#mov').append(d.o.el); d.o.el.firstChild.classList.add('lift'); select(null); if (!edgeOn) { edgeOn = true; requestAnimationFrame(edge); } } }
  if (d.grab) { const p = pt(e); d.o.x = p.x - d.grab.x; d.o.y = p.y - d.grab.y; place(d.o); } else if (panning === e.pointerId) pan(d.cam - (e.clientX - d.x) / k); });
let edgeOn = false; const edge = () => { let any = false; drags.forEach(d => { if (!d.grab || !d.moved) return; any = true; const m = 46, v = d.cx < m ? -9 : d.cx > stage.clientWidth - m ? 9 : 0; if (v) { const was = cam; pan(cam + v); d.o.x += cam - was; place(d.o); } }); if (any) requestAnimationFrame(edge); else edgeOn = false; };
const up = e => { const d = drags.get(e.pointerId); if (!d) return; drags.delete(e.pointerId); if (panning === e.pointerId) panning = null; if (d.o && ents.get(d.o.key) !== d.o) return settleMerge();
  if (d.moved) { if (d.grab) { d.o.el.firstChild.classList.remove('lift'); release(d.o); } } else if (e.type === 'pointerup') { if (d.b) visit(d.b); else if (d.wear && d.o && d.o.t === 'fix') fromRack(d.o, d.wear.dataset.wear, d.wear.dataset.c); else if (d.o && !(d.o.t === 'fix' && HW.props[d.o.id].flat && !HW.props[d.o.id].tap)) tapped(d.o); else if (view === 'room') stroll(pt(e)); } settleMerge(); };
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('wheel', e => { e.preventDefault(); pan(cam + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / k); }, { passive: false });
stage.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const g = e.target.closest('[data-k],[data-place]'); if (!g) return; e.preventDefault(); g.dataset.place ? visit(g.dataset.place) : tapped(ents.get(g.dataset.k)); });
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'Escape') { if (!sheet.hidden && S().made) A.close(); } else if (sheet.hidden && e.key === 'ArrowLeft') pan(cam - 90); else if (sheet.hidden && e.key === 'ArrowRight') pan(cam + 90); });

function visit(id) {
  const p = HW.places.find(q => q.id === id); sound('pop');
  if (p.soon) return open('Something new is coming!', `<div class="center"><p style="font-size:20px;margin:6px 0 18px">What should we build here?<br>Tell a grown-up your idea!</p><button class="big" data-a="close">OK</button></div>`);
  if (isOpen(p)) return goTo(p, () => enter(p.rooms[0]));
  const ok = S().stars >= p.price; open(p.name, `<div class="center"><svg viewBox="-160 -310 320 330" style="height:min(260px,42vh);max-width:100%">${p.draw()}</svg><p style="font-size:20px;margin:8px 0 16px">${ok ? 'Open it?' : `You have ${S().stars} stars. You need ${p.price}.`}</p><div class="row center">${ok ? `<button class="big" data-a="unlock:${p.id}">Open for ${p.price} stars</button>` : `<button class="big" data-a="games">Get more stars</button>`}</div></div>`);
}

/* ---------- top bar, bottom bar, selected card ---------- */
function hud() { const h = $('#hud'); if (h.hidden) return; const n = ready().length, r = room && HW.rooms[room]; h.innerHTML = (view === 'room' ? `<button class="ic" data-a="map" aria-label="Map">${svgi(I.map)}</button><span class="name">${esc(r.name)}</span>` : S().gift !== today() ? `<button class="ic" data-a="gift" aria-label="Today's gift">${svgi(I.gift)}<span class="dot">!</span></button>` : '') + `<span class="gap"></span><span class="stars" aria-label="${S().stars} stars">${svgi(STAR).replace('<svg', '<svg width="28" height="28"')}${S().stars}</span><button class="ic" data-a="menu" aria-label="Settings">${svgi(I.gear)}</button>`; const b = $('#dock [data-a=quests]'); if (b) { const d = b.querySelector('.dot'); if (d) d.remove(); if (n) b.insertAdjacentHTML('beforeend', `<span class="dot">${n}</span>`); } }
function dock() { const d = $('#dock'); if (d.hidden) return; const b = (a, i, t, c = '') => `<button class="dk ${c}" data-a="${a}">${svgi(I[i])}${t}</button>`; const n = ready().length;
  if (view === 'map') d.innerHTML = b('dress:me', 'dress', 'Dress up') + b('friends', 'friends', 'Friends') + b('games', 'play', 'Games') + b('quests', 'quest', 'To do').replace('</button>', (n ? `<span class="dot">${n}</span>` : '') + '</button>') + b('stickers', 'book', 'Stickers');
  else { const def = HW.rooms[room], pl = HW.places.find(p => p.rooms && p.rooms.includes(room)), i = pl.rooms.indexOf(room); d.innerHTML = b('friends', 'friends', 'Friends') + (pl.rooms.length > 1 ? b('room:' + pl.rooms[(i + 1) % pl.rooms.length], 'door', 'Next room') : '') + (def.pets ? b('pets', 'pet', 'Get pets') : '') + b('paint', 'paint', def.out ? 'Sky' : 'Paint') + b('tidy', 'tidy', 'Tidy up') + (def.game ? b('game:' + def.game, 'play', 'Game', 'on') : ''); } }
function select(key) { sel = key; const o = key && ents.get(key); if (!o) { card.hidden = true; return; } card.hidden = false;
  if (o.t === 'char') card.innerHTML = `<b>${esc(char(o.id).name)}</b><button data-a="dress:${o.id}">Dress up</button><button data-a="dance">Dance</button>` + ((S().where[key] || {}).h ? '<button data-a="putdown">Put down</button>' : '') + (o.id === 'me' ? '' : '<button data-a="bye">Bye-bye</button>');
  else card.innerHTML = `<b>${esc(petName(o.id))}</b><span class="hearts" aria-label="${S().pets[o.id].love || 0} of 5 hearts">${[1, 2, 3, 4, 5].map(i => svgi(heart(0, 0, 11, i <= (S().pets[o.id].love || 0) ? '#ff4f7b' : '#eddde6'))).join('')}</span><button data-a="petpet">Pet</button><button data-a="coat">Color</button><button data-a="follow">${follows(o.id) ? 'Stay here' : 'Follow me'}</button><button data-a="bye">Bye-bye</button>`; }

/* ---------- sheets ---------- */
let token = 0, back = null;
function open(title, html, cls = '', noX) { token++; $('#toast').classList.remove('on'); sheet.hidden = false; sheet.innerHTML = `<div class="panel ${cls}" role="dialog" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2>${noX ? '' : `<button class="ic" data-a="close" aria-label="Close">${svgi(I.x)}</button>`}</header>${cls ? html : `<div class="body">${html}</div>`}</div>`; }
const tile = (a, art, name, o = {}) => `<button class="tile ${o.on ? 'on' : ''} ${o.no ? 'no' : ''}" data-a="${a}">${art}<span>${esc(name)}</span>${o.price ? price(o.price) : ''}</button>`;
const avPic = (look, v = '0 -30 200 330') => `<svg class="pic" viewBox="${v}">${HW.avatar(look)}</svg>`, petPic = (id, st) => `<svg class="pic" viewBox="-105 -195 210 205">${HW.pet(id, st)}</svg>`;
function play(id) { const g = HW.games[id]; if (!g) return; let first = true, mine;
  g.play({ $: q => sheet.querySelector(q), open: (t, h) => { open(t, h); mine = token; }, alive: () => { const t = token; return () => t === token && !sheet.hidden; }, stat, sound, say, pic,
    done: (t, n, gid) => { sound('win'); stat('played:' + gid); open(t, `<div class="center"><svg viewBox="-60 -60 120 120" style="height:130px">${star(0, 4, 44, '#ffc21f')}${C(-14, 0, 5, '#3b2a3a')}${C(14, 0, 5, '#3b2a3a')}${L('M-9 14Q0 22 9 14', '#3b2a3a', 4)}</svg><p style="font-size:22px;margin:6px 0 16px">You win ${n} stars!</p><div class="row center"><button class="big" data-a="game:${gid}">Play again</button><button class="big alt" data-a="close">Done</button></div></div>`); earn(n); } }); }

/* dressing up */
let D = null; const THUMB = HW.boxes;
function dressUp(id, first) { const c = id === 'new' ? { id: 'f' + Date.now().toString(36), name: rnd(HW.names), look: newLook() } : char(id); D = { id: c.id, isNew: id === 'new', first, name: c.name, look: JSON.parse(JSON.stringify(c.look)), tab: 'body', was: JSON.stringify(c.look.wear.hat || 0) }; if (!D.look.wear) D.look.wear = {}; drawDress(); }
const wanting = () => Object.values(D.look.wear).map(w => HW.clothes[w.id]).filter(c => c && !owns(c));
function drawDress() { const l = D.look, tabs = [['body', 'Me'], ['hair', 'Hair'], ['eyes', 'Eyes'], ['mouth', 'Smile'], ...HW.slots], t = D.tab, w = l.wear[t], old = sheet.querySelector('.pick .body'), sc = old && D.last === t ? old.scrollTop : 0, tb = sheet.querySelector('.tabs'), ts = tb ? tb.scrollLeft : 0, sws = sheet.querySelector('.sw'), sx = sws && D.last === t ? sws.scrollLeft : 0; D.last = t;
  const sw = t === 'body' ? HW.skins.map(c => ['skin', c, l.skin === c]) : t === 'hair' ? HW.hairColors.map(c => ['hc', c, l.hc === c]) : t === 'eyes' ? HW.eyeColors.map(c => ['ec', c, l.ec === c]) : w && HW.clothes[w.id] ? [...new Set([HW.clothes[w.id].c, ...HW.dyes])].map(c => ['dye', c, (w.c || HW.clothes[w.id].c) === c]) : [];
  const face = '30 0 140 150';
  const grid = t === 'body' ? '' : t === 'hair' ? HW.hairOrder.map(h => tile('hair:' + h, avPic({ ...l, hair: h, wear: {} }, '-6 -12 212 212'), HW.hair[h].name, { on: l.hair === h })).join('') : t === 'eyes' ? Object.keys(HW.eyeStyles).map(h => tile('eyes:' + h, avPic({ ...l, eyes: h, wear: {} }, face), { round: 'Round', sparkle: 'Big', happy: 'Happy', lash: 'Fancy', sleepy: 'Sleepy' }[h] || h, { on: l.eyes === h })).join('') : t === 'mouth' ? Object.keys(HW.mouths).map(h => tile('mouth:' + h, avPic({ ...l, mouth: h, wear: {} }, face), { smile: 'Smile', grin: 'Grin', small: 'Oh!', tongue: 'Silly', cat: 'Kitty' }[h] || h, { on: l.mouth === h })).join('')
    : (['top', 'bottom', 'shoes', 'dress'].includes(t) && !(t === 'dress' && w) && t !== 'shoes' ? '' : tile('off:' + t, `<svg class="pic" viewBox="-40 -40 80 80">${L('M-18-18L18 18M18-18L-18 18', '#c9b3c2', 9)}</svg>`, 'None', { on: !w })) + Object.values(HW.clothes).filter(c => c.slot === t).map(c => { const col = w && w.id === c.id && w.c || c.c; return tile('wear:' + c.id, `<svg class="pic" viewBox="${THUMB[t]}">${c.d(col, HW.A.dk(col), HW.A.lt(col))}</svg>`, c.name, { on: w && w.id === c.id, price: owns(c) ? 0 : c.price }); }).join('');
  const buy = wanting(), sum = buy.reduce((a, c) => a + c.price, 0);
  open(D.first ? 'Make your Havana!' : D.isNew ? 'Make a friend' : 'Dress up ' + D.name, `<div class="dress"><div class="me"><svg class="av" viewBox="-10 -45 220 345">${HW.avatar(l)}</svg><div class="side" style="display:grid;gap:8px;justify-items:center">${D.id === 'me' ? '' : `<div class="namebox"><input id="fname" maxlength="12" aria-label="Name" value="${esc(D.name)}"><button class="ic" data-a="dice" aria-label="New name">${svgi(R(-12, -12, 24, 24, 6, '#ff6f91') + C(-5, -5, 2.6, '#fff') + C(5, 5, 2.6, '#fff') + C(0, 0, 2.6, '#fff'))}</button></div>`}${buy.length ? `<button class="big sm" data-a="buy">Get it: ${sum} stars</button>` : ''}<button class="big sm ${buy.length ? 'alt' : ''}" data-a="dressed">${buy.length ? 'No thanks' : 'Done'}</button></div></div><div class="pick"><div class="tabs">${tabs.map(q => `<button data-a="tab:${q[0]}" class="${t === q[0] ? 'on' : ''}">${q[1]}</button>`).join('')}</div>${sw.length ? `<div class="sw">${sw.map(q => `<button data-a="${q[0]}:${q[1]}" aria-label="Color ${q[1]}" class="${q[2] ? 'on' : ''}" style="background:${q[1]}"></button>`).join('')}</div>` : ''}<div class="body"><div class="grid">${grid}</div>${t === 'body' ? `<p class="center" style="padding:10px 0"><button class="big alt sm" data-a="mixup">Surprise me!</button></p>` : ''}</div></div></div>`, 'wide', D.first);
  sheet.querySelector('.panel').style.animation = 'none'; sheet.querySelector('.pick .body').scrollTop = sc; sheet.querySelector('.tabs').scrollLeft = ts; const s2 = sheet.querySelector('.sw'); if (s2) s2.scrollLeft = sx;
}
const setL = (k2, v) => { D.look[k2] = v; sound('tap'); drawDress(); };

/* everything a button can do */
const A = HW.actions = {
  close() { sheet.hidden = true; sheet.innerHTML = ''; token++; D = null; const b = back; back = null; if (b) b(); settleMerge(); },
  map() { sound('tap'); showMap(); }, room(id) { sound('pop'); enter(id); },
  unlock(id) { const p = HW.places.find(q => q.id === id); if (!spend(p.price)) return; S().open[id] = 1; Save.touch(); A.close(); burst(innerWidth / 2, innerHeight / 2, 10); quests(); enter(p.rooms[0]); },
  gift() { if (S().gift === today()) return; S().gift = today(); sound('win'); open('A gift for you!', `<div class="center"><div style="height:min(200px,34vh)">${pic('gift')}</div><p style="font-size:20px;margin:12px 0 16px">You get 20 stars today.</p><button class="big" data-a="close">Thank you!</button></div>`); earn(20); },
  games() { open('Games', `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${[['catch', 'starfish'], ['match', 'gem'], ['cake', 'cupcake'], ['word', 'book']].concat(Object.keys(HW.games).filter(g => !['catch', 'match', 'cake', 'word'].includes(g)).map(g => [g, HW.games[g].icon || 'gift'])).map(g => tile('game:' + g[0], `<div style="height:96px;width:100%">${pic(g[1])}</div>`, HW.games[g[0]].name)).join('')}</div>`); },
  game(id) { sound('pop'); play(id); },
  quests() { const s = S(), todo = HW.quests.filter(q => !s.done[q.id]), rd = todo.filter(q => q.f(s) >= q.n), list = rd.concat(todo.filter(q => !rd.includes(q)).slice(0, Math.max(1, 5 - rd.length))); open('To do', (list.map(q => { const n = Math.min(q.n, q.f(s)), ok = n >= q.n; return `<div class="quest ${ok ? 'ok' : ''}"><button class="ic" data-a="read:${q.id}" aria-label="Read it to me">${svgi(I.sound)}</button><div class="t">${esc(q.text)}${ok || q.n === 1 ? '' : `<div class="bar" role="img" aria-label="${n} of ${q.n}"><i style="width:${n / q.n * 100}%"></i></div>`}</div>${ok ? `<button class="big sm" data-a="claim:${q.id}">Get ${q.r}</button>` : price(q.r)}</div>`; }).join('') || '<p class="center" style="font-size:20px;padding:20px">You did them all! Wow!</p>') + `<p class="center">Done: ${Object.keys(s.done).length}</p>`); },
  read(id) { say(HW.quests.find(q => q.id === id).text, true); },
  claim(id) { const q = HW.quests.find(x => x.id === id); if (S().done[id] || q.f(S()) < q.n) return; S().done[id] = 1; sound('win'); earn(q.r); quests(); A.quests(); },
  stickers() { const all = Object.entries(HW.rooms).map(([id, r]) => [HW.places.find(p => p.rooms && p.rooms.includes(id)), r]); open('Stickers', `<p style="margin-bottom:10px">Tap things in each room to find them. You have ${Object.keys(S().stickers).length}!</p>` + all.map(([p, r]) => `<h3 style="margin:14px 0 6px;font-size:18px">${esc(r.name)}</h3><div class="grid">${Object.values(r.secret).map(i => { const has = S().stickers[i], q = HW.props[i]; return `<div class="tile ${has ? '' : 'no'}" style="min-height:96px"><svg class="pic" viewBox="${-q.w / 2 - 8} ${-q.h - 8} ${q.w + 16} ${q.h + 16}">${q.d(0)}</svg></div>`; }).join('')}</div>`).join('')); },
  friends() { const here = key => view === 'room' && ents.has(key); open('Friends', `<p style="margin-bottom:10px">${view === 'room' ? 'Tap a friend to say come here!' : 'Tap a friend to dress them up.'}</p><div class="grid">${S().chars.filter(c => view === 'map' || c.id !== 'me').map(c => tile((view === 'room' ? 'bring:c:' : 'dress:') + c.id, avPic(c.look), c.name, { on: here('c:' + c.id) })).join('')}${S().chars.length < 24 ? tile('dress:new', `<svg class="pic" viewBox="-40 -40 80 80">${C(0, 0, 30, '#ffd0de')}${L('M-14 0H14M0-14V14', '#d92f62', 8)}</svg>`, 'New friend') : ''}</div><h3 style="margin:16px 0 8px;font-size:20px">Pets</h3><div class="grid">${Object.keys(S().pets).filter(p => HW.pets[p]).map(p => tile(view === 'room' ? 'bring:p:' + p : 'pets', petPic(p, S().pets[p]), petName(p), { on: here('p:' + p) })).join('')}${tile('pets', `<svg class="pic" viewBox="-30 -30 60 60">${I.pet}</svg>`, 'Get pets')}</div>`); },
  bring(arg) { const key = arg; if (ents.has(key)) { delete S().where[key]; drop(key); } else { S().where[key] = { ...(S().where[key] || {}), r: room, x: clamp(cam + vw * (.25 + Math.random() * .5), 80, W - 80), y: 720 + Math.random() * 70 }; layer = $('#mov'); const w = S().where[key]; anim(put({ key, t: key[0] === 'c' ? 'char' : 'pet', id: key.slice(2), x: w.x, y: w.y }), 'hop'); } sound('pop'); Save.touch(); A.friends(); },
  pets() { open('Get a pet', `<div class="grid">${Object.values(HW.pets).map(p => { const has = S().pets[p.id]; return tile((has ? 'haspet:' : 'adopt:') + p.id, petPic(p.id, has || {}), p.name + ' the ' + p.kind, { on: has, price: has ? 0 : p.price }); }).join('')}</div>`); },
  haspet(id) { sound('pet'); toast(petName(id) + ' is your pet!'); },
  adopt(id) { const p = HW.pets[id]; if (S().pets[id] || p.price && !spend(p.price)) return; S().pets[id] = { love: 0, f: pack().length < 3 ? 1 : 0 }; sound('win'); if (view === 'room') { A.bring('p:' + id); } Save.touch(); quests(); open('Hello, ' + p.name + '!', `<div class="center"><svg viewBox="-105 -195 210 205" style="height:min(230px,38vh)">${HW.pet(id)}</svg><p style="font-size:20px;margin:8px 0 16px">${esc(p.name)} the ${p.kind} is your pet now.</p><button class="big" data-a="close">I love you!</button></div>`); },
  paint() { const def = HW.rooms[room]; S().look[room] = ((S().look[room] || 0) + 1) % def.walls.length; $('#bg').innerHTML = def.bg(def.walls[S().look[room]]); sound('pop'); stat('paint'); },
  tidy() { S().rooms[room] = { p: {}, e: [] }; Save.touch(); const c = cam; enter(room); pan(c); sound('good'); toast('All tidy!'); },
  dress(id) { sound('tap'); const v = view; dressUp(id); back = () => { if (v === 'map') showMap(); }; },
  tab(t) { D.tab = t; sound('tap'); drawDress(); }, skin(c) { setL('skin', c); }, hc(c) { setL('hc', c); }, ec(c) { setL('ec', c); }, hair(h) { setL('hair', h); }, eyes(h) { setL('eyes', h); }, mouth(h) { setL('mouth', h); },
  dye(c) { D.look.wear[D.tab].c = c; sound('tap'); drawDress(); }, off(t) { delete D.look.wear[t]; if (t === 'dress') { D.look.wear.top = D.look.wear.top || { id: 'tee' }; D.look.wear.bottom = D.look.wear.bottom || { id: 'shorts' }; } sound('tap'); drawDress(); },
  wear(id) { const c = HW.clothes[id], w = D.look.wear; w[c.slot] = w[c.slot] && w[c.slot].id === id ? w[c.slot] : { id, c: c.c }; if (c.slot === 'top' || c.slot === 'bottom') { delete w.dress; w.top = w.top || { id: 'tee' }; w.bottom = w.bottom || { id: 'shorts' }; } sound('pop'); drawDress(); },
  buy() { const b = wanting(), n = b.reduce((a, c) => a + c.price, 0); if (!spend(n)) return; b.forEach(c => S().own['wear:' + c.id] = 1); burst(innerWidth * .25, innerHeight / 2); Save.touch(); drawDress(); },
  getwear() { const q = HW._want, c = q && HW.clothes[q.id]; if (!c || owns(c) || !spend(c.price)) return; S().own['wear:' + c.id] = 1; Save.touch(); A.close(); ents.forEach(o => o.stock && redraw(o)); const who = ents.get(q.key); if (who) wearIt(who, q.id, q.c); },
  mixup() { const l = newLook(); D.look = { ...l, wear: { ...l.wear } }; sound('pop'); drawDress(); }, dice() { D.name = rnd(HW.names); sound('tap'); drawDress(); },
  dressed() { const bad = wanting(); if (bad.length) { for (const k2 in D.look.wear) if (bad.includes(HW.clothes[D.look.wear[k2].id])) delete D.look.wear[k2]; const w = D.look.wear; if (!w.dress) { w.top = w.top || { id: 'tee' }; w.bottom = w.bottom || { id: 'shorts' }; } sound('tap'); return drawDress(); }
    const d = D, c = char(d.id), s = S(); if (c) { c.look = d.look; if (d.id !== 'me') c.name = d.name.trim() || c.name; } else { s.chars.push({ id: d.id, name: d.name.trim() || rnd(HW.names), look: d.look }); stat('friend'); if (view === 'room') { const key = 'c:' + d.id; S().where[key] = { r: room, x: clamp(cam + vw / 2 + 120, 80, W - 80), y: 750 }; layer = $('#mov'); put({ key, t: 'char', id: d.id, x: S().where[key].x, y: 750 }); } }
    if (d.look.wear.hat && JSON.stringify(d.look.wear.hat) !== d.was && !d.first && !d.isNew) stat('wear:hat'); s.made = true; Save.touch(); sound('good'); const o = ents.get('c:' + d.id); if (o) { redraw(o); anim(o, 'hop'); } A.close(); if (d.first) { showUi(); spot = [455, 545]; toast('Hi, Havana! Tap a place to go in.'); say('Hi, Havana! Tap a place to go in.'); } },
  dance() { const o = ents.get(sel); if (!o) return; anim(o, 'dance'); sound('win'); stat('dance'); }, follow() { const o = ents.get(sel); if (!o) return; const on = !follows(o.id); if (on && pack().length >= 3) return toast('3 pets can follow at a time.'); S().pets[o.id].f = on ? 1 : 0; Save.touch(); sound('pet'); bubble(o, on ? 'Wait for me!' : 'I will stay!'); const m = ents.get('c:me'); if (on && m) heel(m.x, m.y, m.x - 1); select(sel); },
  bye() { const o = ents.get(sel); if (!o) return; if (o.t === 'pet') S().pets[o.id].f = 0; delete S().where[sel]; drop(sel); select(null); sound('drop'); Save.touch(); },
  putdown() { const o = ents.get(sel), w = S().where[sel]; if (!o || !w.h) return; const h = w.h; w.h = ''; redraw(o); addExtra(h, o.x + 100, o.y + 10); select(sel); },
  petpet() { const o = ents.get(sel); if (!o) return; anim(o, 'dance'); sound('pet'); bubble(o, rnd({ cat: ['Purr!', 'Meow!'], dog: ['Woof!'], chick: ['Peep!'], dragon: ['Rawr!'] }[HW.pets[o.id].kind] || ['Hee hee!', 'More!', 'I love you!'])); stat('petting'); love(o.id, .5); },
  coat() { const o = ents.get(sel), p = S().pets[o.id], i = HW.petCoats.indexOf(p.c || ''); p.c = HW.petCoats[(i + 1) % HW.petCoats.length]; redraw(o); sound('pop'); Save.touch(); },
  menu() { open('Settings', `<div class="row center" style="padding:8px 0"><button class="big alt" data-a="mute">${S().sound ? 'Sound is on' : 'Sound is off'}</button><button class="big alt" data-a="gate">For grown-ups</button></div>`); },
  mute() { S().sound = !S().sound; Save.touch(); sound('pop'); A.menu(); },
  gate() { const a = 6 + (Math.random() * 4 | 0), b = 6 + (Math.random() * 4 | 0); HW._g = a * b; open('For grown-ups', `<form id="gatef" class="center"><p style="margin-bottom:10px">What is ${a} × ${b}?</p><div class="row center"><input id="gatein" inputmode="numeric" autocomplete="off" aria-label="Answer" style="width:110px"><button class="big sm">Go</button></div></form>`); $('#gatef').onsubmit = e => { e.preventDefault(); +$('#gatein').value === HW._g ? A.grown() : (sound('no'), A.menu()); }; $('#gatein').focus(); },
  async grown() { const st = { online: 'Saved online and on this device.', retry: 'Saved on this device. The online copy will try again soon.', local: 'Saved on this device only.' }[Save.status]; const mine = token;
    open('For grown-ups', `<div class="grown"><section><b>Her progress</b><span>${st}</span></section><div id="fam"></div><section><b>Backup code</b><span>Copy this and keep it somewhere safe. Paste it on any device to bring her world back.</span><textarea id="bk" rows="2" readonly aria-label="Backup code">${esc(Save.export())}</textarea><button class="big sm" data-a="copybk">Copy</button></section><section><b>Load a backup</b><textarea id="inbk" rows="2" aria-label="Paste a backup code"></textarea><button class="big sm" data-a="loadbk">Load</button></section><section><b>Give stars</b><span>For chores, kindness, or just because.</span><button class="big sm" data-a="bonus">Give 50 stars</button></section><section><b>Start over</b><span>This deletes the whole world. Copy a backup first.</span><button class="big alt sm" data-a="wipe">Start over</button></section></div>`);
    if (await Save.hasService() && $('#fam')) { const c = Save.code(); $('#fam').outerHTML = `<section id="fam"><b>Family code</b><span>${c ? 'Type this code on another device to play the same world there. Anyone with it can open her save, so keep it private.' : 'Turn on online saves so she can play on any device.'}</span>${c ? `<span class="mono">${esc(c)}</span>` : '<button class="big sm" data-a="famnew">Make a family code</button>'}<input id="famin" placeholder="Have a code? Type it here" autocapitalize="none" autocomplete="off" aria-label="Family code"><button class="big alt sm" data-a="famuse">Use this code</button></section>`; } },
  async famnew() { try { if (await Save.useCode(Save.newCode())) toast('Online saves are on.'); } catch (e) { toast('That did not work. Try again soon.'); } A.grown(); },
  async famuse() { try { toast(await Save.useCode($('#famin').value) ? 'This device is joined up.' : 'That code does not look right.'); } catch (e) { toast('That did not work. Try again soon.'); } A.grown(); },
  async copybk() { try { await navigator.clipboard.writeText($('#bk').value); toast('Copied.'); } catch (e) { $('#bk').select(); toast('Press and hold the code to copy it.'); } },
  loadbk() { if (Save.import($('#inbk').value)) { toast('Her world is loaded.'); A.close(); showUi(); } else toast('That code does not look right.'); },
  bonus() { earn(50); sound('win'); }, wipe() { open('Start over?', `<div class="center"><p style="margin-bottom:16px">Everything she has made will be gone. This can't be undone.</p><div class="row center"><button class="big" data-a="close">Keep her world</button><button class="big alt" data-a="wipe2">Delete it</button></div></div>`); }, async wipe2() { await Save.reset(); starter(); known = null; A.close(); $('#hud').hidden = $('#dock').hidden = true; dressUp('me', true); showMap(); },
  async play() { sound('win'); const b = $('#play'); b.disabled = true; b.textContent = 'Here we go...'; await Promise.race([started, new Promise(r => setTimeout(r, 6000))]); $('#title').hidden = true; starter(); showMap(); if (S().made) showUi(); else dressUp('me', true); },
};
function showUi() { $('#hud').hidden = $('#dock').hidden = false; if (known === null) known = ready().map(q => q.id); showMap(); pan(170); }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) { if (e.target === sheet && S().made && !D) A.close(); return; } if (b.disabled) return; const [a, ...r] = b.dataset.a.split(':'); if (A[a]) A[a](r.join(':')); });
document.addEventListener('input', e => { if (e.target.id === 'fname' && D) D.name = e.target.value; });

/* a save arriving from another device waits until she isn't in the middle of something */
let pending = false; function settleMerge() { if (!pending || drags.size) return; if (!sheet.hidden && !(D && D.first && S().made)) return; pending = false; if (!$('#title').hidden) return; if (!sheet.hidden) { sheet.hidden = true; sheet.innerHTML = ''; D = null; token++; } if (!S().made) return; $('#hud').hidden = $('#dock').hidden = false; refresh(); }
Save.onmerge = () => { pending = true; settleMerge(); };
addEventListener('resize', fit); new ResizeObserver(fit).observe(stage);
document.addEventListener('contextmenu', e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName) && !e.target.closest('.mono')) e.preventDefault(); }); document.addEventListener('gesturestart', e => e.preventDefault());

/* title picture */
$('#titleart').innerHTML = E(350, 318, 330, 26, '#f3b92c') + G('translate(120 318) scale(.95)', HW.places[0].draw()) + G('translate(590 318) scale(.85)', HW.places.find(p => p.id === 'castle').draw()) + G('translate(250 46) scale(.93)', HW.A.mv('bounce', HW.avatar({ skin: HW.skins[2], hair: 'long', hc: HW.hairColors[2], eyes: 'sparkle', ec: HW.eyeColors[0], mouth: 'grin', wear: { dress: { id: 'party', c: '#ff6f91' }, shoes: { id: 'flats', c: '#38c2b8' }, hat: { id: 'flowercrown', c: '#ffb8d2' }, back: { id: 'fairywings', c: '#a9ecff' } } }))) + G('translate(226 320) scale(.72)', HW.A.mv('bounce', HW.pet('bunny'), 1)) + G('translate(470 320) scale(.72)', HW.A.mv('bounce', HW.pet('unicorn'), 2));
const started = Save.start().catch(() => {});
starter(); showMap();
}
