import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, Linking, Platform } from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { theme, formatMoney, formatDate } from '@/lib/theme';
import { getBorrower, getLoanForBorrower, getPaymentsForBorrower, getCasesForBorrower } from '@/lib/data';
import { ScrollScreen, Header, Card, Button, Avatar, Badge, ListRow, Divider, Stat, EmptyState, ProgressBar } from '@/components/UI';
import { useToast } from '@/components/Toast';
import { CaseRow } from '../(tabs)/index';

export default function BorrowerProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const [b, setB] = useState<any>(null);
  const [loan, setLoan] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);

  const load = useCallback(async () => {
    const borrower = await getBorrower(id);
    setB(borrower);
    if (!borrower) return;
    const [l, p, c] = await Promise.all([
      getLoanForBorrower(borrower.id), getPaymentsForBorrower(borrower.id), getCasesForBorrower(borrower.id)
    ]);
    setLoan(l); setPayments(p); setCases(c);
  }, [id]);
  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const call = () => {
    if (Platform.OS === 'web') { toast(`Call ${b?.phone}`, { tone: 'info' }); return; }
    Linking.openURL(`tel:${b?.phone}`).catch(() => toast('Calling is not available in demo', { tone: 'info' }));
  };

  const outstanding = Number(loan?.outstanding_amount ?? 0);
  const principal = Number(loan?.principal_amount ?? 0);
  const paid = payments.filter(p => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0);
  const pct = principal > 0 ? Math.round((paid / principal) * 100) : 0;

  return (
    <ScrollScreen>
      <Header title="Borrower profile" subtitle={b?.borrower_code} />
      {!b ? <Card><EmptyState title="Loading…" /></Card> : (
        <View style={{ gap: 14 }}>
          <Card style={{ alignItems: 'center', paddingVertical: 22, gap: 10 }}>
            <Avatar name={b.full_name} size={68} />
            <Text style={{ fontSize: 19, fontWeight: '800', color: theme.colors.forest }}>{b.full_name}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{b.village ?? 'Gazipur'} · {b.phone}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Badge status={loan?.status ?? 'active'} />
              {loan?.next_due_date && new Date(loan.next_due_date).getTime() < Date.now() && <Badge status="overdue" />}
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6, width: '100%' }}>
              <View style={{ flex: 1 }}><Button small title="Call" variant="secondary" icon="call-outline" onPress={call} /></View>
              <View style={{ flex: 1 }}><Button small title="SMS" variant="outline" icon="chatbubble-outline" onPress={() => toast('SMS composer is not available in demo', { tone: 'info' })} /></View>
              {profile?.role !== 'borrower' && <View style={{ flex: 1 }}><Button small title="New case" icon="add" onPress={() => router.push('/cases')} /></View>}
            </View>
          </Card>

          {loan && (
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Loan {loan.loan_number}</Text>
                <Text style={{ fontWeight: '900', color: theme.colors.forest, fontSize: 17 }}>{formatMoney(outstanding)}</Text>
              </View>
              <ProgressBar value={paid} max={principal} height={8} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{pct}% repaid</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 11 }}>Next due {formatDate(loan.next_due_date)}</Text>
              </View>
            </Card>
          )}

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Stat label="Paid total" value={formatMoney(paid)} tone="green" icon="checkmark-circle-outline" /></View>
            <View style={{ flex: 1 }}><Stat label="Cases" value={String(cases.length)} tone="blue" icon="folder-open-outline" /></View>
          </View>

          {/* Financial health & household profile — illustrative demo data */}
          {(() => {
            const seed = String(b.id ?? '').split('').reduce((acc: number, c: string) => acc + c.charCodeAt(0), 0);
            const OCCS = ['Farmer', 'Day Laborer', 'Small Business Owner', 'Garment Worker', 'Service Holder', 'Fisherman'];
            const HH = ['Farmer', 'Salaried Employee', 'Small Business Owner', 'Homemaker / Unpaid', 'Day Laborer', 'Service Holder'];
            const borrowerOcc = OCCS[seed % OCCS.length];
            const hhOcc = HH[(seed * 7 + 3) % HH.length];
            const hhSize = 3 + (seed % 5);
            const dependents = 1 + (seed % 3);
            const incomeRanges = ['৳10–15k', '৳15–20k', '৳20–30k', '৳8–12k', '৳25–40k'];
            const stability = ['Stable', 'Variable', 'Reported decline', 'Stable', 'Seasonal'][seed % 5];
            const difficulties = ['None reported', 'Medical expense', 'Seasonal income dip', 'Crop loss reported', 'Reduced work availability'][seed % 5];
            return (
              <Card>
                <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Financial health & household</Text>
                <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>Borrower-reported information — not verified unless marked. Illustrative demo data.</Text>
                <View style={{ gap: 8 }}>
                  <InfoLine icon="briefcase-outline" label="Borrower occupation" value={borrowerOcc} badge="Reported" />
                  <InfoLine icon="home-outline" label="Household earner occupation" value={hhOcc} badge="Reported" />
                  <InfoLine icon="people-outline" label="Household size" value={`${hhSize} members · ${dependents} dependents`} />
                  <InfoLine icon="cash-outline" label="Monthly household income" value={incomeRanges[seed % incomeRanges.length]} badge="Reported" />
                  <InfoLine icon="pulse-outline" label="Income stability" value={stability} badge={stability === 'Reported decline' ? 'Reported' : 'Reported'} />
                  <InfoLine icon="alert-circle-outline" label="Reported difficulty" value={difficulties} badge="Reported" />
                </View>
              </Card>
            );
          })()}

          <Card padded={false}>
            <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
              <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Recent payments</Text>
            </View>
            {payments.slice(0, 4).map((p, i) => (
              <View key={p.id}>
                {i > 0 && <Divider />}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10 }}>
                  <Ionicons name={p.status === 'paid' ? 'checkmark-circle' : 'time-outline'} size={18} color={p.status === 'paid' ? theme.colors.green : theme.colors.orange} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{formatMoney(p.amount)}</Text>
                    <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{p.receipt_number ?? 'Pending'} · {formatDate(p.paid_at)}</Text>
                  </View>
                  <Badge status={p.status} />
                </View>
              </View>
            ))}
            {payments.length === 0 && <View style={{ padding: 16 }}><Text style={{ color: theme.colors.muted, fontSize: 13 }}>No payments recorded.</Text></View>}
          </Card>

          <View style={{ gap: 6 }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Hardship cases</Text>
            {cases.length === 0 ? <Card><EmptyState title="No cases" subtitle="This borrower has no hardship requests." /></Card> :
              cases.map(c => <CaseRow key={c.id} c={c} />)}
          </View>
        </View>
      )}
    </ScrollScreen>
  );
}

function InfoLine({ icon, label, value, badge }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; badge?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Ionicons name={icon} size={16} color={theme.colors.green} />
      <Text style={{ flex: 1, fontSize: 12.5, color: theme.colors.muted }}>{label}</Text>
      <Text style={{ fontSize: 12.5, fontWeight: '700', color: theme.colors.text }}>{value}</Text>
      {badge ? <Text style={{ fontSize: 9, fontWeight: '800', color: theme.colors.orange, backgroundColor: theme.colors.orangeSoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, overflow: 'hidden' }}>{badge}</Text> : null}
    </View>
  );
}
