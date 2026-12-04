import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { theme, formatMoney, formatDate, formatDateTime } from '@/lib/theme';
import { Screen, Header, Card, Button, Badge, FadeIn } from '@/components/UI';
import { useToast } from '@/components/Toast';

type Step = 'overview' | 'method' | 'confirm' | 'processing' | 'result';
type Mfs = 'bKash' | 'Nagad' | 'Rocket';

const METHODS: { id: Mfs; icon: keyof typeof Ionicons.glyphMap; tint: string; blurb: string }[] = [
  { id: 'bKash', icon: 'phone-portrait-outline', tint: '#E2136E', blurb: 'bKash mobile banking' },
  { id: 'Nagad', icon: 'phone-portrait-outline', tint: '#F6921E', blurb: 'Nagad mobile banking' },
  { id: 'Rocket', icon: 'phone-portrait-outline', tint: '#8A2BE2', blurb: 'Rocket mobile banking' }
];

const fakeTxnRef = (method: Mfs) =>
  `TXN-DEMO-${method.slice(0, 2).toUpperCase()}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
const fakeReceipt = () => `RCP-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;

function InfoLine({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}>
      <Text style={{ color: theme.colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: strong ? theme.colors.forest : theme.colors.text, fontSize: 13, fontWeight: strong ? '800' : '600', flexShrink: 1, textAlign: 'right' }}>{value}</Text>
    </View>
  );
}

export default function PayScreen() {
  const { t } = useI18n();
  const { toast } = useToast();
  const { profile } = useAuth();
  const [step, setStep] = useState<Step>('overview');
  const [method, setMethod] = useState<Mfs | null>(null);
  const [simulateFail, setSimulateFail] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; paymentId?: string; txn?: string; receipt?: string }>({ ok: false });
  const [loading, setLoading] = useState(true);
  const [borrower, setBorrower] = useState<any>(null);
  const [loan, setLoan] = useState<any>(null);
  const [due, setDue] = useState<any>(null);
  const [outstanding, setOutstanding] = useState(0);

  useEffect(() => {
    (async () => {
      const { data: b } = await supabase.from('borrowers').select('*').eq('profile_id', profile?.id).maybeSingle();
      setBorrower(b);
      if (!b) { setLoading(false); return; }
      const { data: l } = await supabase.from('loans').select('*').eq('borrower_id', b.id).eq('status', 'active').maybeSingle();
      setLoan(l);
      const { data: pays } = await supabase.from('payments').select('*').eq('borrower_id', b.id).order('paid_at', { ascending: false });
      const pending = (pays ?? []).filter((p: any) => p.status === 'pending').sort((a: any, b2: any) => String(a.paid_at ?? '9999').localeCompare(String(b2.paid_at ?? '9999')))[0];
      setDue(pending);
      setOutstanding(Number(l?.outstanding_amount ?? 0));
      setLoading(false);
    })();
  }, [profile?.id]);

  const amount = Number(due?.amount ?? 0);
  const dueDate = loan?.next_due_date;

  const pay = async (fail: boolean) => {
    setStep('processing');
    await new Promise(r => setTimeout(r, 1600));
    if (fail) {
      const txn = fakeTxnRef(method!);
      const { data } = await supabase.from('payments').insert({
        borrower_id: borrower.id, loan_id: loan?.id ?? null, amount,
        status: 'failed', paid_at: null, receipt_number: null, txn_ref: txn,
        method: method!, installment_no: due?.installment_no ?? null, failed_at: new Date().toISOString()
      });
      setResult({ ok: false, paymentId: data?.[0]?.id, txn });
      setStep('result');
      return;
    }
    // mark the earliest pending instalment as paid — one record per instalment, no duplicates
    const txn = fakeTxnRef(method!);
    const receipt = fakeReceipt();
    let paymentId = due?.id;
    if (due) {
      await supabase.from('payments').update({
        status: 'paid', paid_at: new Date().toISOString(), receipt_number: receipt,
        txn_ref: txn, method: method!, loan_id: loan?.id ?? null
      }).eq('id', due.id);
    } else {
      const { data } = await supabase.from('payments').insert({
        borrower_id: borrower.id, loan_id: loan?.id ?? null, amount,
        status: 'paid', paid_at: new Date().toISOString(), receipt_number: receipt,
        txn_ref: txn, method: method!, installment_no: null
      });
      paymentId = data?.[0]?.id;
    }
    if (loan) {
      await supabase.from('loans').update({ outstanding_amount: Math.max(0, Number(loan.outstanding_amount) - amount) }).eq('id', loan.id);
    }
    setResult({ ok: true, paymentId, txn, receipt });
    setStep('result');
  };

  const stepIndex = { overview: 0, method: 1, confirm: 2, processing: 3, result: 3 }[step];
  const steps = [t('Installment'), t('Method'), t('Confirm'), t('Result')];

  if (loading) return <Screen><Header title={t('Pay installment')} back /><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={theme.colors.green} size="large" /></View></Screen>;
  if (!borrower || !due) {
    return (
      <Screen>
        <Header title={t('Pay installment')} back />
        <Card><Text style={{ color: theme.colors.muted, textAlign: 'center', paddingVertical: 16 }}>{t('No pending instalment found. You are all caught up!')}</Text></Card>
        <Button title={t('Back to dashboard')} variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title={t('Pay installment')} subtitle={`${borrower.full_name} · ${borrower.borrower_code}`} back />
      {/* step indicator */}
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 14 }}>
        {steps.map((s, i) => (
          <View key={s} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: i <= stepIndex ? theme.colors.green : theme.colors.border, width: '100%' }} />
            <Text style={{ fontSize: 10, fontWeight: '700', color: i <= stepIndex ? theme.colors.green : theme.colors.muted }}>{s}</Text>
          </View>
        ))}
      </View>

      {step === 'overview' && (
        <FadeIn>
        <Card>
          <Text style={{ fontSize: 11, fontWeight: '800', color: theme.colors.muted, letterSpacing: 0.6, marginBottom: 8 }}>{t('NEXT INSTALLMENT')}</Text>
          <Text style={{ fontSize: 30, fontWeight: '900', color: theme.colors.forest }}>{formatMoney(amount)}</Text>
          <View style={{ marginTop: 10 }}>
            <InfoLine label={t('Loan ID')} value={loan?.loan_number ?? '—'} />
            <InfoLine label={t('Installment no.')} value={String(due.installment_no ?? '—')} />
            <InfoLine label={t('Due date')} value={formatDate(dueDate)} />
            <InfoLine label={t('Outstanding balance')} value={formatMoney(outstanding)} strong />
          </View>
        </Card>
        <Card>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <Ionicons name="shield-checkmark-outline" size={18} color={theme.colors.green} />
            <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>{t('Demo payment only — no real money moves. You will never be asked for a PIN, OTP or password.')}</Text>
          </View>
        </Card>
        <Button title={`${t('Pay installment')} — ${formatMoney(amount)}`} icon="arrow-forward" onPress={() => setStep('method')} />
        </FadeIn>
      )}

      {step === 'method' && (
        <FadeIn>
        <Card>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15, marginBottom: 10 }}>{t('Select payment method')}</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 12, marginBottom: 12 }}>{t('Amount to pay')}: <Text style={{ fontWeight: '800', color: theme.colors.forest }}>{formatMoney(amount)}</Text></Text>
          <View style={{ gap: 8 }}>
            {METHODS.map(m => {
              const active = method === m.id;
              return (
                <Pressable key={m.id} onPress={() => setMethod(m.id)} accessibilityRole="button" accessibilityLabel={`${m.id} payment method`}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderColor: active ? theme.colors.green : theme.colors.border, borderRadius: 14, padding: 13, backgroundColor: active ? theme.colors.mint : theme.colors.surface }}>
                  <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: m.tint + '18', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={m.icon} size={20} color={m.tint} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 14 }}>{m.id}</Text>
                    <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{m.blurb}</Text>
                  </View>
                  {active && <Ionicons name="checkmark-circle" size={22} color={theme.colors.green} />}
                </Pressable>
              );
            })}
          </View>
        </Card>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Button title={t('Back')} variant="secondary" onPress={() => setStep('overview')} /></View>
          <View style={{ flex: 2 }}><Button title={t('Continue')} disabled={!method} onPress={() => setStep('confirm')} /></View>
        </View>
        </FadeIn>
      )}

      {step === 'confirm' && method && (
        <FadeIn>
        <Card>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15, marginBottom: 8 }}>{t('Confirm payment')}</Text>
          <InfoLine label={t('Borrower name')} value={borrower.full_name} />
          <InfoLine label={t('Borrower ID')} value={borrower.borrower_code} />
          <InfoLine label={t('Loan ID')} value={loan?.loan_number ?? '—'} />
          <InfoLine label={t('Installment no.')} value={String(due.installment_no ?? '—')} />
          <InfoLine label={t('Amount')} value={formatMoney(amount)} strong />
          <InfoLine label={t('Payment method')} value={method} />
          <InfoLine label={t('Payment date')} value={formatDateTime(new Date())} />
        </Card>
        <Card>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Ionicons name="information-circle-outline" size={18} color={theme.colors.orange} />
            <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12 }}>{t('This is a simulated demo transaction. No PIN, OTP or real payment is involved.')}</Text>
          </View>
        </Card>
        <Pressable onPress={() => setSimulateFail(v => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
          <Ionicons name={simulateFail ? 'checkbox' : 'square-outline'} size={20} color={simulateFail ? theme.colors.danger : theme.colors.muted} />
          <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{t('Demo: simulate a failed payment')}</Text>
        </Pressable>
        <Button title={t('Confirm & pay')} icon="checkmark-circle-outline" onPress={() => pay(simulateFail)} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Button title={t('Back')} variant="secondary" onPress={() => setStep('method')} /></View>
        </View>
        </FadeIn>
      )}

      {step === 'processing' && (
        <Card>
          <View style={{ alignItems: 'center', paddingVertical: 30, gap: 14 }}>
            <ActivityIndicator size="large" color={theme.colors.green} />
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Processing demo payment…')}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 12, textAlign: 'center' }}>{t('Contacting')} {method}… {t('This is a simulation.')}</Text>
          </View>
        </Card>
      )}

      {step === 'result' && (
        <FadeIn>
        <Card>
          {result.ok ? (
            <>
              <View style={{ alignItems: 'center', paddingVertical: 14, gap: 8 }}>
                <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="checkmark" size={36} color={theme.colors.green} />
                </View>
                <Text style={{ fontSize: 20, fontWeight: '900', color: theme.colors.forest }}>{t('Payment successful')}</Text>
                <Badge status="paid" />
              </View>
              <InfoLine label={t('Amount paid')} value={formatMoney(amount)} strong />
              <InfoLine label={t('Payment method')} value={method ?? '—'} />
              <InfoLine label={t('Transaction ref')} value={result.txn ?? '—'} />
              <InfoLine label={t('Receipt no.')} value={result.receipt ?? '—'} />
              <InfoLine label={t('Installment no.')} value={String(due.installment_no ?? '—')} />
              <InfoLine label={t('Paid at')} value={formatDateTime(new Date())} />
              <View style={{ marginTop: 12, gap: 8 }}>
                <Button title={t('View receipt')} icon="receipt-outline" onPress={() => result.paymentId && router.push({ pathname: '/receipt', params: { id: result.paymentId } })} />
                <Button title={t('Back to dashboard')} variant="secondary" onPress={() => router.replace('/(tabs)')} />
              </View>
            </>
          ) : (
            <>
              <View style={{ alignItems: 'center', paddingVertical: 14, gap: 8 }}>
                <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: theme.colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="close" size={36} color={theme.colors.danger} />
                </View>
                <Text style={{ fontSize: 20, fontWeight: '900', color: theme.colors.danger }}>{t('Payment failed')}</Text>
                <Badge status="failed" />
              </View>
              <Text style={{ color: theme.colors.muted, fontSize: 13, textAlign: 'center', marginBottom: 10 }}>
                {t('The demo payment could not be completed. Your instalment is still pending — no money was deducted.')}
              </Text>
              <InfoLine label={t('Attempt ref')} value={result.txn ?? '—'} />
              <InfoLine label={t('Method')} value={method ?? '—'} />
              <View style={{ marginTop: 12, gap: 8 }}>
                <Button title={t('Retry payment')} icon="refresh" onPress={() => { setResult({ ok: false }); setStep('confirm'); }} />
                <Button title={t('Back to dashboard')} variant="secondary" onPress={() => router.replace('/(tabs)')} />
              </View>
            </>
          )}
        </Card>
        </FadeIn>
      )}
    </Screen>
  );
}
