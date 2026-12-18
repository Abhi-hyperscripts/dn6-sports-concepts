// Collection (categories, search, colour and price filters), wishlist and size guide.
import { CATALOG, CATS, SIZES, COLLARS, SWATCH, cat, catsOf, coloursOf, getWish } from '../catalog.js';
import { $, esc, params, app, tile, empty } from './ui.js';

export function collection() {
  const st = { mode: params.get('mode') === 'team' ? 'team' : 'retail', sort: 'code', cat: cat(params.get('cat')) ? params.get('cat') : '', q: (params.get('q') || '').trim(), colour: '', price: '' };
  const COLOURS = [...new Set(CATALOG.flatMap(coloursOf))].sort();
  const url = () => { const u = new URLSearchParams(); if (st.cat) u.set('cat', st.cat); if (st.q) u.set('q', st.q); if (st.mode === 'team') u.set('mode', 'team'); history.replaceState(null, '', 'collection.html' + (u.size ? '?' + u : '')); };
  function draw() {
    const c = cat(st.cat), made = c && c[2] === 'order', ql = st.q.toLowerCase();
    let list = CATALOG.filter((p) => (!st.cat || made || catsOf(p).includes(st.cat)) && (!ql || (p[1] + ' code-' + p[0] + ' ' + p[0]).toLowerCase().includes(ql)) && (!st.colour || coloursOf(p).includes(st.colour)) && (!st.price || (st.price === 'low' ? p[2] < 900 : p[2] >= 900)));
    list.sort((a, b) => st.sort === 'low' ? a[2] - b[2] : st.sort === 'high' ? b[2] - a[2] : a[0].localeCompare(b[0]));
    const title = st.q ? `Results for “${esc(st.q)}”` : c ? c[1] : 'Jersey collection 2026', any = st.cat || st.q || st.colour || st.price;
    document.title = `${st.q ? 'Search' : c ? c[1] : 'Jersey collection 2026'} · DN6 Sports`;
    app.innerHTML = `<div class="wrap">
      <div class="crumb mono"><a href="collection.html">Shop</a> / ${c ? esc(c[1]) : 'Jersey collection 2026'}</div>
      <div class="title"><h1 class="disp">${title}</h1><p>${st.mode === 'team' ? 'Price per piece at 25 or more. Lower at 50 and 100.' : 'Retail price per jersey, with your name and number.'}</p></div>
      <div class="shop">
        <aside class="filters" aria-label="Filters">
          <div><div class="lab">Category</div><div class="flist"><button data-cat="" aria-pressed="${!st.cat}">All designs <span>${CATALOG.length}</span></button>${CATS.map((k) => `<button data-cat="${k[0]}" aria-pressed="${st.cat === k[0]}">${esc(k[1])} <span>${k[2] === 'stock' ? CATALOG.filter((p) => catsOf(p).includes(k[0])).length : 'To order'}</span></button>`).join('')}</div></div>
          <div><div class="lab">Colour</div><div class="sw">${COLOURS.map((k) => `<button data-colour="${k}" aria-pressed="${st.colour === k}" aria-label="${k}" title="${k}" style="background:${SWATCH[k] || '#888'}"></button>`).join('')}</div></div>
          <div><div class="lab">Price</div><div class="flist"><button data-price="" aria-pressed="${!st.price}">Any price</button><button data-price="low" aria-pressed="${st.price === 'low'}">Under ₹900</button><button data-price="high" aria-pressed="${st.price === 'high'}">₹900 and above</button></div></div>
        </aside>
        <div style="min-width:0">
          ${made ? `<div class="made"><img src="../assets/img/kit.webp" alt="DN6 teamwear kit"><div><div class="mono" style="color:var(--gold)">Made to order</div><h2 class="disp">${esc(c[1])}</h2>
            <p>DN6 makes ${esc(c[1].toLowerCase())} to order in your team's colours, with your crest and sponsors. Tell the team the quantity and they reply with a design and a price.</p>
            <a class="btn gold" href="quote.html?product=${encodeURIComponent(c[1])}">Enquire about ${esc(c[1].toLowerCase())}</a></div></div><h2 class="disp" style="font-size:40px;margin:36px 0 18px">Match jerseys to go with it</h2>` : ''}
          <div class="tools"><div class="mode" role="group" aria-label="Shopping mode"><button data-mode="retail" aria-pressed="${st.mode === 'retail'}">Buy one</button><button data-mode="team" aria-pressed="${st.mode === 'team'}">Team pricing</button></div>
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><span class="note" aria-live="polite">${list.length} design${list.length === 1 ? '' : 's'}</span>${any ? '<button class="u linkbtn" id="clear">Clear filters</button>' : ''}
              <label for="sort" class="sr">Sort</label><select id="sort" style="width:auto">${[['code', 'Sort: design code'], ['low', 'Price, low to high'], ['high', 'Price, high to low']].map((o) => `<option value="${o[0]}"${o[0] === st.sort ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div></div>
          ${list.length ? `<div class="grid">${list.map((p) => tile(p, st.mode)).join('')}</div>` : empty('No designs match', 'Try a different colour or clear the filters. You can search by colour or design code, for example “navy” or “019”.', 'collection.html', 'See all designs')}
        </div></div></div>`;
    url();
  }
  app.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.dataset.wish) return; const d = b.dataset;
    if ('cat' in d) { st.cat = d.cat; st.q = ''; const q = $('#q'); if (q) q.value = ''; } else if ('colour' in d) st.colour = st.colour === d.colour ? '' : d.colour; else if ('price' in d) st.price = d.price; else if (d.mode) st.mode = d.mode;
    else if (b.id === 'clear') { st.cat = st.q = st.colour = st.price = ''; const q = $('#q'); if (q) q.value = ''; } else return;
    draw(); });
  app.addEventListener('change', (e) => { if (e.target.id === 'sort') { st.sort = e.target.value; draw(); } });
  // searching from the header while already on this page filters in place
  $('.find')?.addEventListener('submit', (e) => { e.preventDefault(); st.q = $('#q').value.trim(); st.cat = ''; draw(); });
  draw();
}

export function wishlist() {
  const draw = () => { const w = getWish().map((c) => CATALOG.find((p) => p[0] === c)).filter(Boolean);
    app.innerHTML = `<div class="wrap"><div class="title"><h1 class="disp">Wishlist</h1><p>${w.length ? `${w.length} saved design${w.length === 1 ? '' : 's'}. Tap the heart to remove one.` : ''}</p></div>
      ${w.length ? `<div class="grid">${w.map((p) => tile(p)).join('')}</div>` : empty('Nothing saved yet', 'Tap the heart on any jersey to keep it here.', 'collection.html', 'Browse the collection')}</div>`; };
  document.addEventListener('wish', draw); draw();
}

export function sizeGuide() {
  app.innerHTML = `<div class="wrap"><div class="crumb mono">Help / Size guide</div><div class="title"><h1 class="disp">Size guide</h1><p>Ten sizes, juniors to seniors, so one order covers the whole squad.</p></div>
    <div class="cols"><div class="main">
      <div class="card pad"><h2 class="disp h3">Jerseys and tops</h2><div class="scroll"><table class="tbl"><thead><tr><th>Size</th><th>Chest (A), in</th><th>Length (B), in</th><th>Chest, cm</th><th>Length, cm</th></tr></thead>
        <tbody>${SIZES.map((s) => `<tr><th>${s[0]}</th><td>${s[1]}</td><td>${s[2]}</td><td>${Math.round(s[1] * 2.54)}</td><td>${Math.round(s[2] * 2.54)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="card pad"><h2 class="disp h3">Find your size</h2><p style="margin:0 0 14px;color:var(--mute)">Enter your chest measurement and we suggest a size.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end"><div style="flex:1 1 180px"><label for="ch">Chest, in inches</label><input id="ch" type="number" min="24" max="56" placeholder="40"></div><button class="btn navy" id="fit">Suggest a size</button></div>
        <div id="fitmsg" role="status" style="margin-top:14px"></div></div>
      <div class="card pad"><h2 class="disp h3">Collar options</h2><div class="pills">${COLLARS.map((c) => `<span class="pill static">${c}</span>`).join('')}</div></div>
    </div>
    <aside class="side"><h2 class="disp h3">How to measure</h2><ol style="margin:0;padding-left:20px;color:var(--mute);display:flex;flex-direction:column;gap:10px"><li><b style="color:var(--text)">Chest (A).</b> Lay a jersey that fits you flat. Measure armpit to armpit and double it.</li><li><b style="color:var(--text)">Length (B).</b> Measure from the highest point of the shoulder straight down to the hem.</li><li>Between two sizes? Take the larger one for a relaxed fit.</li></ol>
      <a class="btn gold wide" href="collection.html">Shop the collection</a><a class="btn ghost wide" href="quote.html">Sizing a whole team? Ask the desk</a></aside></div></div>`;
  const go = () => { const v = +$('#ch').value, m = $('#fitmsg');
    if (!v) { m.innerHTML = '<div class="msg bad">Enter your chest measurement in inches, for example 40.</div>'; return; }
    const s = SIZES.find((x) => x[1] >= v);
    m.innerHTML = s ? `<div class="msg ok">Your size is ${s[0]}: chest ${s[1]} in, length ${s[2]} in.</div>` : '<div class="msg bad">That is larger than XXXL (48 in). Ask the team desk for a custom size.</div>'; };
  $('#fit').addEventListener('click', go); $('#ch').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}
