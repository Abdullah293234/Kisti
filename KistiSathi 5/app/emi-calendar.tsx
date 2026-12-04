import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { getBorrowerByProfile, getLoanForBorrower, getPaymentsForBorrower } from '@/lib/data';
import { theme, formatMoney, formatDate } from '@/lib/theme';
import { emiSchedule } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Button, Badge, EmptyState, ProgressBar, FadeIn } from '@/components/UI';
import { useToast } from '@/components/Toast';
import { Ionicons } from '@expo/vector-icons';

const STATUS_META: Record<string, { bg: string; fg: string; label: string }> = {
  paid: { bg: theme.colors.mint, fg: theme.colors.green, label: 'Paid' },
  upcoming: { bg: theme.colors.infoSoft, fg: theme.colors.info, label: 'Upcoming' },
  overdue: { bg: theme.colors.dangerSoft, fg: theme.colors.danger, label: 'Overdue' }
};

export default function EmiCalendar() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const b = await getBorrowerByProfile(profile?.id);
    if (!b) { setRows([]); setSchedule([]); return; }
    const [loan, payments] = await Promise.all([getLoanForBorrower(b.id), getPaymentsForBorrower(b.id)]);
    setRows(payments); setSchedule(emiSchedule(loan, payments));
  }, [profile?.id]);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const payNext = async () => {
    const next = schedule.find(r => r.status !== 'paid');
    if (!next) { toast('All instalments are paid', { tone: 'info' }); return; }
    const b = await getBorrowerByProfile(profile?.id);
    if (!b) return;
    setBusy(true);
    await supabase.from('payments').insert({
      borrower_id: b.id, amount: next.amount, status: 'paid', paid_at: new Date().toISOString(),
      receipt_number: `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`, method: 'Demo payment'
    });
    setBusy(false);
    toast(`Instalment #${next.n} of ${formatMoney(next.amount)} paid (demo)`, { tone: 'success' });
    await load();
  };

  const paid = schedule.filter(r => r.status === 'paid').length;
  const overdue = schedule.filter(r => r.status === 'overdue').length;
  const upcoming = schedule.find(r => r.status === 'upcoming');

  return (
    <ScrollScreen>
      <Header title="EMI calendar" subtitle="Your instalment schedule — tap Pay to simulate a payment." />

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600' }}>PROGRESS</Text>
            <Text style={{ fontSize: 22, fontWeight: '900', color: theme.colors.forest }}>{paid}/{schedule.length} paid</Text>
          </View>
          {overdue > 0 && <Badge status="overdue" label={`${overdue} overdue`} />}
        </View>
        <ProgressBar value={paid} max={schedule.length || 1} color={theme.colors.green} height={8} />
        {upcoming && (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Next: #{upcoming.n} · {formatMoney(upcoming.amount)}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{formatDate(upcoming.dueDate)}</Text>
          </View>
        )}
      </Card>

      <Button title={busy ? 'Processing…' : `Pay next instalment${upcoming ? ` (${formatMoney(upcoming.amount)})` : ''}`} icon="card-outline" onPress={payNext} loading={busy} disabled={schedule.length === 0} />

      {schedule.length === 0 ? (
        <Card padded={false}><EmptyState icon="calendar-outline" title="No schedule" subtitle="No active loan found for this profile." /></Card>
      ) : (
        <Card padded={false} style={{ paddingVertical: 6 }}>
          {schedule.map((r, i) => {
            const m = STATUS_META[r.status];
            return (
              <FadeIn key={r.n} delay={i * 30}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 11, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.hairline }}>
                  <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: m.bg, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={r.status === 'paid' ? 'checkmark' : r.status === 'overdue' ? 'alert' : 'time-outline'} size={17} color={m.fg} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 14 }}>Instalment #{r.n}</Text>
                    <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{formatDate(r.dueDate)}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 14 }}>{formatMoney(r.amount)}</Text>
                    <View style={{ backgroundColor: m.bg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
                      <Text style={{ color: m.fg, fontSize: 10, fontWeight: '700' }}>{m.label}</Text>
                    </View>
                  </View>
                </View>
              </FadeIn>
            );
          })}
        </Card>
      )}

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={18} color={theme.colors.info} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>Demo simulation — "Pay" inserts a sample payment into this device's demo records. No real money moves. Schedule is generated from your loan's instalment pattern.</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
