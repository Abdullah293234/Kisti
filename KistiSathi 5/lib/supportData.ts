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

// ---------- Feature 5: Climate & livelihood monitoring (enhanced) ----------
// Statuses are kept DISTINCT — never merged into one indicator:
// event reported vs verified · potential exposure · borrower-reported impact
// vs field-verified impact · hardship case created.
export type ClimateType = 'flood' | 'rain' | 'waterlogging' | 'drought' | 'erosion' | 'cyclone' | 'other';
export type Severity = 'watch' | 'warning' | 'severe';
export type EventStatus = 'reported' | 'verified';
export type VerifyResult = 'not_verified' | 'confirmed' | 'not_confirmed' | 'info_required';

export type ClimateEvent = {
  id: string; code: string; type: ClimateType; district: string; upazila: string;
  area: string; date: string; duration?: string; severity: Severity;
  fmIds: string[]; description: string; source: string;
  status: EventStatus; lastUpdated: string;
};

export type DisruptionCat = 'crop_damage' | 'fishing_disrupted' | 'business_interrupted' | 'work_unavailable' | 'income_reduced' | 'property_damage' | 'other' | 'no_impact';
export const DISRUPTION_CATS: { key: DisruptionCat; label: string }[] = [
  { key: 'crop_damage', label: 'Crop damage reported' },
  { key: 'fishing_disrupted', label: 'Fishing activity disrupted' },
  { key: 'business_interrupted', label: 'Business activity interrupted' },
  { key: 'work_unavailable', label: 'Daily work unavailable' },
  { key: 'income_reduced', label: 'Household income reduced' },
  { key: 'property_damage', label: 'Property/asset damage reported' },
  { key: 'other', label: 'Other' },
  { key: 'no_impact', label: 'No impact reported' }
];
export const disruptionLabel = (k: string) => DISRUPTION_CATS.find(d => d.key === k)?.label ?? k;

export type BorrowerImpact = {
  id: string; eventId: string; borrowerId: string; borrowerName: string;
  fmId: string; fmName: string; occupation: string; householdOccupation: string;
  reportedSituation: string; disruption: DisruptionCat;
  reportedAt: string; reportedBy: string;
  verification: VerifyResult; verifiedAt?: string; verifiedBy?: string; verifyNotes?: string;
  caseCreated: boolean; caseId?: string;
};

export type ClimateActivity = {
  id: string; eventId: string; at: string; actor: string; actorRole: string;
  action: string; from?: string; to?: string; note?: string; aiAssisted?: boolean;
};

const FM_NAMES: Record<string, string> = Object.fromEntries(FIELD_MANAGERS.map(f => [f.id, f.name]));

// 6 illustrative events across Bangladesh districts — demo data only.
export const CLIMATE_EVENTS: ClimateEvent[] = [
  { id: 'ev-1', code: 'CLM-2401', type: 'flood', district: 'Kishoreganj', upazila: 'Kotaripara', area: 'Kotaripara river belt', date: daysAgo(4), duration: '5 days ongoing', severity: 'severe', fmIds: ['fm-01', 'fm-02'], description: 'Illustrative flood event — extensive inundation reported along the Old Brahmaputra tributaries. Standing water reported in low-lying villages.', source: 'Field report + union parishad notice (demo)', status: 'verified', lastUpdated: daysAgo(1) },
  { id: 'ev-2', code: 'CLM-2402', type: 'waterlogging', district: 'Dhaka', upazila: 'Savar', area: 'Savar lowlands', date: daysAgo(9), duration: '3 days', severity: 'warning', fmIds: ['fm-03'], description: 'Localized waterlogging after heavy monsoon rain; several village roads impassable for rickshaws.', source: 'FM radio check-in (demo)', status: 'reported', lastUpdated: daysAgo(2) },
  { id: 'ev-3', code: 'CLM-2403', type: 'drought', district: 'Rajshahi', upazila: 'Godagari', area: 'Godagari dry belt', date: daysAgo(16), duration: '3 weeks', severity: 'watch', fmIds: ['fm-04'], description: 'Below-average rainfall affecting dry-season cropping; farmers reporting delayed irrigation.', source: 'Seasonal bulletin (demo)', status: 'reported', lastUpdated: daysAgo(6) },
  { id: 'ev-4', code: 'CLM-2404', type: 'other', district: 'Barisal', upazila: 'Banaripara', area: 'Coastal river channels', date: daysAgo(21), duration: '1 week', severity: 'warning', fmIds: ['fm-05'], description: 'Reported disruption to fishing activity — catch volumes reportedly down; unverified. (Fishing disruption logged under Other climate-related disruption.)', source: 'Borrower report via FM (demo)', status: 'reported', lastUpdated: daysAgo(5) } as ClimateEvent,
  { id: 'ev-5', code: 'CLM-2405', type: 'cyclone', district: 'Khulna', upazila: 'Dacope', area: 'Dacope coast', date: daysAgo(34), duration: '48 hours', severity: 'severe', fmIds: ['fm-02'], description: 'Illustrative cyclone landfall with storm surge; housing and embankments reported damaged.', source: 'Met office bulletin + field assessment (demo)', status: 'verified', lastUpdated: daysAgo(10) },
  { id: 'ev-6', code: 'CLM-2406', type: 'erosion', district: 'Jamalpur', upazila: 'Sarishabari', area: 'Brahmaputra bank villages', date: daysAgo(12), duration: 'Ongoing', severity: 'warning', fmIds: ['fm-01'], description: 'River erosion reported to have consumed farmland and two homestead plots.', source: 'Union disaster report (demo)', status: 'reported', lastUpdated: daysAgo(3) }
];

export const CLIMATE_TYPE_META: Record<ClimateType, { label: string; icon: string; color: string }> = {
  flood: { label: 'Flood', icon: 'water-outline', color: '#2F6FED' },
  rain: { label: 'Heavy rainfall', icon: 'rainy-outline', color: '#0E8A8A' },
  waterlogging: { label: 'Waterlogging', icon: 'layers-outline', color: '#6C4BD8' },
  drought: { label: 'Drought', icon: 'sunny-outline', color: '#F39A32' },
  erosion: { label: 'River erosion', icon: 'git-branch-outline', color: '#925A17' },
  cyclone: { label: 'Cyclone', icon: 'cyclone-outline', color: '#B64242' },
  other: { label: 'Other disruption', icon: 'alert-circle-outline', color: '#718078' }
};
export const SEVERITY_META: Record<Severity, { label: string; color: string }> = {
  watch: { label: 'Watch', color: '#F39A32' },
  warning: { label: 'Warning', color: '#B64242' },
  severe: { label: 'Severe', color: '#8B1E1E' }
};
export const VERIFY_META: Record<VerifyResult, { label: string; color: string }> = {
  not_verified: { label: 'Not yet verified', color: '#9AA5A0' },
  confirmed: { label: 'Impact confirmed', color: '#08764F' },
  not_confirmed: { label: 'Not confirmed', color: '#718078' },
  info_required: { label: 'Info required', color: '#F39A32' }
};

// Occupations plausibly relevant per event type — exposure needs BOTH
// geographic (event→FM→borrower area) AND livelihood relevance.
const EVENT_OCC_RELEVANCE: Record<ClimateType, Set<string>> = {
  flood: new Set(['farmer', 'fisherman', 'laborer', 'business']),
  rain: new Set(['farmer', 'laborer', 'business']),
  waterlogging: new Set(['laborer', 'business', 'garment']),
  drought: new Set(['farmer', 'fisherman']),
  erosion: new Set(['farmer', 'fisherman', 'laborer']),
  cyclone: new Set(['farmer', 'fisherman', 'laborer', 'business', 'garment']),
  other: new Set(['farmer', 'laborer', 'business'])
};

// Borrowers potentially exposed to an event: borrower must belong to an FM
// assigned to the event AND have a livelihood relevant to the event type.
// Location granularity is "FM service area" — finer location not available,
// so unverified-location borrowers are labelled accordingly.
export function exposedBorrowers(event: ClimateEvent): BranchBorrower[] {
  return allBranchBorrowers().filter(b =>
    event.fmIds.includes(b.fmId) && EVENT_OCC_RELEVANCE[event.type].has(b.occupation)
  );
}
export function uniqueExposedBorrowers(events: ClimateEvent[]): number {
  const ids = new Set<string>();
  events.forEach(e => exposedBorrowers(e).forEach(b => ids.add(b.id)));
  return ids.size;
}

// Borrower impact records — deterministic per event.
export function borrowerImpacts(eventId?: string | string[]): BorrowerImpact[] {
  const ids = Array.isArray(eventId) ? eventId : eventId ? [eventId] : null;
  const events = ids ? CLIMATE_EVENTS.filter(e => ids.includes(e.id)) : CLIMATE_EVENTS;
  const rand = rng(9917);
  const out: BorrowerImpact[] = [];
  events.forEach(ev => {
    const pool = exposedBorrowers(ev).slice(0, 14);
    pool.forEach((b, i) => {
      const reported = rand() < 0.55;
      const v = rand();
      const verification: VerifyResult = !reported ? 'not_verified'
        : v < 0.3 ? 'confirmed' : v < 0.45 ? 'not_confirmed' : v < 0.6 ? 'info_required' : 'not_verified';
      const cat = DISRUPTION_CATS[Math.floor(rand() * (reported ? 7 : 8))].key as DisruptionCat;
      const caseCreated = verification === 'confirmed' && rand() < 0.6;
      out.push({
        id: `bi-${ev.id}-${i}`, eventId: ev.id,
        borrowerId: b.id, borrowerName: b.name, fmId: b.fmId, fmName: b.fmName,
        occupation: b.occupation, householdOccupation: b.household,
        reportedSituation: reported
          ? `${disruptionLabel(cat)} — reported by borrower during field contact.`
          : 'No impact reported yet — pending field check.',
        disruption: cat, reportedAt: reported ? daysAgo(1 + Math.floor(rand() * 15)) : '',
        reportedBy: reported ? 'Borrower (via FM)' : '',
        verification, verifiedAt: verification !== 'not_verified' ? daysAgo(Math.floor(rand() * 6)) : undefined,
        verifiedBy: verification !== 'not_verified' ? b.fmName : undefined,
        verifyNotes: verification === 'confirmed' ? 'Field visit confirmed reported disruption.' : verification === 'not_confirmed' ? 'Visit found no significant disruption.' : undefined,
        caseCreated, caseId: caseCreated ? `case-${b.fmId}-${i % 5}` : undefined
      });
    });
  });
  return out;
}

// Activity timeline per event — append-only history.
export function eventActivity(eventId: string): ClimateActivity[] {
  const ev = CLIMATE_EVENTS.find(e => e.id === eventId);
  if (!ev) return [];
  const acts: ClimateActivity[] = [
    { id: 'a1', eventId, at: ev.date, actor: 'System', actorRole: 'system', action: 'Climate event reported', to: 'reported', note: ev.source }
  ];
  ev.fmIds.forEach((fm, i) => acts.push({
    id: `a-fm-${i}`, eventId, at: daysAgo(Math.max(0, Math.round((Date.now() - new Date(ev.date).getTime()) / 86400000) - 1)),
    actor: FM_NAMES[fm], actorRole: 'field_manager', action: 'Event assigned to Field Manager', to: 'assigned', note: `${FM_NAMES[fm]} — ${ev.area}`
  }));
  const impacts = borrowerImpacts(eventId);
  const confirmed = impacts.filter(b => b.verification === 'confirmed').length;
  if (ev.status === 'verified') acts.push({ id: 'a-v', eventId, at: ev.lastUpdated, actor: ev.fmIds.map(f => FM_NAMES[f]).join(' & '), actorRole: 'field_manager', action: 'Event verified in field', from: 'reported', to: 'verified', note: 'Physical verification completed — event status confirmed. Borrower impacts remain separate.' });
  const reportedCount = impacts.filter(b => b.reportedSituation && !b.reportedSituation.startsWith('No impact')).length;
  if (reportedCount) acts.push({ id: 'a-i', eventId, at: daysAgo(2), actor: 'Field teams', actorRole: 'field_manager', action: 'Borrower impact reports submitted', note: `${reportedCount} borrower-reported impacts logged` });
  const caseCount = impacts.filter(b => b.caseCreated).length;
  if (caseCount) acts.push({ id: 'a-c', eventId, at: daysAgo(1), actor: 'Field Managers', actorRole: 'field_manager', action: 'Related hardship cases created', note: `${caseCount} cases linked to this event — pending Branch Manager review`, aiAssisted: false });
  return acts.sort((a, b) => a.at.localeCompare(b.at));
}

// Occupation exposure breakdown for charts.
export function exposureByOccupation(eventIds?: string[]) {
  const events = eventIds?.length ? CLIMATE_EVENTS.filter(e => eventIds.includes(e.id)) : CLIMATE_EVENTS;
  const borrowers = new Map<string, number>();
  const seen = new Set<string>();
  events.forEach(ev => exposedBorrowers(ev).forEach(b => {
    const key = `${ev.id}:${b.id}`;
    if (seen.has(key)) return; seen.add(key);
    borrowers.set(b.occupation, (borrowers.get(b.occupation) ?? 0) + 1);
  }));
  const total = [...borrowers.values()].reduce((s, v) => s + v, 0) || 1;
  return [...borrowers.entries()]
    .map(([k, v]) => ({ key: k, label: occByKey(k).label, color: occByKey(k).color, count: v, pct: Math.round((v / total) * 100) }))
    .sort((a, b) => b.count - a.count);
}

export function eventsByType(events: ClimateEvent[]) {
  const m = new Map<ClimateType, number>();
  events.forEach(e => m.set(e.type, (m.get(e.type) ?? 0) + 1));
  return [...m.entries()].map(([k, v]) => ({ key: k, label: CLIMATE_TYPE_META[k].label, color: CLIMATE_TYPE_META[k].color, value: v }));
}
export function eventsBySeverity(events: ClimateEvent[]) {
  return (['watch', 'warning', 'severe'] as Severity[]).map(s => ({
    key: s, label: SEVERITY_META[s].label, color: SEVERITY_META[s].color,
    value: events.filter(e => e.severity === s).length
  })).filter(s => s.value > 0);
}
export function fmVerificationActivity(fmId?: string) {
  const impacts = borrowerImpacts();
  return FIELD_MANAGERS.filter(f => !fmId || f.id === fmId).map(f => {
    const mine = impacts.filter(b => b.fmId === f.id);
    return {
      fmId: f.id, fmName: f.name.split(' ')[0],
      assigned: mine.length,
      completed: mine.filter(b => b.verification !== 'not_verified').length,
      pending: mine.filter(b => b.verification === 'not_verified').length
    };
  });
}
export function climateSummary(events: ClimateEvent[]) {
  const impacts = borrowerImpacts(events.map(e => e.id));
  return {
    events: events.length,
    exposed: uniqueExposedBorrowers(events),
    verified: events.filter(e => e.status === 'verified').length,
    pendingVerify: events.filter(e => e.status === 'reported').length,
    reportedImpacts: impacts.filter(b => b.reportedAt).length,
    confirmedImpacts: impacts.filter(b => b.verification === 'confirmed').length,
    cases: impacts.filter(b => b.caseCreated).length
  };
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
