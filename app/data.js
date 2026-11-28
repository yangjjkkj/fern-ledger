// Fern Ledger — household budget data for the Fern family (Maya & Tom Fern, two kids).
// All figures are fictional sample data, generated deterministically so the site
// renders the same figures on every load. Months: Jan–Dec 2026. Currency: USD.

export const HOUSEHOLD = {
  name: 'The Ferns',
  members: 'Maya & Tom Fern + two kids',
  home: '3-bed rented house, Maple Street',
  month: '2026-11', // "this month" for the dashboard
};

export const MONTHS = [
  ['2026-01', 'Jan'], ['2026-02', 'Feb'], ['2026-03', 'Mar'], ['2026-04', 'Apr'],
  ['2026-05', 'May'], ['2026-06', 'Jun'], ['2026-07', 'Jul'], ['2026-08', 'Aug'],
  ['2026-09', 'Sep'], ['2026-10', 'Oct'], ['2026-11', 'Nov'], ['2026-12', 'Dec'],
];

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', budget: 1850, color: '#2e6b4f' },
  { id: 'groceries', name: 'Groceries', budget: 720, color: '#3a8a5c' },
  { id: 'utilities', name: 'Utilities', budget: 310, color: '#7a9e3f' },
  { id: 'transport', name: 'Transport', budget: 420, color: '#c08a2d' },
  { id: 'dining', name: 'Dining out', budget: 260, color: '#c25e3a' },
  { id: 'childcare', name: 'Childcare', budget: 640, color: '#5b7fa6' },
  { id: 'health', name: 'Health', budget: 230, color: '#7a6aa8' },
  { id: 'entertainment', name: 'Entertainment', budget: 180, color: '#a86a9e' },
  { id: 'shopping', name: 'Shopping', budget: 320, color: '#4f8a8a' },
  { id: 'pets', name: 'Pets', budget: 90, color: '#8a6d4f' },
  { id: 'subscriptions', name: 'Subscriptions', budget: 85, color: '#6b7a8a' },
  { id: 'savings', name: 'Savings', budget: 900, color: '#2e6b4f' },
];

export const INCOME = [
  { name: 'Maya — teaching salary', amount: 4600 },
  { name: 'Tom — electrician salary', amount: 3900 },
  { name: 'Weekend repair jobs', amount: 320 },
];

// Deterministic PRNG so every render shows the same ledger.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MERCHANTS = {
  groceries: [['GreenMart', 95, 210], ['Corner Market', 62, 145], ['Fresh Fields', 82, 175], ['Bulk Barn', 110, 225]],
  utilities: [['City Power', 118, 162], ['Water Works', 58, 76], ['NorthNet Internet', 79, 79], ['City Gas', 44, 88]],
  transport: [['Shell Station', 42, 68], ['Metro Transit', 96, 96], ['AutoCare Garage', 95, 240], ['Parking — City Lot', 12, 28]],
  dining: [['Noodle House', 32, 68], ['Pizza Corner', 36, 62], ['Cafe Bloom', 12, 24], ['Taco Stand', 24, 48]],
  childcare: [['Little Oaks Daycare', 640, 640]],
  health: [['Riverside Pharmacy', 18, 64], ['Family Dental', 60, 140], ['Dr. Patel Clinic', 35, 90]],
  entertainment: [['Cinema Plaza', 22, 38], ['StreamBox', 15, 15], ['Board Game Night', 12, 30], ['Library Café', 6, 14]],
  shopping: [['Target Corner', 32, 110], ['Clothes Barn', 42, 130], ['Home Depot', 36, 120], ['Book Nook', 14, 32]],
  pets: [['Pet Pantry', 28, 52], ['Vet Care Plus', 45, 120]],
  subscriptions: [['StreamBox', 15, 15], ['MusicWave', 11, 11], ['Cloud Backup', 9, 9], ['News Daily', 12, 12]],
  housing: [['Maple Street Rent', 1850, 1850]],
  savings: [['Auto-transfer to Savings', 900, 900]],
};

const EXTRA = [
  ['School lunch — kids', 'childcare', 42, 58], ['Kids shoes', 'shopping', 38, 64],
  ['Birthday gift', 'shopping', 22, 48], ['Car wash', 'transport', 12, 18],
  ['Haircut — family', 'health', 28, 52], ['Garden supplies', 'shopping', 18, 44],
  ['Movie rental', 'entertainment', 5, 9], ['Takeaway coffee', 'dining', 6, 12],
];

const SPECIALS = [
  ['Winter coats — kids', 'shopping', 165, 195], ['Dental check — Tom', 'health', 120, 150],
  ['Bike repair', 'transport', 95, 130], ['Garden fence panels', 'shopping', 140, 175],
  ['Birthday party — Leo', 'entertainment', 80, 110], ['Summer camp deposit', 'childcare', 140, 160],
  ['Car brake job', 'transport', 610, 660], ['Back-to-school kit', 'shopping', 190, 230],
  ['School uniforms', 'shopping', 165, 200], ['Halloween party', 'entertainment', 55, 85],
  ['Thanksgiving groceries', 'groceries', 105, 135], ['Christmas gifts', 'shopping', 390, 450],
];

function buildTransactions() {
  const out = [];
  let id = 1;
  MONTHS.forEach(([ym], mi) => {
    const r = rng(1000 + mi * 77);
    const y = ym.slice(0, 4), m = ym.slice(5, 7);
    const days = (d) => `${ym}-${String(d).padStart(2, '0')}`;
    // Income on the 1st and 15th
    out.push({ id: id++, date: days(1), name: 'Maya — teaching salary', cat: 'income', amount: 4600, kind: 'income' });
    out.push({ id: id++, date: days(15), name: 'Tom — electrician salary', cat: 'income', amount: 3900, kind: 'income' });
    if (mi % 3 === 1) out.push({ id: id++, date: days(20), name: 'Weekend repair jobs', cat: 'income', amount: 280 + Math.round(r() * 120), kind: 'income' });
    // Fixed bills
    out.push({ id: id++, date: days(1), name: 'Maple Street Rent', cat: 'housing', amount: 1850, kind: 'expense' });
    out.push({ id: id++, date: days(3), name: 'Little Oaks Daycare', cat: 'childcare', amount: 640, kind: 'expense' });
    out.push({ id: id++, date: days(12), name: 'City Power', cat: 'utilities', amount: 118 + Math.round(r() * 44), kind: 'expense' });
    out.push({ id: id++, date: days(8), name: 'NorthNet Internet', cat: 'utilities', amount: 79, kind: 'expense' });
    out.push({ id: id++, date: days(15), name: 'Water Works', cat: 'utilities', amount: 58 + Math.round(r() * 18), kind: 'expense' });
    out.push({ id: id++, date: days(1), name: 'Auto-transfer to Savings', cat: 'savings', amount: 900, kind: 'expense' });
    // Variable spending, ~22 entries a month
    const cats = ['groceries', 'groceries', 'groceries', 'groceries', 'transport', 'transport', 'dining', 'dining', 'dining', 'health', 'entertainment', 'entertainment', 'shopping', 'shopping', 'pets', 'subscriptions', 'subscriptions', 'utilities', 'transport', 'dining', 'shopping', 'groceries'];
    cats.forEach((cat) => {
      const pool = MERCHANTS[cat];
      const [name, lo, hi] = pool[Math.floor(r() * pool.length)];
      const day = 2 + Math.floor(r() * 27);
      out.push({ id: id++, date: days(day), name, cat, amount: lo + Math.round(r() * (hi - lo)), kind: 'expense' });
    });
    EXTRA.slice(0, 3 + (mi % 3)).forEach(([name, cat, lo, hi]) => {
      out.push({ id: id++, date: days(4 + Math.floor(r() * 24)), name, cat, amount: lo + Math.round(r() * (hi - lo)), kind: 'expense' });
    });
    const sp = SPECIALS[mi];
    out.push({ id: id++, date: days(9 + Math.floor(r() * 14)), name: sp[0], cat: sp[1], amount: sp[2] + Math.round(r() * (sp[3] - sp[2])), kind: 'expense' });
  });
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
}

export const TRANSACTIONS = buildTransactions();

export const BILLS = [
  { name: 'Maple Street Rent', amount: 1850, due: 1, cat: 'housing', autopay: true },
  { name: 'Little Oaks Daycare', amount: 640, due: 3, cat: 'childcare', autopay: true },
  { name: 'Car Insurance — SafeDrive', amount: 132, due: 5, cat: 'transport', autopay: true },
  { name: 'NorthNet Internet', amount: 79, due: 8, cat: 'utilities', autopay: true },
  { name: 'Gym — Riverside Fitness', amount: 46, due: 10, cat: 'health', autopay: false },
  { name: 'City Power', amount: 145, due: 12, cat: 'utilities', autopay: true },
  { name: 'Water Works', amount: 68, due: 15, cat: 'utilities', autopay: true },
  { name: 'StreamBox + MusicWave', amount: 26, due: 18, cat: 'subscriptions', autopay: true },
  { name: 'Mobile — Two Lines', amount: 118, due: 20, cat: 'transport', autopay: true },
  { name: 'Home Contents Insurance', amount: 58, due: 25, cat: 'housing', autopay: false },
];

export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 6000, saved: 4350, note: '3 months of essentials, kept in a separate savings account.' },
  { id: 'trip', name: 'Family trip — coast', target: 2400, saved: 1120, note: 'Train tickets and a cabin for four, next summer.' },
  { id: 'car', name: 'Next car down payment', target: 8000, saved: 2300, note: 'Replacing the 2014 hatchback in about two years.' },
  { id: 'school', name: 'Kids school fund', target: 1500, saved: 940, note: 'Books, trips and after-school clubs for the year.' },
];

export const ACCOUNTS = [
  { name: 'Everyday Checking', bank: 'Maple Bank', balance: 3284.17, note: 'Bills and daily spending.' },
  { name: 'Family Savings', bank: 'Maple Bank', balance: 12460.00, note: 'Earns 4.1% a year, no card attached.' },
  { name: 'Emergency Fund', bank: 'Maple Bank', balance: 4350.00, note: 'Separate account, untouched since March.' },
  { name: 'Cash Jar', bank: 'At home', balance: 212.00, note: 'Market stalls and school fairs.' },
];

export const TIPS = [
  { title: 'Pay yourself first', body: 'The $900 auto-transfer leaves on the 1st, before any spending. In 2026 it moved $10,800 into savings without a single decision.' },
  { title: 'Groceries are the leak', body: 'Groceries are the biggest variable cost in the house. A list and one big weekly shop beats four small trips — and the Thanksgiving shop is the one week to plan ahead for.' },
  { title: 'The 24-hour rule', body: 'Any non-essential over $50 waits a day. Most of them never get bought.' },
  { title: 'Check the subscriptions', body: 'Four subscriptions cost $85 a month. MusicWave is used daily; News Daily has not been opened since September — cancel it and save $144 a year.' },
];

export function money(n) {
  const neg = n < 0;
  const s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (neg ? '−$' : '$') + s;
}
export function money0(n) {
  return '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
}
export function monthName(ym) {
  const m = MONTHS.find(([k]) => k === ym);
  return m ? m[1] + ' ' + ym.slice(0, 4) : ym;
}
export function catOf(id) { return CATEGORIES.find((c) => c.id === id); }
export function monthTx(ym) { return TRANSACTIONS.filter((t) => t.date.startsWith(ym)); }
export function monthTotals(ym) {
  const tx = monthTx(ym);
  const income = tx.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const spend = tx.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  return { income, spend, saved: income - spend };
}
export function yearTotals() {
  let income = 0, spend = 0;
  MONTHS.forEach(([ym]) => { const t = monthTotals(ym); income += t.income; spend += t.spend; });
  return { income, spend, saved: income - spend };
}
