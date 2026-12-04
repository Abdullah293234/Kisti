import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { theme, formatMoney, formatDate } from '@/lib/theme';
import { getBorrowerByProfile, getLoanForBorrower, getPaymentsForBorrower, monthlySeries } from '@/lib/data';
import { ScrollScreen, Card, Stat, Badge, Button, EmptyState, ProgressBar, InfoRow, FadeIn } from '@/components/UI';
import { AreaChart } from '@/components/charts';
import { useToast } from '@/components/Toast';

export default function Loan() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const { t } = useI18n();
  const [borrower, setBorrower] = useState<any>(null);
  const [loan, setLoan] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);

  const load = useCallback(async () => {
    const b = await getBorrowerByProfile(profile?.id);
    setBorrower(b);
    if (!b) { setLoan(null); setPayments([]); return; }
    const [l, p] = await Promise.all([getLoanForBorrower(b.id), getPaymentsForBorrower(b.id)]);
    setLoan(l); setPayments(p);
  }, [profile?.id]);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  if (!loan) {
    return (
      <ScrollScreen>
        <Card padded={false}><EmptyState icon="wallet-outline" title={t('No loan linked')} subtitle={t('Your loan account is not connected to this demo profile yet.')} /></Card>
      </ScrollScreen>
    );
  }

  const outstanding = Number(loan.outstanding_amount ?? 0);
  const principal = Number(loan.principal_amount ?? 0);
  const paidAmount = payments.filter(p => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0);
  const pct = principal > 0 ? Math.round((paidAmount / principal) * 100) : 0;
  const daysLeft = loan.next_due_date ? Math.ceil((new Date(loan.next_due_date).getTime() - Date.now()) / 86400000) : null;
  const monthly = payments.find(p => p.status === 'pending')?.amount ?? payments[0]?.amount ?? 0;

  return (
    <ScrollScreen>
      <Card style={{ backgroundColor: theme.colors.forest, borderColor: theme.colors.forest, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: theme.colors.mint, fontSize: 12, fontWeight: '700' }}>{t('ACTIVE LOAN')}</Text>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 2 }}>{loan.loan_number}</Text>
          </View>
          <Badge status={loan.status} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12 }}>{t('Outstanding')}</Text>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '900' }}>{formatMoney(outstanding)}</Text>
        </View>
        <ProgressBar value={paidAmount} max={principal} color={theme.colors.yellow} height={8} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>{pct}% {t('repaid')}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>{t('Started')} {formatDate(loan.started_at)}</Text>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Stat label={t('Monthly instalment')} value={formatMoney(monthly)} tone="green" icon="cash-outline" /></View>
        <View style={{ flex: 1 }}><Stat label={t('Next due')} value={daysLeft === null ? '—' : daysLeft < 0 ? `${Math.abs(daysLeft)}${t('days')} ${t('overdue')}` : daysLeft === 0 ? t('Due today') : `${daysLeft} ${t('days')}`} tone={daysLeft !== null && daysLeft < 0 ? 'red' : 'orange'} icon="calendar-outline" /></View>
      </View>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Loan summary')}</Text>
        <InfoRow label={t('Principal amount')} value={formatMoney(principal)} />
        <InfoRow label={t('Amount paid')} value={formatMoney(paidAmount)} />
        <InfoRow label={t('Outstanding')} value={formatMoney(outstanding)} />
        <InfoRow label={t('Next due date')} value={formatDate(loan.next_due_date)} />
        <InfoRow label={t('Borrower ID')} value={borrower?.borrower_code} />
      </Card>

      <FadeIn delay={80}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Repayment trend')}</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '600' }}>{t('Paid per month')}</Text>
        </View>
        <AreaChart data={monthlySeries(payments.filter(p => p.status === 'paid' && p.paid_at), 'paid_at', 'amount', 6).values} labels={monthlySeries(payments.filter(p => p.status === 'paid' && p.paid_at), 'paid_at', 'amount', 6).labels} height={100} color={theme.colors.green} formatValue={v => formatMoney(v)} />
      </Card>
      </FadeIn>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title={t('Installment history')} variant="secondary" icon="book-outline" onPress={() => router.push('/passbook')} /></View>
        <View style={{ flex: 1 }}><Button title={t('My cases')} variant="outline" icon="folder-open-outline" onPress={() => router.push('/cases')} /></View>
      </View>

      <Pressable onPress={() => toast(t('Receipt download is available once payments are connected to a provider'), { tone: 'info' })}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="receipt-outline" size={20} color={theme.colors.green} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '700', color: theme.colors.text }}>{t('Download statement')}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{t('PDF statement for this loan')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.colors.muted} />
        </Card>
      </Pressable>
    </ScrollScreen>
  );
}
