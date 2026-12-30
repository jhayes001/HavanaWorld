# Havana World

A free, cute pretend-play game that runs in the browser. No ads, no purchases, no accounts, no tracking. Stars are earned by playing.

There is no build step. `public/` is the whole game; `functions/` is an optional Cloudflare save service.

| File | What is in it |
| --- | --- |
| `public/js/art.js` | People, hair, clothes, pets |
| `public/js/props.js` | Food, toys and furniture |
| `public/js/places.js` | Map, buildings, rooms, hidden stickers, challenges, spelling words |
| `public/js/games.js` | Mini games |
| `public/js/save.js` | Saves, version upgrades, joining two devices |
| `public/js/game.js` | Dragging, buttons, menus |
| `worker.js`, `wrangler.jsonc` | Cloudflare Worker setup |
| `functions/api/save.js` | Online saves, keyed by a private family code |

## Cloudflare setup

The game runs as one Cloudflare Worker, set up by `wrangler.jsonc`.

1. Workers & Pages → `havanaworld` → Settings → Build → connect this repo, branch `main`.
2. Build command: empty. Deploy command: `npx wrangler deploy`. Root directory: `/`.
3. Push to `main` (or retry the build). The `SAVES` storage is created on the first deploy.
4. Open the site → gear → For grown-ups → **Make a family code**. Type that code on her other devices.

`https://YOUR-SITE/api/save?ping=1` shows `{"ok":true}` when online saves are ready. Without the binding the game still works and saves on the device.

## Adding things without losing progress

Everything has an id, and the save stores only ids. So:

- **Add freely.** New clothes, pets, rooms, stickers, challenges and games appear in her existing world. New challenges give credit for things she has already done.
- **Never rename, reuse or remove an id that has shipped.** Change its name, price or picture instead.
- **If the save's shape must change,** raise `VERSION` in `save.js` and add a step to `MIGRATE`. Never edit an old step.

Run `npm test` before pushing. It fails if a shipped id has gone missing. After adding content, run `node tests/save.test.mjs ship` to record the new ids.

New clothes turn up on shop racks, the shoe shelf and in her closet by themselves.

Examples:

```js
// art.js: a new hat
W('party-hat', 'hat', 'Party hat', 10, '#ff6f91', c => P('M70 50L100-20L130 50Z', c));

// places.js: a new challenge
Q('dance20', 'Dance 20 times', 20, 15, st('dance'));
```
