-- KistiSathi initial schema. Apply with Supabase CLI or SQL editor.
create extension if not exists pgcrypto;

create type public.app_role as enum ('branch_manager','field_manager','borrower');
create type public.case_status as enum ('submitted','under_review','verification_required','approved','rejected','closed');
create type public.payment_status as enum ('pending','paid','failed','reversed');

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique not null,
  address text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role public.app_role not null default 'borrower',
  branch_id uuid references public.branches(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.borrowers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  branch_id uuid references public.branches(id),
  field_manager_id uuid references public.profiles(id),
  borrower_code text unique,
  full_name text not null,
  phone text,
  address text,
  created_at timestamptz not null default now()
);

create table public.loans (
  id uuid primary key default gen_random_uuid(),
  borrower_id uuid not null references public.borrowers(id) on delete cascade,
  loan_number text unique not null,
  principal_amount numeric(14,2) not null check (principal_amount >= 0),
  outstanding_amount numeric(14,2) not null check (outstanding_amount >= 0),
  currency char(3) not null default 'BDT',
  status text not null default 'active',
  started_at date,
  created_at timestamptz not null default now()
);

create table public.instalments (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loans(id) on delete cascade,
  instalment_number integer not null,
  due_date date not null,
  amount numeric(14,2) not null check (amount >= 0),
  status text not null default 'due',
  unique(loan_id, instalment_number)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loans(id),
  borrower_id uuid not null references public.borrowers(id),
  instalment_id uuid references public.instalments(id),
  amount numeric(14,2) not null check (amount > 0),
  status public.payment_status not null default 'pending',
  provider_reference text unique,
  receipt_number text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.hardship_cases (
  id uuid primary key default gen_random_uuid(),
  case_number text unique default ('KS-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))),
  borrower_id uuid references public.borrowers(id),
  created_by uuid not null references public.profiles(id),
  branch_id uuid references public.branches(id),
  reason text not null,
  description text not null,
  status public.case_status not null default 'submitted',
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.case_documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.hardship_cases(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id),
  storage_path text not null,
  file_name text not null,
  mime_type text,
  created_at timestamptz not null default now()
);

create table public.case_verifications (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.hardship_cases(id) on delete cascade,
  verifier_id uuid not null references public.profiles(id),
  result text not null check (result in ('verified','needs_more_info','not_verified')),
  notes text,
  created_at timestamptz not null default now()
);

create table public.case_decisions (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.hardship_cases(id) on delete cascade,
  decided_by uuid not null references public.profiles(id),
  decision text not null check (decision in ('approved','rejected')),
  rationale text not null,
  created_at timestamptz not null default now()
);

create table public.case_activity_logs (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.hardship_cases(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  action text not null,
  note text,
  created_at timestamptz not null default now()
);

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references public.profiles(id),
  subject text not null,
  description text not null,
  status text not null default 'open',
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.voice_transcripts (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references public.profiles(id),
  case_id uuid references public.hardship_cases(id),
  storage_path text,
  language_code text not null default 'bn-BD',
  transcript text,
  status text not null default 'uploaded',
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.support_requests (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references public.profiles(id),
  subject text not null,
  message text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create index on public.borrowers(branch_id);
create index on public.borrowers(field_manager_id);
create index on public.loans(borrower_id);
create index on public.instalments(loan_id,due_date);
create index on public.payments(borrower_id,paid_at desc);
create index on public.hardship_cases(borrower_id,status,created_at desc);
create index on public.hardship_cases(branch_id,status);
create index on public.case_activity_logs(case_id,created_at desc);
create index on public.complaints(submitted_by,created_at desc);
create index on public.notifications(recipient_id,created_at desc);

-- Authorization helpers execute with owner privileges and avoid recursive RLS lookups.
create or replace function public.current_app_role()
returns public.app_role language sql stable security definer set search_path=public
as $$ select role from public.profiles where id=auth.uid() $$;

create or replace function public.current_branch_id()
returns uuid language sql stable security definer set search_path=public
as $$ select branch_id from public.profiles where id=auth.uid() $$;

create or replace function public.is_case_visible(case_borrower uuid, case_branch uuid, case_creator uuid, case_assignee uuid)
returns boolean language sql stable security definer set search_path=public
as $$
 select auth.uid() = case_creator or auth.uid() = case_assignee
 or (public.current_app_role()='borrower' and exists(select 1 from public.borrowers b where b.profile_id=auth.uid() and b.id=case_borrower))
 or (public.current_app_role()='field_manager' and exists(select 1 from public.borrowers b where b.id=case_borrower and b.field_manager_id=auth.uid()))
 or (public.current_app_role()='branch_manager' and case_branch=public.current_branch_id())
$$;

alter table public.branches enable row level security;
alter table public.profiles enable row level security;
alter table public.borrowers enable row level security;
alter table public.loans enable row level security;
alter table public.instalments enable row level security;
alter table public.payments enable row level security;
alter table public.hardship_cases enable row level security;
alter table public.case_documents enable row level security;
alter table public.case_verifications enable row level security;
alter table public.case_decisions enable row level security;
alter table public.case_activity_logs enable row level security;
alter table public.complaints enable row level security;
alter table public.voice_transcripts enable row level security;
alter table public.notifications enable row level security;
alter table public.support_requests enable row level security;

create policy "users read own profile" on public.profiles for select using (id=auth.uid());
-- Profile role/branch updates are intentionally not client-writable; provision them via trusted admin tooling.
create policy "authenticated read branches" on public.branches for select to authenticated using (true);

create policy "borrowers scoped read" on public.borrowers for select to authenticated using (
 profile_id=auth.uid() or field_manager_id=auth.uid()
 or (public.current_app_role()='branch_manager' and branch_id=public.current_branch_id())
);
create policy "field managers create borrowers" on public.borrowers for insert to authenticated with check (
 public.current_app_role()='field_manager' and field_manager_id=auth.uid()
);

create policy "loans scoped read" on public.loans for select to authenticated using (
 exists(select 1 from public.borrowers b where b.id=borrower_id and
 (b.profile_id=auth.uid() or b.field_manager_id=auth.uid() or (public.current_app_role()='branch_manager' and b.branch_id=public.current_branch_id())))
);
create policy "instalments scoped read" on public.instalments for select to authenticated using (
 exists(select 1 from public.loans l join public.borrowers b on b.id=l.borrower_id where l.id=loan_id and
 (b.profile_id=auth.uid() or b.field_manager_id=auth.uid() or (public.current_app_role()='branch_manager' and b.branch_id=public.current_branch_id())))
);
create policy "payments scoped read" on public.payments for select to authenticated using (
 exists(select 1 from public.borrowers b where b.id=borrower_id and
 (b.profile_id=auth.uid() or b.field_manager_id=auth.uid() or (public.current_app_role()='branch_manager' and b.branch_id=public.current_branch_id())))
);

create policy "cases scoped read" on public.hardship_cases for select to authenticated using (public.is_case_visible(borrower_id,branch_id,created_by,assigned_to));
create policy "borrowers and field managers create cases" on public.hardship_cases for insert to authenticated with check (
 created_by=auth.uid() and public.current_app_role() in ('borrower','field_manager')
);
create policy "branch managers update cases in branch" on public.hardship_cases for update to authenticated using (
 public.current_app_role()='branch_manager' and branch_id=public.current_branch_id()
) with check (public.current_app_role()='branch_manager' and branch_id=public.current_branch_id());

create policy "case docs scoped read" on public.case_documents for select to authenticated using (
 exists(select 1 from public.hardship_cases c where c.id=case_id and public.is_case_visible(c.borrower_id,c.branch_id,c.created_by,c.assigned_to))
);
create policy "case docs own upload" on public.case_documents for insert to authenticated with check (uploaded_by=auth.uid() and exists(select 1 from public.hardship_cases c where c.id=case_id and public.is_case_visible(c.borrower_id,c.branch_id,c.created_by,c.assigned_to)));
create policy "case verifications scoped read" on public.case_verifications for select to authenticated using (exists(select 1 from public.hardship_cases c where c.id=case_id and public.is_case_visible(c.borrower_id,c.branch_id,c.created_by,c.assigned_to)));
create policy "authorized verification insert" on public.case_verifications for insert to authenticated with check (verifier_id=auth.uid() and public.current_app_role() in ('field_manager','branch_manager'));
create policy "case decisions scoped read" on public.case_decisions for select to authenticated using (exists(select 1 from public.hardship_cases c where c.id=case_id and public.is_case_visible(c.borrower_id,c.branch_id,c.created_by,c.assigned_to)));
create policy "branch manager decision insert" on public.case_decisions for insert to authenticated with check (decided_by=auth.uid() and public.current_app_role()='branch_manager' and exists(select 1 from public.hardship_cases c where c.id=case_id and c.branch_id=public.current_branch_id()));
create policy "case activity scoped read" on public.case_activity_logs for select to authenticated using (exists(select 1 from public.hardship_cases c where c.id=case_id and public.is_case_visible(c.borrower_id,c.branch_id,c.created_by,c.assigned_to)));
create policy "case activity insert" on public.case_activity_logs for insert to authenticated with check (actor_id=auth.uid() and exists(select 1 from public.hardship_cases c where c.id=case_id and public.is_case_visible(c.borrower_id,c.branch_id,c.created_by,c.assigned_to)));

create policy "complaints own or branch read" on public.complaints for select to authenticated using (submitted_by=auth.uid() or (public.current_app_role()='branch_manager' and exists(select 1 from public.profiles p where p.id=submitted_by and p.branch_id=public.current_branch_id())));
create policy "users submit complaints" on public.complaints for insert to authenticated with check (submitted_by=auth.uid());
create policy "voice transcript scoped read" on public.voice_transcripts for select to authenticated using (submitted_by=auth.uid() or public.current_app_role()='branch_manager');
create policy "users upload transcript metadata" on public.voice_transcripts for insert to authenticated with check (submitted_by=auth.uid());
create policy "notifications own read" on public.notifications for select to authenticated using (recipient_id=auth.uid());
create policy "notifications own update" on public.notifications for update to authenticated using (recipient_id=auth.uid()) with check (recipient_id=auth.uid());
create policy "support own read" on public.support_requests for select to authenticated using (submitted_by=auth.uid());
create policy "support own insert" on public.support_requests for insert to authenticated with check (submitted_by=auth.uid());

-- Storage bucket for case documents: private, with RLS on storage.objects.
insert into storage.buckets(id,name,public) values ('case-documents','case-documents',false) on conflict (id) do nothing;
-- Object names must be prefixed with the case UUID: <case-id>/<filename>.
create policy "case document upload by authorized case users" on storage.objects for insert to authenticated with check (
 bucket_id='case-documents'
 and split_part(name,'/',1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
 and exists(select 1 from public.hardship_cases c where c.id=split_part(name,'/',1)::uuid
   and public.is_case_visible(c.borrower_id,c.branch_id,c.created_by,c.assigned_to))
);
create policy "case document read by authorized case users" on storage.objects for select to authenticated using (
 bucket_id='case-documents'
 and split_part(name,'/',1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
 and exists(select 1 from public.hardship_cases c where c.id=split_part(name,'/',1)::uuid
   and public.is_case_visible(c.borrower_id,c.branch_id,c.created_by,c.assigned_to))
);
