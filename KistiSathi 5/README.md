# KistiSathi

Cross-platform Expo + React Native Web starter built from the supplied KistiSathi SVG design. The original vector design is preserved at `assets/design/kistisathi-original.svg`.

## Current implementation

- Expo Router app configured for web and Android.
- Supabase email/password authentication with persistent sessions.
- Role-aware navigation for Branch Manager, Field Manager and Borrower.
- Live dashboard metrics, borrower directory, loan details, payment/passbook list, hardship-case submission/list/detail, case timeline, complaints, notifications, profile/sign-out, help and audio file selection.
- PostgreSQL migration for the requested domain tables, indexes, initial RLS policies and private document bucket.
- Vercel web-export configuration and EAS APK/AAB profiles.

## Important status / boundaries

The supplied archive contained only `ks5.svg` (a vector design), not an existing application repository or source code. This repository is therefore a new implementation scaffold informed by the design's green/cream visual palette, not a migration of pre-existing app code. The SVG is kept intact for detailed screen-by-screen implementation.

This is **not yet a verified production deployment**. No Supabase project credentials, payment provider credentials, speech provider credentials, GitHub/Vercel access, EAS account, Android signing setup, or production test accounts were supplied. The application intentionally does not fabricate payments or AI transcripts. Payment settlement, secure audio transcription, document upload workflow, case decision UI, and complete visual parity require provider credentials and additional implementation/integration validation.

## Setup

1. Install Node.js 20 LTS and npm.
2. Copy `.env.example` to `.env`.
3. Set:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` (Supabase publishable/anon key only)
4. Install dependencies: `npm install`.
5. Apply the migration:
   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```
   Or run `supabase/migrations/0001_initial_schema.sql` in the Supabase SQL editor.
6. Create users in Supabase Auth. Provision their `profiles` rows with the correct role and branch using a trusted admin process. Never let a client self-promote to Branch Manager.
7. Start: `npx expo start` (web: `npx expo start --web`).

## Database notes

- RLS is enabled on all application tables.
- `profiles` role and branch assignment must be performed by an administrator/trusted server process; no client-side profile update policy is granted.
- Review and harden the supplied policies against your organization's exact field/branch assignment rules before production.
- Storage object names must use `<case-uuid>/<filename>`; read/upload policies validate case visibility. Review them against the final assignment model before production.
- The current case creation screen expects `profile.id` to match the borrower profile ID for borrower-created cases; a borrower-to-borrowers mapping may be needed depending on how you provision data.
- The migration provides foundational data structures; it is not a substitute for a security review, data-protection assessment, or finance reconciliation.

## Vercel

1. Push this folder to a private GitHub repository.
2. Import it into Vercel.
3. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in Vercel project environment variables.
4. Build command: `npm run build:web`; output directory: `dist`.
5. Deploy and verify login, refresh/deep links, RLS and responsive layouts.

## Android (EAS)

- Preview APK: `eas build --platform android --profile preview`
- Production AAB: `eas build --platform android --profile production`

Update `expo.android.package` before public release if a different reverse-domain package identifier is required. Configure an EAS account and signing credentials first.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Web + app | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Web + app | Public client key; RLS must protect data |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Privileged backend operations; never expose to clients |
| `PAYMENT_PROVIDER_SECRET` | Server only | Payment provider integration |
| `SPEECH_PROVIDER_API_KEY` | Server only | Bangla speech transcription |

## Known gaps to close before production

- Review role assignment, branch/field-manager scoping and every RLS policy with real organization rules.
- Complete case review/verification/decision screens and audit-safe server-side state transitions.
- Implement document upload with private signed URLs and strict object-level authorization.
- Implement payment provider webhooks and reconciliation; never mark payments paid from a client request.
- Implement speech provider upload/transcription via an authenticated server or Supabase Edge Function, with consent, retention and review controls.
- Add receipt PDF generation, support-request form, policy content, profile editing, offline queue/sync, robust error telemetry, automated tests and accessibility checks.
- Add native splash artwork/app icon and validate on physical Android devices.

## Branch Manager analytics features (demo)

Frontend-only screens for the Branch Manager role, backed entirely by mock data — no backend, API or database is involved.

### New screens

| Route | Screen | Purpose |
|---|---|---|
| `/field-managers` | Field Manager Directory | Searchable/filterable list of field managers with 6-month collection sparkline, active status and borrower counts |
| `/field-manager/[id]` | Field Manager Detail | Profile, contact actions, period-filtered collection stats, 6-month trend chart, workload/case stats and recent activity feed |
| `/performance` | Performance Analytics | Period filter (this month / last month / 3M / 6M / year), branch totals, horizontal collection comparison, target-vs-actual grouped bars, per-manager monthly trend, per-manager breakdown cards |
| `/forecast` | Collection Forecast & Historical Analysis | 12-month historical bar chart, historical+forecast line chart with uncertainty band, forecast summary cards, derived seasonal insights, historical detail table, methodology note |

Entry points: Branch Manager dashboard → "Field team" card and quick actions (Field team / Performance / Forecast). FM detail "Performance" button and performance breakdown cards deep-link with a preselected manager.

### Mock data — `lib/fieldData.ts`

- `FIELD_MANAGERS` — 5 fictional Bangladeshi field managers (name, employee ID, area, phone, status, avatar color, borrower count, collection weight)
- `BRANCH_HISTORY` — deterministic 24-month branch collection series (`collected`, `target`, successful `collections` per month) generated with a seeded RNG and a seasonal curve
- `FM_HISTORY` — per-manager monthly series derived from the branch history scaled by each manager's weight plus noise
- `fmStats`, `aggregate`, `fmActivity` — derived metrics and activity feed

Profile images are initials-based avatars tinted per manager — swap `Avatar` usage for real photo URLs if needed.

### Forecast method (transparent, illustrative)

`forecastNext()` implements a **seasonal-naive** forecast: each future month = the average of that calendar month across the 24-month history, adjusted by the recent trend (last-6-month average ÷ previous-6-month average). The band is ±1 seasonal standard deviation. All forecast values are labeled "Illustrative forecast" and are not statistical predictions or guaranteed collections.

### Charts — `components/charts.tsx`

Added `HBarChart` (animated horizontal comparison bars), `GroupedBarChart` (target vs actual pairs with legend) and `ForecastChart` (solid history line, dashed forecast, uncertainty band polygon, transition marker). Existing `AreaChart`, `BarChart`, `DonutChart`, `Sparkline`, `FadeIn`, `CountUp`, `Pulse` are reused throughout.

## Occupation analytics features (demo)

Frontend-only occupation analytics for Field Managers and the Branch Manager, backed entirely by mock data — no backend, API or database is involved.

### New screens

| Route | Audience | Purpose |
|---|---|---|
| `/my-occupation` | Field Manager | "My borrowers by occupation" — donut, horizontal bar chart, summary cards, occupation selector with borrower search and list, limited to the logged-in FM's assigned borrowers |
| `/branch-occupation` | Branch Manager | "Branch borrower occupation analytics" — FM + occupation filters, donut (total in center), horizontal bar chart, occupation-by-FM stacked bar chart, computed insights, empty states |

Entry points: Field Manager dashboard → "My borrowers by occupation" quick action and the occupation preview card; Branch Manager dashboard → "Occupation analytics" quick action.

### Mock data — `lib/occupationData.ts`

- `OCCUPATIONS` — 8 editable categories (Farmer, Fisherman, Small Business Owner, Day Laborer, Garment Worker, Service Holder, Homemaker, Other), each with a stable color shared across all charts
- `FM_BORROWERS` — fictional Bangladeshi borrowers (name, phone, occupation, assigned FM ID) assigned to the 5 field managers from `lib/fieldData.ts`
- `fmOccupationStats`, `branchOccupationStats`, `occupationInsights` — derived stats and insights

### Calculations

- `Percentage = (Borrowers in an occupation / Total borrowers) × 100` — computed dynamically, never hardcoded
- FM screen counts only that manager's assigned borrowers; BM screen aggregates all FMs in the branch
- The stacked bar chart shows one bar per field manager with segments per occupation, using the same occupation colors as the donut and bar charts
- Insights (largest group, notable shares, per-FM skews) are computed from the dataset at render time — no hardcoded claims

### Charts — `components/charts.tsx`

Added `StackedBarChart` (animated stacked horizontal bars with legend) alongside the existing `HBarChart`, `DonutChart` and `Sparkline` used by these screens.

## Borrower demographics & household income analytics (demo)

Extends the occupation analytics with two more borrower attributes — **gender** and **household primary income earner occupation** — kept strictly separate from the borrower's own occupation. Frontend-only, illustrative mock data, no backend.

### New screens

| Route | Audience | Purpose |
|---|---|---|
| `/my-demographics` | Field Manager | Gender donut, borrower-occupation donut + hbar, occupation-by-gender grouped bars, household-earner donut + hbar, dynamic insights, occupation/gender filters, borrower search + drill-down list — assigned borrowers only |
| `/branch-demographics` | Branch Manager | Same analytics branch-wide, plus occupation-by-field-manager stacked bar chart and FM/occupation/gender filters |

### Data — `lib/occupationData.ts`

- `OccBorrower` now carries `gender` (`female`/`male`/`other`/`unspecified`) and `household` (primary income earner occupation key) alongside `occupation`
- `GENDERS` — 4 categories with consistent colors across all charts; `HOUSEHOLD_OCCUPATIONS` — 10 categories (adds Salaried Employee, Homemaker/Unpaid, Not Specified) with their own colors
- Household earner is drawn from independent weights (`HH_WEIGHTS`) — never copied from the borrower's occupation
- Helpers: `genderStats`, `occupationStatsFor`, `householdStats`, `occupationByGender`, `demoInsights` — all computed from the records; percentages are `(count / filtered total) × 100`

### Notes

- Gender/occupation are descriptive demographics only — they are **not** used for creditworthiness, risk or repayment scoring anywhere in the app
- Filters (FM, occupation, gender, search) recalculate every chart, card and list; empty categories render as `Not Specified`/empty states rather than assumptions
- Entry points: "Demographics" quick actions on both dashboards plus a teaser card on the FM dashboard

## Borrower support platform features (demo)

Frontend-only support operations layer — all data is illustrative mock content in `lib/supportData.ts` (deterministic, seeded generators over the existing borrower dataset). No backend, real AI, or real payment verification.

### New screens

| Route | Audience | Purpose |
|---|---|---|
| `/support-alerts` | FM + BM | Rule-based early-warning flags (installment delays, reported income changes, active cases) with indicators, recommended actions, verification status, mark-reviewed. BM sees branch-wide with FM filter; FM sees assigned borrowers only |
| `/complaint-queue` | FM + BM | Staff grievance queue — 7 borrower complaint categories, status workflow (submitted → under review → info required → resolved → closed), sensitive complaints (staff behaviour, personal data) restricted to BM, assign/advance/follow-up actions |
| `/reconciliation` | BM + FM | Simulated payment ledger matching — matched / pending / unmatched / failed / duplicate statuses with staff review action. Never modifies the loan ledger |
| `/climate` | FM + BM | Bangladesh-focused illustrative climate events (flood, drought, waterlogging, fishing/agri disruption) with severity, verification status, and exposed-livelihood borrower counts by occupation |
| `/policy-assistant` | FM + BM | Simulated policy Q&A — keyword retrieval over 6 sample policy documents with references, required docs and next steps; explicit "sample policies" disclaimer, "no relevant policy" fallback |
| `/privacy` | Borrower | Consent records (what is collected, purpose, granted/not-shared, demo disclaimer) + correction request workflow with status tracking — Bangla-translated |

### Also enhanced

- `app/borrower/[id].tsx` — "Financial health & household" card: borrower occupation, household earner occupation, household size/dependents, income range, stability, reported difficulty — all marked "Reported" (unverified) demo data
- `app/(tabs)/complaints.tsx` — borrower complaint categories expanded to the full 7-category list with Bangla labels
- `app/(tabs)/profile.tsx` — role-aware menu: borrowers get Consent & privacy; staff get alerts, complaint queue, reconciliation, climate, policy assistant
- Both dashboards gained quick actions for all new screens

### Guardrails (per spec)

- Alerts are support flags, not credit-risk grades; no automatic approve/reject/penalty
- Climate events never confirm individual losses — verification required
- Policy assistant uses sample docs only; decisions stay with humans
- Reconciliation is simulated — a "matched" demo status is not proof of a real transaction
- Gender/occupation remain descriptive only, never scoring inputs

## Climate & livelihood monitoring (enhanced)

`/climate` is now a full climate-to-support workflow module backed by `lib/supportData.ts` — illustrative demo data only, no weather APIs or real-time feeds.

### Status model (kept strictly separate)

`event reported → event verified → borrower impact reported → impact field-verified → hardship case created`. These are never merged into one indicator; severity describes the event, not borrower finances.

### Features

- **Dashboard**: 6 explained summary cards (events, unique exposed borrowers, verified events, pending verification, borrower-reported vs field-verified impacts) + type/severity/FM filters that recalculate everything
- **Event cards → `/climate/[id]`**: overview, district/upazila location, description, source, severity & verification badges, assigned FMs, exposed borrowers by occupation, impact reports, FM verification form (4 manual results), hardship-case creation link, append-only activity timeline
- **Exposure analytics**: occupation hbar + donut, tap-to-drill borrower lists; exposure requires BOTH FM-area geography AND livelihood relevance
- **Verification workflow**: FM sees only own events/borrowers, records reported situation + disruption category + verification result manually; 8 disruption categories are documentation labels, not conclusions
- **BM charts**: events by type (bar), by severity (donut), verification status counts, per-FM verification activity
- **Geographic overview**: district/upazila grouping cards (no fake map precision)

### Limitations

All locations, events and borrower impacts are fictional. "Verified" means demo field verification recorded in mock state. No real climate data, no automatic loss inference, no loan-term changes — hardship cases still require human BM review.

## Engagement & analytics features (demo)

A second wave of frontend-only features covering borrower self-service, field operations and branch management. All data is mock/derived — no backend, API or real payments.

### Borrower screens

| Route | Feature |
|---|---|
| `/emi-calendar` | EMI schedule generated from the loan's instalment pattern; paid/upcoming/overdue states; "Pay next instalment" simulates a payment into the demo records (visible in passbook) |
| `/eligibility` | Loan eligibility checker — income, dependents, existing loans, occupation, history → indicative eligible amount + score grade. Pure frontend affordability rule, clearly labeled illustrative |
| `/documents` | KYC document checklist with real file picking via `expo-document-picker`; upload state tracked locally |
| `/learn` | Financial literacy modules (EMI, on-time payment, saving, passbook, hardship support, responsible borrowing) in a reader modal |
| `/referrals` | Referral code share/copy, family member linking toggles |

Entry point: borrower dashboard → "Money tools" card.

### Field Manager screens

| Route | Feature |
|---|---|
| `/field-visits` | Daily visit planner — route list with check-in/out toggles, progress bar, weekly attendance strip with per-day collection counts |
| `/offline-sync` | Offline/online toggle, pending submission queue, simulated sync with progress bar |
| `/transcript` (updated) | Approved transcripts can now spawn a pre-filled hardship case ("Create case from transcript") |

Entry points: FM dashboard quick actions (Visits, Sync).

### Branch Manager screens

| Route | Feature |
|---|---|
| `/risk` | At-risk borrowers — delinquency buckets (1–30/31–60/61–90/90+ days) computed from loan due dates + pending payments, exposure totals, suggested actions |
| `/groups` | Self-help groups — member/loan counts, meeting days, attendance bars, joint-liability flags, per-group detail with log-meeting action |
| `/workload` | Staff workload heatmap — FM × weekday intensity grid (0–10) with legend |
| `/approvals` | Loan approval pipeline — application → verification → approved → disbursed stages, document completeness bars, approve/disburse/request-info actions |

Entry points: BM dashboard quick actions. Reports "Export CSV" now downloads a real CSV on web.

### App-wide settings (`lib/settings.tsx`)

- **Dark mode** — full palette swap (`theme.colors` mutated to a dark palette, persisted to `localStorage` on web)
- **বাংলা language system** — `lib/i18n.tsx` provides a centralized `useI18n()` hook with a ~350-key Bangla dictionary. It is **role-gated**: the Borrower role defaults to Bangla (English switchable in Profile → Preferences) while Branch Manager and Field Manager interfaces always render English. The preference persists in `localStorage` (`kisti-settings`), so it survives refresh. Every borrower-facing screen — login, dashboard, loan, passbook, payment wizard, receipt, EMI calendar, eligibility, documents, money lessons, referrals, cases, case detail, notifications, complaints, help, policy and profile — renders through `t()`; data-driven content carries `*_bn` fields (`reason_bn`, `description_bn`, `note_bn`, `title_bn`, `body_bn`, `label_bn`) picked by language. Status badges translate via the same dictionary.
- **Reduce motion** — disables FadeIn/Pulse animations via `motionFlags`
- **Onboarding tour** — 4-slide welcome modal on first login per device, replayable from Profile → Preferences
- **Accessibility** — `accessibilityRole`/`accessibilityLabel` on Button, Chip and ListRow
- **Logo presentation** — the untouched `assets/images/logo.png` is shown via `LogoBadge` (mint-tinted rounded container with shadow) on the role-selection and login screens so it reads as a brand mark, not a banner

### Mock data — `lib/featureData.ts`

`todayVisits`, `weekAttendance`, `offlineQueue`, `GROUPS`, `approvalQueue`, `workloadMatrix`, `riskRows`, `emiSchedule`, `checkEligibility`, `DOC_ITEMS`, `FAMILY_MEMBERS`, `LITERACY_MODULES`. All deterministic (seeded RNG) or derived from the existing loan/payment seed data.
