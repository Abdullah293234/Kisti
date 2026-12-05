import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { roleLabels } from '@/lib/navigation';
import { theme, statusTone, formatMoney, formatDate } from '@/lib/theme';
import { getBorrowerByProfile, getLoanForBorrower, getPaymentsForBorrower, borrowerName, monthlySeries } from '@/lib/data';
import { FIELD_MANAGERS, FM_HISTORY, aggregate } from '@/lib/fieldData';
import { fmOccupationStats } from '@/lib/occupationData';
import { ScrollScreen, Card, Stat, ListRow, Badge, Avatar, ProgressBar, EmptyState, FadeIn, CountUp, Pulse, Button } from '@/components/UI';
import { OnboardingTour } from '@/components/Onboarding';
import { useSettings } from '@/lib/settings';
import { useI18n } from '@/lib/i18n';
import { AreaChart, BarChart, DonutChart, DonutLegend } from '@/components/charts';

type DashData = {
  borrower?: any; loan?: any; payments?: any[];
  cases?: any[]; borrowers?: any[]; paidTotal?: number;
};

export default function Dashboard() {
  const { profile, session } = useAuth();
  const { onboarded, set } = useSettings();
  const [showTour, setShowTour] = useState(false);
  const role = profile?.role ?? 'borrower';
  const [data, setData] = useState<DashData>({});

  useEffect(() => {
    if (session && !onboarded) setShowTour(true);
  }, [session, onboarded]);

  const load = useCallback(async () => {
    if (!session) return;
    if (role === 'borrower') {
      const b = await getBorrowerByProfile(profile?.id);
      const loan = await getLoanForBorrower(b?.id);
      const payments = await getPaymentsForBorrower(b?.id);
      const cases = b ? (await supabase.from('hardship_cases').select('*').eq('borrower_id', b.id).order('created_at', { ascending: false })).data ?? [] : [];
      const paid = payments.filter((p: any) => p.status === 'paid').reduce((s: number, p: any) => s + Number(p.amount), 0);
      setData({ borrower: b, loan, payments, cases, paidTotal: paid });
    } else {
      const [cases, borrowers, payments] = await Promise.all([
        supabase.from('hardship_cases').select('*').order('created_at', { ascending: false }),
        supabase.from('borrowers').select('*').order('full_name'),
        supabase.from('payments').select('*').eq('status', 'paid')
      ]);
      const paidTotal = (payments.data ?? []).reduce((s: number, p: any) => s + Number(p.amount), 0);
      setData({ cases: cases.data ?? [], borrowers: borrowers.data ?? [], paidTotal });
    }
  }, [session, role, profile?.id]);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const cases = data.cases ?? [];
  const openCases = cases.filter(c => ['submitted', 'under_review', 'info_requested'].includes(c.status)).length;

  return (
    <ScrollScreen contentStyle={{ paddingBottom: 30 }}>
      <HeaderRow role={role} name={profile?.full_name} />

      {role === 'borrower' ? <BorrowerDash data={data} /> : <StaffDash role={role} data={data} openCases={openCases} profileName={profile?.full_name} />}
      <OnboardingTour visible={showTour} onDone={() => { setShowTour(false); set({ onboarded: true }); }} />
    </ScrollScreen>
  );
}

function HeaderRow({ role, name }: { role: string; name?: string | null }) {
  const { t, lang } = useI18n();
  const firstName = (name ?? 'there').split(' ')[0];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={name} size={46} />
        <View>
          <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600' }}>{lang === 'bn' ? 'আসসালামু আলাইকুম,' : 'Assalamu alaikum,'}</Text>
          <Text style={{ fontSize: 19, fontWeight: '800', color: theme.colors.forest }}>{firstName}</Text>
          <Text style={{ color: theme.colors.green, fontSize: 11, fontWeight: '700' }}>{t(roleLabels[role as keyof typeof roleLabels])}</Text>
        </View>
      </View>
      <Pressable onPress={() => router.push('/notifications')} style={({ pressed }) => ({ width: 42, height: 42, borderRadius: 21, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1, position: 'relative' })}>
        <Ionicons name="notifications-outline" size={20} color={theme.colors.forest} />
        <View style={{ position: 'absolute', top: 8, right: 9 }}>
          <Pulse color={theme.colors.danger} size={9} />
        </View>
      </Pressable>
    </View>
  );
}

function BorrowerDash({ data }: { data: DashData }) {
  const { t } = useI18n();
  const { loan, payments = [], cases = [], paidTotal = 0, borrower } = data;
  const outstanding = Number(loan?.outstanding_amount ?? 0);
  const principal = Number(loan?.principal_amount ?? 0);
  const paid = principal - outstanding;
  const pct = principal > 0 ? Math.round((paid / principal) * 100) : 0;
  const nextPending = payments.find(p => p.status === 'pending');
  const nextDue = loan?.next_due_date ? new Date(loan.next_due_date) : null;
  const daysLeft = nextDue ? Math.ceil((nextDue.getTime() - Date.now()) / 86400000) : null;

  return (
    <View style={{ gap: 14 }}>
      <FadeIn delay={0}>
      <Card style={{ backgroundColor: theme.colors.forest, borderColor: theme.colors.forest, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View>
            <Text style={{ color: theme.colors.mint, fontSize: 12, fontWeight: '700' }}>{t('OUTSTANDING BALANCE')}</Text>
            <CountUp value={outstanding} format={n => formatMoney(Math.round(n))} style={{ color: '#fff', fontSize: 30, fontWeight: '900', marginTop: 4 }} />
          </View>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center' }}>
            <CountUp value={pct} format={n => `${Math.round(n)}%`} duration={1100} style={{ color: theme.colors.yellow, fontSize: 18, fontWeight: '900' }} />
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '600' }}>{t('REPAID')}</Text>
          </View>
        </View>
        <ProgressBar value={paid} max={principal} color={theme.colors.yellow} height={8} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 11 }}>{t('Paid:')} {formatMoney(paidTotal)}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 11 }}>{t('Principal:')} {formatMoney(principal)}</Text>
        </View>
      </Card>
      </FadeIn>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Stat label={t('Next instalment')} value={nextPending ? formatMoney(nextPending.amount) : '—'} hint={daysLeft !== null ? (daysLeft < 0 ? `${Math.abs(daysLeft)}${t('days')} ${t('overdue')}` : daysLeft === 0 ? t('Due today') : `${t('Due in')} ${daysLeft}${t('days')}`) : undefined} tone="orange" icon="calendar-outline" /></View>
        <View style={{ flex: 1 }}><Stat label={t('My cases')} value={String(cases.length)} hint={t('Hardship requests')} tone="blue" icon="folder-open-outline" /></View>
      </View>

      <FadeIn delay={120}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Payment trend')}</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '600' }}>{t('Last 6 months')}</Text>
        </View>
        <PaymentTrend payments={payments} />
      </Card>
      </FadeIn>

      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 16, fontWeight: '800', color: theme.colors.forest }}>{t('Quick actions')}</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <QuickAction icon="wallet-outline" label={t('Loan')} tint={theme.colors.green} onPress={() => router.push('/loan')} />
          <QuickAction icon="book-outline" label={t('Passbook')} tint={theme.colors.info} onPress={() => router.push('/passbook')} />
          <QuickAction icon="folder-open-outline" label={t('My cases')} tint={theme.colors.orange} onPress={() => router.push('/cases')} />
          <QuickAction icon="chatbubble-ellipses-outline" label={t('Support')} tint={theme.colors.danger} onPress={() => router.push('/complaints')} />
        </View>
      </View>

      <FadeIn delay={160}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Money tools')}</Text>
        <View style={{ gap: 2 }}>
          <ToolRow icon="calendar-outline" tint={theme.colors.orange} title={t('EMI calendar')} sub={t('Schedule & pay instalments')} onPress={() => router.push('/emi-calendar')} />
          <ToolRow icon="calculator-outline" tint={theme.colors.info} title={t('Eligibility check')} sub={t('Indicative borrowing limit')} onPress={() => router.push('/eligibility')} />
          <ToolRow icon="document-text-outline" tint={theme.colors.green} title={t('Documents')} sub={t('KYC checklist & uploads')} onPress={() => router.push('/documents')} />
          <ToolRow icon="school-outline" tint={theme.colors.green2} title={t('Money lessons')} sub={t('Financial literacy modules')} onPress={() => router.push('/learn')} />
          <ToolRow icon="gift-outline" tint={theme.colors.danger} title={t('Referrals & family')} sub={t('Invite neighbours, link family')} onPress={() => router.push('/referrals')} />
        </View>
      </Card>
      </FadeIn>

      {nextPending && (
        <Button title={`${t('Pay installment')} — ${formatMoney(nextPending.amount)}`} icon="phone-portrait-outline" onPress={() => router.push('/pay')} />
      )}

      {payments.filter(p => p.status === 'paid').length > 0 && (
        <FadeIn delay={200}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Recent payments')}</Text>
            <Pressable onPress={() => router.push('/passbook')}><Text style={{ color: theme.colors.green, fontWeight: '700', fontSize: 12 }}>{t('View all payments')}</Text></Pressable>
          </View>
          {payments.filter(p => p.status === 'paid').slice(0, 4).map(p => (
            <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
              <Ionicons name={p.method === 'Cash' ? 'cash-outline' : 'phone-portrait-outline'} size={17} color={theme.colors.green} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{formatMoney(p.amount)} · {p.method ?? '—'}</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{p.receipt_number ?? ''} · {formatDate(p.paid_at)}</Text>
              </View>
              <Badge status="paid" />
            </View>
          ))}
        </Card>
        </FadeIn>
      )}

      <View style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: theme.colors.forest }}>{t('Recent cases')}</Text>
          <Pressable onPress={() => router.push('/cases')}><Text style={{ color: theme.colors.green, fontWeight: '700', fontSize: 13 }}>{t('See all')}</Text></Pressable>
        </View>
        {cases.length === 0 ? <Card><EmptyState icon="folder-open-outline" title={t('No cases yet')} subtitle={t('Submit a hardship request if you need support.')} /></Card> :
          cases.slice(0, 3).map(c => <CaseRow key={c.id} c={c} />)}
      </View>
    </View>
  );
}

function PaymentTrend({ payments }: { payments: any[] }) {
  const { t } = useI18n();
  const paid = payments.filter(p => p.status === 'paid' && p.paid_at);
  const series = monthlySeries(paid, 'paid_at', 'amount', 6);
  if (series.values.every(v => v === 0)) {
    return <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{t('No paid instalments in the last 6 months.')}</Text>;
  }
  return <AreaChart data={series.values} labels={series.labels} height={110} color={theme.colors.green} formatValue={v => formatMoney(v)} />;
}

function StaffDash({ role, data, openCases, profileName }: { role: string; data: DashData; openCases: number; profileName?: string | null }) {
  const cases = data.cases ?? [];
  const borrowers = data.borrowers ?? [];
  const paidTotal = data.paidTotal ?? 0;
  const recent = cases.slice(0, 3);
  const actions = role === 'branch_manager'
    ? [['people-circle-outline', 'Field team', '/field-managers', theme.colors.green], ['trending-up-outline', 'Performance', '/performance', theme.colors.info], ['analytics-outline', 'Forecast', '/forecast', theme.colors.orange], ['pie-chart-outline', 'Occupations', '/branch-occupation', theme.colors.green2], ['people-circle-outline', 'Demographics', '/branch-demographics', theme.colors.info], ['warning-outline', 'At-risk', '/risk', theme.colors.danger], ['people-outline', 'Groups', '/groups', theme.colors.green], ['grid-outline', 'Workload', '/workload', theme.colors.info], ['checkmark-done-outline', 'Approvals', '/approvals', theme.colors.orange], ['bar-chart-outline', 'Reports', '/reports', theme.colors.info], ['alert-circle-outline', 'Support alerts', '/support-alerts', theme.colors.orange], ['chatbubble-ellipses-outline', 'Complaints', '/complaint-queue', theme.colors.danger], ['sync-outline', 'Reconciliation', '/reconciliation', theme.colors.info], ['rainy-outline', 'Climate', '/climate', theme.colors.info], ['sparkles-outline', 'Policy AI', '/policy-assistant', theme.colors.green2], ['notifications-outline', 'Alerts', '/notifications', theme.colors.orange], ['help-circle-outline', 'Help', '/help', theme.colors.green]] as const
    : [['people-outline', 'Borrowers', '/borrowers', theme.colors.green], ['add-circle-outline', 'New case', '/cases', theme.colors.orange], ['mic-outline', 'Voice AI', '/voice', theme.colors.info], ['map-outline', 'Visits', '/field-visits', theme.colors.green2], ['cloud-offline-outline', 'Sync', '/offline-sync', theme.colors.info], ['pie-chart-outline', 'Occupations', '/my-occupation', theme.colors.info], ['people-circle-outline', 'Demographics', '/my-demographics', theme.colors.green2], ['alert-circle-outline', 'Alerts', '/support-alerts', theme.colors.orange], ['chatbubble-ellipses-outline', 'Complaints', '/complaint-queue', theme.colors.danger], ['sync-outline', 'Payments', '/reconciliation', theme.colors.info], ['rainy-outline', 'Climate', '/climate', theme.colors.info], ['sparkles-outline', 'Policy AI', '/policy-assistant', theme.colors.green2], ['help-circle-outline', 'Help', '/help', theme.colors.green]] as const;

  return (
    <View style={{ gap: 14 }}>
      <Card style={{ backgroundColor: theme.colors.forest, borderColor: theme.colors.forest, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={role === 'branch_manager' ? 'business-outline' : 'walk-outline'} size={26} color={theme.colors.yellow} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>{role === 'branch_manager' ? 'Branch overview' : 'Field overview'}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12 }}>Branch 01 · Gazipur</Text>
        </View>
        <View style={{ alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 14, padding: 10 }}>
          <Text style={{ color: theme.colors.yellow, fontSize: 20, fontWeight: '900' }}>{openCases}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '700' }}>OPEN</Text>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Stat label="Cases" value={String(cases.length)} hint={`${openCases} open`} tone="green" icon="folder-open-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Borrowers" value={String(borrowers.length)} tone="blue" icon="people-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Collected" value={formatMoney(paidTotal)} tone="orange" icon="cash-outline" /></View>
      </View>

      <FadeIn delay={100}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Case intake trend</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '600' }}>Last 6 months</Text>
        </View>
        <StaffCaseTrend cases={cases} />
      </Card>
      </FadeIn>

      <FadeIn delay={180}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Status breakdown</Text>
        <StaffStatusDonut cases={cases} />
      </Card>
      </FadeIn>

      {role === 'branch_manager' && (
        <FadeIn delay={240}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Field team</Text>
            <Pressable onPress={() => router.push('/field-managers')}><Text style={{ color: theme.colors.green, fontWeight: '700', fontSize: 12 }}>View all</Text></Pressable>
          </View>
          {FIELD_MANAGERS.filter(f => f.active).slice(0, 3).map(f => {
            const agg = aggregate(FM_HISTORY[f.id], '6m');
            return (
              <ListRow
                key={f.id}
                title={f.name}
                subtitle={`${f.employeeId} · ${f.area}`}
                right={<Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 13 }}>{formatMoney(agg.collected)}</Text>}
                onPress={() => router.push({ pathname: '/field-manager/[id]', params: { id: f.id } })}
                chevron={false}
              />
            );
          })}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
            <View style={{ flex: 1 }}><MiniLink icon="trending-up-outline" label="Performance" tint={theme.colors.info} onPress={() => router.push('/performance')} /></View>
            <View style={{ flex: 1 }}><MiniLink icon="analytics-outline" label="Forecast" tint={theme.colors.orange} onPress={() => router.push('/forecast')} /></View>
          </View>
        </Card>
        </FadeIn>
      )}

      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 16, fontWeight: '800', color: theme.colors.forest }}>Quick actions</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {actions.map(([icon, label, path, tint]) => <QuickAction key={label} icon={icon} label={label} tint={tint} onPress={() => router.push(path as any)} />)}
        </View>
      </View>

      {role === 'field_manager' && <FMOccupationCard profileName={profileName} />}
      {role === 'field_manager' && <Card onPress={() => router.push('/my-demographics')}><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Demographics & household income</Text><Ionicons name="chevron-forward" size={17} color={theme.colors.muted} /></View><Text style={{ color: theme.colors.muted, fontSize: 12 }}>Gender, occupation & household earner analytics for your borrowers</Text></Card>}
      {role === 'field_manager' && <FMPaymentActivity profileName={profileName} />}

      <View style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: theme.colors.forest }}>Latest cases</Text>
          <Pressable onPress={() => router.push('/cases')}><Text style={{ color: theme.colors.green, fontWeight: '700', fontSize: 13 }}>Case queue</Text></Pressable>
        </View>
        {recent.length === 0 ? <Card><EmptyState title="No cases yet" subtitle="New hardship cases will appear here." /></Card> :
          recent.map(c => <CaseRow key={c.id} c={c} showBorrower />)}
      </View>
    </View>
  );
}

function StaffCaseTrend({ cases }: { cases: any[] }) {
  const series = monthlySeries(cases, 'created_at', undefined, 6);
  if (series.values.every(v => v === 0)) return <Text style={{ color: theme.colors.muted, fontSize: 12 }}>No cases in the last 6 months.</Text>;
  return <AreaChart data={series.values} labels={series.labels} height={110} color={theme.colors.green} />;
}

function StaffStatusDonut({ cases }: { cases: any[] }) {
  const groups = [
    { key: 'submitted', label: 'Submitted', color: theme.colors.info },
    { key: 'under_review', label: 'Under review', color: theme.colors.orange },
    { key: 'info_requested', label: 'Info requested', color: theme.colors.yellow },
    { key: 'approved', label: 'Approved', color: theme.colors.green },
    { key: 'rejected', label: 'Rejected', color: theme.colors.danger }
  ].map(g => ({ ...g, value: cases.filter(c => c.status === g.key).length })).filter(g => g.value > 0);
  if (groups.length === 0) return <Text style={{ color: theme.colors.muted, fontSize: 12 }}>No cases yet.</Text>;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <DonutChart segments={groups} size={120} thickness={18} centerValue={String(cases.length)} centerLabel="cases" />
      <DonutLegend segments={groups} />
    </View>
  );
}

export function CaseRow({ c, showBorrower }: { c: any; showBorrower?: boolean }) {
  const [name, setName] = useState<string>('');
  const { lang } = useI18n();
  useEffect(() => { let on = true; borrowerName(c.borrower_id).then(n => on && setName(n)); return () => { on = false; }; }, [c.borrower_id]);
  const t = statusTone(c.status);
  const reason = lang === 'bn' && c.reason_bn ? c.reason_bn : c.reason;
  return (
    <FadeIn distance={10}>
    <ListRow
      icon="folder-open-outline" iconBg={t.bg}
      title={c.case_number ?? 'Case'}
      subtitle={`${name}${reason ? ' · ' + reason : ''} · ${formatDate(c.created_at)}`}
      right={<Badge status={c.status} />}
      onPress={() => router.push({ pathname: '/case/[id]', params: { id: c.id } })}
    />
    </FadeIn>
  );
}

function FMOccupationCard({ profileName }: { profileName?: string | null }) {
  const fmId = FIELD_MANAGERS.find(f => f.name === profileName)?.id ?? 'fm-01';
  const fm = FIELD_MANAGERS.find(f => f.id === fmId);
  const stats = fmOccupationStats(fmId);
  const total = stats.reduce((s, x) => s + x.count, 0) || 1;
  const top = stats.slice(0, 3);
  return (
    <FadeIn delay={200}>
    <Card onPress={() => router.push('/my-occupation')}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>My borrowers by occupation</Text>
        <Ionicons name="chevron-forward" size={17} color={theme.colors.muted} />
      </View>
      {top.map(s => (
        <View key={s.occupation.key} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 12.5, fontWeight: '700', color: theme.colors.text }}>{s.occupation.label}</Text>
            <Text style={{ fontSize: 12, fontWeight: '800', color: s.occupation.color }}>{s.count} · {s.pct}%</Text>
          </View>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.colors.mintDeep, overflow: 'hidden' }}>
            <View style={{ width: `${(s.count / total) * 100}%`, height: '100%', backgroundColor: s.occupation.color, borderRadius: 3 }} />
          </View>
        </View>
      ))}
      <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{fm?.name} · {total} assigned borrowers</Text>
    </Card>
    </FadeIn>
  );
}

function ToolRow({ icon, tint, title, sub, onPress }: { icon: keyof typeof Ionicons.glyphMap; tint: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, opacity: pressed ? 0.7 : 1 })}>
      <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: tint + '14', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 14 }}>{title}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{sub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={theme.colors.muted} />
    </Pressable>
  );
}

function MiniLink({ icon, label, tint, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; tint: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: tint + '12', borderRadius: theme.radius.md, paddingVertical: 11, borderWidth: 1, borderColor: tint + '30', opacity: pressed ? 0.8 : 1 })}>
      <Ionicons name={icon} size={16} color={tint} />
      <Text style={{ fontWeight: '800', color: tint, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function QuickAction({ icon, label, tint, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; tint: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ alignItems: 'center', gap: 8, width: '22%', opacity: pressed ? 0.7 : 1, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
      <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: tint + '14', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: tint + '30' }}>
        <Ionicons name={icon} size={24} color={tint} />
      </View>
      <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.text, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

function FMPaymentActivity({ profileName }: { profileName?: string | null }) {
  const { t } = useI18n();
  const [rows, setRows] = useState<any[]>([]);
  const fmId = FIELD_MANAGERS.find(f => f.name === profileName)?.id;
  useEffect(() => {
    if (!fmId) return;
    (async () => {
      const { data: bs } = await supabase.from('borrowers').select('*').eq('fm_id', fmId);
      const ids = (bs ?? []).map((b: any) => b.id);
      if (!ids.length) { setRows([]); return; }
      const { data: pays } = await supabase.from('payments').select('*').in('borrower_id', ids).order('paid_at', { ascending: false });
      const nameOf = (bid: string) => (bs ?? []).find((b: any) => b.id === bid)?.full_name ?? bid;
      const codeOf = (bid: string) => (bs ?? []).find((b: any) => b.id === bid)?.borrower_code ?? '';
      setRows((pays ?? []).slice(0, 6).map((p: any) => ({ ...p, _name: nameOf(p.borrower_id), _code: codeOf(p.borrower_id) })));
    })();
  }, [fmId]);
  if (!fmId) return null;
  return (
    <Card>
      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15, marginBottom: 6 }}>{t('Payment activity')}</Text>
      <Text style={{ color: theme.colors.muted, fontSize: 11, marginBottom: 8 }}>{t('Recent payments by your assigned borrowers')}</Text>
      {rows.length === 0 ? <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{t('No payments recorded yet.')}</Text> : rows.map(p => (
        <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
          <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: p.status === 'paid' ? theme.colors.mint : p.status === 'failed' ? theme.colors.dangerSoft : theme.colors.orangeSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={p.status === 'paid' ? 'checkmark' : p.status === 'failed' ? 'close' : 'time'} size={16} color={p.status === 'paid' ? theme.colors.green : p.status === 'failed' ? theme.colors.danger : theme.colors.orange} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{p._name} <Text style={{ color: theme.colors.muted, fontWeight: '500', fontSize: 11 }}>({p._code})</Text></Text>
            <Text style={{ color: theme.colors.muted, fontSize: 11 }} numberOfLines={1}>
              {formatMoney(p.amount)} · {p.method ?? '—'}{p.installment_no ? ` · ${t('Inst.')} ${p.installment_no}` : ''}{p.txn_ref ? ` · ${p.txn_ref}` : ''} · {formatDate(p.paid_at ?? p.failed_at ?? p.created_at)}
            </Text>
          </View>
          <Badge status={p.status} />
        </View>
      ))}
    </Card>
  );
}
