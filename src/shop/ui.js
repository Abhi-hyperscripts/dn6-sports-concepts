// Shared chrome for the store pages: header (search, account, wishlist, cart, mobile menu), footer, helpers.
import { cartCount, getWish, getUser, toggleWish } from '../catalog.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const params = new URLSearchParams(location.search);
// the design the visitor came from, so "Home" goes back to the same option
export const home = () => { try { return sessionStorage.getItem('dn6home') || '../index.html'; } catch (e) { return '../index.html'; } };
export const img = (side, code) => `../assets/img/${side}${code}.webp`;
export const page = document.body.dataset.page;
export const app = $('#app');

const I = (d) => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICON = {
  cart: I('<path d="M6 7h13l-1.5 9h-10z"/><path d="M6 7 5 3H2"/><circle cx="9" cy="20" r="1.3"/><circle cx="16" cy="20" r="1.3"/>'),
  heart: I('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>'),
  user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
  search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>'),
  menu: I('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  zoom: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500M11 8v6M8 11h6"/>'),
};

export function chrome() {
  const link = (href, label, key) => `<a href="${href}"${key === page ? ' aria-current="page"' : ''}>${label}</a>`;
  const u = getUser();
  $('#hdr').outerHTML = `<header class="hdr"><div class="wrap">
    <a class="brand" href="${home()}" aria-label="DN6 Sports, home"><i><img src="../assets/img/logo.png" alt=""></i><b>Sports</b></a>
    <nav id="nav" aria-label="Main">${link(home(), 'Home', 'home')}${link('collection.html', 'Collection', 'collection')}${link('quote.html', 'Team desk', 'quote')}${link('size-guide.html', 'Size guide', 'size-guide')}${link('about.html', 'About', 'about')}${link('contact.html', 'Contact', 'contact')}</nav>
    <form class="find" role="search" action="collection.html"><label class="sr" for="q">Search designs</label><input id="q" name="q" type="search" placeholder="Search colour or code" value="${esc(page === 'collection' ? params.get('q') || '' : '')}"><button aria-label="Search">${ICON.search}</button></form>
    <div class="acts">
      <a class="ico" href="account.html" aria-label="${u ? 'Your account' : 'Sign in'}">${ICON.user}</a>
      <a class="ico" href="wishlist.html" aria-label="Wishlist">${ICON.heart}<b id="wishN" hidden>0</b></a>
      <a class="ico" href="cart.html" aria-label="Cart">${ICON.cart}<b id="cartN">0</b></a>
      <a class="btn gold sm" href="quote.html">Request a quote</a>
      <button class="ico burger" aria-label="Menu" aria-expanded="false" aria-controls="nav">${ICON.menu}</button>
    </div></div></header>`;
  $('#ftr').outerHTML = `<footer class="ftr"><div class="wrap">
    <div style="flex:1 1 260px"><div class="disp" style="font-size:clamp(52px,6vw,84px);color:#fff">DN6 Sports</div><div class="mono" style="color:var(--gold);margin-top:12px">Rise above all</div></div>
    <div class="col"><b>Shop</b><a href="collection.html">Jersey collection 2026</a><a href="size-guide.html">Size guide</a><a href="wishlist.html">Wishlist</a><a href="cart.html">Cart</a><a href="order.html">Track an order</a></div>
    <div class="col"><b>Team desk</b><a href="quote.html">Request a quote</a><a href="collection.html?mode=team">Team pricing</a><a href="desk.html">Sales desk (staff demo)</a></div>
    <div class="col"><b>DN6</b><a href="about.html">About</a><a href="contact.html">Contact</a><a href="help.html">Help</a><a href="account.html">Your account</a></div>
    <address class="col"><b>Visit or write</b><span>H-632, 3rd Floor, Rachna Industries, Sitapura, Jaipur 302022</span><a href="mailto:dn6sports@gmail.com">dn6sports@gmail.com</a><span>Instagram @dn6sports</span></address>
    <div class="concept">Design concept for DN6 Sports. Prices, order numbers and payment steps are placeholders; nothing here is charged or sent.</div></div></footer><div id="toast" role="status"></div>`;
  $('.burger').addEventListener('click', (e) => { const open = $('.hdr').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(open)); });
  sync();
  // one handler for every wishlist heart on any page
  document.addEventListener('click', (e) => { const h = e.target.closest('[data-wish]'); if (!h) return; e.preventDefault();
    const on = toggleWish(h.dataset.wish); $$(`[data-wish="${h.dataset.wish}"]`).forEach((b) => b.setAttribute('aria-pressed', String(on)));
    sync(); toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist'); document.dispatchEvent(new CustomEvent('wish')); });
}
export function sync() {
  const n = $('#cartN'); if (n) n.textContent = cartCount();
  const w = $('#wishN'); if (w) { const c = getWish().length; w.textContent = c; w.hidden = !c; }
}
let tt;
export function toast(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }

export const tile = (c, mode) => { const href = `product.html?code=${c[0]}${mode === 'team' ? '&mode=team' : ''}`;
  return `<article class="tile">
  <button class="heart" data-wish="${c[0]}" aria-pressed="${getWish().includes(c[0])}" aria-label="Save ${esc(c[1])} to wishlist">${ICON.heart}</button>
  <a class="pan" href="${href}" tabindex="-1" aria-hidden="true"><span class="num">${c[0]}</span><span class="flip"><img loading="lazy" src="${img('f', c[0])}" alt=""><img class="bk" loading="lazy" src="${img('b', c[0])}" alt=""></span></a>
  <a class="meta" href="${href}"><span><small>CODE-${c[0]}</small><strong>${esc(c[1])}</strong></span><span class="price">${mode === 'team' ? `₹${c[3]}<span> /pc at 25+</span>` : `₹${c[2]}`}</span></a></article>`; };
export const empty = (h, p, href, cta) => `<div class="empty"><h2 class="disp">${h}</h2><p style="color:var(--mute);margin:0 0 22px">${p}</p><a class="btn navy" href="${href}">${cta}</a></div>`;
export const steps = (list, at, cancelled) => `<ol class="track">${list.map((s, i) => `<li class="${cancelled ? '' : i < at ? 'done' : i === at ? 'now' : ''}">${s[0]}<small>${s[1]}</small></li>`).join('')}</ol>`;
export const field = (id, label, attrs = '', val = '') => `<div><label for="${id}">${label}</label><input id="${id}" name="${id.replace(/^[a-z]-/, '')}" value="${esc(val)}" ${attrs}></div>`;
// first required field that is empty or invalid, or undefined
export const firstBad = (f, names) => names.find((k) => !f[k].value.trim() || !f[k].checkValidity());
