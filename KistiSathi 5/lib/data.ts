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
