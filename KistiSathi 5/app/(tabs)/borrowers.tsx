import React, { useEffect, useState, useCallback } from 'react';
import { View, Text } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { theme, formatMoney } from '@/lib/theme';
import { ScrollScreen, Heading, Field, ListRow, Badge, EmptyState, Card } from '@/components/UI';

export default function Borrowers() {
  const [rows, setRows] = useState<any[]>([]);
  const [loanMap, setLoanMap] = useState<Record<string, any>>({});
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('borrowers').select('*').order('full_name');
    const list = data ?? [];
    setRows(list);
    const loans = await Promise.all(list.map(async (b: any) => {
      const { data: l } = await supabase.from('loans').select('*').eq('borrower_id', b.id).order('started_at', { ascending: false });
      return [b.id, l?.[0]] as const;
    }));
    setLoanMap(Object.fromEntries(loans));
  }, []);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const filtered = rows.filter(r =>
    (r.full_name ?? '').toLowerCase().includes(q.toLowerCase()) ||
    (r.borrower_code ?? '').toLowerCase().includes(q.toLowerCase()) ||
    (r.phone ?? '').includes(q)
  );

  return (
    <ScrollScreen>
      <Heading title="Assigned borrowers" subtitle="Borrowers in your field area — tap to open a profile." />
      <Field label="Search" icon="search-outline" value={q} onChangeText={setQ} placeholder="Name, ID or phone" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600', alignSelf: 'center' }}>{filtered.length} borrowers</Text>
      </View>
      {filtered.length === 0 ? (
        <Card padded={false}><EmptyState title="No borrowers found" subtitle="Try a different search." /></Card>
      ) : filtered.map(b => {
        const loan = loanMap[b.id];
        const overdue = loan?.status === 'active' && loan?.next_due_date && new Date(loan.next_due_date).getTime() < Date.now();
        return (
          <ListRow
            key={b.id}
            icon="person-outline"
            title={b.full_name}
            subtitle={`${b.borrower_code} · ${b.phone}\n${b.village ?? ''}`}
            right={
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                {loan && <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 13 }}>{formatMoney(loan.outstanding_amount)}</Text>}
                {loan?.status && <Badge status={overdue ? 'overdue' : loan.status} />}
              </View>
            }
            onPress={() => router.push({ pathname: '/borrower/[id]', params: { id: b.id } })}
          />
        );
      })}
    </ScrollScreen>
  );
}
