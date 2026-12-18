// Shared chrome for the shop pages: header with live cart count, footer, and small helpers.
import { cartCount } from './catalog.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const params = new URLSearchParams(location.search);
// the design the visitor came from, so "Home" goes back to the same option
export const home = () => sessionStorage.getItem('dn6home') || '../index.html';
export const img = (side, code) => `../assets/img/${side}${code}.webp`;

export function chrome(current) {
  const link = (href, label, key) => `<a href="${href}"${key === current ? ' aria-current="page"' : ''}>${label}</a>`;
  $('#hdr').outerHTML = `<header class="hdr"><div class="wrap">
    <a class="brand" href="${home()}" aria-label="DN6 Sports, home"><i><img src="../assets/img/logo.png" alt=""></i><b>Sports</b></a>
    <nav aria-label="Main">${link(home(), 'Home', 'home')}${link('collection.html', 'Collection', 'collection')}${link('quote.html', 'Team desk', 'quote')}${link('order.html', 'Track order', 'order')}</nav>
    <div class="acts"><a class="cart" href="cart.html" aria-label="Cart"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h13l-1.5 9h-10z"/><path d="M6 7 5 3H2"/><circle cx="9" cy="20" r="1.3"/><circle cx="16" cy="20" r="1.3"/></svg><b id="cartN">0</b></a>
    <a class="btn gold sm" href="quote.html">Request a quote</a></div></div></header>`;
  $('#ftr').outerHTML = `<footer class="ftr"><div class="wrap">
    <div style="flex:1 1 300px"><div class="disp" style="font-size:clamp(56px,7vw,96px);color:#fff">DN6 Sports</div><div class="mono" style="color:var(--gold);margin-top:12px">Rise above all</div></div>
    <div class="col"><b>Shop</b><a href="collection.html">Jersey collection 2026</a><a href="cart.html">Cart</a><a href="order.html">Track an order</a></div>
    <div class="col"><b>Team desk</b><a href="quote.html">Request a quote</a><a href="collection.html?mode=team">Team pricing</a></div>
    <address class="col"><b>Visit or write</b><span>H-632, 3rd Floor, Rachna Industries, Sitapura, Jaipur 302022</span><a href="mailto:dn6sports@gmail.com">dn6sports@gmail.com</a><span>Instagram @dn6sports</span></address>
    <div class="concept">Design concept for DN6 Sports. Prices, order numbers and payment steps are placeholders; nothing here is charged or sent.</div></div></footer>`;
  syncCart();
}
export const syncCart = () => { const n = $('#cartN'); if (n) n.textContent = cartCount(); };
export const tile = (c, mode) => `<a class="tile" href="product.html?code=${c[0]}${mode === 'team' ? '&mode=team' : ''}">
  <span class="pan"><span class="num" aria-hidden="true">${c[0]}</span><span class="flip"><img loading="lazy" src="${img('f', c[0])}" alt="Jersey code ${c[0]}, ${esc(c[1])}"><img class="bk" loading="lazy" src="${img('b', c[0])}" alt=""></span></span>
  <span class="meta"><span><small>CODE-${c[0]}</small><strong>${esc(c[1])}</strong></span><span class="price">${mode === 'team' ? `₹${c[3]}<span> /pc at 25+</span>` : `₹${c[2]}`}</span></span></a>`;
