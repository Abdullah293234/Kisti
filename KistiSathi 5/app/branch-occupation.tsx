import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import { OCCUPATIONS, occByKey, occupationStats, stackedByFM, occupationInsights, allBranchBorrowers } from '@/lib/occupationData';
import { theme } from '@/lib/theme';
import { ScrollScreen, Header, Card, Chip, Stat, Badge, EmptyState, FadeIn } from '@/components/UI';
import { DonutChart, DonutLegend, HBarChart, StackedBarChart } from '@/components/charts';

export default function BranchOccupation() {
  const [fmFilter, setFmFilter] = useState<string>('all');
  const [occFilter, setOccFilter] = useState<string>('all');

  // dataset in scope
  const scopeBorrowers = useMemo(() => {
    const all = allBranchBorrowers();
    return fmFilter === 'all' ? all : all.filter(b => b.fmId === fmFilter);
  }, [fmFilter]);

  const stats = useMemo(() => occupationStats(scopeBorrowers), [scopeBorrowers]);
  const total = scopeBorrowers.length;
  const filteredStats = occFilter === 'all' ? stats : stats.filter(s => s.occupation.key === occFilter);
  const topOcc = stats[0];

  const donutSegs = filteredStats.map(s => ({ value: s.count, color: s.occupation.color, label: s.occupation.label }));
  const hbar = [...filteredStats].sort((a, b) => b.count - a.count).map(s => ({
    label: s.occupation.label,
    sublabel: `${s.count} borrowers · ${s.pct}% of ${total}`,
    value: s.count,
    color: s.occupation.color
  }));

  const stackRows = useMemo(() => {
    const rows = stackedByFM();
    const visible = fmFilter === 'all' ? rows : rows.filter(r => r.fmId === fmFilter);
    return visible.map(r => ({
      label: r.fmName.split(' ')[0],
      sublabel: r.active ? r.fmId.toUpperCase() : 'Inactive',
      total: occFilter === 'all' ? r.total : (r.counts[occFilter] ?? 0),
      segments: OCCUPATIONS.map(o => ({
        key: o.key, label: o.label, color: o.color,
        value: occFilter === 'all' ? (r.counts[o.key] ?? 0) : (o.key === occFilter ? r.counts[o.key] ?? 0 : 0)
      }))
    }));
  }, [fmFilter, occFilter]);

  const insights = useMemo(() => occupationInsights(), []);
  const scopeLabel = fmFilter === 'all' ? 'whole branch' : FIELD_MANAGERS.find(f => f.id === fmFilter)?.name;

  return (
    <ScrollScreen>
      <Header title="Branch occupation analytics" subtitle="How borrowers across the branch are distributed by occupation." />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Stat label="Branch borrowers" value={String(total)} tone="green" icon="people-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Top occupation" value={topOcc?.occupation.label ?? '—'} tone="orange" icon="briefcase-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Categories" value={String(OCCUPATIONS.length)} tone="blue" icon="grid-outline" /></View>
      </View>

      {/* Filters */}
      <FadeIn delay={40}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 13 }}>Field manager</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All FMs" active={fmFilter === 'all'} onPress={() => setFmFilter('all')} />
          {FIELD_MANAGERS.map(f => <Chip key={f.id} label={f.name.split(' ')[0]} active={fmFilter === f.id} onPress={() => setFmFilter(f.id)} />)}
        </View>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 13 }}>Occupation</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All" active={occFilter === 'all'} onPress={() => setOccFilter('all')} />
          {OCCUPATIONS.map(o => <Chip key={o.key} label={o.label} active={occFilter === o.key} onPress={() => setOccFilter(o.key)} />)}
        </View>
      </Card>
      </FadeIn>

      {/* Donut */}
      <FadeIn delay={90}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Distribution — {scopeLabel}</Text>
          {occFilter !== 'all' && <Badge status="active" label={occByKey(occFilter).label} />}
        </View>
        {donutSegs.length === 0 ? <EmptyState title="No data" subtitle="No borrowers in this selection." /> : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <DonutChart segments={donutSegs} size={124} thickness={18} centerValue={String(total)} centerLabel="borrowers" />
            <DonutLegend segments={donutSegs} />
          </View>
        )}
      </Card>
      </FadeIn>

      {/* HBar */}
      <FadeIn delay={140}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Borrower count by occupation</Text>
        {hbar.length === 0 ? <EmptyState title="No data" /> : <HBarChart data={hbar} formatValue={v => String(v)} rowHeight={30} />}
      </Card>
      </FadeIn>

      {/* Stacked */}
      <FadeIn delay={190}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Occupation mix per field manager</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>Each bar is one field manager; segments are occupations (same colors across all charts).</Text>
        <StackedBarChart rows={stackRows} formatValue={v => String(v)} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
          {OCCUPATIONS.map(o => (
            <View key={o.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: o.color }} />
              <Text style={{ fontSize: 10, color: theme.colors.muted, fontWeight: '600' }}>{o.label}</Text>
            </View>
          ))}
        </View>
      </Card>
      </FadeIn>

      {/* Insights */}
      <FadeIn delay={240}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="sparkles-outline" size={18} color={theme.colors.green} />
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Insights</Text>
        </View>
        {insights.map((t, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 5 }}>
            <Ionicons name="ellipse" size={8} color={theme.colors.green} style={{ marginTop: 5 }} />
            <Text style={{ flex: 1, color: theme.colors.text, fontSize: 12.5, lineHeight: 18 }}>{t}</Text>
          </View>
        ))}
        <Text style={{ color: theme.colors.muted, fontSize: 10.5, marginTop: 6 }}>Occupation is descriptive only — not a measure of repayment ability or creditworthiness.</Text>
      </Card>
      </FadeIn>
    </ScrollScreen>
  );
}
