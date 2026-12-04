// Field-manager directory, performance and collection-forecast mock data.
// All figures are illustrative demo data generated deterministically — no backend.

export type FieldManager = {
  id: string;
  name: string;
  employeeId: string;
  area: string;
  phone: string;
  active: boolean;
  color: string; // avatar accent
  joined: string;
  borrowersAssigned: number;
  weight: number; // share of branch collections
};

export type MonthPoint = {
  month: string; // 'YYYY-MM'
  label: string; // 'Jan 25'
  collected: number;
  target: number;
  collections: number; // successful collection count
};

export type FMMonthPoint = MonthPoint & { fmId: string };

export const FIELD_MANAGERS: FieldManager[] = [
  { id: 'fm-01', name: 'Nasrin Akter', employeeId: 'FM-1001', area: 'Konabari & Kaliakair, Gazipur', phone: '01712001101', active: true, color: '#08764F', joined: '2023-04', borrowersAssigned: 86, weight: 0.26 },
  { id: 'fm-02', name: 'Rubel Hossain', employeeId: 'FM-1002', area: 'Tongi Sadar, Gazipur', phone: '01813002202', active: true, color: '#F39A32', joined: '2022-11', borrowersAssigned: 74, weight: 0.22 },
  { id: 'fm-03', name: 'Sharmin Sultana', employeeId: 'FM-1003', area: 'Sreepur, Gazipur', phone: '01914003303', active: true, color: '#2F6FED', joined: '2024-01', borrowersAssigned: 68, weight: 0.2 },
  { id: 'fm-04', name: 'Jahangir Alam', employeeId: 'FM-1004', area: 'Narayanganj Sadar', phone: '01615004404', active: false, color: '#925A17', joined: '2021-08', borrowersAssigned: 52, weight: 0.14 },
  { id: 'fm-05', name: 'Farzana Yeasmin', employeeId: 'FM-1005', area: 'Sonargaon & Kaliganj, Narayanganj', phone: '01516005505', active: true, color: '#B64242', joined: '2024-06', borrowersAssigned: 61, weight: 0.18 }
];

// Deterministic pseudo-random so charts are stable between renders
function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Seasonal shape (illustrative): collections peak around harvest/festival months
const SEASON = [0.9, 0.92, 1.0, 1.03, 1.0, 0.88, 0.84, 0.86, 0.94, 1.0, 1.1, 1.14];
const MONTHS = 24;

function monthKey(offsetBack: number) {
  const d = new Date();
  d.setMonth(d.getMonth() - offsetBack, 1);
  const y = d.getFullYear();
  const m = d.getMonth();
  return { key: `${y}-${String(m + 1).padStart(2, '0')}`, label: `${MONTH_NAMES[m]} ${String(y).slice(2)}`, monthIndex: m };
}

function buildBranchHistory(): MonthPoint[] {
  const rand = rng(20250117);
  const pts: MonthPoint[] = [];
  for (let i = MONTHS - 1; i >= 0; i--) {
    const mk = monthKey(i);
    const growth = 1 + (MONTHS - 1 - i) * 0.006; // gentle upward trend
    const base = 780000 * SEASON[mk.monthIndex] * growth * (0.94 + rand() * 0.12);
    const collected = Math.round(base / 500) * 500;
    const target = Math.round((collected / (0.82 + rand() * 0.14)) / 500) * 500;
    const collections = Math.round(collected / (2700 + rand() * 900));
    pts.push({ month: mk.key, label: mk.label, collected, target, collections });
  }
  return pts;
}

export const BRANCH_HISTORY: MonthPoint[] = buildBranchHistory();

// Per-FM monthly series: share of branch collection scaled by FM weight + noise
export function fmMonthly(fmId: string): MonthPoint[] {
  const fm = FIELD_MANAGERS.find(f => f.id === fmId);
  if (!fm) return [];
  const rand = rng(fmId.charCodeAt(3) * 7919 + 13);
  return BRANCH_HISTORY.map(bp => {
    const share = fm.weight * (0.82 + rand() * 0.36);
    const collected = Math.round((bp.collected * share) / 100) * 100;
    const target = Math.round((collected / (0.78 + rand() * 0.2)) / 100) * 100;
    const collections = Math.max(1, Math.round(collected / (2800 + rand() * 800)));
    return { ...bp, collected, target, collections };
  });
}

export const FM_HISTORY: Record<string, MonthPoint[]> = Object.fromEntries(
  FIELD_MANAGERS.map(f => [f.id, fmMonthly(f.id)])
);

// ---------- period aggregation ----------
export type PeriodKey = 'month' | 'last_month' | '3m' | '6m' | 'year';
export const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: 'month', label: 'This month' },
  { key: 'last_month', label: 'Last month' },
  { key: '3m', label: 'Last 3 months' },
  { key: '6m', label: 'Last 6 months' },
  { key: 'year', label: 'This year' }
];

function periodMonths(key: PeriodKey): string[] {
  const now = new Date();
  const ym = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const out: string[] = [];
  const push = (d: Date) => out.push(ym(d));
  if (key === 'month') push(now);
  if (key === 'last_month') { const d = new Date(now); d.setMonth(d.getMonth() - 1); push(d); }
  if (key === '3m' || key === '6m') {
    const n = key === '3m' ? 3 : 6;
    for (let i = n - 1; i >= 0; i--) { const d = new Date(now); d.setMonth(d.getMonth() - i); push(d); }
  }
  if (key === 'year') {
    for (let m = 0; m <= now.getMonth(); m++) { const d = new Date(now.getFullYear(), m, 1); push(d); }
  }
  return out;
}

export function aggregate(history: MonthPoint[], key: PeriodKey) {
  const months = new Set(periodMonths(key));
  const rows = history.filter(h => months.has(h.month));
  return {
    collected: rows.reduce((s, r) => s + r.collected, 0),
    target: rows.reduce((s, r) => s + r.target, 0),
    collections: rows.reduce((s, r) => s + r.collections, 0),
    months: rows.length
  };
}

// ---------- forecast ----------
// Transparent method: seasonal-naive — each forecast month = average of that
// calendar month across the 24-month history, scaled by the recent trend
// (avg of last 6 months / avg of previous 6). Uncertainty band = ± seasonal spread.
export type ForecastPoint = { month: string; label: string; value: number; low: number; high: number };

export function forecastNext(history: MonthPoint[], n = 3): { points: ForecastPoint[]; method: string } {
  const byMonthIdx = new Map<number, number[]>();
  history.forEach(h => {
    const idx = new Date(h.month + '-02').getMonth();
    if (!byMonthIdx.has(idx)) byMonthIdx.set(idx, []);
    byMonthIdx.get(idx)!.push(h.collected);
  });
  const last6 = history.slice(-6).reduce((s, h) => s + h.collected, 0) / Math.min(6, history.length);
  const prev6 = history.slice(-12, -6).reduce((s, h) => s + h.collected, 0) / Math.min(6, Math.max(1, history.length - 6));
  const trend = prev6 > 0 ? last6 / prev6 : 1;
  const points: ForecastPoint[] = [];
  const now = new Date();
  for (let k = 1; k <= n; k++) {
    const d = new Date(now.getFullYear(), now.getMonth() + k, 1);
    const idx = d.getMonth();
    const vals = byMonthIdx.get(idx) ?? [];
    const seasonalAvg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : last6;
    const spread = vals.length ? Math.sqrt(vals.reduce((s, v) => s + (v - seasonalAvg) ** 2, 0) / vals.length) : seasonalAvg * 0.08;
    const value = Math.round((seasonalAvg * trend) / 500) * 500;
    points.push({
      month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: `${MONTH_NAMES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
      value,
      low: Math.round((value - spread * trend) / 500) * 500,
      high: Math.round((value + spread * trend) / 500) * 500
    });
  }
  return {
    points,
    method: 'Seasonal-naive forecast: each future month uses the average of that calendar month over the past 24 months, adjusted by the recent 6-month trend. The shaded band shows ±1 seasonal standard deviation. Illustrative only — not a statistical prediction.'
  };
}

// ---------- derived insights ----------
export function collectionInsights(history: MonthPoint[]) {
  const byIdx = new Map<number, number[]>();
  history.forEach(h => {
    const idx = new Date(h.month + '-02').getMonth();
    if (!byIdx.has(idx)) byIdx.set(idx, []);
    byIdx.get(idx)!.push(h.collected);
  });
  const avg = [...byIdx.entries()].map(([idx, vals]) => ({
    idx, avg: vals.reduce((a, b) => a + b, 0) / vals.length, label: MONTH_NAMES[idx]
  }));
  const sorted = [...avg].sort((a, b) => b.avg - a.avg);
  const highMonths = sorted.slice(0, 3).map(s => s.label);
  const lowMonths = [...sorted].slice(-3).map(s => s.label);
  const last = history[history.length - 1];
  const fc = forecastNext(history, 1).points[0];
  const delta = last && fc ? Math.round(((fc.value - last.collected) / last.collected) * 100) : 0;
  return { highMonths, lowMonths, nextDeltaPct: delta, overallAvg: history.reduce((s, h) => s + h.collected, 0) / history.length };
}

// ---------- activity feed for FM detail ----------
export function fmActivity(fmId: string, count = 6) {
  const fm = FIELD_MANAGERS.find(f => f.id === fmId);
  const rand = rng(fmId.charCodeAt(3) * 31337 + 7);
  const actions = [
    { icon: 'people-outline', text: 'Visited assigned borrowers in field area' },
    { icon: 'cash-outline', text: 'Collected instalments via bKash and cash' },
    { icon: 'folder-open-outline', text: 'Logged a new hardship case' },
    { icon: 'mic-outline', text: 'Uploaded a Bangla voice note for review' },
    { icon: 'document-text-outline', text: 'Updated borrower passbook records' },
    { icon: 'chatbubble-outline', text: 'Followed up on pending case documents' }
  ];
  const out = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const a = actions[Math.floor(rand() * actions.length)];
    out.push({ id: `${fmId}-act-${i}`, icon: a.icon, text: a.text, at: new Date(now - i * (1 + Math.floor(rand() * 3)) * 86400000 - Math.floor(rand() * 80000000)).toISOString() });
  }
  return out;
}

export function fmStats(fmId: string, period: PeriodKey = '6m') {
  const fm = FIELD_MANAGERS.find(f => f.id === fmId);
  const hist = FM_HISTORY[fmId] ?? [];
  const agg = aggregate(hist, period);
  const allTime = aggregate(hist, 'year'); // fallback shape
  const rand = rng(fmId.charCodeAt(3) * 999 + 3);
  const borrowersHandled = Math.round(fm!.borrowersAssigned * (0.7 + rand() * 0.3));
  const resolvedCases = Math.round((12 + rand() * 22) * (period === 'year' ? 2.2 : period === '6m' ? 1.4 : period === '3m' ? 0.8 : 0.4));
  const pendingCases = Math.round(2 + rand() * 7);
  const successfulCollections = agg.collections || Math.round(agg.collected / 2900);
  const achievement = agg.target > 0 ? Math.round((agg.collected / agg.target) * 100) : 0;
  return {
    ...agg,
    borrowersHandled,
    successfulCollections,
    resolvedCases,
    pendingCases,
    achievement,
    allTimeCollected: hist.reduce((s, h) => s + h.collected, 0)
  };
}
