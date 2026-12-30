// Run with: npm test. Checks the promises that keep her progress safe, and that every id in the content exists.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import { onRequest } from '../functions/api/save.js';
const load = (names, store = {}) => { const w = { JSON, console, crypto: globalThis.crypto, setTimeout: () => 0, clearTimeout() {}, btoa, atob, escape, unescape, addEventListener() {}, document: { addEventListener() {} }, location: { protocol: 'file:' }, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } }; w.window = w; vm.createContext(w); for (const n of names) vm.runInContext(fs.readFileSync(new URL('../public/js/' + n, import.meta.url), 'utf8'), w); return w.HW; };
const plain = x => JSON.parse(JSON.stringify(x));
const HW = load(['art.js', 'props.js', 'places.js', 'save.js']), S = HW.Save;
const mk = o => S.clean({ ...plain(S.blank()), made: true, ...o });

// unknown (future or retired) ids are kept
let s = mk({ own: { 'wear:from-the-future': 1 }, open: { underwater: 1 }, somethingNew: { a: 1 } });
assert.equal(s.own['wear:from-the-future'], 1); assert.equal(s.open.underwater, 1); assert.deepEqual(plain(s.somethingNew), { a: 1 });
// an old save with missing parts is filled in, not thrown away
s = S.clean({ v: 1, stars: 77, made: true, open: { beach: 1 } }); assert.equal(s.stars, 77); assert.equal(s.open.beach, 1); assert.ok(Array.isArray(s.chars));
// joining two devices keeps what either one unlocked
const a = mk({ t: 10, stars: 5, open: { beach: 1 }, stickers: { shell: 1 }, stats: { eat: 9 }, pets: { cat: { love: 5 } }, chars: [{ id: 'me', name: 'Havana', look: { hair: 'bob' } }] });
const b = mk({ t: 20, stars: 8, open: { moon: 1 }, stats: { eat: 3, word: 2 }, pets: { dog: { love: 1 } }, chars: [{ id: 'me', name: 'Havana', look: { hair: 'long' } }, { id: 'f1', name: 'Kai', look: {} }] });
let j = plain(S.join(a, b)); assert.deepEqual(j.open, { moon: 1, beach: 1 }); assert.equal(j.stats.eat, 9); assert.equal(j.stats.word, 2); assert.equal(j.stars, 8); assert.ok(j.pets.cat && j.pets.dog); assert.equal(j.chars.length, 2); assert.equal(j.chars.find(c => c.id === 'me').look.hair, 'long');
// a brand new device never overwrites an existing world, even though it is newer
j = plain(S.join(mk({ t: 99, made: false, stars: 30, chars: [{ id: 'me', name: 'Havana', look: { hair: 'spiky' } }] }), b, true)); assert.equal(j.made, true); assert.equal(j.chars.find(c => c.id === 'me').look.hair, 'long');
// backup code round trip
S.data = b; const code = S.export(); S.data = S.blank(); assert.equal(S.import(code), true); assert.equal(S.data.open.moon, 1); assert.equal(S.import('junk'), false);
// every id used by the content exists
for (const [r, o] of Object.entries(HW.rooms)) { for (const f of [...o.fixed, ...o.loose]) assert.ok(HW.props[f[0]], r + ' ' + f[0]); for (const [k, v] of Object.entries(o.secret)) { assert.ok(HW.props[v], v); assert.ok(o.fixed.some(f => f[0] === k), r + ' ' + k); } }
for (const p of HW.places) for (const r of p.rooms || []) assert.ok(HW.rooms[r], r);
assert.equal(new Set(HW.quests.map(q => q.id)).size, HW.quests.length);
// ids that have shipped must never disappear
const shipped = JSON.parse(fs.readFileSync(new URL('./shipped-ids.json', import.meta.url)));
const now = { clothes: Object.keys(HW.clothes), pets: Object.keys(HW.pets), places: HW.places.map(p => p.id), rooms: Object.keys(HW.rooms), props: Object.keys(HW.props), quests: HW.quests.map(q => q.id), hair: HW.hairOrder };
if (process.argv[2] === 'ship') fs.writeFileSync(new URL('./shipped-ids.json', import.meta.url), JSON.stringify(now, null, 1)); else for (const k in shipped) for (const id of shipped[k]) assert.ok([...now[k]].includes(id), `${k} "${id}" was removed or renamed`);
// save service
const kv = new Map(), env = { SAVES: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } }, C = 'abcd-efgh-jkmn-pqrs-tuvw', rq = (m, c, body) => onRequest({ env, request: new Request('https://x/api/save', { method: m, headers: c ? { 'x-family-code': c } : {}, body }) });
assert.equal((await rq('GET')).status, 401); assert.equal((await (await rq('GET', C)).json()).save, null);
assert.equal((await rq('PUT', C, '{"save":5}')).status, 400); assert.equal((await rq('PUT', C, JSON.stringify({ save: b }))).status, 200); assert.equal((await (await rq('GET', C)).json()).save.stars, 8); assert.ok(![...kv.keys()].some(k => k.includes('abcd-')));
assert.equal((await onRequest({ env: {}, request: new Request('https://x/api/save?ping=1') })).status, 503);
console.log('All good.');
