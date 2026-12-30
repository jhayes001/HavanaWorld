// Havana World: saves.
// Rules that keep progress safe as the game grows:
//  1. Content is looked up by id. Never rename or reuse an id that has shipped.
//  2. An id the game doesn't know is kept in the save, never deleted.
//  3. When the save's shape changes, raise VERSION and add a step to MIGRATE. Never edit an old step.
//  4. Two saves are joined, not replaced: anything unlocked in either one stays unlocked.
{
const VERSION = 1, KEY = 'havana-world-save', CKEY = 'havana-world-code';
const MIGRATE = { /* 1: s => { s.newThing = {}; return s; }   turns a version 1 save into version 2 */ };
const blank = () => ({ v: VERSION, t: 0, made: false, stars: 30, own: {}, open: {}, stickers: {}, stats: {}, done: {}, chars: [], gone: {}, pets: {}, where: {}, rooms: {}, look: {}, gift: '', sound: true, extra: {} });
const obj = o => o && typeof o === 'object' && !Array.isArray(o);
function clean(s) {
  if (!obj(s)) return null;
  s = JSON.parse(JSON.stringify(s));
  while ((s.v || 1) < VERSION) { const f = MIGRATE[s.v || 1]; if (f) s = f(s); s.v = (s.v || 1) + 1; }
  const b = blank();
  for (const k in b) if (s[k] === undefined || typeof s[k] !== typeof b[k] || Array.isArray(b[k]) !== Array.isArray(s[k]) || s[k] === null) s[k] = b[k];
  s.chars = s.chars.filter(c => obj(c) && c.id && obj(c.look));
  if (!Number.isFinite(s.stars) || s.stars < 0) s.stars = 0;
  return s;
}
// a and b are both clean. The newer one decides moods and positions; unlocked things are added together.
function join(a, b, fresh) {
  let [n, o] = a.t >= b.t ? [a, b] : [b, a];
  if (fresh || !a.made && b.made) [n, o] = [b, a];           // a device that has never synced must not win
  const r = { ...o, ...n };
  for (const k of ['own', 'open', 'stickers', 'done', 'gone', 'extra', 'where', 'rooms', 'look']) r[k] = { ...o[k], ...n[k] };
  r.stats = { ...o.stats }; for (const k in n.stats) r.stats[k] = Math.max(n.stats[k], o.stats[k] || 0);
  r.pets = { ...o.pets }; for (const k in n.pets) r.pets[k] = { ...o.pets[k], ...n.pets[k], love: Math.max(n.pets[k].love || 0, (o.pets[k] || {}).love || 0) };
  const ids = new Set(n.chars.map(c => c.id)); r.chars = n.chars.concat(o.chars.filter(c => !ids.has(c.id))).filter(c => !r.gone[c.id]);
  if (fresh) r.stars = Math.max(a.stars, b.stars);
  r.gift = a.gift > b.gift ? a.gift : b.gift; r.t = Math.max(a.t, b.t); r.made = a.made || b.made;
  return r;
}
const Save = HW.Save = { blank, clean, join, VERSION, status: 'local', data: blank(), synced: false, onmerge: null, onstatus: null };
let store = null, timer = 0, busy = false, again = false, dirty = false;
const setStatus = s => { Save.status = s; Save.onstatus && Save.onstatus(s); };
try { const raw = JSON.parse(localStorage.getItem(KEY)); const s = clean(raw && raw.save); if (s) { Save.data = s; Save.synced = !!raw.synced; } } catch (e) {}
Save.local = () => { try { localStorage.setItem(KEY, JSON.stringify({ save: Save.data, synced: Save.synced })); return true; } catch (e) { return false; } };
Save.touch = () => { Save.data.t = Date.now(); dirty = true; Save.local(); clearTimeout(timer); timer = setTimeout(Save.sync, 4000); };

// Two places to keep an online copy: the Claude page's own database, or the Cloudflare save service in /functions.
async function claudeStore() {
  if (!window.claude || !claude.use) return null;
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return null;
  const id = await user.id(); if (!id) return null;
  const doc = db.doc('data/users/' + id + '/havana-world');
  return { name: 'account', get: async () => { const s = await doc.get(); if (s.exists) return JSON.parse(s.data().json); if (s.metadata && s.metadata.fromCache) throw Error('offline'); return null; }, set: s => doc.set({ json: JSON.stringify(s), t: s.t }) };
}
const codeOk = c => /^[a-z0-9]{4}(-[a-z0-9]{4}){4}$/.test(c);
Save.code = () => { try { return localStorage.getItem(CKEY) || ''; } catch (e) { return ''; } };
Save.newCode = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(20)); return [...b].map((x, i) => (i && i % 4 === 0 ? '-' : '') + a[x % a.length]).join(''); };
function cfStore(code) {
  const call = async (method, body) => { const r = await fetch('/api/save', { method, headers: { 'x-family-code': code, 'content-type': 'application/json' }, body }); if (!r.ok) throw Error('save service ' + r.status); return r.json(); };
  return { name: 'family', get: async () => (await call('GET')).save, set: s => call('PUT', JSON.stringify({ save: s })) };
}
Save.hasService = async () => { if (window.claude || !/^https?:$/.test(location.protocol)) return false; try { const r = await fetch('/api/save?ping=1'); return r.ok && (await r.json()).ok === true; } catch (e) { return false; } };
Save.useCode = async code => { code = code.trim().toLowerCase(); if (!codeOk(code)) return false; const s = cfStore(code); await s.get(); try { localStorage.setItem(CKEY, code); } catch (e) {} store = s; dirty = true; Save.synced = false; await Save.sync(); return true; };

// Always read, join, then write, so two devices can't wipe each other.
Save.sync = async () => {
  if (!store) return; if (busy) { again = true; return; }
  busy = true;
  try {
    const cloud = clean(await store.get());
    if (cloud) { const before = JSON.stringify(Save.data), m = join(Save.data, cloud, !Save.synced); if (JSON.stringify(m) !== before) { Save.data = m; if (cloud.t !== m.t || !Save.synced) dirty = true; Save.onmerge && Save.onmerge(); } }
    Save.synced = true; Save.local();
    if (dirty && Save.data.made) { dirty = false; try { await store.set(Save.data); } catch (e) { dirty = true; throw e; } }
    setStatus('online');
  } catch (e) { setStatus('retry'); clearTimeout(timer); timer = setTimeout(Save.sync, 30000); }
  busy = false; if (again) { again = false; Save.sync(); }
};
Save.start = async () => {
  try { store = await claudeStore(); } catch (e) {}
  if (!store && codeOk(Save.code()) && await Save.hasService()) store = cfStore(Save.code());
  if (!store) return setStatus('local');
  dirty = true; await Save.sync();
};
Save.export = () => 'HW1.' + btoa(unescape(encodeURIComponent(JSON.stringify(Save.data))));
Save.import = txt => { try { const s = clean(JSON.parse(decodeURIComponent(escape(atob(txt.trim().replace(/^HW1\./, '').replace(/\s/g, '')))))); if (!s || !s.made) return false; Save.data = join(Save.data, s, !Save.data.made); Save.touch(); return true; } catch (e) { return false; } };
Save.reset = () => { const g = {}; Save.data.chars.forEach(c => g[c.id] = 1); Save.data = blank(); Save.data.gone = {}; Save.local(); Save.data.t = Date.now(); dirty = true; return store ? store.set(Save.data).catch(() => {}) : Promise.resolve(); };
addEventListener('pagehide', () => { Save.local(); });
document.addEventListener('visibilitychange', () => { Save.local(); if (store) Save.sync(); });
}
