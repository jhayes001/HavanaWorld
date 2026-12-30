// Cloudflare Worker entry. Files in /public are served first; only /api/save runs code.
import { onRequest } from './functions/api/save.js';
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/save') return onRequest({ request, env });
    return env.ASSETS.fetch(request);
  },
};
