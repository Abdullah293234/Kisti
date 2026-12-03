import { supabase } from './supabase';

export async function getBorrower(id?: string | null) {
  if (!id) return null;
  const { data } = await supabase.from('borrowers').select('*').eq('id', id).maybeSingle();
  return data;
}

export async function getBorrowerByProfile(profileId?: string | null) {
  if (!profileId) return null;
  const { data } = await supabase.from('borrowers').select('*').eq('profile_id', profileId).maybeSingle();
  return data;
}

export async function borrowerName(id?: string | null) {
  const b = await getBorrower(id);
  return b?.full_name ?? 'Borrower';
}

export async function getLoanForBorrower(borrowerId?: string | null) {
  if (!borrowerId) return null;
  const { data } = await supabase.from('loans').select('*').eq('borrower_id', borrowerId).order('started_at', { ascending: false });
  return data?.[0] ?? null;
}

export async function getPaymentsForBorrower(borrowerId?: string | null) {
  if (!borrowerId) return [];
  const { data } = await supabase.from('payments').select('*').eq('borrower_id', borrowerId).order('paid_at', { ascending: false });
  return data ?? [];
}

export async function getCasesForBorrower(borrowerId?: string | null) {
  if (!borrowerId) return [];
  const { data } = await supabase.from('hardship_cases').select('*').eq('borrower_id', borrowerId).order('created_at', { ascending: false });
  return data ?? [];
}

export async function getCase(id?: string | null) {
  if (!id) return null;
  const { data } = await supabase.from('hardship_cases').select('*').eq('id', id).maybeSingle();
  return data;
}

export async function getCaseLogs(caseId?: string | null) {
  if (!caseId) return [];
  const { data } = await supabase.from('case_activity_logs').select('*').eq('case_id', caseId).order('created_at', { ascending: false });
  return data ?? [];
}

export async function getTranscript(id?: string | null) {
  if (!id) return null;
  const { data } = await supabase.from('transcripts').select('*').eq('id', id).maybeSingle();
  return data;
}

// Aggregate dated rows into the last `months` buckets (oldest -> newest)
export function monthlySeries(rows: any[], dateKey: string, valueKey?: string, months = 6) {
  const buckets: { label: string; value: number; date: Date }[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ label: d.toLocaleDateString('en', { month: 'short' }), value: 0, date: d });
  }
  rows.forEach(r => {
    const t = new Date(r[dateKey]);
    if (isNaN(t.getTime())) return;
    const b = buckets.find(x => x.date.getFullYear() === t.getFullYear() && x.date.getMonth() === t.getMonth());
    if (b) b.value += valueKey ? Number(r[valueKey] ?? 0) : 1;
  });
  return { labels: buckets.map(b => b.label), values: buckets.map(b => b.value) };
}

export function last7DaysSeries(rows: any[], dateKey: string, valueKey?: string) {
  const buckets: { label: string; value: number; dayStart: number }[] = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    buckets.push({ label: d.toLocaleDateString('en', { weekday: 'short' }), value: 0, dayStart: d.getTime() });
  }
  rows.forEach(r => {
    const t = new Date(r[dateKey]).getTime();
    if (isNaN(t)) return;
    const day = Math.floor(t / 86400000) * 86400000;
    const b = buckets.find(x => x.dayStart === day);
    if (b) b.value += valueKey ? Number(r[valueKey] ?? 0) : 1;
  });
  return { labels: buckets.map(b => b.label), values: buckets.map(b => b.value) };
}
