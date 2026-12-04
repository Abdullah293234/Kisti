import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { FIELD_MANAGERS, FM_HISTORY, fmStats, PERIODS, type PeriodKey } from '@/lib/fieldData';
import { theme, formatMoney } from '@/lib/theme';
import { ScrollScreen, Header, Card, Chip, Stat, Avatar, Badge, FadeIn } from '@/components/UI';
import { HBarChart, GroupedBarChart, AreaChart } from '@/components/charts';

export default function Performance() {
  const params = useLocalSearchParams<{ fm?: string }>();
  const [period, setPeriod] = useState<PeriodKey>('6m');
  const [selectedFm, setSelectedFm] = useState<string>(params.fm ?? 'all');

  const stats = useMemo(() => FIELD_MANAGERS.map(f => ({ fm: f, s: fmStats(f.id, period) })), [period]);
  const totals = useMemo(() => stats.reduce((acc, x) => ({
    collected: acc.collected + x.s.collected, target: acc.target + x.s.target,
    collections: acc.collections + x.s.collections, borrowers: acc.borrowers + x.s.borrowersHandled,
    resolved: acc.resolved + x.s.resolvedCases, pending: acc.pending + x.s.pendingCases
  }), { collected: 0, target: 0, collections: 0, borrowers: 0, resolved: 0, pending: 0 }), [stats]);
  const achievement = totals.target > 0 ? Math.round((totals.collected / totals.target) * 100) : 0;

  const comparison = stats.map(x => ({
    label: x.fm.name.split(' ')[0], sublabel: x.fm.employeeId, value: x.s.collected,
    color: x.fm.active ? x.fm.color : theme.colors.muted,
    avatar: <Avatar name={x.fm.name} size={30} color={x.fm.active ? x.fm.color : theme.colors.muted} />
  })).sort((a, b) => b.value - a.value);

  const grouped = stats.map(x => ({ label: x.fm.name.split(' ')[0], actual: x.s.collected, target: x.s.target }));

  const trendFm = selectedFm === 'all' ? null : FIELD_MANAGERS.find(f => f.id === selectedFm);
  const trendData = trendFm ? FM_HISTORY[trendFm.id].slice(-6) : null;

  return (
    <ScrollScreen>
      <Header title="Performance analytics" subtitle="Compare field managers — collections are one signal, not the whole picture." />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {PERIODS.map(p => <Chip key={p.key} label={p.label} active={period === p.key} onPress={() => setPeriod(p.key)} />)}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ width: '48%' }}><Stat label="Total collection" value={formatMoney(totals.collected)} tone="green" icon="cash-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Target" value={formatMoney(totals.target)} tone="blue" icon="flag-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Achievement" value={`${achievement}%`} tone={achievement >= 90 ? 'green' : 'orange'} icon="trending-up-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Borrowers handled" value={String(totals.borrowers)} tone="blue" icon="people-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Collections" value={String(totals.collections)} tone="green" icon="checkmark-done-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Cases resolved / pending" value={`${totals.resolved} / ${totals.pending}`} tone="orange" icon="folder-open-outline" /></View>
      </View>

      <FadeIn delay={60}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Collection comparison</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>Total collected per field manager — {PERIODS.find(p => p.key === period)?.label.toLowerCase()}</Text>
        <HBarChart data={comparison} formatValue={v => formatMoney(v)} />
      </Card>
      </FadeIn>

      <FadeIn delay={120}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Target vs achievement</Text>
        <GroupedBarChart data={grouped} height={140} formatValue={v => formatMoney(v)} />
      </Card>
      </FadeIn>

      <FadeIn delay={180}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Monthly trend</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>Select a field manager to inspect their last 6 months</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All / branch" active={selectedFm === 'all'} onPress={() => setSelectedFm('all')} />
          {FIELD_MANAGERS.filter(f => f.active).map(f => (
            <Chip key={f.id} label={f.name.split(' ')[0]} active={selectedFm === f.id} onPress={() => setSelectedFm(f.id)} />
          ))}
        </View>
        {trendFm && trendData ? (
          <AreaChart data={trendData.map(d => d.collected)} labels={trendData.map(d => d.label)} height={120} color={trendFm.color} formatValue={v => formatMoney(v)} />
        ) : (
          <BranchTrendChart />
        )}
      </Card>
      </FadeIn>

      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Per-manager breakdown</Text>
      {stats.map(({ fm, s }, i) => (
        <FadeIn key={fm.id} delay={Math.min(i * 60, 300)} distance={10}>
        <Card onPress={() => router.push({ pathname: '/field-manager/[id]', params: { id: fm.id } })}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar name={fm.name} size={44} color={fm.active ? fm.color : theme.colors.muted} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 15 }}>{fm.name}</Text>
                {!fm.active && <Badge status="closed" label="Inactive" />}
              </View>
              <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{fm.employeeId} · {fm.area}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontWeight: '900', color: theme.colors.forest, fontSize: 16 }}>{formatMoney(s.collected)}</Text>
              <Text style={{ fontSize: 11, fontWeight: '800', color: s.achievement >= 100 ? theme.colors.green : theme.colors.orange }}>{s.achievement}% target</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 4 }}>
            <MiniStat label="Borrowers" value={String(s.borrowersHandled)} />
            <MiniStat label="Collections" value={String(s.successfulCollections)} />
            <MiniStat label="Resolved" value={String(s.resolvedCases)} />
            <MiniStat label="Pending" value={String(s.pendingCases)} />
          </View>
        </Card>
        </FadeIn>
      ))}
    </ScrollScreen>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: theme.colors.background, borderRadius: 10, paddingVertical: 7 }}>
      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 14 }}>{value}</Text>
      <Text style={{ fontSize: 9.5, color: theme.colors.muted, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

function BranchTrendChart() {
  // branch-level monthly trend = sum of all FM series (last 6 months)
  const ids = FIELD_MANAGERS.map(f => f.id);
  const series = FM_HISTORY[ids[0]].slice(-6);
  const labels = series.map(s => s.label);
  const values = series.map((_, i) => ids.reduce((s, id) => s + (FM_HISTORY[id].slice(-6)[i]?.collected ?? 0), 0));
  return <AreaChart data={values} labels={labels} height={120} color={theme.colors.green} formatValue={v => formatMoney(v)} />;
}
