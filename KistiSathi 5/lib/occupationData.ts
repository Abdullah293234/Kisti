// Occupation analytics mock data — frontend only, no backend.
// Borrowers are generated deterministically per field manager so counts
// always sum exactly to that manager's assigned borrower total.

import { FIELD_MANAGERS } from './fieldData';

export type Occupation = { key: string; label: string; label_bn?: string; color: string };

export const OCCUPATIONS: Occupation[] = [
  { key: 'farmer', label: 'Farmer', label_bn: 'কৃষক', color: '#08764F' },
  { key: 'fisherman', label: 'Fisherman', label_bn: 'জেলে', color: '#2F6FED' },
  { key: 'business', label: 'Small Business Owner', label_bn: 'ছোট ব্যবসায়ী', color: '#F39A32' },
  { key: 'laborer', label: 'Day Laborer', label_bn: 'দিনমজুর', color: '#925A17' },
  { key: 'garment', label: 'Garment Worker', label_bn: 'গার্মেন্ট শ্রমিক', color: '#B64242' },
  { key: 'service', label: 'Service Holder', label_bn: 'চাকরিজীবী', color: '#6C4BD8' },
  { key: 'homemaker', label: 'Homemaker', label_bn: 'গৃহিণী', color: '#C2457E' },
  { key: 'other', label: 'Other', label_bn: 'অন্যান্য', color: '#718078' }
];

export const occByKey = (key: string) => OCCUPATIONS.find(o => o.key === key)!;

// Per-FM occupation mix (weights sum to 1). Deliberately different so
// cross-manager comparison is meaningful.
const FM_OCC_WEIGHTS: Record<string, Record<string, number>> = {
  'fm-01': { farmer: 0.38, fisherman: 0.08, business: 0.14, laborer: 0.16, garment: 0.08, service: 0.06, homemaker: 0.04, other: 0.06 },
  'fm-02': { farmer: 0.18, fisherman: 0.02, business: 0.24, laborer: 0.14, garment: 0.22, service: 0.10, homemaker: 0.04, other: 0.06 },
  'fm-03': { farmer: 0.34, fisherman: 0.12, business: 0.12, laborer: 0.18, garment: 0.08, service: 0.05, homemaker: 0.05, other: 0.06 },
  'fm-04': { farmer: 0.22, fisherman: 0.10, business: 0.18, laborer: 0.16, garment: 0.14, service: 0.08, homemaker: 0.06, other: 0.06 },
  'fm-05': { farmer: 0.30, fisherman: 0.06, business: 0.16, laborer: 0.18, garment: 0.12, service: 0.07, homemaker: 0.05, other: 0.06 }
};

export type OccBorrower = {
  id: string;
  name: string;
  occupation: string; // borrower occupation key
  gender: 'female' | 'male' | 'other' | 'unspecified';
  household: string; // household primary income earner occupation key
  phone: string;
  village: string;
};

// ---------- gender ----------
export const GENDERS = [
  { key: 'female', label: 'Female', label_bn: 'মহিলা', color: '#D6336C' },
  { key: 'male', label: 'Male', label_bn: 'পুরুষ', color: '#2F6FED' },
  { key: 'other', label: 'Other', label_bn: 'অন্যান্য', color: '#6C4BD8' },
  { key: 'unspecified', label: 'Not specified', label_bn: 'উল্লেখ নেই', color: '#9AA5A0' }
] as const;
export type GenderKey = typeof GENDERS[number]['key'];
export const genderByKey = (k: string) => GENDERS.find(g => g.key === k) ?? GENDERS[3];

// ---------- household primary income earner occupations ----------
// Separate attribute from the borrower's own occupation — includes
// salaried/homemaker/unpaid categories and "not specified".
export const HOUSEHOLD_OCCUPATIONS: { key: string; label: string; color: string }[] = [
  { key: 'farmer', label: 'Farmer', color: '#08764F' },
  { key: 'fisherman', label: 'Fisherman', color: '#2F6FED' },
  { key: 'business', label: 'Small Business Owner', color: '#F39A32' },
  { key: 'laborer', label: 'Day Laborer', color: '#925A17' },
  { key: 'garment', label: 'Garment Worker', color: '#B64242' },
  { key: 'service', label: 'Service Holder', color: '#6C4BD8' },
  { key: 'salaried', label: 'Salaried Employee', color: '#0E8A8A' },
  { key: 'homemaker', label: 'Homemaker / Unpaid', color: '#C2457E' },
  { key: 'other', label: 'Other', color: '#718078' },
  { key: 'unspecified', label: 'Not Specified', color: '#9AA5A0' }
];
export const hhByKey = (k: string) => HOUSEHOLD_OCCUPATIONS.find(o => o.key === k) ?? HOUSEHOLD_OCCUPATIONS[9];

// Illustrative household-earner mix — deliberately different from the
// borrower occupation weights so the two attributes stay independent.
const HH_WEIGHTS: Record<string, number> = {
  farmer: 0.30, fisherman: 0.05, business: 0.14, laborer: 0.16, garment: 0.08,
  service: 0.07, salaried: 0.10, homemaker: 0.06, other: 0.03, unspecified: 0.01
};

const FIRST = ['Rahim', 'Karim', 'Jamal', 'Rashed', 'Nazrul', 'Faruk', 'Sagor', 'Tanvir', 'Arif', 'Sabbir', 'Mizan', 'Rakib', 'Firoz', 'Saiful', 'Golak', 'Mannan', 'Sohel', 'Imran', 'Kamal', 'Rafiq', 'Masud', 'Delwar', 'Sumon', 'Ashraful', 'Mahbub', 'Shakil', 'Ruma', 'Farhana', 'Tahmina', 'Rina', 'Shila', 'Monira', 'Salma', 'Lipi', 'Priya', 'Farzana', 'Jannat', 'Ishrat', 'Nusrat', 'Ayesha', 'Fatema', 'Khadija', 'Samira', 'Roksana', 'Shraboni', 'Milon', 'Polash', 'Biplob', 'Sajid', 'Towfiq'];
const LAST_M = ['Uddin', 'Hossain', 'Ahmed', 'Khan', 'Mia', 'Islam', 'Rahman', 'Chowdhury', 'Mridha', 'Sheikh', 'Sarker', 'Das', 'Akter', 'Mannan', 'Jahan', 'Saha', 'Dey', 'Pal', 'Mandal', 'Barua', 'Patwary', 'Molla', 'Bhowmik', 'Ghosh', 'Saha', 'Khan', 'Ali', 'Haque'];
const LAST_F = ['Akter', 'Begum', 'Khatun', 'Sultana', 'Akhter', 'Jahan', 'Ara', 'Khanam', 'Sarker', 'Saha', 'Dey', 'Akhtar', 'Khatun', 'Parvin', 'Yeasmin', 'Khatun', 'Akter', 'Sultana', 'Rahman', 'Khatun'];
const VILLAGES = ['Konabari', 'Kaliakair', 'Tongi Sadar', 'Sreepur', 'Narayanganj Sadar', 'Sonargaon', 'Kaliganj', 'Gazipur Sadar', 'Barisal Sadar', 'Bhulta'];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Assign occupation counts to sum exactly to `total` via largest remainder
function countsFor(weights: Record<string, number>, total: number): Record<string, number> {
  const raw = OCCUPATIONS.map(o => ({ key: o.key, exact: (weights[o.key] ?? 0) * total }));
  const base = Object.fromEntries(raw.map(r => [r.key, Math.floor(r.exact)]));
  let remaining = total - Object.values(base).reduce((a, b) => a + b, 0);
  const byFrac = [...raw].sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)));
  for (const r of byFrac) {
    if (remaining <= 0) break;
    base[r.key] += 1; remaining--;
  }
  return base;
}

const cache: Record<string, OccBorrower[]> = {};

export function fmBorrowers(fmId: string): OccBorrower[] {
  if (cache[fmId]) return cache[fmId];
  const fm = FIELD_MANAGERS.find(f => f.id === fmId);
  if (!fm) return [];
  const total = fm.borrowersAssigned;
  const counts = countsFor(FM_OCC_WEIGHTS[fmId] ?? {}, total);
  const rand = rng(fmId.charCodeAt(3) * 2654435761 + 97);
  const used = new Set<string>();
  const out: OccBorrower[] = [];
  let n = 0;
  for (const occ of OCCUPATIONS) {
    for (let i = 0; i < counts[occ.key]; i++) {
      let name = '';
      let isFemale = false;
      do {
        const f = FIRST[Math.floor(rand() * FIRST.length)];
        isFemale = ['Akter', 'Begum', 'Khatun', 'Sultana', 'Akhter', 'Jahan', 'Ara', 'Khanam', 'Sarker', 'Saha', 'Dey', 'Parvin', 'Yeasmin', 'Rahman'].includes(f) || rand() < 0.45;
        const l = isFemale ? LAST_F[Math.floor(rand() * LAST_F.length)] : LAST_M[Math.floor(rand() * LAST_M.length)];
        name = `${f} ${l}`;
      } while (used.has(name));
      used.add(name);
      // Gender: mostly inferred from the name, with a small share of
      // "other" / "not specified" so every category has data.
      const g = rand();
      const gender: OccBorrower['gender'] = g < 0.02 ? 'other' : g < 0.05 ? 'unspecified' : isFemale ? 'female' : 'male';
      // Household primary earner occupation — independent draw, never
      // copied from the borrower's own occupation.
      const hr = rand();
      let acc = 0; let household = 'unspecified';
      for (const [k, w] of Object.entries(HH_WEIGHTS)) { acc += w; if (hr <= acc) { household = k; break; } }
      const phone = `01${String(Math.floor(rand() * 9) + 1)}${String(Math.floor(rand() * 1e8)).padStart(8, '0').slice(0, 8)}`;
      out.push({
        id: `occ-${fmId}-${n++}`,
        name,
        occupation: occ.key,
        gender,
        household,
        phone,
        village: VILLAGES[Math.floor(rand() * VILLAGES.length)]
      });
    }
  }
  // shuffle deterministically so occupations aren't grouped
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  cache[fmId] = out;
  return out;
}

export function allBranchBorrowers(): (OccBorrower & { fmId: string; fmName: string })[] {
  return FIELD_MANAGERS.flatMap(f => fmBorrowers(f.id).map(b => ({ ...b, fmId: f.id, fmName: f.name })));
}

// ---------- stats ----------
export type OccStat = { occupation: Occupation; count: number; pct: number };

export function occupationStats(borrowers: OccBorrower[]): OccStat[] {
  const total = borrowers.length || 1;
  return OCCUPATIONS.map(o => {
    const count = borrowers.filter(b => b.occupation === o.key).length;
    return { occupation: o, count, pct: Math.round((count / total) * 1000) / 10 };
  }).filter(s => s.count > 0);
}

export function fmOccupationStats(fmId: string): OccStat[] {
  return occupationStats(fmBorrowers(fmId));
}

export function branchOccupationStats(): OccStat[] {
  return occupationStats(allBranchBorrowers());
}

export function branchTotalBorrowers() {
  return FIELD_MANAGERS.reduce((s, f) => s + f.borrowersAssigned, 0);
}

// ---------- stacked data: per FM x occupation counts ----------
export type StackedRow = { fmId: string; fmName: string; active: boolean; counts: Record<string, number>; total: number };

export function stackedByFM(): StackedRow[] {
  return FIELD_MANAGERS.map(f => {
    const borrowers = fmBorrowers(f.id);
    const counts: Record<string, number> = {};
    OCCUPATIONS.forEach(o => counts[o.key] = borrowers.filter(b => b.occupation === o.key).length);
    return { fmId: f.id, fmName: f.name, active: f.active, counts, total: borrowers.length };
  });
}

// ---------- insights (derived, never hardcoded) ----------
export function occupationInsights() {
  const branch = allBranchBorrowers();
  const total = branch.length || 1;
  const stats = occupationStats(branch);
  const top = stats[0];
  const insights: string[] = [];

  const AGRI = new Set(['farmer', 'fisherman']);
  const agriShare = branch.filter(b => AGRI.has(b.occupation)).length / total;
  const garment = stats.find(s => s.occupation.key === 'garment');

  if (top) {
    insights.push(`${top.occupation.label}s are the largest borrower group in this branch (${top.count} borrowers, ${top.pct}%).`);
  }
  if (agriShare > 0.2) {
    insights.push(`Agriculture (farming + fishing) accounts for ${Math.round(agriShare * 100)}% of branch borrowers — the dominant livelihood group.`);
  }
  if (garment && garment.pct >= 10) {
    insights.push(`Garment workers make up ${garment.pct}% of borrowers — a meaningful urban employment segment.`);
  }

  // FM with highest agriculture share vs branch average
  const rows = stackedByFM();
  const fmAgri = rows.map(r => ({
    name: r.fmName.split(' ')[0], share: (r.counts['farmer'] + r.counts['fisherman']) / (r.total || 1)
  }));
  const best = [...fmAgri].sort((a, b) => b.share - a.share)[0];
  if (best && best.share > agriShare * 1.15) {
    insights.push(`${best.name} serves a higher share of agricultural borrowers (${Math.round(best.share * 100)}%) than the branch average (${Math.round(agriShare * 100)}%).`);
  }
  const mostGarment = [...rows].sort((a, b) => (b.counts['garment'] / (b.total || 1)) - (a.counts['garment'] / (a.total || 1)))[0];
  if (mostGarment && (mostGarment.counts['garment'] / (mostGarment.total || 1)) > 0.15) {
    insights.push(`${mostGarment.fmName.split(' ')[0]}'s area has the highest garment-worker concentration (${Math.round((mostGarment.counts['garment'] / mostGarment.total) * 100)}% of their borrowers).`);
  }
  return insights.slice(0, 4);
}

// ---------- demographics analytics (gender + household earner) ----------
export type DemoStat = { key: string; label: string; label_bn?: string; color: string; count: number; pct: number };

export function genderStats(borrowers: OccBorrower[]): DemoStat[] {
  const total = borrowers.length || 1;
  return GENDERS.map(g => {
    const count = borrowers.filter(b => b.gender === g.key).length;
    return { key: g.key, label: g.label, label_bn: g.label_bn, color: g.color, count, pct: Math.round((count / total) * 100) };
  }).filter(s => s.count > 0 || s.key === 'female' || s.key === 'male');
}

export function occupationStatsFor(borrowers: OccBorrower[]): DemoStat[] {
  const total = borrowers.length || 1;
  return OCCUPATIONS.map(o => {
    const count = borrowers.filter(b => b.occupation === o.key).length;
    return { key: o.key, label: o.label, label_bn: o.label_bn, color: o.color, count, pct: Math.round((count / total) * 100) };
  }).filter(s => s.count > 0).sort((a, b) => b.count - a.count);
}

export function householdStats(borrowers: OccBorrower[]): DemoStat[] {
  const total = borrowers.length || 1;
  return HOUSEHOLD_OCCUPATIONS.map(h => {
    const count = borrowers.filter(b => b.household === h.key).length;
    return { key: h.key, label: h.label, color: h.color, count, pct: Math.round((count / total) * 100) };
  }).filter(s => s.count > 0).sort((a, b) => b.count - a.count);
}

export type GenderOccCell = { occupation: string; occLabel: string; occColor: string; counts: Record<string, number> };

// Occupation × gender matrix for the grouped bar chart.
export function occupationByGender(borrowers: OccBorrower[]): GenderOccCell[] {
  const occKeys = occupationStatsFor(borrowers).map(s => s.key);
  return occKeys.map(ok => {
    const occ = OCCUPATIONS.find(o => o.key === ok)!;
    const rows = borrowers.filter(b => b.occupation === ok);
    const counts: Record<string, number> = {};
    for (const g of GENDERS) counts[g.key] = rows.filter(b => b.gender === g.key).length;
    return { occupation: ok, occLabel: occ.label, occColor: occ.color, counts };
  });
}

export function demoInsights(borrowers: OccBorrower[]): string[] {
  const total = borrowers.length;
  if (!total) return ['No borrower records available for this selection.'];
  const out: string[] = [];
  const g = genderStats(borrowers).filter(s => s.key !== 'unspecified');
  const topG = [...g].sort((a, b) => b.count - a.count)[0];
  if (topG) out.push(`${topG.label} borrowers form the largest gender group (${topG.count} of ${total}, ${topG.pct}%).`);
  const occ = occupationStatsFor(borrowers)[0];
  if (occ) out.push(`${occ.label} is the most common borrower occupation (${occ.count} borrowers, ${occ.pct}% of the selected group).`);
  const hh = householdStats(borrowers)[0];
  if (hh) out.push(`${hh.label} is the most common household primary income source (${hh.count} households, ${hh.pct}%).`);
  const unspec = borrowers.filter(b => b.gender === 'unspecified').length;
  if (unspec / total > 0.05) out.push(`${Math.round((unspec / total) * 100)}% of records have unspecified gender — consider completing borrower profiles.`);
  const hhUnspec = borrowers.filter(b => b.household === 'unspecified').length;
  if (hhUnspec / total > 0.05) out.push(`${Math.round((hhUnspec / total) * 100)}% of households have no recorded primary earner occupation.`);
  return out.slice(0, 4);
}
