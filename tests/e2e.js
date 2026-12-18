// End-to-end check of every store page, button and form in real Chrome.
// Run: python3 -m http.server 8791 (in the project root), then: npm test
const { chromium } = require('playwright-core'), path = require('path'), fs = require('fs');
// headed and off-screen: headless Chrome has no GPU, and the 3D page needs WebGL
const launch = () => chromium.launch({ channel: 'chrome', headless: false, args: ['--window-position=4000,4000'] }), phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const B = (process.env.BASE || 'http://localhost:8791') + '/shop/', R = path.resolve(__dirname, '..');
fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
const out = [], ok = (n, c, d = '') => out.push((c ? 'PASS ' : 'FAIL ') + n + (d ? ' — ' + d : ''));
(async () => { const b = await launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(p.url().split('/').pop() + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(p.url().split('/').pop() + ': ' + m.text().slice(0, 160)); });
  const go = async (u) => { await p.goto(B + u); await p.waitForTimeout(500); }, shot = (n) => p.screenshot({ path: path.join(__dirname, 'shots', `${n}.png`) }), txt = (s) => p.textContent(s);
  const count = (s) => p.locator(s).count();
  // collection
  await go('collection.html'); ok('collection lists 24', await count('.tile') === 24);
  await p.click('[data-cat="football"]'); ok('football filter', await count('.tile') === 1 && p.url().includes('cat=football'), await count('.tile') + ' tiles');
  await p.click('[data-cat="kit-bag"]'); ok('made-to-order category panel', (await txt('.made')).includes('Enquire about kit bag')); await shot('made');
  await p.click('[data-cat=""]'); await p.click('[data-colour="Orange"]'); const or = await count('.tile'); ok('colour filter', or > 0 && or < 24, or + ' orange');
  await p.click('#clear'); await p.fill('#q', 'lime'); await p.press('#q', 'Enter'); await p.waitForTimeout(300); ok('search "lime"', await count('.tile') === 2, await count('.tile') + ' results');
  await p.fill('#q', 'zzz'); await p.press('#q', 'Enter'); await p.waitForTimeout(300); ok('search no results state', (await txt('.empty')).includes('No designs match'));
  await go('collection.html'); await p.selectOption('#sort', 'low'); ok('sort low first is cheapest', (await txt('.tile .price')).includes('799'));
  await p.click('[data-mode="team"]'); ok('team prices', (await txt('.tile .price')).includes('/pc'));
  await p.click('.tile .heart'); ok('wishlist count', await txt('#wishN') === '1'); await p.mouse.move(700, 500); await shot('collection');
  // product
  await go('product.html?code=003'); const st = await p.locator('#main').boundingBox();
  await p.mouse.move(st.x + st.width * 0.5, st.y + st.height * 0.3); await p.waitForTimeout(500);
  ok('magnifier lens shows', await p.evaluate(() => getComputedStyle(document.querySelector('#lens')).opacity === '1' && document.querySelector('#lens').style.backgroundImage.includes('/hd/f003')));
  await shot('lens'); ok('6 gallery thumbs', await count('.th') === 6);
  await p.click('[data-view="4"]'); ok('close-up view', await count('.closeup') === 1); await shot('closeup');
  await p.click('[data-view="1"]'); ok('back view', (await p.getAttribute('#main', 'src')).includes('b003'));
  await p.click('#full'); await p.waitForTimeout(300); ok('full-screen opens', await p.evaluate(() => document.querySelector('#box').open));
  await p.click('#boximg'); await p.waitForTimeout(350); ok('full-screen zoom', (await p.getAttribute('#boximg', 'style')).includes('scale(2)')); await shot('lightbox');
  await p.click('#next'); ok('full-screen next', (await p.getAttribute('#boximg', 'src')).includes('f003')); await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('full-screen closes', !(await p.evaluate(() => document.querySelector('#box').open)));
  for (let i = 0; i < 6; i++) { await p.click(`[data-tab="${i}"]`); if (!(await txt('.tabbody')).trim()) ok('tab ' + i + ' has content', false); } ok('six description tabs', await count('.tabs button') === 6);
  await p.click('[data-tab="0"]'); await p.locator('#details').scrollIntoViewIfNeeded(); await shot('tabs'); await p.click('[data-tab="5"]');
  await p.click('#rf button.btn'); ok('review empty error', (await txt('#rmsg')).includes('your name'));
  await p.click('[data-star="4"]'); await p.fill('#r-name', 'Test'); await p.fill('#r-text', 'Good fit'); await p.click('#rf button.btn'); ok('review posted', (await txt('.tabbody')).includes('Good fit') && (await txt('.tabbody')).includes('4.0'));
  await p.click('[data-size="L"]'); await p.fill('#nm', 'abhi'); await p.fill('#no', '7'); await p.click('[data-n="1"]'); await p.click('#add'); ok('add 2 to cart', await txt('#cartN') === '2');
  ok('name kept after redraw', await p.inputValue('#nm') === 'abhi');
  await p.click('[data-mode="team"]'); await p.click('#toQuote'); await p.waitForTimeout(500); ok('team design in quote basket', (await txt('#basket')).includes('36 pcs'));
  // quote
  await p.click('#qf button[type=submit]'); ok('quote empty error', (await txt('#qmsg')).includes('team or organisation'));
  await p.fill('#q-org', 'Test Club'); await p.fill('#q-name', 'Test Lead'); await p.fill('#q-email', 'lead@example.com'); await p.click('.pill:has-text("Socks")'); await p.click('#qf button[type=submit]'); await p.waitForTimeout(500);
  ok('quote sent page', p.url().includes('sent=Q-') && (await txt('h1')).includes('Request sent')); const qid = new URL(p.url()).searchParams.get('sent'); await shot('quotesent');
  await go('quote.html?product=Kit%20bag'); ok('enquiry preselects product', await p.getAttribute('.pill:has-text("Kit bag")', 'aria-pressed') === 'true');
  // cart → checkout → order
  await go('cart.html'); ok('cart total', (await txt('.row.total')).includes('1,798'));
  await go('product.html?code=019'); await p.click('#now'); await p.waitForTimeout(500); ok('buy now goes to checkout', p.url().includes('checkout.html'));
  await p.click('button[type=submit]'); ok('checkout empty error', (await txt('#err')).includes('full name'));
  await p.fill('#c-name', 'Test Buyer'); await p.fill('#c-tel', '9000000000'); await p.fill('#c-email', 'buyer@example.com'); await p.fill('#c-addr', '1 Test Road'); await p.fill('#c-city', 'Jaipur'); await p.fill('#c-pin', '302022'); await p.check('input[value=express]');
  ok('checkout total', (await txt('.row.total')).includes('2,896')); await p.click('button[type=submit]'); await p.waitForTimeout(500);
  const oid = new URL(p.url()).searchParams.get('id'); ok('order confirmed', (await txt('h1')).includes('Thank you, Test') && await txt('#cartN') === '0', oid);
  // desk changes status, customer page reflects
  await go('desk.html'); ok('desk lists quote', (await txt('.main')).includes('Test Club')); await p.selectOption(`#s-${qid}`, '1'); await p.click('[data-tab="orders"]'); await p.selectOption(`#s-${oid}`, '3'); await p.waitForTimeout(200);
  await p.click('#seed'); await p.waitForTimeout(200); await p.click('[data-tab="quotes"]'); await shot('desk'); ok('desk sample rows', (await txt('.main')).includes('Sample Cricket Academy'));
  await go('order.html?id=' + oid); ok('order shows Dispatched', (await p.locator('.track li.now').textContent()).includes('Dispatched') && await count('#cancel') === 0); await shot('order');
  await go('quote.html?sent=' + qid); ok('quote shows Quoted', (await p.locator('.track li.now').textContent()).includes('Quoted'));
  await go('order.html'); await p.fill('#oid', 'DN6-000000'); await p.click('#tf button'); ok('track unknown number error', (await txt('#tf')).includes('No order DN6-000000'));
  await p.fill('#oid', oid.toLowerCase()); await p.click('#tf button'); ok('track by number', (await txt('h1')).includes('Order status'));
  // cancel flow on a fresh order
  await go('product.html?code=001'); await p.click('#now'); await p.waitForTimeout(400); await p.fill('#c-name', 'A B'); await p.fill('#c-tel', '9'); await p.fill('#c-email', 'a@example.com'); await p.fill('#c-addr', 'x'); await p.fill('#c-city', 'y'); await p.fill('#c-pin', '1'); await p.click('button[type=submit]'); await p.waitForTimeout(400);
  await p.click('#cancel'); await p.click('#cancel'); ok('cancel order', (await txt('.msg.bad')).includes('cancelled'));
  // account
  await go('account.html'); await p.click('[data-tab="up"]'); await p.click('#af .btn'); ok('account empty error', (await txt('#amsg')).includes('full name'));
  await p.fill('#a-name', 'Test Buyer'); await p.fill('#a-email', 'buyer@example.com'); await p.fill('#a-pass', 'secret1'); await p.click('#af .btn'); ok('account created, lists orders and quotes', (await txt('h1')).includes('Hello, Test') && (await txt('.main')).includes(oid) && (await txt('.main')).includes('Test Club')); await shot('account');
  ok('password not stored', !(await p.evaluate(() => localStorage.getItem('dn6user'))).includes('secret1'));
  await p.fill('#d-city', 'Jaipur'); await p.click('#df .btn'); await go('checkout.html'); await go('product.html?code=002'); await p.click('#now'); await p.waitForTimeout(400); ok('checkout prefilled from account', await p.inputValue('#c-email') === 'buyer@example.com' && await p.inputValue('#c-city') === 'Jaipur');
  await go('account.html'); await p.click('#out'); ok('sign out', (await txt('h1')).includes('Sign in'));
  // other pages
  await go('wishlist.html'); ok('wishlist shows saved', await count('.tile') === 1); await p.click('.heart'); await p.waitForTimeout(200); ok('wishlist remove', (await txt('.empty')).includes('Nothing saved'));
  await go('size-guide.html'); await p.fill('#ch', '41'); await p.click('#fit'); ok('size finder', (await txt('#fitmsg')).includes('Your size is L')); await shot('size');
  await go('contact.html'); await p.click('#cf .btn'); ok('contact empty error', (await txt('#cmsg')).includes('Add your name')); await p.fill('#m-name', 'T'); await p.fill('#m-email', 't@example.com'); await p.fill('#m-text', 'Hello'); await p.click('#cf .btn'); ok('contact sent', (await txt('#cmsg')).includes('Message sent'));
  await go('desk.html'); await p.click('[data-tab="msgs"]'); ok('message reaches desk', (await txt('.main')).includes('Hello'));
  await go('about.html'); ok('about', (await txt('h1')).includes('Made in Jaipur')); await shot('about'); await go('help.html'); await p.click('summary'); ok('help opens answer', await count('details[open]') === 1);
  // every link on every page resolves
  const seen = new Set(), bad = [];
  for (const pg of ['../index.html', '../cinematic/index.html?q=2', '../motion/index.html', '../classic/index.html', 'collection.html', 'product.html?code=003', 'cart.html', 'checkout.html', 'order.html', 'quote.html', 'account.html', 'wishlist.html', 'size-guide.html', 'about.html', 'contact.html', 'help.html', 'desk.html']) {
    await go(pg); if (pg.includes('cinematic')) await p.waitForTimeout(4000);
    for (const h of await p.$$eval('a[href]', (a) => a.map((x) => x.href))) { if (seen.has(h) || !h.startsWith(new URL(B).origin)) continue; seen.add(h); const r = await p.request.get(h); if (!r.ok()) bad.push(h); else { const u = new URL(h); if (u.hash && u.pathname === new URL(p.url()).pathname && !(await p.$(`[id="${u.hash.slice(1)}"]`))) bad.push('missing anchor ' + h); } } }
  ok(`all ${seen.size} internal links resolve`, !bad.length, bad.join(', '));
  // home pages
  await go('../classic/index.html'); await p.click('#cats a:has-text("Football")'); await p.waitForTimeout(400); ok('classic category → filtered', p.url().includes('cat=football') && await count('.tile') === 1);
  await go('../classic/index.html'); await p.fill('#q', 'navy'); await p.press('#q', 'Enter'); await p.waitForTimeout(500); ok('classic search', p.url().includes('q=navy') && await count('.tile') > 3); await go('../classic/index.html'); await shot('classic');
  await go('../motion/index.html'); await p.click('button[data-mode="team"]'); ok('motion team switch', await p.evaluate(() => document.body.classList.contains('team')));
  await p.goto(B + '../cinematic/index.html?q=2'); await p.waitForTimeout(4500); await p.evaluate(() => document.querySelector('#quote').scrollIntoView()); await p.fill('#q-org', 'Film Club'); await p.fill('#q-name', 'F L'); await p.fill('#q-mail', 'f@example.com'); await p.click('#quote button[type=submit]'); await p.waitForTimeout(700); ok('3D page quote form → sent page', p.url().includes('quote.html?sent=') && (await txt('h1')).includes('Request sent'));
  // phone: overflow + menu on every page
  const q = await (await b.newContext(phone)).newPage(); q.on('pageerror', (e) => errs.push('phone: ' + e.message)); const wide = [];
  for (const pg of ['collection.html', 'product.html?code=019', 'cart.html', 'checkout.html', 'order.html', 'quote.html', 'account.html', 'wishlist.html', 'size-guide.html', 'about.html', 'contact.html', 'help.html', 'desk.html', '../classic/index.html', '../motion/index.html', '../index.html']) { await q.goto(B + pg); await q.waitForTimeout(350); const w = await q.evaluate(() => document.documentElement.scrollWidth); if (w > 390) wide.push(pg + ' ' + w); }
  ok('no sideways scroll at 390 on 16 pages', !wide.length, wide.join(', '));
  await q.goto(B + 'product.html?code=019'); await q.waitForTimeout(400); await q.click('.burger'); await q.waitForTimeout(200); ok('phone menu opens', await q.locator('#nav a').first().isVisible()); await q.screenshot({ path: path.join(__dirname, 'shots', 'm-menu.png') }); await q.click('.burger'); await q.screenshot({ path: path.join(__dirname, 'shots', 'm-product.png') });
  await q.goto(B + 'collection.html'); await q.waitForTimeout(400); await q.screenshot({ path: path.join(__dirname, 'shots', 'm-collection.png') });
  // opened straight from disk (no server)
  const f = await ctx.newPage(); const fe = []; f.on('pageerror', (e) => fe.push(e.message)); await f.goto('file://' + encodeURI(R) + '/shop/collection.html'); await f.waitForTimeout(600); ok('store works when opened as a file', await f.locator('.tile').count() === 24 && !fe.length, fe.join(';'));
  console.log(out.join('\n')); console.log('\n' + out.filter((x) => x.startsWith('PASS')).length + ' passed, ' + out.filter((x) => x.startsWith('FAIL')).length + ' failed'); console.log('errors', JSON.stringify([...new Set(errs)])); await b.close(); if (errs.length || out.some((x) => x.startsWith('FAIL'))) process.exit(1); })().catch((e) => { console.log(out.join('\n')); console.error('STOPPED:', e.message.slice(0, 400)); process.exit(1); });
