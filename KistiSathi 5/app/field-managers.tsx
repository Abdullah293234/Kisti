import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { FIELD_MANAGERS, aggregate, FM_HISTORY } from '@/lib/fieldData';
import { theme, formatMoney } from '@/lib/theme';
import { ScrollScreen, Header, Card, Field, Chip, ListRow, Badge, EmptyState, Stat, FadeIn, Pulse } from '@/components/UI';
import { Sparkline } from '@/components/charts';

const STATUS_FILTERS = ['All', 'Active', 'Inactive'] as const;

export default function FieldManagers() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<(typeof STATUS_FILTERS)[number]>('All');

  const rows = useMemo(() => FIELD_MANAGERS.filter(f => {
    const matchQ = !q || f.name.toLowerCase().includes(q.toLowerCase()) || f.employeeId.toLowerCase().includes(q.toLowerCase()) || f.area.toLowerCase().includes(q.toLowerCase());
    const matchS = status === 'All' || (status === 'Active') === f.active;
    return matchQ && matchS;
  }), [q, status]);

  const activeCount = FIELD_MANAGERS.filter(f => f.active).length;
  const totalBorrowers = FIELD_MANAGERS.reduce((s, f) => s + f.borrowersAssigned, 0);
  const totalCollected = FIELD_MANAGERS.reduce((s, f) => s + aggregate(FM_HISTORY[f.id], '6m').collected, 0);

  return (
    <ScrollScreen>
      <Header title="Field Managers" subtitle="Your branch team — tap a member for their profile." />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Stat label="Active" value={String(activeCount)} tone="green" icon="checkmark-circle-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Borrowers covered" value={String(totalBorrowers)} tone="blue" icon="people-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="6-mo collections" value={formatMoney(totalCollected)} tone="orange" icon="cash-outline" /></View>
      </View>

      <Field label="Search" icon="search-outline" value={q} onChangeText={setQ} placeholder="Name, employee ID or area" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {STATUS_FILTERS.map(s => <Chip key={s} label={s} active={status === s} onPress={() => setStatus(s)} />)}
        <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600', alignSelf: 'center', marginLeft: 'auto' }}>{rows.length} shown</Text>
      </View>

      {rows.length === 0 ? (
        <Card padded={false}><EmptyState icon="people-outline" title="No field managers found" subtitle="Try a different search or filter." /></Card>
      ) : rows.map((f, i) => {
        const agg = aggregate(FM_HISTORY[f.id], '6m');
        const spark = FM_HISTORY[f.id].slice(-8).map(h => h.collected);
        return (
          <FadeIn key={f.id} delay={Math.min(i * 55, 330)} distance={10}>
          <ListRow
            icon="walk-outline"
            title={f.name}
            subtitle={`${f.employeeId} · ${f.area}\n${f.borrowersAssigned} borrowers · ${agg.collections} collections (6 mo)`}
            onPress={() => router.push({ pathname: '/field-manager/[id]', params: { id: f.id } })}
            right={
              <View style={{ alignItems: 'flex-end', gap: 5 }}>
                <Sparkline data={spark} width={64} height={22} color={f.active ? theme.colors.green : theme.colors.muted} />
                <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 12 }}>{formatMoney(agg.collected)}</Text>
                {f.active
                  ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Pulse color={theme.colors.green} size={6} /><Text style={{ fontSize: 10, fontWeight: '800', color: theme.colors.green }}>ACTIVE</Text></View>
                  : <Badge status="closed" label="INACTIVE" />}
              </View>
            }
          />
          </FadeIn>
        );
      })}
    </ScrollScreen>
  );
}
