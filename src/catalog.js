// DN6 catalogue data and the browser-side cart, shared by every design and every shop page.
// Codes and artwork come from DN6's 2026 catalogue. Prices are placeholders: [code, name, retail, team price at 25+].
export const CATALOG = [
  ['019', 'Navy / Red polo', 949, 579], ['003', 'Orange / Navy polo', 899, 549], ['001', 'Sky / Yellow polo', 899, 549], ['011', 'Red / Black polo', 949, 579],
  ['002', 'Teal / Black polo', 899, 549], ['004', 'Yellow / Violet polo', 899, 549], ['009', 'Black / Orange polo', 949, 579], ['021', 'Red / Black V-neck', 799, 499],
  ['005', 'Blue / Black polo', 899, 549], ['006', 'Navy / Orange polo', 899, 549], ['012', 'Midnight / Lime polo', 949, 579], ['010', 'Black / Sky polo', 899, 549],
  ['007', 'Charcoal / Orange polo', 949, 579], ['023', 'Yellow / Navy polo', 899, 549], ['008', 'Navy / Lime polo', 949, 579], ['013', 'Charcoal / Yellow polo', 949, 579],
  ['014', 'Navy / Red streak polo', 949, 579], ['015', 'White / Sky polo', 899, 549], ['016', 'Yellow / Navy fade polo', 899, 549], ['017', 'Navy / Gold polo', 899, 549],
  ['018', 'Blue / Gold polo', 949, 579], ['020', 'Royal / Red polo', 899, 549], ['022', 'Orange / Navy fade polo', 899, 549], ['024', 'Sky / Navy polo', 899, 549],
];
// Size chart from the catalogue: [size, chest in inches, length in inches]
export const SIZES = [['XXXXS', 30, 23], ['XXXS', 32, 24], ['XXS', 34, 25], ['XS', 36, 26], ['S', 38, 27], ['M', 40, 28], ['L', 42, 29], ['XL', 44, 30], ['XXL', 46, 31], ['XXXL', 48, 32]];
export const find = (code) => CATALOG.find((c) => c[0] === code) || CATALOG[0];
// team price per piece for a quantity, from the 25+ price
export const TIERS = [[10, 100, '10–24'], [25, 0, '25–49'], [50, -50, '50–99'], [100, -100, '100+']];
export const teamPrice = (code, qty) => { const p = find(code); let d = null; for (const t of TIERS) if (qty >= t[0]) d = t[1]; return d === null ? p[2] : p[3] + d; };
export const money = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

// 16 categories from the catalogue: [id, name, 'stock' = designs shown in the store | 'order' = made to order through the team desk]
export const CATS = [
  ['match-kit', 'Match kit', 'stock'], ['cricket', 'Cricket collection', 'stock'], ['football', 'Football collection', 'stock'], ['basketball', 'Basketball collection', 'order'],
  ['training-kit', 'Training kit', 'order'], ['travel-polo', 'Travel polo', 'order'], ['training-bottoms', 'Training bottoms', 'order'], ['match-lower', 'Match lower', 'order'],
  ['tracksuit', 'Tracksuit / Hoodie', 'order'], ['jumper', 'Jumper & jacket', 'order'], ['women', 'Women teamwear', 'order'], ['kit-bag', 'Kit bag', 'order'],
  ['backpack', 'Backpack', 'order'], ['shoe-bag', 'Shoe bag', 'order'], ['accessories', 'Team accessories', 'order'], ['socks', 'Socks', 'order'],
];
export const cat = (id) => CATS.find((c) => c[0] === id);
export const catsOf = (c) => ['match-kit', /V-neck/.test(c[1]) ? 'football' : 'cricket'];
export const coloursOf = (c) => { const [a, b] = c[1].split(' / '); return [a, b.split(' ')[0]]; };
export const SWATCH = { Navy: '#0a1f8f', Red: '#d81f26', Orange: '#f26a1b', Sky: '#3aa7e8', Yellow: '#f5c518', Black: '#15161c', Teal: '#19b5b0', Violet: '#5b2bd6', Blue: '#1b4fd6', Midnight: '#0b1030', Lime: '#a4d21f', Charcoal: '#3a3d46', White: '#ffffff', Gold: '#d9a521', Royal: '#2140c9' };
export const COLLARS = ['Polo collar', 'Polo collar with buttons', 'Mandarin collar', 'Round neck', 'V-neck'];
export const ORDER_STEPS = [['Order placed', 'We have your order'], ['Printing', 'Name and number go on'], ['Quality check', 'Every piece inspected'], ['Dispatched', 'Tracking link sent'], ['Delivered', 'At your door']];
export const QUOTE_STEPS = [['Received', 'With the sales desk'], ['Quoted', 'Price and mockup sent'], ['Approved', 'Names and sizes shared'], ['In production', 'Being made in Jaipur'], ['Dispatched', 'On its way']];

// Everything below is kept in the browser only (localStorage). The live site replaces it with the server.
export const load = (k, d = []) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: lasts for the page only */ } };
const read = (k) => load(k), write = save;
export const getCart = () => read('dn6cart');
export const setCart = (c) => write('dn6cart', c);
export const cartCount = () => getCart().reduce((a, l) => a + l.qty, 0);
export function addToCart(line) {
  const c = getCart(), same = c.find((l) => l.code === line.code && l.size === line.size && (l.name || '') === (line.name || '') && (l.number || '') === (line.number || '') && (l.collar || '') === (line.collar || ''));
  if (same) same.qty += line.qty; else c.push(line); setCart(c);
}
export const getQuote = () => read('dn6quote');
export const setQuote = (q) => write('dn6quote', q);
export const getWish = () => read('dn6wish');
export const toggleWish = (code) => { const w = getWish(), i = w.indexOf(code); if (i < 0) w.push(code); else w.splice(i, 1); write('dn6wish', w); return i < 0; };
export const getOrders = () => read('dn6orders');
export const setOrders = (o) => write('dn6orders', o);
export const getQuotes = () => read('dn6quotes');
export const setQuotes = (q) => write('dn6quotes', q);
export const getUser = () => load('dn6user', null);
export const newId = (p) => p + '-' + String(Date.now()).slice(-6);
export const today = () => new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
