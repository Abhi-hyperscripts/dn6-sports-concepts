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

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: cart lasts for the page only */ } };
export const getCart = () => read('dn6cart');
export const setCart = (c) => write('dn6cart', c);
export const cartCount = () => getCart().reduce((a, l) => a + l.qty, 0);
export function addToCart(line) {
  const c = getCart(), same = c.find((l) => l.code === line.code && l.size === line.size && (l.name || '') === (line.name || '') && (l.number || '') === (line.number || ''));
  if (same) same.qty += line.qty; else c.push(line); setCart(c);
}
export const getQuote = () => read('dn6quote');
export const setQuote = (q) => write('dn6quote', q);
