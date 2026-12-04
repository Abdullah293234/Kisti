// Extra feature mock data — visits, groups, approvals, literacy, documents,
// referrals, offline queue. Frontend-only, deterministic, no backend.

import { FIELD_MANAGERS } from './fieldData';
import { OCCUPATIONS } from './occupationData';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// ---------- Field visit planner (FM) ----------
export type Visit = {
  id: string; borrower: string; village: string; purpose: string;
  time: string; status: 'pending' | 'done' | 'skipped'; checkedInAt?: string;
};

const VISIT_PURPOSES = ['Instalment collection', 'Case follow-up', 'Document collection', 'Borrower onboarding', 'Group meeting'];
const VISIT_VILLAGES = ['Konabari', 'Kaliakair', 'Tongi Sadar', 'Sreepur', 'Narayanganj Sadar', 'Sonargaon', 'Kaliganj'];

export function todayVisits(fmId: string): Visit[] {
  const fm = FIELD_MANAGERS.find(f => f.id === fmId);
  const rand = rng((fmId.charCodeAt(3) + 1) * 4241);
  const count = 4 + Math.floor(rand() * 3);
  const names = ['Rahim Uddin', 'Sharmin Khatun', 'Jamal Hossain', 'Fatema Begum', 'Karim Mia', 'Ayesha Siddika', 'Nurul Islam', 'Roksana Akter', 'Delwar Hossain', 'Monira Begum'];
  const out: Visit[] = [];
  for (let i = 0; i < count; i++) {
    const status: Visit['status'] = i === 0 ? 'done' : i === count - 1 ? 'pending' : rand() < 0.55 ? 'done' : 'pending';
    out.push({
      id: `visit-${fmId}-${i}`,
      borrower: names[Math.floor(rand() * names.length)],
      village: VISIT_VILLAGES[Math.floor(rand() * VISIT_VILLAGES.length)],
      purpose: VISIT_PURPOSES[Math.floor(rand() * VISIT_PURPOSES.length)],
      time: `${8 + Math.floor(rand() * 4)}:${String(Math.floor(rand() * 60)).padStart(2, '0')} AM`,
      status,
      checkedInAt: status === 'done' ? new Date(Date.now() - (count - i) * 3600000).toISOString() : undefined
    });
  }
  return out.sort((a, b) => a.time.localeCompare(b.time));
}

// Weekly attendance for the logged-in FM (Mon-Sun check-in flags)
export function weekAttendance(fmId: string) {
  const rand = rng((fmId.charCodeAt(3) + 1) * 991);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const todayIdx = (new Date().getDay() + 6) % 7;
  return days.map((d, i) => ({
    day: d,
    visited: i <= todayIdx ? rand() < 0.85 : null, // null = future
    collections: i <= todayIdx ? Math.round(rand() * 8) : null
  }));
}

// ---------- Offline sync queue (FM) ----------
export type SyncItem = { id: string; kind: string; summary: string; createdAt: string; synced: boolean };

export function offlineQueue(): SyncItem[] {
  const rand = rng(777);
  const kinds = ['Hardship case', 'Voice note', 'Payment collection', 'Visit log', 'Document upload'];
  return Array.from({ length: 5 }, (_, i) => ({
    id: `sync-${i}`,
    kind: kinds[i % kinds.length],
    summary: ['Case KS-HC-1042 drafted offline', 'Voice note 02:14 pending upload', '৳3,000 collection from Konabari', 'Visit completed — Sreepur route', 'NID photo captured for borrower'][i % 5],
    createdAt: new Date(Date.now() - (i + 1) * 5400000).toISOString(),
    synced: i > 1 // first 3 pending, rest already synced
  }));
}

// ---------- Self-help groups (BM) ----------
export type SelfHelpGroup = {
  id: string; name: string; center: string; members: number; loans: number;
  meetingDay: string; attendance: number; jointLiability: boolean; leader: string;
};

export const GROUPS: SelfHelpGroup[] = [
  { id: 'grp-01', name: 'Shapla Group', center: 'Konabari Center 1', members: 18, loans: 16, meetingDay: 'Tuesday', attendance: 92, jointLiability: true, leader: 'Sharmin Khatun' },
  { id: 'grp-02', name: 'Monpura Group', center: 'Tongi Center 2', members: 15, loans: 14, meetingDay: 'Wednesday', attendance: 84, jointLiability: true, leader: 'Jamal Hossain' },
  { id: 'grp-03', name: 'Nilphamari Group', center: 'Sreepur Center 1', members: 20, loans: 17, meetingDay: 'Thursday', attendance: 78, jointLiability: false, leader: 'Fatema Begum' },
  { id: 'grp-04', name: 'Komola Group', center: 'Narayanganj Center 3', members: 12, loans: 10, meetingDay: 'Saturday', attendance: 88, jointLiability: true, leader: 'Karim Mia' },
  { id: 'grp-05', name: 'Shimul Group', center: 'Sonargaon Center 2', members: 16, loans: 13, meetingDay: 'Sunday', attendance: 71, jointLiability: false, leader: 'Ayesha Siddika' }
];

// ---------- Approval workflow (BM) ----------
export type Approval = {
  id: string; applicant: string; product: string; amount: number; docsComplete: number; docsTotal: number;
  stage: 'application' | 'verification' | 'approved' | 'disbursed'; submittedAt: string; riskNote: string;
};

export function approvalQueue(): Approval[] {
  const rand = rng(4242);
  const names = ['Nurul Islam', 'Roksana Akter', 'Delwar Hossain', 'Monira Begum', 'Shahidul Islam', 'Rumana Khatun', 'Abdul Malek', 'Salma Akter'];
  const products = ['Agriculture loan', 'Small business loan', 'Education loan', 'Health emergency loan'];
  const stages: Approval['stage'][] = ['application', 'verification', 'approved', 'disbursed'];
  return names.map((n, i) => {
    const docsTotal = 4;
    const docsComplete = 2 + Math.floor(rand() * 3);
    return {
      id: `appr-${i + 1}`, applicant: n,
      product: products[Math.floor(rand() * products.length)],
      amount: Math.round((20000 + rand() * 80000) / 1000) * 1000,
      docsComplete: Math.min(docsComplete, docsTotal), docsTotal,
      stage: stages[Math.floor(rand() * 3)], // few disbursed
      submittedAt: new Date(Date.now() - (i + 1) * 2 * 86400000).toISOString(),
      riskNote: rand() < 0.3 ? 'Thin credit file — manual review advised' : 'Standard profile'
    };
  });
}

// ---------- Workload heatmap (BM): FM x weekday intensity ----------
export function workloadMatrix() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return FIELD_MANAGERS.map((fm, fi) => {
    const rand = rng(fi * 131 + 17);
    return {
      fmId: fm.id, fmName: fm.name.split(' ')[0], active: fm.active,
      cells: days.map(() => Math.round(rand() * 10)) // 0-10 intensity
    };
  });
}

// ---------- At-risk borrowers (BM): derived from loans+payments ----------
export type RiskRow = {
  borrowerId: string; name: string; phone: string; outstanding: number;
  daysOverdue: number; bucket: '1-30' | '31-60' | '61-90' | '90+'; missedEmis: number; suggestedAction: string;
};

export function riskRows(borrowers: any[], loans: any[], payments: any[]): RiskRow[] {
  const now = Date.now();
  const rows: RiskRow[] = [];
  for (const loan of loans.filter(l => l.status === 'active')) {
    const b = borrowers.find(x => x.id === loan.borrower_id);
    if (!b) continue;
    const pending = payments.filter(p => p.borrower_id === b.id && p.status === 'pending');
    const paidCount = payments.filter(p => p.borrower_id === b.id && p.status === 'paid').length;
    // days overdue: use next_due_date if past, else estimate from missed pending count
    let days = 0;
    if (loan.next_due_date) days = Math.floor((now - new Date(loan.next_due_date).getTime()) / 86400000);
    if (days <= 0) days = pending.length * 30;
    if (days <= 0) continue; // not at risk
    const missed = Math.max(pending.length, Math.ceil(days / 30));
    const bucket: RiskRow['bucket'] = days <= 30 ? '1-30' : days <= 60 ? '31-60' : days <= 90 ? '61-90' : '90+';
    const action = bucket === '1-30' ? 'Send reminder + call' : bucket === '31-60' ? 'Field visit scheduled' : bucket === '61-90' ? 'Restructuring review' : 'Escalate to branch manager';
    rows.push({
      borrowerId: b.id, name: b.full_name, phone: b.phone, outstanding: Number(loan.outstanding_amount ?? 0),
      daysOverdue: days, bucket, missedEmis: missed, suggestedAction: action
    });
  }
  return rows.sort((a, b) => b.daysOverdue - a.daysOverdue);
}

// ---------- EMI calendar ----------
export type EmiRow = { n: number; dueDate: string; amount: number; status: 'paid' | 'upcoming' | 'overdue' };

export function emiSchedule(loan: any, payments: any[]): EmiRow[] {
  if (!loan) return [];
  const principal = Number(loan.principal_amount ?? 0);
  const outstanding = Number(loan.outstanding_amount ?? 0);
  const paidAmt = payments.filter(p => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0);
  // infer monthly instalment from payments, fallback principal/12
  const monthly = payments.find(p => p.status === 'pending')?.amount
    ?? (payments.length ? Math.round(payments.reduce((s, p) => s + Number(p.amount), 0) / payments.length) : Math.round(principal / 12));
  const start = loan.started_at ? new Date(loan.started_at) : new Date();
  const totalEmis = Math.max(1, Math.ceil(principal / (monthly || principal)));
  const now = Date.now();
  const rows: EmiRow[] = [];
  for (let i = 0; i < totalEmis; i++) {
    const due = new Date(start); due.setMonth(due.getMonth() + i + 1);
    const cumulative = monthly * (i + 1);
    const isPaid = cumulative <= paidAmt + 0.01;
    const status: EmiRow['status'] = isPaid ? 'paid' : due.getTime() < now ? 'overdue' : 'upcoming';
    rows.push({ n: i + 1, dueDate: due.toISOString(), amount: monthly, status });
  }
  // trim trailing fully-paid tail beyond outstanding
  return rows;
}

// ---------- Eligibility checker ----------
export function checkEligibility(input: { monthlyIncome: number; dependents: number; existingLoans: number; occupation: string; repaymentHistory: 'good' | 'fair' | 'poor' }) {
  const base = input.monthlyIncome * 0.35; // illustrative affordability rule
  const depDeduction = input.dependents * input.monthlyIncome * 0.04;
  const loanBurden = input.existingLoans * input.monthlyIncome * 0.12;
  const histFactor = { good: 1, fair: 0.75, poor: 0.45 }[input.repaymentHistory];
  const eligible = Math.max(0, Math.round(((base - depDeduction - loanBurden) * histFactor) / 1000) * 1000);
  const score = Math.min(100, Math.round(40 + histFactor * 35 + (input.occupation === 'farmer' || input.occupation === 'business' ? 10 : 0) - input.existingLoans * 8 - input.dependents * 3));
  const grade = score >= 75 ? 'Strong' : score >= 55 ? 'Moderate' : score >= 35 ? 'Developing' : 'Limited';
  const notes = [
    histFactor === 1 ? 'Good repayment history supports a higher limit.' : histFactor === 0.75 ? 'Fair history — limit adjusted conservatively.' : 'Limited history reduces eligible amount.',
    input.existingLoans > 0 ? `${input.existingLoans} existing loan(s) reduce affordable capacity.` : 'No existing loans — full capacity considered.',
    'Illustrative estimate only — final approval requires branch verification.'
  ];
  const notes_bn = [
    histFactor === 1 ? 'ভালো পরিশোধের ইতিহাস বেশি ঋণসীমা সমর্থন করে।' : histFactor === 0.75 ? 'মোটামুটি ইতিহাস — সীমা সতর্কতার সাথে সমন্বয় করা হয়েছে।' : 'সীমিত ইতিহাসে যোগ্য পরিমাণ কমে যায়।',
    input.existingLoans > 0 ? `${input.existingLoans}টি বিদ্যমান ঋণ পরিশোধযোগ্যতা কমায়।` : 'কোনো বিদ্যমান ঋণ নেই — পূর্ণ ক্ষমতা বিবেচিত।',
    'শুধুমাত্র নমুনা অনুমান — চূড়ান্ত অনুমোদনে শাখা যাচাই প্রয়োজন।'
  ];
  const grade_bn: Record<string, string> = { Strong: 'শক্তিশালী', Moderate: 'মাঝারি', Developing: 'উন্নয়নশীল', Limited: 'সীমিত' };
  return { eligible, score: Math.max(5, score), grade, grade_bn: grade_bn[grade], notes, notes_bn };
}

// ---------- Documents checklist ----------
export const DOC_ITEMS = [
  { key: 'nid', label: 'National ID (NID) card', label_bn: 'জাতীয় পরিচয়পত্র (NID) কার্ড', required: true },
  { key: 'photo', label: 'Passport-size photo', label_bn: 'পাসপোর্ট সাইজের ছবি', required: true },
  { key: 'income', label: 'Income proof (trade license / salary slip)', label_bn: 'আয়ের প্রমাণ (ট্রেড লাইসেন্স / বেতন স্লিপ)', required: true },
  { key: 'bank', label: 'Bank statement (last 3 months)', label_bn: 'ব্যাংক স্টেটমেন্ট (শেষ ৩ মাস)', required: false },
  { key: 'guarantor', label: 'Guarantor ID & photo', label_bn: 'জামিনদারের আইডি ও ছবি', required: false },
  { key: 'land', label: 'Land/tenure document (farmers)', label_bn: 'জমি/দখলের দলিল (কৃষকদের জন্য)', required: false }
];

// ---------- Referrals & family ----------
export const FAMILY_MEMBERS = [
  { id: 'fam-1', name: 'Sharmin Khatun', relation: 'Spouse', relation_bn: 'স্বামী/স্ত্রী', linked: true },
  { id: 'fam-2', name: 'Jamal Hossain', relation: 'Brother', relation_bn: 'ভাই', linked: true },
  { id: 'fam-3', name: 'Fatema Begum', relation: 'Mother', relation_bn: 'মা', linked: false }
];

export const REFERRAL_CODE = 'KS-REF-7291';

// ---------- Financial literacy ----------
export const LITERACY_MODULES = [
  { id: 'lit-1', title: 'Understanding your EMI', title_bn: 'আপনার কিস্তি (EMI) বোঝা', minutes: 4, icon: 'calculator-outline', color: '#08764F',
    body: ['Your EMI (Equated Monthly Instalment) is a fixed amount you pay every month until the loan is fully repaid.', 'It has two parts: principal (the amount you borrowed) and interest (the cost of borrowing). Early payments contain more interest; later payments contain more principal.', 'Always check the amortisation schedule in your passbook to see how much of each payment reduces your outstanding balance.'],
    body_bn: ['আপনার কিস্তি (EMI) হলো প্রতি মাসে পরিশোধের নির্দিষ্ট একটি পরিমাণ, যা ঋণ পুরোপুরি পরিশোধ না হওয়া পর্যন্ত দিতে হয়।', 'এতে দুটি অংশ আছে: আসল ঋণ (মূলধন) এবং সুদ (ঋণ নেওয়ার খরচ)। প্রথম দিকের পেমেন্টে বেশি সুদ থাকে, পরের দিকে বেশি মূলধন পরিশোধ হয়।', 'প্রতিটি পেমেন্টে কতটুকু আপনার বকেয়া কমে তা দেখতে পাসবুকের পরিশোধ সূচি দেখুন।'] },
  { id: 'lit-2', title: 'Why pay on time?', title_bn: 'সময়মতো কেন পরিশোধ করবেন?', minutes: 3, icon: 'alarm-outline', color: '#F39A32',
    body: ['On-time payments keep your account in good standing and maintain your eligibility for future loans and hardship support.', 'Missed payments may add late fees and could affect your credit history with KistiSathi.', 'Set a reminder 2-3 days before your due date. If you expect difficulty, contact your field manager early — help options exist.'],
    body_bn: ['সময়মতো পেমেন্ট করলে আপনার অ্যাকাউন্ট ভালো অবস্থায় থাকে এবং ভবিষ্যতের ঋণ ও কষ্ট সহায়তার যোগ্যতা বজায় থাকে।', 'কিস্তি মিস করলে বিলম্ব ফি যোগ হতে পারে এবং কিসতি সাথীর সাথে আপনার ঋণ ইতিহাসে প্রভাব পড়তে পারে।', 'কিস্তির তারিখের ২-৩ দিন আগে রিমাইন্ডার দিন। সমস্যা আশা করলে আগে ফিল্ড ম্যানেজারের সাথে যোগাযোগ করুন — সহায়তার সুযোগ আছে।'] },
  { id: 'lit-3', title: 'Saving for lean months', title_bn: 'কম আয়ের মাসের জন্য সঞ্চয়', minutes: 5, icon: 'piggy-bank-outline', color: '#2F6FED',
    body: ['Even a small weekly savings habit creates a buffer for seasons when income drops (e.g., between harvests).', 'Try the 50/30/20 rule of thumb: 50% needs, 30% wants, 20% savings or debt repayment.', 'Keep emergency savings separate from your repayment money so you never miss an instalment.'],
    body_bn: ['সাপ্তাহিক সামান্য সঞ্চয়ও আয় কমে যাওয়া সময়ের (যেমন ফসল কাটার মাঝে) জন্য সঞ্চয় তৈরি করে।', '৫০/৩০/২০ নিয়মটি ব্যবহার করুন: ৫০% প্রয়োজনীয় খরচ, ৩০% ইচ্ছার খরচ, ২০% সঞ্চয় বা ঋণ পরিশোধ।', 'জরুরি সঞ্চয় কিস্তির টাকার থেকে আলাদা রাখুন, যাতে কোনো কিস্তি মিস না হয়।'] },
  { id: 'lit-4', title: 'Reading your passbook', title_bn: 'আপনার পাসবুক পড়া', minutes: 4, icon: 'book-outline', color: '#6C4BD8',
    body: ['Your passbook lists every payment with date, amount, method and receipt number.', 'A "pending" entry means the instalment is due but not yet paid; "paid" entries show the receipt reference.', 'If a payment is missing or wrong, raise a complaint from the Support screen with the receipt number.'],
    body_bn: ['আপনার পাসবুকে প্রতিটি পেমেন্ট তারিখ, পরিমাণ, মাধ্যম ও রসিদ নম্বরসহ দেখায়।', '"বাকি" এন্ট্রি মানে কিস্তি প্রদেয় কিন্তু এখনো পরিশোধ হয়নি; "পরিশোধিত" এন্ট্রিতে রসিদের রেফারেন্স থাকে।', 'কোনো পেমেন্ট মিসিং বা ভুল হলে সহায়তা স্ক্রিন থেকে রসিদ নম্বরসহ অভিযোগ করুন।'] },
  { id: 'lit-5', title: 'Hardship support explained', title_bn: 'কষ্ট সহায়তা ব্যাখ্যা', minutes: 3, icon: 'heart-outline', color: '#B64242',
    body: ['KistiSathi offers restructuring support when borrowers face genuine temporary hardship — illness, crop failure, job loss.', 'A hardship case is reviewed by the branch team; approval may reschedule or reduce instalments for a period.', 'Apply early, honestly, and with any supporting documents — decisions are faster with complete information.'],
    body_bn: ['ঋণগ্রহীতা প্রকৃত অস্থায়ী কষ্টের (অসুস্থতা, ফসল নষ্ট, চাকরি হারানো) সম্মুখীন হলে কিসতি সাথী পুনর্গঠনের সহায়তা দেয়।', 'কষ্টের কেস শাখার দল পর্যালোচনা করে; অনুমোদনে কিছুদিনের জন্য কিস্তি পুনর্বিন্যাস বা কমানো হতে পারে।',
    'আগে, সৎভাবে এবং সহায়ক নথিসহ আবেদন করুন — সম্পূর্ণ তথ্য থাকলে সিদ্ধান্ত দ্রুত হয়।'] },
  { id: 'lit-6', title: 'Borrowing responsibly', title_bn: 'দায়িত্বশীলভাবে ঋণ নেওয়া', minutes: 5, icon: 'shield-checkmark-outline', color: '#174B3B',
    body: ['Borrow only what you can repay from expected income — a good rule is keeping total instalments under a third of monthly income.', 'Compare the total cost (principal + interest) before signing, not just the monthly amount.', 'Avoid borrowing from multiple lenders at once; it makes repayment unpredictable and risky.'],
    body_bn: ['শুধু এতটুকু ঋণ নিন যা প্রত্যাশিত আয় থেকে পরিশোধ করা যাবে — মোট কিস্তি মাসিক আয়ের এক-তৃতীয়াংশের নিচে রাখাই ভালো নিয়ম।', 'সই করার আগে মোট খরচ (মূলধন + সুদ) তুলনা করুন, শুধু মাসিক পরিমাণ নয়।', 'একসাথে একাধিক থেকে ঋণ নেওয়া এড়িয়ে চলুন; এতে পরিশোধ অনিশ্চিত ও ঝুঁকিপূর্ণ হয়।'] }
];

// Occupation labels reused for eligibility dropdown
export { OCCUPATIONS };
