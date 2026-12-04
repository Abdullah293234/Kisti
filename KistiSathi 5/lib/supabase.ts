// Demo-only data layer. No network requests, credentials, or backend required.
type Row = Record<string, any>;

const daysAgo = (n: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, (n * 7) % 60, 0, 0);
  return d.toISOString();
};
const now = new Date().toISOString();

const seed: Record<string, Row[]> = {
  profiles: [
    { id: 'demo-user', full_name: 'Rahim Uddin', phone: '01711000001', role: 'borrower', branch_id: 'branch-01' },
    { id: 'demo-field', full_name: 'Nasrin Akter', phone: '01711000002', role: 'field_manager', branch_id: 'branch-01' },
    { id: 'demo-branch', full_name: 'Tanvir Hasan', phone: '01711000003', role: 'branch_manager', branch_id: 'branch-01' }
  ],
  borrowers: [
    { id: 'borrower-01', profile_id: 'demo-user', full_name: 'Rahim Uddin', phone: '01711000001', borrower_code: 'KS-1001', branch_id: 'branch-01', fm_id: 'fm-01', village: 'Konabari, Gazipur' },
    { id: 'borrower-02', profile_id: null, full_name: 'Sharmin Khatun', phone: '01822000002', borrower_code: 'KS-1002', branch_id: 'branch-01', fm_id: 'fm-02', village: 'Tongi, Gazipur' },
    { id: 'borrower-03', profile_id: null, full_name: 'Jamal Hossain', phone: '01933000003', borrower_code: 'KS-1003', branch_id: 'branch-01', fm_id: 'fm-03', village: 'Sreepur, Gazipur' },
    { id: 'borrower-04', profile_id: null, full_name: 'Fatema Begum', phone: '01644000004', borrower_code: 'KS-1004', branch_id: 'branch-02', fm_id: 'fm-04', village: 'Narayanganj Sadar' },
    { id: 'borrower-05', profile_id: null, full_name: 'Karim Mia', phone: '01555000005', borrower_code: 'KS-1005', branch_id: 'branch-02', fm_id: 'fm-05', village: 'Sonargaon, Narayanganj' },
    { id: 'borrower-06', profile_id: null, full_name: 'Ayesha Siddika', phone: '01466000006', borrower_code: 'KS-1006', branch_id: 'branch-01', fm_id: 'fm-05', village: 'Kaliganj, Gazipur' }
  ],
  loans: [
    { id: 'loan-01', borrower_id: 'borrower-01', loan_number: 'KS-LN-2025-001', principal_amount: 50000, outstanding_amount: 18500, status: 'active', started_at: daysAgo(210), next_due_date: daysAgo(-18) },
    { id: 'loan-02', borrower_id: 'borrower-02', loan_number: 'KS-LN-2025-002', principal_amount: 75000, outstanding_amount: 41200, status: 'active', started_at: daysAgo(160), next_due_date: daysAgo(-4) },
    { id: 'loan-03', borrower_id: 'borrower-03', loan_number: 'KS-LN-2024-014', principal_amount: 30000, outstanding_amount: 9800, status: 'active', started_at: daysAgo(320), next_due_date: daysAgo(3) },
    { id: 'loan-04', borrower_id: 'borrower-04', loan_number: 'KS-LN-2025-007', principal_amount: 60000, outstanding_amount: 27400, status: 'active', started_at: daysAgo(120), next_due_date: daysAgo(-9) },
    { id: 'loan-05', borrower_id: 'borrower-05', loan_number: 'KS-LN-2024-031', principal_amount: 45000, outstanding_amount: 0, status: 'closed', started_at: daysAgo(400), next_due_date: null },
    { id: 'loan-06', borrower_id: 'borrower-06', loan_number: 'KS-LN-2025-011', principal_amount: 40000, outstanding_amount: 22100, status: 'active', started_at: daysAgo(95), next_due_date: daysAgo(-12) }
  ],
  payments: [
    { id: 'pay-01', borrower_id: 'borrower-01', loan_id: 'loan-01', amount: 2500, status: 'paid', paid_at: daysAgo(2), receipt_number: 'RCP-2025-1041', txn_ref: 'TXN-DEMO-7K2P9Q', method: 'bKash', installment_no: 4 },
    { id: 'pay-02', borrower_id: 'borrower-01', loan_id: 'loan-01', amount: 2500, status: 'paid', paid_at: daysAgo(32), receipt_number: 'RCP-2025-0987', txn_ref: 'TXN-DEMO-3M8X1R', method: 'Cash', installment_no: 3 },
    { id: 'pay-03', borrower_id: 'borrower-01', loan_id: 'loan-01', amount: 2500, status: 'paid', paid_at: daysAgo(62), receipt_number: 'RCP-2025-0912', txn_ref: 'TXN-DEMO-9F4N6W', method: 'bKash', installment_no: 2 },
    { id: 'pay-04', borrower_id: 'borrower-01', loan_id: 'loan-01', amount: 2500, status: 'paid', paid_at: daysAgo(92), receipt_number: 'RCP-2025-0844', txn_ref: 'TXN-DEMO-5H7J2T', method: 'Nagad', installment_no: 1 },
    { id: 'pay-05', borrower_id: 'borrower-01', loan_id: 'loan-01', amount: 2500, status: 'pending', paid_at: null, receipt_number: null, txn_ref: null, method: 'Due', installment_no: 5 },
    { id: 'pay-06', borrower_id: 'borrower-02', loan_id: 'loan-02', amount: 3000, status: 'paid', paid_at: daysAgo(5), receipt_number: 'RCP-2025-1055', txn_ref: 'TXN-DEMO-2Q6B8L', method: 'bKash', installment_no: 3 },
    { id: 'pay-07', borrower_id: 'borrower-02', loan_id: 'loan-02', amount: 3000, status: 'pending', paid_at: null, receipt_number: null, txn_ref: null, method: 'Due', installment_no: 4 },
    { id: 'pay-08', borrower_id: 'borrower-03', loan_id: 'loan-03', amount: 1500, status: 'paid', paid_at: daysAgo(1), receipt_number: 'RCP-2025-1061', txn_ref: 'TXN-DEMO-8C3V5Y', method: 'Cash', installment_no: 6 },
    { id: 'pay-09', borrower_id: 'borrower-03', loan_id: 'loan-03', amount: 1500, status: 'paid', paid_at: daysAgo(31), receipt_number: 'RCP-2025-0990', txn_ref: 'TXN-DEMO-4D9S7K', method: 'bKash', installment_no: 5 },
    { id: 'pay-10', borrower_id: 'borrower-04', loan_id: 'loan-04', amount: 3000, status: 'pending', paid_at: null, receipt_number: null, txn_ref: null, method: 'Due', installment_no: 2 },
    { id: 'pay-11', borrower_id: 'borrower-05', loan_id: 'loan-05', amount: 2500, status: 'paid', paid_at: daysAgo(45), receipt_number: 'RCP-2025-0951', txn_ref: 'TXN-DEMO-6N1P4H', method: 'bKash', installment_no: 8 },
    { id: 'pay-12', borrower_id: 'borrower-06', loan_id: 'loan-06', amount: 2000, status: 'paid', paid_at: daysAgo(12), receipt_number: 'RCP-2025-1020', txn_ref: 'TXN-DEMO-1W5R9M', method: 'Nagad', installment_no: 3 },
    { id: 'pay-13', borrower_id: 'borrower-06', loan_id: 'loan-06', amount: 2000, status: 'pending', paid_at: null, receipt_number: null, txn_ref: null, method: 'Due', installment_no: 4 },
    { id: 'pay-14', borrower_id: 'borrower-01', loan_id: 'loan-01', amount: 2500, status: 'failed', paid_at: null, receipt_number: null, txn_ref: 'TXN-DEMO-FAIL9Q', method: 'Rocket', installment_no: null, failed_at: daysAgo(9) }
  ],
  hardship_cases: [
    { id: 'case-1001', case_number: 'KS-HC-1001', borrower_id: 'borrower-01', created_by: 'demo-user', branch_id: 'branch-01', status: 'under_review', reason: 'Temporary income disruption', description: 'Factory work hours were reduced after a local flood. Expecting income to recover within two months.', reason_bn: 'সাময়িক আয় ব্যাহত', description_bn: 'কারখানার কাজের সময় স্থানীয় বন্যার পর কমে গেছে। দুই মাসের মধ্যে আয় স্বাভাবিক হওয়ার আশা।', created_at: daysAgo(4), decided_at: null, decision_note: null },
    { id: 'case-1002', case_number: 'KS-HC-1002', borrower_id: 'borrower-01', created_by: 'demo-user', branch_id: 'branch-01', status: 'approved', reason: 'Medical expenses', description: 'Hospitalisation of a family member led to unexpected costs.', reason_bn: 'চিকিৎসা খরচ', description_bn: 'পরিবারের সদস্যের হাসপাতালে ভর্তি হওয়ায় অপ্রত্যাশিত খরচ হয়েছে।', created_at: daysAgo(40), decided_at: daysAgo(33), decision_note: 'Restructured into 6 smaller instalments.' },
    { id: 'case-1003', case_number: 'KS-HC-1003', borrower_id: 'borrower-02', created_by: 'demo-field', branch_id: 'branch-01', status: 'submitted', reason: 'Crop failure', description: 'Seasonal crop was damaged by unseasonal rain.', reason_bn: 'ফসল নষ্ট', description_bn: 'অনিয়মিত বৃষ্টিতে মৌসুমি ফসল নষ্ট হয়েছে।', created_at: daysAgo(1), decided_at: null, decision_note: null },
    { id: 'case-1004', case_number: 'KS-HC-1004', borrower_id: 'borrower-03', created_by: 'demo-field', branch_id: 'branch-01', status: 'info_requested', reason: 'Business loss', description: 'Shop was closed for renovation for one month.', reason_bn: 'ব্যবসায় লোকসান', description_bn: 'সংস্কারের জন্য এক মাস দোকান বন্ধ ছিল।', created_at: daysAgo(7), decided_at: null, decision_note: 'Please share shop rent receipt and 3 months of sales notes.' },
    { id: 'case-1005', case_number: 'KS-HC-1005', borrower_id: 'borrower-04', created_by: 'demo-field', branch_id: 'branch-02', status: 'under_review', reason: 'Family emergency', description: 'Primary earner migrated for work; household income reduced.', reason_bn: 'পারিবারিক জরুরি অবস্থা', description_bn: 'প্রধান উপার্জনকারী কাজের জন্য চলে গেছেন; ঘরের আয় কমেছে।', created_at: daysAgo(3), decided_at: null, decision_note: null },
    { id: 'case-1006', case_number: 'KS-HC-1006', borrower_id: 'borrower-05', created_by: 'demo-field', branch_id: 'branch-02', status: 'rejected', reason: 'Other debt', description: 'Requested relief citing multiple loan obligations.', reason_bn: 'অন্যান্য ঋণ', description_bn: 'একাধিক ঋণের বাধ্যবাধকতা উল্লেখ করে  অনুরোধ।', created_at: daysAgo(60), decided_at: daysAgo(52), decision_note: 'Existing payment history does not support hardship restructuring.' },
    { id: 'case-1007', case_number: 'KS-HC-1007', borrower_id: 'borrower-06', created_by: 'demo-user', branch_id: 'branch-01', status: 'approved', reason: 'Education costs', description: 'School fees for two children due this term.', reason_bn: 'শিক্ষার খরচ', description_bn: 'এই টার্মে দুই সন্তানের স্কুল ফি প্রদেয়।', created_at: daysAgo(25), decided_at: daysAgo(20), decision_note: 'One-time instalment holiday of 30 days granted.' }
  ],
  case_activity_logs: [
    { id: 'log-01', case_id: 'case-1001', action: 'Case submitted', note: 'Borrower submitted hardship request via app.', action_bn: 'কেস জমা হয়েছে', note_bn: 'ঋণগ্রহী অ্যাপের মাধ্যমে কষ্টের অনুরোধ জমা দিয়েছেন।', created_at: daysAgo(4, 9) },
    { id: 'log-02', case_id: 'case-1001', action: 'Assigned to reviewer', note: 'Routed to branch review queue.', action_bn: 'পর্যালোচনাকারীকে দেওয়া হয়েছে', note_bn: 'শাখার পর্যালোচনা কিউতে পাঠানো হয়েছে।', created_at: daysAgo(4, 11) },
    { id: 'log-03', case_id: 'case-1001', action: 'Status changed', note: 'Moved to under review after document check.', action_bn: 'স্ট্যাটাস পরিবর্তিত', note_bn: 'নথি যাচাইয়ের পর পর্যালোচনাধীন হয়েছে।', created_at: daysAgo(3, 14) },
    { id: 'log-04', case_id: 'case-1002', action: 'Case submitted', note: 'Borrower submitted hardship request.', action_bn: 'কেস জমা হয়েছে', note_bn: 'ঋণগ্রহী কষ্টের অনুরোধ জমা দিয়েছেন।', created_at: daysAgo(40, 10) },
    { id: 'log-05', case_id: 'case-1002', action: 'Decision recorded', note: 'Approved — restructured into 6 smaller instalments.', action_bn: 'সিদ্ধান্ত রেকর্ড হয়েছে', note_bn: 'অনুমোদিত — ৬টি ছোট কিস্তিতে পুনর্বিন্যাস।', created_at: daysAgo(33, 16) },
    { id: 'log-06', case_id: 'case-1003', action: 'Case submitted', note: 'Field manager logged crop failure report.', created_at: daysAgo(1, 8) },
    { id: 'log-07', case_id: 'case-1004', action: 'Case submitted', note: 'Business loss reported.', created_at: daysAgo(7, 13) },
    { id: 'log-08', case_id: 'case-1004', action: 'Info requested', note: 'Reviewer requested supporting documents.', created_at: daysAgo(6, 15) },
    { id: 'log-09', case_id: 'case-1005', action: 'Case submitted', note: 'Family emergency reported during field visit.', created_at: daysAgo(3, 12) },
    { id: 'log-10', case_id: 'case-1006', action: 'Case submitted', note: 'Multiple debt obligations reported.', created_at: daysAgo(60, 11) },
    { id: 'log-11', case_id: 'case-1006', action: 'Decision recorded', note: 'Rejected — insufficient supporting evidence.', created_at: daysAgo(52, 17) },
    { id: 'log-12', case_id: 'case-1007', action: 'Case submitted', note: 'Education cost relief requested.', action_bn: 'কেস জমা হয়েছে', note_bn: 'শিক্ষার খরচের সহায়তা চাওয়া হয়েছে।', created_at: daysAgo(25, 9) },
    { id: 'log-13', case_id: 'case-1007', action: 'Decision recorded', note: 'Approved — 30-day instalment holiday.', action_bn: 'সিদ্ধান্ত রেকর্ড হয়েছে', note_bn: 'অনুমোদিত — ৩০ দিনের কিস্তি ছুটি।', created_at: daysAgo(20, 15) }
  ],
  complaints: [
    { id: 'cmp-01', submitted_by: 'demo-user', subject: 'Receipt not received for last payment', description: 'Paid ৳2,500 via bKash on 2 days ago but no receipt was issued.', status: 'in_progress', created_at: daysAgo(2) },
    { id: 'cmp-02', submitted_by: 'demo-user', subject: 'App shows wrong outstanding amount', description: 'Dashboard total does not match the passbook entries.', status: 'received', created_at: daysAgo(6) },
    { id: 'cmp-03', submitted_by: 'demo-field', subject: 'Field route list outdated', description: 'Two assigned borrowers are missing from my list.', status: 'resolved', created_at: daysAgo(15) }
  ],
  notifications: [
    { id: 'note-01', title: 'Payment received', title_bn: 'পেমেন্ট পাওয়া গেছে', body: 'Your instalment of ৳2,500 was recorded successfully. Receipt RCP-2025-1041.', body_bn: 'আপনার ৳২,৫০০ কিস্তি সফলভাবে রেকর্ড হয়েছে। রসিদ RCP-2025-1041।', created_at: daysAgo(2, 12), read_at: null },
    { id: 'note-02', title: 'Case under review', title_bn: 'কেস পর্যালোচনাধীন', body: 'Your hardship case KS-HC-1001 is now being reviewed by the branch team.', body_bn: 'আপনার কষ্টের কেস KS-HC-1001 এখন শাখার দলের পর্যালোচনাধীন।', created_at: daysAgo(3, 10), read_at: daysAgo(3, 11) },
    { id: 'note-03', title: 'Welcome to KistiSathi', title_bn: 'কিসতি সাথীতে স্বাগতম', body: 'Explore your loan, passbook and hardship support — everything in one place.', body_bn: 'আপনার ঋণ, পাসবুক ও কষ্ট সহায়তা দেখুন — সবকিছু এক জায়গায়।', created_at: daysAgo(10, 9), read_at: daysAgo(9, 9) },
    { id: 'note-04', title: 'Instalment due soon', title_bn: 'কিস্তির মেয়াদ শীঘ্রই শেষ', body: 'Your next instalment of ৳2,500 is due in a few days. Pay on time to stay eligible for support.', body_bn: 'আপনার পরবর্তী ৳২,৫০০ কিস্তির মেয়াদ কয়েক দিনের মধ্যে শেষ। সহায়তা পেতে সময়মতো পরিশোধ করুন।', created_at: daysAgo(1, 8), read_at: null }
  ],
  transcripts: [
    { id: 'tr-01', borrower_id: 'borrower-02', case_id: 'case-1003', status: 'pending_review', audio_name: 'field-note-03.m4a', duration: '02:41', language: 'Bangla', transcript: 'ভাই, 이번 বারে mucha বন্যার কারণে ফসল নষ্ট হয়ে গেছে। আগের মতো আয় হবে না। দু-তিন মাস কষ্ট হবে, কিস্তি একটু কমানো যায় কিনা দেখবেন?', created_at: daysAgo(1, 9) }
  ]
};

const iso = (v: any) => (v instanceof Date ? v.toISOString() : v);

class Query {
  table: string; rows: Row[]; filters: ((r: Row) => boolean)[] = []; pendingUpdate: Row | null = null; countMode = false; head = false;
  constructor(table: string) { this.table = table; this.rows = seed[table] ?? (seed[table] = []); }
  select(_columns?: string, _opts?: any) { this.countMode = Boolean(_opts?.count); this.head = Boolean(_opts?.head); return this; }
  eq(key: string, value: any) { this.filters.push(r => r[key] === value); return this; }
  neq(key: string, value: any) { this.filters.push(r => r[key] !== value); return this; }
  in(key: string, values: any[]) { this.filters.push(r => values.includes(r[key])); return this; }
  order(key: string, opts?: any) { this.rows.sort((a, b) => String(a[key] ?? '').localeCompare(String(b[key] ?? '')) * (opts?.ascending === false ? -1 : 1)); return this; }
  update(values: Row) { this.pendingUpdate = values; return this; }
  result() { return this.rows.filter(r => this.filters.every(fn => fn(r))); }
  commit() {
    if (!this.pendingUpdate) return;
    this.result().forEach(r => Object.assign(r, this.pendingUpdate));
    this.pendingUpdate = null;
  }
  async maybeSingle() { const d = this.result()[0] ?? null; this.commit(); return { data: d, error: null }; }
  async single() { const d = this.result()[0] ?? null; this.commit(); return { data: d, error: null }; }
  async insert(values: Row | Row[]) {
    const items = (Array.isArray(values) ? values : [values]).map((v, i) => ({ id: v.id ?? `demo-${this.table}-${Date.now()}-${i}`, created_at: now, ...v }));
    const target = seed[this.table] ?? (seed[this.table] = []);
    target.unshift(...items);
    return { data: items, error: null };
  }
  then(resolve: (v: any) => any, reject?: (e: any) => any) {
    const rows = this.result();
    this.commit();
    return Promise.resolve({ data: this.head ? [] : rows, error: null, count: this.countMode ? rows.length : null }).then(resolve, reject);
  }
}

export const isSupabaseConfigured = false;
export const supabase = {
  from: (table: string) => new Query(table),
  auth: {
    signInWithPassword: async ({ email }: { email: string }) => ({ data: { session: { user: { id: 'demo-user', email } } }, error: null }),
    signOut: async () => ({ error: null }),
    getUser: async () => ({ data: { user: { id: 'demo-user', email: 'demo@kistisathi.test' } } }),
    resetPasswordForEmail: async () => ({ error: null })
  }
} as any;
