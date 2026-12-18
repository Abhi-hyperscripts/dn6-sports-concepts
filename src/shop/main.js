// One bundle for every store page and the 2D home pages; the page is chosen by <body data-page>.
import { page, chrome } from './ui.js';
import { collection, wishlist, sizeGuide } from './browse.js';
import { product } from './product.js';
import { cart, checkout, order, quote } from './buy.js';
import { account, about, contact, help, desk, homePage } from './more.js';

const PAGES = { collection, product, wishlist, 'size-guide': sizeGuide, cart, checkout, order, quote, account, about, contact, help, desk };
if (page === 'home') homePage(); else if (PAGES[page]) { chrome(); PAGES[page](); }
