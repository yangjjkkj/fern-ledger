// Router + state for Fern Ledger. Hash routes, no network, no framework.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.
import { dashboard, transactions, budget, bills, goals, accounts, reports, plan } from './views.js';
import { TRANSACTIONS } from './data.js';

const app = document.getElementById('app');
const ROUTES = { '': dashboard, transactions, budget, bills, goals, accounts, reports, plan };
const TITLES = { '': 'Fern Ledger — Household Budget', transactions: 'Transactions', budget: 'Budget', bills: 'Bills', goals: 'Goals', accounts: 'Accounts', reports: 'Reports', plan: 'Year Plan' };

function loadState() {
  const base = { month: '2026-11', cat: '', q: '', sort: 'newest', paid: new Set(), goalExtra: {}, added: [], budgets: {} };
  try {
    const raw = localStorage.getItem('fern-ledger-v1');
    if (!raw) return base;
    const s = JSON.parse(raw);
    base.paid = new Set(s.paid || []);
    base.goalExtra = s.goalExtra || {};
    base.added = (s.added || []).filter((t) => t && t.date && t.name && Number.isFinite(t.amount));
    base.budgets = s.budgets || {};
    return base;
  } catch { return base; }
}
const state = loadState();
function saveState() {
  try {
    localStorage.setItem('fern-ledger-v1', JSON.stringify({
      paid: [...state.paid], goalExtra: state.goalExtra, added: state.added, budgets: state.budgets,
    }));
  } catch { /* private mode: the site still works in memory */ }
}

function render() {
  window.__shotReady = false;
  const route = (location.hash.match(/^#\/([a-z]*)/) || [])[1] || '';
  const view = ROUTES[route] || dashboard;
  document.title = (TITLES[route] || 'Fern Ledger') + ' | Fern Ledger';
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#/' + route || (route === '' && a.getAttribute('href') === '#/')));
  app.innerHTML = view(state);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

app.addEventListener('click', (e) => {
  const pay = e.target.closest('[data-pay]');
  if (pay) { state.paid.add(pay.getAttribute('data-pay')); saveState(); render(); return; }
  const unpay = e.target.closest('[data-unpay]');
  if (unpay) { state.paid.delete(unpay.getAttribute('data-unpay')); saveState(); render(); return; }
  const goal = e.target.closest('[data-goal]');
  if (goal) {
    const id = goal.getAttribute('data-goal'), amt = goal.getAttribute('data-amt');
    state.goalExtra[id] = amt === 'reset' ? 0 : (state.goalExtra[id] || 0) + Number(amt);
    saveState(); render();
  }
});

app.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'monthSel') { state.month = t.value; render(); }
  if (t.id === 'catSel') { state.cat = t.value; render(); }
  if (t.id === 'sortSel') { state.sort = t.value; render(); }
  if (t.dataset && t.dataset.budget) {
    const v = Number(t.value);
    if (Number.isFinite(v) && v >= 0) { state.budgets[t.dataset.budget] = v; saveState(); render(); }
  }
});
app.addEventListener('input', (e) => {
  if (e.target.id === 'q') { state.q = e.target.value; render(); const q = document.getElementById('q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
});
app.addEventListener('submit', (e) => {
  if (e.target.id !== 'addTx') return;
  e.preventDefault();
  const f = new FormData(e.target);
  const amount = Number(f.get('amount'));
  if (!f.get('date') || !f.get('name') || !Number.isFinite(amount) || amount <= 0) return;
  state.added.push({ id: 10000 + state.added.length, date: String(f.get('date')), name: String(f.get('name')).trim(), cat: String(f.get('cat')), amount, kind: String(f.get('kind')) });
  state.month = String(f.get('date')).slice(0, 7);
  saveState(); render();
  const note = document.createElement('p');
  note.className = 'good';
  note.textContent = 'Added. It now counts in every total on the site.';
  app.prepend(note);
});

window.addEventListener('hashchange', render);
render();
