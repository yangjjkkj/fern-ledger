// Page renderers — every page is a hash route, every control on it works.
// Routes: #/ dashboard, #/transactions, #/budget, #/bills, #/goals, #/accounts,
// #/reports, #/plan. All figures come from data.js; state (month, filters,
// added transactions, paid bills, goal top-ups, edited budgets) lives in main.js.
import { CATEGORIES, MONTHS, BILLS, GOALS, ACCOUNTS, TIPS, INCOME, TRANSACTIONS,
  money, money0, monthName, catOf, monthTx, monthTotals, yearTotals } from './data.js';
import { barChart, donut, lineChart, hbars, progressBar } from './charts.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function monthOptions(sel) {
  return MONTHS.map(([ym, n]) => `<option value="${ym}"${ym === sel ? ' selected' : ''}>${n} 2026</option>`).join('');
}
export function catOptions(sel) {
  return `<option value="">All categories</option>` + CATEGORIES.map((c) => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${c.name}</option>`).join('');
}
function statCard(label, value, sub) {
  return `<div class="card stat"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`;
}
function section(title, inner, more = '') {
  return `<section class="card"><h2>${title}</h2>${inner}${more}</section>`;
}
function txRow(t) {
  const c = catOf(t.cat);
  return `<tr><td>${t.date.slice(5)}</td><td>${esc(t.name)}</td><td><span class="chip" style="--chip:${c ? c.color : '#6b7a8a'}">${c ? c.name : 'Income'}</span></td><td class="num ${t.kind}">${t.kind === 'income' ? '+' : '−'}${money(t.amount).slice(1)}</td></tr>`;
}
function txTable(list, limit = 0) {
  const rows = limit ? list.slice(0, limit) : list;
  if (!rows.length) return '<p class="muted">No transactions match. Clear the search or pick another month.</p>';
  return `<div class="table-wrap"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>${rows.map(txRow).join('')}</tbody></table></div>`;
}

export function dashboard(st) {
  const t = monthTotals(st.month);
  const tx = monthTx(st.month);
  const spend = tx.filter((x) => x.kind === 'expense');
  const byCat = CATEGORIES.map((c) => ({ label: c.name, value: spend.filter((x) => x.cat === c.id).reduce((s, x) => s + x.amount, 0), color: c.color })).filter((p) => p.value > 0);
  const bars = MONTHS.map(([ym, n]) => { const m = monthTotals(ym); return { label: n, v1: m.income, v2: m.spend }; });
  const upcoming = BILLS.filter((b) => !st.paid.has(b.name)).slice(0, 4);
  const rate = t.income ? Math.round((t.saved / t.income) * 100) : 0;
  const over = CATEGORIES.map((c) => ({ c, spent: spend.filter((x) => x.cat === c.id).reduce((s, x) => s + x.amount, 0) })).filter((o) => o.spent > o.c.budget);
  const overText = over.length ? 'Over budget this month: ' + over.map((o) => `${o.c.name} ${money(o.spent)} against ${money(o.c.budget)}`).join('; ') + '.' : 'No category is over budget this month.';
  return `
  <p class="lede">The Ferns — Maya &amp; Tom + two kids. ${monthName(st.month)} at a glance. Everything below is live: change the month and the whole page recalculates.</p>
  <div class="toolbar"><label>Month <select id="monthSel">${monthOptions(st.month)}</select></label>
  <span class="muted">Year to date: income ${money0(yearTotals().income)} · spent ${money0(yearTotals().spend)} · saved ${money0(yearTotals().saved)}</span></div>
  <div class="grid4">
    ${statCard('Income · ' + monthName(st.month), money(t.income), 'Salary $8,500 + side jobs')}
    ${statCard('Spending · ' + monthName(st.month), money(t.spend), 'Includes $900 to savings')}
    ${statCard('Left over', money(t.saved), 'Saved ' + rate + '% of income')}
    ${statCard('Cash in accounts', money(ACCOUNTS.reduce((s, a) => s + a.balance, 0)), 'Checking + savings + emergency + cash')}
  </div>
  <div class="grid2">
    ${section('Income vs spending — 2026', barChart(bars, { label: 'Monthly income versus spending in 2026' }), '<p class="muted">Green is income, rust is spending. Income is steady at $8,500 a month; February, May, August and November are higher because of weekend repair jobs.</p>')}
    ${section('Where ' + monthName(st.month) + '’s money went', '<div class="donut">' + donut(byCat, { label: 'Spending by category in ' + monthName(st.month) }) + '</div><ul class="legend">' + byCat.slice(0, 6).map((p) => `<li><i style="background:${p.color}"></i>${p.label} — ${money0(p.value)}</li>`).join('') + '</ul>')}
  </div>
  <div class="grid2">
    ${section('Bills still to pay in ' + monthName(st.month), upcoming.length ? `<ul class="bills">${upcoming.map((b) => `<li><b>${b.name}</b><span>due ${b.due} ${monthName(st.month).split(' ')[0]} · ${money(b.amount)}</span><button class="btn small" data-pay="${esc(b.name)}">Mark paid</button></li>`).join('')}</ul><p><a class="btn" href="#/bills">See all bills →</a></p>` : '<p>All ' + monthName(st.month) + ' bills are paid. Nice work.</p>')}
    ${section('Goals', GOALS.slice(0, 2).map((g) => { const add = st.goalExtra[g.id] || 0; const saved = g.saved + add; return `<p><b>${g.name}</b> — ${money(saved)} of ${money(g.target)}</p>${progressBar(saved / g.target)}`; }).join('') + '<p><a class="btn" href="#/goals">See all goals →</a></p>')}
  </div>
  ${section('This month, in plain words', `<p>${monthName(st.month)} is on track. Spending is ${money(t.spend)} against ${money(t.income)} coming in, so ${money(t.saved)} stays in the house — a ${rate}% savings rate. The biggest single cost is rent at $1,850, then childcare at $640. ${overText}</p>`)}
  ${section('One tip that pays', `<p><b>${TIPS[1].title}.</b> ${TIPS[1].body}</p>`)}`;
}

export function transactions(st) {
  let list = [...TRANSACTIONS, ...st.added].filter((t) => t.date.startsWith(st.month));
  if (st.cat) list = list.filter((t) => t.cat === st.cat);
  if (st.q) list = list.filter((t) => (t.name + ' ' + t.cat).toLowerCase().includes(st.q.toLowerCase()));
  list.sort((a, b) => st.sort === 'amount' ? b.amount - a.amount : st.sort === 'oldest' ? a.date.localeCompare(b.date) || a.id - b.id : b.date.localeCompare(a.date) || b.id - a.id);
  const spend = list.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const income = list.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  return `
  <p class="lede">${list.length} transactions in ${monthName(st.month)} — ${money(income)} in, ${money(spend)} out. Add one below and the totals update straight away.</p>
  <div class="toolbar"><label>Month <select id="monthSel">${monthOptions(st.month)}</select></label>
  <label>Category <select id="catSel">${catOptions(st.cat)}</select></label>
  <label>Search <input id="q" type="search" value="${esc(st.q)}" placeholder="e.g. GreenMart"></label>
  <label>Sort <select id="sortSel"><option value="newest"${st.sort === 'newest' ? ' selected' : ''}>Newest first</option><option value="oldest"${st.sort === 'oldest' ? ' selected' : ''}>Oldest first</option><option value="amount"${st.sort === 'amount' ? ' selected' : ''}>Largest first</option></select></label></div>
  ${txTable(list)}
  ${section('Add a transaction', `<form id="addTx" class="form">
    <label>Date <input name="date" type="date" value="2026-11-28" required></label>
    <label>What <input name="name" type="text" placeholder="e.g. GreenMart weekly shop" required></label>
    <label>Category <select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
    <label>Amount $ <input name="amount" type="number" min="0.01" step="0.01" placeholder="52.40" required></label>
    <label>Type <select name="kind"><option value="expense">Spending</option><option value="income">Income</option></select></label>
    <button class="btn" type="submit">Add it</button></form>
    <p class="muted">Added transactions stay in this browser session and count in every total on the site.</p>`)}`;
}

export function budget(st) {
  const rows = CATEGORIES.map((c) => {
    const spent = monthTx(st.month).filter((t) => t.cat === c.id && t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
    const b = st.budgets[c.id] ?? c.budget;
    return { c, spent, b, over: spent - b };
  });
  const totB = rows.reduce((s, r) => s + r.b, 0), totS = rows.reduce((s, r) => s + r.spent, 0);
  return `
  <p class="lede">${monthName(st.month)} budgets. Edit any budget and the bars and totals move with it — the “over / under” column is the honest one.</p>
  <div class="toolbar"><label>Month <select id="monthSel">${monthOptions(st.month)}</select></label>
  <span class="muted">Budgeted ${money(totB)} · spent ${money(totS)} · ${totS <= totB ? money(totB - totS) + ' under budget' : money(totS - totB) + ' over budget'}</span></div>
  ${section('Budget vs actual — ' + monthName(st.month), hbars(rows.map((r) => ({ label: r.c.name, value: r.spent, max: Math.max(r.b, r.spent, 1), color: r.spent > r.b ? '#c25e3a' : r.c.color, text: money0(r.spent) + ' / ' + money0(r.b) })), { label: 'Budget versus actual spending by category' }))}
  <section class="card"><h2>Adjust a budget</h2><div class="budget-grid">${rows.map((r) => `<label>${r.c.name} <span class="muted">spent ${money(r.spent)}</span><input type="number" min="0" step="5" value="${r.b}" data-budget="${r.c.id}"></label>`).join('')}</div>
  <p class="${totS <= totB ? 'good' : 'bad'}">${totS <= totB ? 'On track: ' + money(totB - totS) + ' of the budget is still unspent.' : 'Over by ' + money(totS - totB) + ' — the overspend is in ' + rows.filter((r) => r.over > 0).map((r) => r.c.name + ' (+' + money(r.over) + ')').join(', ') + '.'}</p></section>
  ${section('How the budgets were set', '<p>Each budget is the average of the last three months, rounded to the nearest $5, then trimmed where the family agreed to cut: dining out went from $320 to $260 in October, and the $60 went straight to the emergency fund. Housing and childcare are fixed bills, so their “budget” is the bill itself.</p>')}`;
}

export function bills(st) {
  const due = BILLS.map((b) => ({ ...b, paid: st.paid.has(b.name) }));
  const unpaid = due.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const paidSum = due.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  return `
  <p class="lede">Ten recurring bills, ${money(due.reduce((s, b) => s + b.amount, 0))} a month. Tap “Mark paid” and the bill moves to paid — it stays paid when you come back to this page.</p>
  <div class="grid4">${statCard('Bills this month', money(due.reduce((s, b) => s + b.amount, 0)), '10 recurring bills')}${statCard('Already paid', money(paidSum), due.filter((b) => b.paid).length + ' of 10 paid')}${statCard('Still to pay', money(unpaid), due.filter((b) => !b.paid).length + ' bills left')}${statCard('Autopay', money(due.filter((b) => b.autopay).reduce((s, b) => s + b.amount, 0)), '8 of 10 on autopay')}</div>
  ${section('November bills, by due date', `<ul class="bills">${[...due].sort((a, b) => a.due - b.due).map((b) => `<li class="${b.paid ? 'paid' : ''}"><b>${b.name}</b><span>due ${b.due} Nov · ${money(b.amount)} · ${b.autopay ? 'autopay' : 'manual'}</span>${b.paid ? '<span class="good">✓ Paid</span><button class="btn small ghost" data-unpay="' + esc(b.name) + '">Undo</button>' : `<button class="btn small" data-pay="${esc(b.name)}">Mark paid</button>`}</li>`).join('')}</ul>`)}
  ${section('Before the money leaves', '<p>Rent and childcare go out on the 1st and 3rd, before the second paycheque lands on the 15th — so the checking account is kept above $2,000 at the start of the month on purpose. The two manual bills, gym and home contents insurance, are the ones most often forgotten; both are now on a phone reminder for the morning they are due.</p>')}`;
}

export function goals(st) {
  return `
  <p class="lede">Four goals, one rule: every spare dollar has a job before the month starts. Tap “+ $50” and the goal moves — the money is real, the buttons just show the maths.</p>
  <div class="grid2">${GOALS.map((g) => {
    const add = st.goalExtra[g.id] || 0; const saved = g.saved + add;
    const left = Math.max(0, g.target - saved); const pct = Math.round((saved / g.target) * 100);
    return `<section class="card"><h2>${g.name}</h2><p>${money(saved)} of ${money(g.target)} — ${pct}% there, ${money(left)} to go.</p>${progressBar(saved / g.target)}
    <p class="muted">${g.note}</p><p><button class="btn small" data-goal="${g.id}" data-amt="25">+ $25</button> <button class="btn small" data-goal="${g.id}" data-amt="50">+ $50</button> <button class="btn small" data-goal="${g.id}" data-amt="100">+ $100</button> <button class="btn small ghost" data-goal="${g.id}" data-amt="reset">Reset</button></p></section>`;
  }).join('')}</div>
  ${section('Which goal gets the next dollar?', '<p>The emergency fund first: it is $1,650 short of three months of essentials, and it is the only goal that protects the other three. Once it hits $6,000, the $900 monthly auto-transfer splits $450 to the car and $450 to the trip. The school fund is topped up $80 a month from the grocery underspend, when there is one.</p>')}`;
}

export function accounts(st) {
  const total = ACCOUNTS.reduce((s, a) => s + a.balance, 0);
  const pts = MONTHS.map(([ym, n]) => {
    // Balance path: start the year at $9,400 and add each month's saving.
    let bal = 9400;
    for (const [m2] of MONTHS) { const t = monthTotals(m2); bal += t.saved; if (m2 === ym) break; }
    return { label: n, value: bal };
  });
  const gain = pts[pts.length - 1].value - 9400;
  const slowest = MONTHS.map(([ym, n]) => ({ n, saved: monthTotals(ym).saved })).reduce((a, b) => (b.saved < a.saved ? b : a));
  const fastest = MONTHS.map(([ym, n]) => ({ n, saved: monthTotals(ym).saved })).reduce((a, b) => (b.saved > a.saved ? b : a));
  return `
  <p class="lede">Four accounts, ${money(total)} in total. Nothing here is invested in stocks — this is the money the house can actually spend.</p>
  <div class="grid2">${ACCOUNTS.map((a) => `<section class="card"><h2>${a.name}</h2><div class="stat-value">${money(a.balance)}</div><p class="muted">${a.bank} · ${a.note}</p></section>`).join('')}</div>
  ${section('Total balance through 2026', lineChart(pts, { label: 'Total household balance by month in 2026', color: '#2e6b4f' }) + `<p class="muted">The balance climbs most months and ends the year ${money(gain)} higher than the $9,400 it started at. The slowest month is ${slowest.n} (${money(slowest.saved)} kept); the best is ${fastest.n} (${money(fastest.saved)} kept).</p>`)}
  ${section('Where the money sits', '<p>Checking holds one month of bills plus a $2,000 cushion, so a late paycheque never bounces a bill. Savings holds the goals. The emergency fund is in its own account on purpose: moving money out of it takes a deliberate trip to the bank app, not a tap.</p>')}`;
}

export function reports(st) {
  const ratePts = MONTHS.map(([ym, n]) => { const t = monthTotals(ym); return { label: n, value: t.income ? Math.round((t.saved / t.income) * 100) : 0 }; });
  const rateMin = ratePts.reduce((a, b) => (b.value < a.value ? b : a));
  const rateMax = ratePts.reduce((a, b) => (b.value > a.value ? b : a));
  const novOver = CATEGORIES.map((c) => ({ c, spent: monthTx('2026-11').filter((t) => t.cat === c.id && t.kind === 'expense').reduce((s, t) => s + t.amount, 0) })).filter((o) => o.spent > o.c.budget);
  const fixItems = novOver.length
    ? novOver.map((o) => `<li><b>${o.c.name}:</b> ${money(o.spent)} in November against a ${money(o.c.budget)} budget — ${money(o.spent - o.c.budget)} over.</li>`).join('')
    : '<li><b>Nothing over budget</b> in November — every category came in under its budget.</li>';
  const weeks = [1, 2, 3, 4].map((w) => {
    const tx = monthTx('2026-11').filter((t) => t.kind === 'expense' && Math.ceil(Number(t.date.slice(8)) / 7) === w);
    return { label: 'Week ' + w, value: tx.reduce((s, t) => s + t.amount, 0), max: 2200, color: '#2e6b4f', text: money0(tx.reduce((s, t) => s + t.amount, 0)) };
  });
  const byCat = CATEGORIES.map((c) => ({ label: c.name, value: TRANSACTIONS.filter((t) => t.cat === c.id && t.kind === 'expense').reduce((s, t) => s + t.amount, 0) })).sort((a, b) => b.value - a.value);
  const y = yearTotals();
  return `
  <p class="lede">The year in numbers: ${money(y.income)} in, ${money(y.spend)} out, ${money(y.saved)} kept. That is a ${Math.round((y.saved / y.income) * 100)}% savings rate across 2026.</p>
  <div class="grid2">
    ${section('Savings rate by month (%)', lineChart(ratePts, { label: 'Savings rate by month', color: '#3a8a5c' }) + `<p class="muted">The savings rate stays between ${rateMin.value}% (${rateMin.label}) and ${rateMax.value}% (${rateMax.label}) all year — never below 30%, because the $900 auto-transfer leaves on the 1st whatever else happens.</p>`)}
    ${section('November spending by week', hbars(weeks, { label: 'November spending by week' }) + '<p class="muted">Week 1 is always the biggest: rent and childcare land in the first three days.</p>')}
  </div>
  ${section('Biggest costs of the year', hbars(byCat.slice(0, 6).map((c) => { const cat = catOf(c.label.toLowerCase().replace(/ /g, '')) || CATEGORIES.find((x) => x.name === c.label); return { label: c.label, value: c.value, max: byCat[0].value, color: cat ? cat.color : '#2e6b4f', text: money0(c.value) }; }), { label: 'Biggest spending categories of 2026' }))}
  <div class="grid2">
    ${section('What worked in 2026', `<ul><li><b>Auto-transfer:</b> $900 a month, $10,800 saved, zero decisions.</li><li><b>One weekly shop:</b> groceries averaged ${money(Math.round(byCat.find((c) => c.label === 'Groceries').value / 12))} a month against a $720 budget.</li><li><b>Steady income:</b> $8,500 a month from the two salaries, plus four months with extra repair-job income.</li></ul>`)}
    ${section('What to fix next', `<ul>${fixItems}<li><b>News Daily:</b> $12 a month inside the subscriptions total, unopened since September. Cancel it and save $144 a year.</li><li><b>Electricity:</b> winter power bills run higher; budget $170 for December–February.</li></ul>`)}
  </div>`;
}

export function plan(st) {
  const PLAN_INCOME = 8600, PLAN_SPEND = 5700;
  const rows = MONTHS.map(([ym, n]) => {
    const t = monthTotals(ym);
    return `<tr><td>${n}</td><td class="num">${money(t.income)}</td><td class="num">${money(PLAN_INCOME)}</td><td class="num ${t.income >= PLAN_INCOME ? 'good' : 'bad'}">${t.income >= PLAN_INCOME ? '+' : ''}${money(t.income - PLAN_INCOME)}</td><td class="num">${money(t.spend)}</td><td class="num ${t.saved >= 0 ? 'good' : 'bad'}">${money(t.saved)}</td></tr>`;
  }).join('');
  const y = yearTotals();
  const onPlan = MONTHS.filter(([ym]) => monthTotals(ym).spend <= PLAN_SPEND).length;
  return `
  <p class="lede">The 2026 plan was simple: bring in $${PLAN_INCOME.toLocaleString('en-US')} a month, spend no more than $${PLAN_SPEND.toLocaleString('en-US')}, keep the rest. The house held spending under the plan in ${onPlan} of 12 months.</p>
  ${section('Month by month — plan vs actual', `<div class="table-wrap"><table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Planned</th><th class="num">Diff.</th><th class="num">Spent</th><th class="num">Kept</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td><b>Year</b></td><td class="num"><b>${money(y.income)}</b></td><td class="num"><b>${money(PLAN_INCOME * 12)}</b></td><td class="num"><b>${money(y.income - PLAN_INCOME * 12)}</b></td><td class="num"><b>${money(y.spend)}</b></td><td class="num"><b>${money(y.saved)}</b></td></tr></tfoot></table></div>`)}
  ${section('The plan for December', '<p>December is the expensive month: Christmas gifts, the car service and higher power bills. The plan holds $1,100 for it from November’s leftover, so no goal loses a month. January starts clean: same $900 auto-transfer, same budgets, and the emergency fund should cross $5,000 by the end of the month.</p>')}
  <div class="grid2">${TIPS.slice(0, 2).map((t) => section(t.title, `<p>${t.body}</p>`)).join('')}</div>`;
}
