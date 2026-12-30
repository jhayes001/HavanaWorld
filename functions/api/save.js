// Cloudflare Pages Function: keeps an online copy of a save, looked up by a private family code.
// Needs a KV namespace bound to this project with the variable name SAVES.
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const CODE = /^[a-z0-9]{4}(-[a-z0-9]{4}){4}$/;
const keyFor = async code => { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)); return 'save:' + [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); };

export async function onRequest({ request, env }) {
  if (!env.SAVES) return json({ ok: false, error: 'SAVES is not set up' }, 503);
  if (new URL(request.url).searchParams.has('ping')) return json({ ok: true });
  const code = request.headers.get('x-family-code') || '';
  if (!CODE.test(code)) return json({ error: 'bad code' }, 401);
  const key = await keyFor(code);
  if (request.method === 'GET') { const v = await env.SAVES.get(key); return json({ save: v ? JSON.parse(v) : null }); }
  if (request.method === 'PUT') {
    const text = await request.text(); if (text.length > 500000) return json({ error: 'too big' }, 413);
    let body; try { body = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
    const s = body && body.save; if (!s || typeof s !== 'object' || !Array.isArray(s.chars) || typeof s.v !== 'number') return json({ error: 'not a save' }, 400);
    await env.SAVES.put(key, JSON.stringify(s)); return json({ ok: true });
  }
  return json({ error: 'method' }, 405);
}
