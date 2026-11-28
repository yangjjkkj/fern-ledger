// Tiny SVG chart helpers — no library, no network, deterministic output.
import { money0 } from './data.js';

function svgOpen(w, h, label) {
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">`;
}
export function barChart(rows, opts = {}) {
  // rows: [{label, v1, v2?}] — grouped bars, v1 = income, v2 = spend.
  const w = opts.w || 640, h = opts.h || 220, pad = 34;
  const max = Math.max(...rows.flatMap((r) => [r.v1, r.v2 || 0])) * 1.08;
  const bw = (w - pad * 2) / rows.length;
  let s = svgOpen(w, h, opts.label || 'Bar chart');
  s += `<line x1="${pad}" y1="${h - pad}" x2="${w - 8}" y2="${h - pad}" stroke="#cbd5ce" stroke-width="1"/>`;
  rows.forEach((r, i) => {
    const x = pad + i * bw + bw * 0.14;
    const b1 = (r.v1 / max) * (h - pad - 24);
    const b2 = ((r.v2 || 0) / max) * (h - pad - 24);
    s += `<rect x="${x.toFixed(1)}" y="${(h - pad - b1).toFixed(1)}" width="${(bw * 0.32).toFixed(1)}" height="${b1.toFixed(1)}" rx="3" fill="#2e6b4f"><title>${r.label}: income ${money0(r.v1)}</title></rect>`;
    s += `<rect x="${(x + bw * 0.36).toFixed(1)}" y="${(h - pad - b2).toFixed(1)}" width="${(bw * 0.32).toFixed(1)}" height="${b2.toFixed(1)}" rx="3" fill="#c25e3a"><title>${r.label}: spending ${money0(r.v2 || 0)}</title></rect>`;
    s += `<text x="${(pad + i * bw + bw / 2).toFixed(1)}" y="${h - 12}" font-size="11" text-anchor="middle" fill="#47564d">${r.label}</text>`;
  });
  s += `<text x="${pad}" y="14" font-size="11" fill="#47564d">■ income</text><text x="${pad + 62}" y="14" font-size="11" fill="#47564d">■ spending</text>`;
  return s + '</svg>';
}

export function donut(parts, opts = {}) {
  // parts: [{label, value, color}]
  const size = opts.size || 220, cx = size / 2, cy = size / 2, r = size / 2 - 14, ir = r * 0.58;
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  let a0 = -Math.PI / 2, s = svgOpen(size, size, opts.label || 'Donut chart');
  parts.forEach((p) => {
    const a1 = a0 + (p.value / total) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
    const xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    s += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${ir} ${ir} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${p.color}"><title>${p.label}: ${money0(p.value)}</title></path>`;
    a0 = a1;
  });
  s += `<text x="${cx}" y="${cy - 4}" font-size="17" font-weight="700" text-anchor="middle" fill="#1d2b23">${money0(total)}</text>`;
  s += `<text x="${cx}" y="${cy + 15}" font-size="11" text-anchor="middle" fill="#47564d">spent</text></svg>`;
  return s;
}

export function lineChart(points, opts = {}) {
  // points: [{label, value}]
  const w = opts.w || 640, h = opts.h || 200, pad = 36;
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals), max = Math.max(...vals);
  const span = (max - min) || 1;
  const x = (i) => pad + (i * (w - pad * 2)) / (points.length - 1);
  const y = (v) => h - pad - ((v - min) / span) * (h - pad - 28);
  let s = svgOpen(w, h, opts.label || 'Line chart');
  s += `<line x1="${pad}" y1="${h - pad}" x2="${w - 8}" y2="${h - pad}" stroke="#cbd5ce"/>`;
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ');
  s += `<path d="${d}" fill="none" stroke="${opts.color || '#2e6b4f'}" stroke-width="2.5"/>`;
  s += `<path d="${d} L ${x(points.length - 1).toFixed(1)} ${h - pad} L ${x(0).toFixed(1)} ${h - pad} Z" fill="${opts.color || '#2e6b4f'}" opacity="0.08"/>`;
  points.forEach((p, i) => {
    s += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="3.5" fill="${opts.color || '#2e6b4f'}"><title>${p.label}: ${money0(p.value)}</title></circle>`;
    if (i % 2 === 0) s += `<text x="${x(i).toFixed(1)}" y="${h - 12}" font-size="11" text-anchor="middle" fill="#47564d">${p.label}</text>`;
  });
  return s + '</svg>';
}

export function hbars(rows, opts = {}) {
  // rows: [{label, value, max, color}] — horizontal bars with value labels.
  const w = opts.w || 640, rh = 30, h = rows.length * rh + 12;
  let s = svgOpen(w, h, opts.label || 'Horizontal bars');
  rows.forEach((r, i) => {
    const y = 8 + i * rh;
    const frac = Math.min(1, r.value / (r.max || 1));
    s += `<text x="0" y="${y + 13}" font-size="12" fill="#1d2b23">${r.label}</text>`;
    s += `<rect x="150" y="${y}" width="${((w - 300) * frac).toFixed(1)}" height="16" rx="4" fill="${r.color || '#2e6b4f'}"/>`;
    s += `<text x="${w - 8}" y="${y + 13}" font-size="12" text-anchor="end" fill="#47564d">${r.text || money0(r.value)}</text>`;
  });
  return s + '</svg>';
}

export function progressBar(frac, color = '#2e6b4f') {
  const pct = Math.round(Math.min(1, Math.max(0, frac)) * 100);
  return `<div class="progress" role="img" aria-label="${pct}% saved"><span style="width:${pct}%;background:${color}"></span></div>`;
}
