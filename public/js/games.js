// Havana World: mini games. Each one is HW.games.id = { name, play(api) }.
// api: { open(title, html), $, earn(n), stat(key, n), sound(name), say(text), pic(propId), done(text, stars), alive() }
{
const { C, E, R, P, L, G, star, heart, flower } = HW.A;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
HW.games = {
  catch: { name: 'Star Catch', play(g) {
    g.open('Tap the stars!', `<p class="center" id="cnt">0 stars</p><div class="arena" id="arena"></div>`);
    const box = g.$('#arena'), alive = g.alive(); let got = 0, made = 0, next = 0, last = performance.now(); const live = new Set(), total = 24, cols = ['#ffd84d', '#ff8fb0', '#7fdccf', '#ffb04d'];
    const spawn = () => { made++; const b = document.createElement('button'); b.setAttribute('aria-label', 'Star'); b.innerHTML = `<svg viewBox="-40 -40 80 80">${star(0, 0, 32, cols[made % 4])}${C(-10, -2, 3.5, '#3b2a3a')}${C(10, -2, 3.5, '#3b2a3a')}${L('M-6 7Q0 12 6 7', '#3b2a3a', 3)}</svg>`;
      const o = { b, x: Math.random() * (box.clientWidth - 70), y: -70, v: 75 + Math.random() * 65, w: Math.random() * 6 }; const hit = e => { e.preventDefault(); if (!live.has(o)) return; live.delete(o); b.remove(); got++; g.stat('caught'); g.sound('pop'); g.$('#cnt').textContent = got + (got === 1 ? ' star' : ' stars'); };
      b.addEventListener('pointerdown', hit); b.addEventListener('click', hit); box.append(b); live.add(o); };
    const tick = t => { if (!alive()) return; const dt = Math.min(.05, (t - last) / 1000); last = t; next -= dt; if (next <= 0 && made < total) { spawn(); next = .85; }
      live.forEach(o => { o.y += o.v * dt; o.b.style.transform = `translate(${o.x + Math.sin(o.y / 40 + o.w) * 12}px,${o.y}px)`; if (o.y > box.clientHeight) { live.delete(o); o.b.remove(); } });
      if (made >= total && !live.size) return g.done('You got ' + got + ' stars!', Math.max(3, Math.ceil(got / 2)), 'catch'); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  } },
  match: { name: 'Match Up', play(g) {
    const ids = shuffle(['cupcake', 'duck', 'teddy', 'shell', 'rocket', 'flower', 'gem', 'ball', 'crab', 'icecream', 'mushroom', 'planet', 'apple', 'kite']).slice(0, 6), deck = shuffle([...ids, ...ids]);
    g.open('Find the pairs', `<div class="cards">${deck.map((d, i) => `<button data-i="${i}" aria-label="Card ${i + 1}"></button>`).join('')}</div>`);
    const back = `<svg viewBox="-40 -40 80 80">${heart(0, 0, 18, '#fff')}</svg>`, bs = [...g.$('.cards').children]; let up = [], left = 6, lock = false; bs.forEach(b => b.innerHTML = back);
    g.$('.cards').addEventListener('click', async e => { const b = e.target.closest('button'); if (!b || lock || b.classList.contains('up')) return; const i = +b.dataset.i; b.classList.add('up'); b.innerHTML = g.pic(deck[i]); b.setAttribute('aria-label', deck[i]); g.sound('tap'); up.push(i); if (up.length < 2) return; lock = true; const [p, q] = up; up = [];
      if (deck[p] === deck[q]) { g.sound('good'); bs[p].classList.add('hit'); bs[q].classList.add('hit'); if (!--left) { g.stat('win:match'); await wait(700); return g.done('You found them all!', 10, 'match'); } }
      else { await wait(850); for (const k of [p, q]) { bs[k].classList.remove('up'); bs[k].innerHTML = back; bs[k].setAttribute('aria-label', 'Card ' + (k + 1)); } }
      lock = false; });
  } },
  cake: { name: 'Cupcake Shop', play(g) {
    const cup = ['#4cc9c0', '#ff6f91', '#4d9df2', '#9b78ee'], ice = ['#ffa8c8', '#fff1c7', '#8a5a40', '#a9ecd4'], top = [() => C(0, -112, 13, '#ff4f5f') + L('M0-122Q4-134 14-138', '#58bb5c', 4), () => star(0, -114, 15, '#ffd04d'), () => heart(0, -112, 14, '#ff4f7b'), () => flower(0, -112, 11, '#9b78ee')];
    const cake = o => (o[0] == null ? P('M-46-52H46L34 0H-34Z', '#eddde6') : P('M-46-52H46L34 0H-34Z', cup[o[0]]) + L('M-26-46l6 42M0-46v42M26-46l-6 42', '#fff', 4, 'opacity=".5"')) + (o[1] == null ? '' : P('M-56-52Q-62-82-36-84Q-32-108 0-108Q32-108 36-84Q62-82 56-52Z', ice[o[1]]) + L('M-40-66Q0-54 42-68M-24-86Q4-76 28-88', '#fff', 5, 'opacity=".5"')) + (o[2] == null ? '' : top[o[2]]());
    const svg = s => `<svg viewBox="-80 -145 160 152">${s}</svg>`, rnd = () => Math.random() * 4 | 0; let n = 0, want, mine; const pets = shuffle(Object.keys(HW.pets)).slice(0, 3);
    const draw = msg => { g.open('Cupcake Shop', `<p class="center" id="msg">${msg}</p><div class="cakes"><div><svg viewBox="-190 -190 330 200">${G('translate(-115 0) scale(.95)', HW.pet(pets[n]))}${G('translate(62 0) scale(1.15)', cake(want))}</svg>I want this one</div><div>${svg(cake(mine))}You made</div></div><div class="opts">${['Cup', 'Icing', 'Top'].map((t, r) => `<span>${t}</span>` + [0, 1, 2, 3].map(i => `<button data-r="${r}" data-i="${i}" aria-label="${t} ${i + 1}" class="${mine[r] === i ? 'on' : ''}" ${r < 2 ? `style="background:${(r ? ice : cup)[i]}"` : ''}>${r === 2 ? `<svg viewBox="-26 -140 52 52">${top[i]()}</svg>` : ''}</button>`).join('')).join('')}</div><p class="center" style="margin-top:14px"><button class="big sm" id="give" ${mine.includes(null) ? 'disabled' : ''}>Give it</button></p>`, true);
      g.$('.opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; mine[+b.dataset.r] = +b.dataset.i; g.sound('tap'); draw(msg); };
      g.$('#give').onclick = () => { if (want.every((w, i) => w === mine[i])) { g.sound('good'); g.stat('cake'); if (++n === 3) return g.done('Yum! Best cupcakes ever!', 12, 'cake'); fresh('Yum! Who is next?'); } else { g.sound('no'); draw('Look again. You can fix it!'); } }; };
    const fresh = m => { want = [rnd(), rnd(), rnd()]; mine = [null, null, null]; draw(m); }; fresh('Make a cupcake just like this!');
  } },
  word: { name: 'Word Magic', play(g) {
    const picks = shuffle(HW.words).slice(0, 4); let n = 0;
    const next = () => { const [w, p] = picks[n], pool = 'abcdefghiklmnoprstuw'.split('').filter(c => !w.includes(c)), ls = shuffle([...w, ...shuffle(pool).slice(0, w.length < 5 ? 2 : 1)]); let at = 0;
      g.open('Spell the word', `<div class="wordpic">${g.pic(p)}</div><div class="slots">${[...w].map(() => '<span></span>').join('')}</div><div class="tilesrow">${ls.map(c => `<button data-c="${c}">${c}</button>`).join('')}</div><p class="row center"><button class="big alt sm" id="hear">Hear it</button><button class="big alt sm" id="hint">Help me</button></p>`, true);
      const sp = [...g.$('.slots').children], row = g.$('.tilesrow'); g.$('#hear').onclick = () => g.say(w, true); g.$('#hint').onclick = () => { const b = [...row.children].find(x => x.dataset.c === w[at] && !x.classList.contains('used')); if (b) b.click(); };
      row.onclick = async e => { const b = e.target.closest('button'); if (!b || b.classList.contains('used') || at >= w.length) return; if (b.dataset.c !== w[at]) { b.classList.remove('no-no'); void b.offsetWidth; b.classList.add('no-no'); return g.sound('no'); }
        b.classList.add('used'); sp[at].textContent = w[at]; sp[at].className = 'full'; at++; g.sound('tap'); if (at < w.length) return; const alive = g.alive(); g.sound('good'); g.say(w); g.stat('word'); await wait(1100); if (!alive()) return; if (++n === picks.length) g.done('You are a word star!', 12, 'word'); else next(); }; };
    next();
  } },
};
}
