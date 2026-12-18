// Page glue: scene picking, scrubbed copy hand-offs, sheet rise, shop grid, retail/team mode, quote form.
import { createScene } from './scene.js';
import { CATALOG, addToCart, cartCount, getQuotes, setQuotes, newId, today } from './catalog.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const html = document.documentElement, clamp = (x) => Math.min(1, Math.max(0, x)), ease = (t) => t * t * (3 - 2 * t);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- catalogue (codes and artwork from DN6's 2026 catalogue; prices are placeholders) ----------

let shown = 8; sessionStorage.setItem('dn6home', '../cinematic/index.html');
function renderGrid() {
  $('#grid').innerHTML = CATALOG.slice(0, shown).map(([c, n, r, t]) => `
    <article class="card">
      <button class="pan" aria-label="Turn jersey ${c} around"><span class="num" aria-hidden="true">${c}</span><span class="flip"><img loading="lazy" src="../assets/img/f${c}.webp" alt="Jersey code ${c}, ${n}, front"><img class="bk" loading="lazy" src="../assets/img/b${c}.webp" alt="Jersey code ${c}, back"></span></button>
      <div class="meta"><div><small>CODE-${c}</small><strong><a href="../shop/product.html?code=${c}">${n}</a></strong></div><div class="price r">₹${r}</div><div class="price t">₹${t}<span> /pc</span></div></div>
      <button class="add r" data-add="${c}">Add to cart</button><a class="add t btn" style="min-height:46px" href="../shop/product.html?code=${c}&mode=team">Team pricing</a>
    </article>`).join('');
  $('#more').hidden = shown >= CATALOG.length;
}
renderGrid(); $('#cartN').textContent = cartCount();
$('#more').addEventListener('click', () => { shown = CATALOG.length; renderGrid(); });
$('#grid').addEventListener('click', (e) => {
  const a = e.target.closest('[data-add]'); if (a) { addToCart({ code: a.dataset.add, size: 'M', qty: 1 }); $('#cartN').textContent = cartCount(); a.textContent = 'Added to cart'; }
  const q = e.target.closest('[data-quote]'); if (q) { const n = $('#q-note'); n.value = (n.value ? n.value + '\n' : '') + 'Design: CODE-' + q.dataset.quote; }
});
const setMode = (m) => { document.body.classList.toggle('team', m === 'team'); document.body.classList.toggle('retail', m !== 'team'); $$('.mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); };
document.addEventListener('click', (e) => { const m = e.target.closest('[data-mode]'); if (m) setMode(m.dataset.mode); });
setMode('retail');

$('#chips').innerHTML = ['Match kit', 'Training kit', 'Travel polo', 'Tracksuit / Hoodie', 'Jumper & jacket', 'Bottoms', 'Kit bag', 'Caps and accessories', 'Socks'].map((c) => `<button type="button" aria-pressed="false">${c}</button>`).join('');
$('#chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
$('#quote').addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target, s = $('#sent');
  const bad = ['org', 'name', 'email'].find((k) => !f[k].value.trim() || (k === 'email' && !f[k].checkValidity()));
  s.hidden = false;
  if (bad) { s.style.background = '#fdecec'; s.style.color = '#7f1d1d'; s.textContent = bad === 'email' ? 'Enter a valid email address so the team can reply.' : 'Add your ' + (bad === 'org' ? 'team or organisation' : 'name') + ' so the team knows who to quote.'; f[bad].focus(); return; }
  const q = { id: newId('Q'), date: today(), org: f.org.value.trim(), name: f.name.value.trim(), email: f.email.value.trim(), tel: f.tel.value.trim(), country: f.country.value.trim(), sport: 'Not stated', products: $$('#chips [aria-pressed="true"]').map((b) => b.textContent), qty: f.qty.value, need: '', file: '', note: f.note.value.trim(), designs: [], step: 0 };
  setQuotes([q, ...getQuotes()]); location.href = '../shop/quote.html?sent=' + q.id;
});

const tick = () => { $('#clock').textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' }); }; tick(); setInterval(tick, 1000);

// ---------- film ----------
const scenes = $$('[data-scene]'), sheet = $('#sheet'), heroIn = $('.hero-in');
let stage = null, current = null;
function handOff(el, p, pinned) {
  const a = pinned ? 0.06 : 0.12, b = pinned ? 0.86 : 0.7;
  const inn = ease(clamp((p - a) / 0.2)), out = ease(clamp((p - b) / 0.14)), o = inn * (1 - out);
  el.style.opacity = o.toFixed(3); el.style.transform = `translate3d(0,${((1 - inn) * 70 - out * 80).toFixed(1)}px,0) scale(${(0.97 + 0.03 * inn).toFixed(4)})`;
  el.style.filter = o > 0.98 || reduce ? 'none' : `blur(${((1 - inn) * 10 + out * 8).toFixed(1)}px)`;
}
function onScroll() {
  const H = innerHeight; let best = null, bestV = 0;
  for (const s of scenes) {
    const r = s.getBoundingClientRect(), v = Math.max(0, Math.min(H, r.bottom) - Math.max(0, r.top)); if (v > bestV) { bestV = v; best = s; }
    const copy = s.querySelector('.copy'); if (copy && r.bottom > -H && r.top < 2 * H) handOff(copy, (H - r.top) / (H + r.height), s.dataset.scene === 'parade');
  }
  const hp = clamp(scrollY / (H * 0.55)); heroIn.style.opacity = (1 - hp).toFixed(3); heroIn.style.transform = `translate3d(0,${(-hp * 60).toFixed(1)}px,0)`; heroIn.style.filter = hp > 0.02 && !reduce ? `blur(${(hp * 8).toFixed(1)}px)` : 'none'; heroIn.style.pointerEvents = hp > 0.6 ? 'none' : '';
  const st = sheet.getBoundingClientRect().top, rise = clamp(1 - st / H);
  html.classList.toggle('on-sheet', st < 80);
  if (st > 0) { const k = 0.94 + 0.06 * ease(rise); sheet.style.transform = `scale(${k.toFixed(4)})`; sheet.style.borderRadius = `${(28 * (1 - rise * 0.6)).toFixed(0)}px ${(28 * (1 - rise * 0.6)).toFixed(0)}px 0 0`; } else { sheet.style.transform = 'none'; }
  if (!stage) return;
  stage.setDip(rise * 0.7); stage.setActive(st > 0);
  if (!best || bestV < H * 0.35) return;
  const r = best.getBoundingClientRect(), key = best.dataset.scene, sd = best.dataset.side;
  stage.setSide(sd === 'right' ? -1 : sd === 'left' ? 1 : 0);
  stage.setShot(key, key === 'hero' ? -r.top / (r.height * 0.85) : (H - r.top) / (H + r.height));
  current = key;
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

// the page never waits for the 3D: UI reveals on a timer, the canvas fades in on its first frame
const reveal = () => html.classList.remove('intro'); setTimeout(reveal, 1700);
const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
fonts.then(() => createScene($('#stage'), {
  designs: CATALOG.slice(0, 12).map((c) => c[0]),
  onFirstFrame: () => html.classList.add('gl-on'), onReady: reveal,
})).then((s) => { stage = s; onScroll(); if (new URLSearchParams(location.search).has('debug')) console.log('tier', s.tier); })
  .catch((e) => { console.error(e); reveal(); });
