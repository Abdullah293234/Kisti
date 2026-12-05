// Shared mock data for support alerts, climate monitoring, policy assistant,
// payment reconciliation, complaints queue, consent & correction requests.
// Frontend-only illustrative demo data — no backend, no real AI, no real payments.
import { FIELD_MANAGERS } from './fieldData';
import { allBranchBorrowers, OCCUPATIONS, occByKey, type OccBorrower } from './occupationData';

// ---------- deterministic rng ----------
function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

export type BranchBorrower = OccBorrower & { fmId: string; fmName: string };

// ---------- Feature 1: Early warning / support alerts ----------
export type AlertCategory = 'normal' | 'attention' | 'follow_up' | 'verification';
export type SupportAlert = {
  id: string; borrowerId: string; borrowerName: string; borrowerCode: string;
  fmId: string; fmName: string; category: AlertCategory;
  indicators: string[]; reason: string; caseId?: string;
  recommendedAction: string; verification: 'pending' | 'verified' | 'dismissed';
  createdAt: string; reviewed: boolean;
};

const ALERT_ACTIONS: Record<AlertCategory, string> = {
  normal: 'Routine monitoring — no action needed',
  attention: 'Schedule a wellness check-in visit',
  follow_up: 'Complete follow-up visit and update case notes',
  verification: 'Verify reported hardship before any action'
};

// Transparent rule-based generation from the borrower dataset.
export function supportAlerts(fmId?: string): SupportAlert[] {
  const borrowers = fmId ? allBranchBorrowers().filter(b => b.fmId === fmId) : allBranchBorrowers();
  const rand = rng(20240);
  const out: SupportAlert[] = [];
  borrowers.forEach((b, i) => {
    const r = rand();
    // ~18% attention, ~10% follow-up, ~8% verification, rest normal (sample only non-normal to keep list useful)
    let cat: AlertCategory | null = null;
    const indicators: string[] = [];
    if (r < 0.08) {
      cat = 'verification';
      indicators.push('Borrower-reported income reduction', 'Awaiting field verification');
    } else if (r < 0.18) {
      cat = 'follow_up';
      indicators.push('Repeated partial installment', 'Active hardship case on file');
    } else if (r < 0.36) {
      cat = 'attention';
      indicators.push('Recent installment delay', 'Household income disruption reported');
    }
    if (!cat) return;
    out.push({
      id: `al-${b.fmId}-${i}`,
      borrowerId: b.id, borrowerName: b.name, borrowerCode: b.id.toUpperCase(),
      fmId: b.fmId, fmName: b.fmName, category: cat,
      indicators,
      reason: `${indicators[0]} reported for ${occByKey(b.occupation).label.toLowerCase()} household — rule-based flag, not a credit judgment.`,
      caseId: r < 0.3 ? `case-${b.fmId}-${i % 7}` : undefined,
      recommendedAction: ALERT_ACTIONS[cat],
      verification: cat === 'verification' ? 'pending' : r < 0.12 ? 'verified' : 'pending',
      createdAt: daysAgo(1 + Math.floor(rand() * 20)),
      reviewed: rand() < 0.4
    });
  });
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const ALERT_CATEGORY_META: Record<AlertCategory, { label: string; color: string }> = {
  normal: { label: 'Normal monitoring', color: '#718078' },
  attention: { label: 'Attention required', color: '#F39A32' },
  follow_up: { label: 'Follow-up needed', color: '#2F6FED' },
  verification: { label: 'Pending verification', color: '#6C4BD8' }
};

// ---------- Feature 5: Climate & livelihood monitoring ----------
export type ClimateEvent = {
  id: string; type: 'flood' | 'rain' | 'drought' | 'waterlogging' | 'agri' | 'fishing';
  area: string; severity: 'watch' | 'warning' | 'severe';
  date: string; description: string; affectedFms: string[];
  verified: boolean; note: string;
};

export const CLIMATE_EVENTS: ClimateEvent[] = [
  { id: 'cl-1', type: 'flood', area: 'Kishoreganj river belt', severity: 'severe', date: daysAgo(4), description: 'Illustrative flood event — northern districts reporting inundation.', affectedFms: ['fm-01', 'fm-02'], verified: true, note: 'Verified by regional field reports (demo).' },
  { id: 'cl-2', type: 'waterlogging', area: 'Dhaka outskirts', severity: 'warning', date: daysAgo(9), description: 'Localized waterlogging after heavy rain — some roads impassable.', affectedFms: ['fm-03'], verified: false, note: 'Awaiting field verification.' },
  { id: 'cl-3', type: 'drought', area: 'Rajshahi region', severity: 'watch', date: daysAgo(16), description: 'Below-average rainfall affecting dry-season cropping.', affectedFms: ['fm-04'], verified: false, note: 'Seasonal watch — no confirmed losses.' },
  { id: 'cl-4', type: 'fishing', area: 'Coastal belt (illustrative)', severity: 'warning', date: daysAgo(21), description: 'Reported disruption to fishing activity — unverified.', affectedFms: ['fm-05'], verified: false, note: 'Requires borrower-level confirmation.' },
  { id: 'cl-5', type: 'agri', area: 'Gazipur outskirts', severity: 'watch', date: daysAgo(27), description: 'Pest pressure reported on vegetable plots.', affectedFms: ['fm-01'], verified: false, note: 'Monitor only.' }
];

export const CLIMATE_TYPE_META: Record<ClimateEvent['type'], { label: string; icon: string; color: string }> = {
  flood: { label: 'Flood', icon: 'water-outline', color: '#2F6FED' },
  rain: { label: 'Heavy rainfall', icon: 'rainy-outline', color: '#0E8A8A' },
  drought: { label: 'Drought', icon: 'sunny-outline', color: '#F39A32' },
  waterlogging: { label: 'Waterlogging', icon: 'layers-outline', color: '#6C4BD8' },
  agri: { label: 'Agricultural disruption', icon: 'leaf-outline', color: '#08764F' },
  fishing: { label: 'Fishing disruption', icon: 'fish-outline', color: '#0E8A8A' }
};

// Borrowers whose occupation plausibly intersects a disruption type —
// exposure ≠ loss; verification required before any conclusion.
export function climateExposure(fmId?: string) {
  const borrowers = fmId ? allBranchBorrowers().filter(b => b.fmId === fmId) : allBranchBorrowers();
  return borrowers.filter(b => ['farmer', 'fisherman', 'laborer'].includes(b.occupation));
}

// ---------- Feature 4: MFI Policy assistant ----------
export type PolicyDoc = { id: string; title: string; section: string; text: string; ref: string };
export const POLICY_DOCS: PolicyDoc[] = [
  { id: 'p1', title: 'Hardship Case Handling Procedure', section: '§3.1 Intake & documentation', text: 'Field Managers must document the borrower\'s stated difficulty, supporting evidence and household context using the case form or voice note. Cases are submitted to the Branch Manager for review.', ref: 'POL-HRD-001 §3.1' },
  { id: 'p2', title: 'Hardship Case Handling Procedure', section: '§3.4 Review timeline', text: 'The Branch Manager must acknowledge receipt within 3 working days and record a decision or an information request within 10 working days. Borrowers must be notified of the outcome.', ref: 'POL-HRD-001 §3.4' },
  { id: 'p3', title: 'Required documents for hardship cases', section: '§4.2 Supporting evidence', text: 'Depending on the reported cause: medical note or hospital slip (illness), market/business records (income loss), or a field verification note (livelihood disruption). Original documents are not required at intake.', ref: 'POL-HRD-001 §4.2' },
  { id: 'p4', title: 'Illness & emergency hardship', section: '§5.1 Special provisions', text: 'When a borrower reports serious illness, the Field Manager should record the report immediately, mark the case as urgent, and request a medical certificate if available. Emergency cases may qualify for expedited review.', ref: 'POL-EHR-002 §5.1' },
  { id: 'p5', title: 'Payment discrepancy handling', section: '§6.3 Reconciliation', text: 'If a borrower reports a payment not reflected in their passbook, staff should check the transaction reference with the payment provider record, wait one working day for ledger posting, then escalate to the Branch Manager if still unmatched.', ref: 'POL-PAY-003 §6.3' },
  { id: 'p6', title: 'Field verification standards', section: '§7.2 Verification', text: 'Borrower-reported information is "reported" until verified by a field visit or document. Staff must not treat unverified reports as confirmed facts in case decisions.', ref: 'POL-FLD-004 §7.2' }
];

export type PolicyAnswer = { policy: PolicyDoc[]; explanation: string; docs: string[]; nextStep: string };
export function policyAnswer(question: string): PolicyAnswer {
  const q = question.toLowerCase();
  const pick = (keys: string[]) => POLICY_DOCS.filter(p => keys.some(k => `${p.title} ${p.section} ${p.text}`.toLowerCase().includes(k)));
  let docs = pick([]);
  if (/illness|sick|hospital|medical|অসুস্থ/.test(q)) docs = pick(['illness', 'medical', 'urgent']);
  else if (/document|paper|attachment|প্রমাণ/.test(q)) docs = pick(['documents', 'evidence']);
  else if (/payment|reflect|bkash|nagad|rocket|টাকা|পেমেন্ট/.test(q)) docs = pick(['payment', 'reconcil', 'transaction']);
  else if (/process|review|procedure|কীভাবে|প্রক্রিয়া/.test(q)) docs = pick(['procedure', 'review', 'timeline']);
  else if (/verify|verification|field visit|যাচাই/.test(q)) docs = pick(['verification', 'field']);
  else docs = POLICY_DOCS.slice(0, 2);
  const first = docs[0];
  return {
    policy: docs,
    explanation: first
      ? `Based on the sample policy "${first.title}" (${first.section}): ${first.text}`
      : 'No relevant policy found in the sample policy set.',
    docs: docs.length ? docs.map(d => d.ref) : ['No references'],
    nextStep: first
      ? 'Follow the procedure above and record the action in the case timeline. Final decisions remain with authorized staff.'
      : 'Try rephrasing, or consult the full policy guide.'
  };
}
export const POLICY_SUGGESTIONS = [
  'What is the hardship review process?',
  'What documents are required for a hardship case?',
  'What procedure applies when a borrower reports illness?',
  'What should a Field Manager do when a payment is not reflected?'
];

// ---------- Feature 6: Complaints (staff view) ----------
export type StaffComplaint = {
  id: string; ref: string; borrowerName: string; fmId: string; fmName: string;
  category: string; subject: string; status: 'submitted' | 'under_review' | 'info_required' | 'resolved' | 'closed';
  sensitive: boolean; createdAt: string; updatedAt: string; assignedTo?: string; resolution?: string;
};
const COMP_CATS = ['Incorrect installment record', 'Payment not reflected', 'Unexpected charges', 'Staff behaviour', 'Personal information correction', 'Loan information issue', 'Other'];
export function staffComplaints(fmId?: string): StaffComplaint[] {
  const borrowers = fmId ? allBranchBorrowers().filter(b => b.fmId === fmId) : allBranchBorrowers();
  const rand = rng(777);
  return borrowers.slice(0, fmId ? 8 : 24).map((b, i) => {
    const cat = COMP_CATS[Math.floor(rand() * COMP_CATS.length)];
    const st = ['submitted', 'under_review', 'info_required', 'resolved', 'closed'][Math.floor(rand() * 5)] as StaffComplaint['status'];
    return {
      id: `cmp-${b.fmId}-${i}`, ref: `CMP-${String(1000 + i).padStart(4, '0')}`,
      borrowerName: b.name, fmId: b.fmId, fmName: b.fmName,
      category: cat, subject: `${cat} — ${b.name.split(' ')[0]}`,
      status: st, sensitive: cat === 'Staff behaviour' || cat === 'Personal information correction',
      createdAt: daysAgo(2 + Math.floor(rand() * 30)), updatedAt: daysAgo(Math.floor(rand() * 5)),
      assignedTo: st === 'under_review' || st === 'resolved' ? 'Branch Manager' : undefined,
      resolution: st === 'resolved' ? 'Reviewed and corrected in demo records.' : undefined
    };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// ---------- Feature 11: Payment reconciliation ----------
export type ReconRow = {
  paymentRef: string; borrowerId: string; borrowerName: string; fmId: string;
  loanId: string; installment: number; method: string; amount: number;
  status: string; ledger: 'matched' | 'pending' | 'unmatched' | 'failed' | 'duplicate';
};
export function reconciliationRows(fmId?: string): ReconRow[] {
  const borrowers = fmId ? allBranchBorrowers().filter(b => b.fmId === fmId) : allBranchBorrowers();
  const methods = ['bKash', 'Nagad', 'Rocket'];
  const rand = rng(4242);
  const ledgerStates: ReconRow['ledger'][] = ['matched', 'matched', 'matched', 'pending', 'unmatched', 'failed', 'duplicate'];
  return borrowers.slice(0, fmId ? 15 : 40).map((b, i) => {
    const ledger = ledgerStates[Math.floor(rand() * ledgerStates.length)];
    return {
      paymentRef: `TXN-DEMO-${String(88000 + i * 7)}`,
      borrowerId: b.id, borrowerName: b.name, fmId: b.fmId,
      loanId: `LN-${b.id.slice(-3).toUpperCase()}${i}`, installment: 3 + (i % 9),
      method: methods[i % 3], amount: 2500 + (i % 5) * 500,
      status: ledger === 'failed' ? 'failed' : 'paid',
      ledger
    };
  });
}
export const LEDGER_META: Record<ReconRow['ledger'], { label: string; color: string }> = {
  matched: { label: 'Matched', color: '#08764F' },
  pending: { label: 'Pending verification', color: '#F39A32' },
  unmatched: { label: 'Unmatched', color: '#B64242' },
  failed: { label: 'Failed', color: '#B64242' },
  duplicate: { label: 'Duplicate — review', color: '#6C4BD8' }
};

// ---------- Feature 10: Correction requests ----------
export type CorrectionRequest = {
  id: string; ref: string; field: string; currentValue: string; requestedValue: string;
  status: 'submitted' | 'under_review' | 'approved' | 'rejected'; createdAt: string; note?: string;
};
export function correctionRequests(): CorrectionRequest[] {
  return [
    { id: 'cr-1', ref: 'COR-1001', field: 'Phone number', currentValue: '01711-XXXXXX', requestedValue: '01812-345678', status: 'under_review', createdAt: daysAgo(3), note: 'Borrower says old number is disconnected.' },
    { id: 'cr-2', ref: 'COR-1002', field: 'Occupation', currentValue: 'Day Laborer', requestedValue: 'Small Business Owner', status: 'submitted', createdAt: daysAgo(1) },
    { id: 'cr-3', ref: 'COR-1003', field: 'Village', currentValue: 'Baruripara', requestedValue: 'Narayanganj Sadar', status: 'approved', createdAt: daysAgo(12), note: 'Verified during field visit.' }
  ];
}

// ---------- Feature 9: Consent records ----------
export const CONSENT_RECORDS = [
  { id: 'cs-1', item: 'Name, phone & address', purpose: 'Loan servicing and field visits', status: 'granted', date: daysAgo(400) },
  { id: 'cs-2', item: 'Loan & repayment history', purpose: 'Account management and statements', status: 'granted', date: daysAgo(400) },
  { id: 'cs-3', item: 'Household & income information', purpose: 'Hardship assessment and support', status: 'granted', date: daysAgo(120) },
  { id: 'cs-4', item: 'Voice notes (Bangla)', purpose: 'Case documentation by Field Manager', status: 'granted', date: daysAgo(60) },
  { id: 'cs-5', item: 'Data sharing with partner MFIs', purpose: 'Credit bureau reporting', status: 'not_granted', date: daysAgo(400) }
];

export { FIELD_MANAGERS };
