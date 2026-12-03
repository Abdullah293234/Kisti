import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { theme, formatMoney, formatDate } from '@/lib/theme';
import { getBorrowerByProfile, getPaymentsForBorrower } from '@/lib/data';
import { ScrollScreen, Card, Heading, Chip, ListRow, Badge, EmptyState, Stat, Button } from '@/components/UI';
import { useToast } from '@/components/Toast';

const FILTERS = ['All', 'paid', 'pending'] as const;

export default function Passbook() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [payments, setPayments] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>('All');

  const load = useCallback(async () => {
    const b = await getBorrowerByProfile(profile?.id);
    setPayments(b ? await getPaymentsForBorrower(b.id) : []);
  }, [profile?.id]);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const filtered = filter === 'All' ? payments : payments.filter(p => p.status === filter);
  const totalPaid = payments.filter(p => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0);
  const pending = payments.filter(p => p.status !== 'paid').reduce((s, p) => s + Number(p.amount), 0);

  return (
    <ScrollScreen>
      <Heading title="Installment history" subtitle="Every payment recorded against your loan." />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Stat label="Total paid" value={formatMoney(totalPaid)} tone="green" icon="checkmark-circle-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Pending / due" value={formatMoney(pending)} tone="orange" icon="time-outline" /></View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map(f => <Chip key={f} label={f === 'All' ? 'All' : f === 'paid' ? 'Paid' : 'Pending'} active={filter === f} onPress={() => setFilter(f)} />)}
      </View>

      {filtered.length === 0 ? (
        <Card padded={false}><EmptyState icon="book-outline" title="No payments yet" subtitle="Your instalment history will appear here after payments are recorded." /></Card>
      ) : filtered.map(p => (
        <ListRow
          key={p.id}
          icon={p.status === 'paid' ? 'checkmark-circle' : 'time-outline'}
          iconBg={p.status === 'paid' ? theme.colors.mint : theme.colors.orangeSoft}
          title={formatMoney(p.amount)}
          subtitle={`${p.receipt_number ?? 'Awaiting payment'} · ${p.method ?? '—'} · ${formatDate(p.paid_at ?? p.created_at)}`}
          right={<Badge status={p.status} />}
          onPress={() => p.receipt_number
            ? toast(`Receipt ${p.receipt_number} · ${formatMoney(p.amount)} · ${p.method}`, { tone: 'info', icon: 'receipt-outline' })
            : toast('This instalment is still pending', { tone: 'info' })}
        />
      ))}

      <Button title="Pay next instalment" variant="secondary" icon="phone-portrait-outline" onPress={() => toast('Payments are handled by field officers or mobile banking — contact your branch to pay.', { tone: 'info' })} />
    </ScrollScreen>
  );
}
