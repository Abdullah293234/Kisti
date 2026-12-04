import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { theme, formatMoney, formatDate } from '@/lib/theme';
import { getBorrowerByProfile, getPaymentsForBorrower, monthlySeries } from '@/lib/data';
import { ScrollScreen, Card, Heading, Chip, ListRow, Badge, EmptyState, Stat, Button, FadeIn, CountUp } from '@/components/UI';
import { AreaChart, Sparkline } from '@/components/charts';
import { useToast } from '@/components/Toast';

const FILTERS = ['All', 'paid', 'pending', 'failed'] as const;

export default function Passbook() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const [payments, setPayments] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>('All');

  const load = useCallback(async () => {
    const b = await getBorrowerByProfile(profile?.id);
    setPayments(b ? await getPaymentsForBorrower(b.id) : []);
  }, [profile?.id]);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const filtered = filter === 'All' ? payments : payments.filter(p => p.status === filter);
  const paidRows = payments.filter(p => p.status === 'paid' && p.paid_at);
  const totalPaid = paidRows.reduce((s, p) => s + Number(p.amount), 0);
  const pending = payments.filter(p => p.status === 'pending').reduce((s, p) => s + Number(p.amount), 0);
  const trend = monthlySeries(paidRows, 'paid_at', 'amount', 6);
  const cumulative = paidRows.slice().sort((a, b) => new Date(a.paid_at).getTime() - new Date(b.paid_at).getTime()).reduce((acc: number[], p) => [...acc, (acc[acc.length - 1] ?? 0) + Number(p.amount)], [] as number[]);

  return (
    <ScrollScreen>
      <Heading title={t('Installment history')} subtitle={t('Every payment recorded against your loan.')} />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Stat label={t('Total paid')} value={formatMoney(totalPaid)} tone="green" icon="checkmark-circle-outline" /></View>
        <View style={{ flex: 1 }}><Stat label={t('Pending / due')} value={formatMoney(pending)} tone="orange" icon="time-outline" /></View>
      </View>

      {paidRows.length > 1 && (
        <FadeIn delay={60}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Monthly payments')}</Text>
            <Sparkline data={trend.values} width={80} height={30} color={theme.colors.green} />
          </View>
          <AreaChart data={trend.values} labels={trend.labels} height={100} color={theme.colors.green} formatValue={v => formatMoney(v)} />
        </Card>
        </FadeIn>
      )}

      {cumulative.length > 1 && (
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 14 }}>{t('Cumulative paid')}</Text>
            <CountUp value={totalPaid} format={n => formatMoney(Math.round(n))} style={{ fontSize: 16, fontWeight: '900', color: theme.colors.green }} />
          </View>
          <Sparkline data={cumulative.slice(-12)} width={300} height={34} color={theme.colors.orange} />
        </Card>
      )}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map(f => <Chip key={f} label={f === 'All' ? t('All') : f === 'paid' ? t('Paid') : f === 'pending' ? t('Pending') : t('Failed')} active={filter === f} onPress={() => setFilter(f)} />)}
      </View>

      {filtered.length === 0 ? (
        <Card padded={false}><EmptyState icon="book-outline" title={t('No payments yet')} subtitle={t('Your instalment history will appear here after payments are recorded.')} /></Card>
      ) : filtered.map((p, i) => (
        <FadeIn key={p.id} delay={Math.min(i * 50, 300)} distance={10}>
        <ListRow
          icon={p.status === 'paid' ? 'checkmark-circle' : p.status === 'failed' ? 'close-circle' : 'time-outline'}
          iconBg={p.status === 'paid' ? theme.colors.mint : p.status === 'failed' ? theme.colors.dangerSoft : theme.colors.orangeSoft}
          title={formatMoney(p.amount)}
          subtitle={`${p.installment_no ? `${t('Inst.')} ${p.installment_no} · ` : ''}${p.receipt_number ?? p.txn_ref ?? t('Awaiting payment')} · ${p.method ?? '—'} · ${formatDate(p.paid_at ?? p.failed_at ?? p.created_at)}`}
          right={<Badge status={p.status} />}
          onPress={() => p.receipt_number
            ? router.push({ pathname: '/receipt', params: { id: p.id } })
            : toast(p.status === 'failed' ? t('This payment attempt failed — you can retry from Pay installment.') : t('This instalment is still pending'), { tone: 'info' })}
        />
        </FadeIn>
      ))}

      <Button title={t('Pay next instalment')} variant="secondary" icon="phone-portrait-outline" onPress={() => router.push('/pay')} />
    </ScrollScreen>
  );
}
