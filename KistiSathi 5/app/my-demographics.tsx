import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import {
  fmBorrowers, OCCUPATIONS, GENDERS,
  genderStats, occupationStatsFor, householdStats, occupationByGender,
  demoInsights, hhByKey, genderByKey, type OccBorrower
} from '@/lib/occupationData';
import { theme } from '@/lib/theme';
import { ScrollScreen, Header, Card, Chip, Stat, EmptyState, FadeIn, Avatar, Field } from '@/components/UI';
import { DonutChart, HBarChart } from '@/components/charts';

export default function MyDemographicsScreen() {
  const { profile } = useAuth();
  const fmId = FIELD_MANAGERS.find(f => f.name === profile?.full_name)?.id
    ?? (profile?.role === 'field_manager' ? 'fm-01' : 'fm-01');
  const fmName = FIELD_MANAGERS.find(f => f.id === fmId)?.name ?? 'Field Manager';
  const all = useMemo(() => fmBorrowers(fmId), [fmId]);

  const [occFilter, setOccFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [drillOcc, setDrillOcc] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = all;
    if (occFilter !== 'all') list = list.filter(b => b.occupation === occFilter);
    if (genderFilter !== 'all') list = list.filter(b => b.gender === genderFilter);
    const q = search.trim().toLowerCase();
    if (q) list = list.filter(b => b.name.toLowerCase().includes(q) || b.id.toLowerCase().includes(q) || b.phone.includes(q));
    return list;
  }, [all, occFilter, genderFilter, search]);

  const gStats = useMemo(() => genderStats(filtered), [filtered]);
  const occStats = useMemo(() => occupationStatsFor(filtered), [filtered]);
  const hhStats = useMemo(() => householdStats(filtered), [filtered]);
  const occGender = useMemo(() => occupationByGender(filtered), [filtered]);
  const insights = useMemo(() => demoInsights(filtered), [filtered]);

  const drillList = useMemo(
    () => (drillOcc ? filtered.filter(b => b.occupation === drillOcc) : filtered),
    [filtered, drillOcc]
  );

  const donutSegs = (stats: { label: string; color: string; count: number }[]) =>
    stats.map(s => ({ label: s.label, value: s.count, color: s.color }));

  const pickOcc = (key: string) => {
    setOccFilter(key);
    setDrillOcc(key === 'all' ? null : key);
    setSearch('');
  };

  return (
    <ScrollScreen>
      <Header title="My borrowers — demographics" subtitle={`Gender & occupation analytics for ${fmName}'s assigned borrowers. Illustrative demo data.`} back />

      {/* Summary cards */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Borrowers in view" value={String(filtered.length)} hint={`of ${all.length} assigned`} icon="people-outline" tone="green" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Female" value={`${gStats.find(s => s.key === 'female')?.count ?? 0}`} hint={`${gStats.find(s => s.key === 'female')?.pct ?? 0}% of view`} icon="woman-outline" tone="blue" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Male" value={`${gStats.find(s => s.key === 'male')?.count ?? 0}`} hint={`${gStats.find(s => s.key === 'male')?.pct ?? 0}% of view`} icon="man-outline" tone="green" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Top occupation" value={occStats[0]?.label ?? '—'} hint={occStats[0] ? `${occStats[0].pct}% of view` : undefined} icon="briefcase-outline" tone="orange" /></View>
      </View>

      {/* Filters */}
      <FadeIn delay={60}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Filters</Text>
        <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.muted }}>OCCUPATION</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All occupations" active={occFilter === 'all'} onPress={() => pickOcc('all')} />
          {OCCUPATIONS.map(o => <Chip key={o.key} label={o.label} active={occFilter === o.key} onPress={() => pickOcc(o.key)} />)}
        </View>
        <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.muted, marginTop: 4 }}>GENDER</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All genders" active={genderFilter === 'all'} onPress={() => setGenderFilter('all')} />
          {GENDERS.map(g => <Chip key={g.key} label={g.label} active={genderFilter === g.key} onPress={() => setGenderFilter(g.key)} />)}
        </View>
      </Card>
      </FadeIn>

      {/* Insights */}
      <FadeIn delay={100}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Insights</Text>
        {insights.map((s, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10, marginTop: i ? 10 : 4, alignItems: 'flex-start' }}>
            <Ionicons name="bulb" size={15} color={theme.colors.orange} style={{ marginTop: 1 }} />
            <Text style={{ flex: 1, fontSize: 12.5, color: theme.colors.text, lineHeight: 18 }}>{s}</Text>
          </View>
        ))}
      </Card>
      </FadeIn>

      {/* Gender distribution */}
      <FadeIn delay={140}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Gender distribution</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>{filtered.length} borrowers in current filter</Text>
        {filtered.length === 0 ? <EmptyState title="No data" subtitle="Adjust filters or search" /> : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <DonutChart segments={donutSegs(gStats)} size={130} thickness={20} centerValue={String(filtered.length)} centerLabel="borrowers" />
            <View style={{ flex: 1, gap: 8 }}>
              {gStats.map(s => (
                <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: s.color }} />
                  <Text style={{ flex: 1, fontSize: 12.5, fontWeight: '600', color: theme.colors.text }}>{s.label}</Text>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: theme.colors.forest }}>{s.count} · {s.pct}%</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </Card>
      </FadeIn>

      {/* Borrower occupation */}
      <FadeIn delay={180}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Borrower occupation</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>Tap an occupation to filter and see the borrower list</Text>
        {occStats.length === 0 ? <EmptyState title="No data" /> : (
          <>
            <DonutChart segments={donutSegs(occStats)} size={130} thickness={20} centerValue={String(filtered.length)} centerLabel="borrowers" />
            <View style={{ marginTop: 10 }}>
              <HBarChart
                data={occStats.map(s => ({ label: s.label, value: s.count, color: s.color, sublabel: `${s.pct}%` }))}
                formatValue={v => `${v}`}
                rowHeight={34}
              />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              {occStats.map(s => (
                <TouchableOpacity key={s.key} onPress={() => pickOcc(occFilter === s.key ? 'all' : s.key)}>
                  <View style={{ backgroundColor: occFilter === s.key ? s.color : theme.colors.mint, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 }}>
                    <Text style={{ fontSize: 11.5, fontWeight: '800', color: occFilter === s.key ? '#fff' : theme.colors.green }}>{s.label} · {s.count}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </Card>
      </FadeIn>

      {/* Occupation by gender */}
      <FadeIn delay={220}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Occupation by gender</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>Borrower counts per occupation, split by gender</Text>
        {occGender.length === 0 ? <EmptyState title="No data" /> : (
          <View style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {GENDERS.map(g => (
                <View key={g.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: g.color }} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.muted }}>{g.label}</Text>
                </View>
              ))}
            </View>
            {occGender.map(row => {
              const occTotal = GENDERS.reduce((s, g) => s + (row.counts[g.key] ?? 0), 0) || 1;
              return (
                <View key={row.occupation} style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ fontSize: 12.5, fontWeight: '700', color: theme.colors.text, flex: 1 }} numberOfLines={1}>{row.occLabel}</Text>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: theme.colors.forest }}>{occTotal}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 3, height: 16, borderRadius: 6, overflow: 'hidden', backgroundColor: theme.colors.mintDeep }}>
                    {GENDERS.filter(g => (row.counts[g.key] ?? 0) > 0).map(g => (
                      <View key={g.key} style={{ flex: row.counts[g.key], backgroundColor: g.color, alignItems: 'center', justifyContent: 'center' }}>
                        {row.counts[g.key] > occTotal * 0.15 && <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800' }}>{row.counts[g.key]}</Text>}
                      </View>
                    ))}
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    {GENDERS.map(g => (
                      <Text key={g.key} style={{ fontSize: 9, color: theme.colors.muted, width: '24%', textAlign: 'center' }}>
                        {g.label.slice(0, 4)} {row.counts[g.key] ?? 0}
                      </Text>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>
      </FadeIn>

      {/* Household income earner */}
      <FadeIn delay={260}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Household primary income earner</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>Occupation of whoever contributes the main household income — separate from the borrower's own occupation</Text>
        {hhStats.length === 0 ? <EmptyState title="No data" /> : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <DonutChart segments={donutSegs(hhStats)} size={130} thickness={20} centerValue={String(filtered.length)} centerLabel="households" />
              <View style={{ flex: 1, gap: 8 }}>
                {hhStats.slice(0, 5).map(s => (
                  <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: s.color }} />
                    <Text style={{ flex: 1, fontSize: 12, fontWeight: '600', color: theme.colors.text }} numberOfLines={1}>{s.label}</Text>
                    <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.colors.forest }}>{s.count} · {s.pct}%</Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={{ marginTop: 10 }}>
              <HBarChart data={hhStats.map(s => ({ label: s.label, value: s.count, color: s.color, sublabel: `${s.pct}% of households` }))} formatValue={v => `${v}`} rowHeight={32} />
            </View>
          </>
        )}
      </Card>
      </FadeIn>

      {/* Drill-down borrower list */}
      <FadeIn delay={300}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>
          {drillOcc ? `Borrowers — ${OCCUPATIONS.find(o => o.key === drillOcc)?.label ?? ''}` : 'Borrower list'}
        </Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>{drillList.length} records{drillOcc ? ' in selected occupation' : ''} · search by name, ID or phone</Text>
        <Field label="Search" value={search} onChangeText={setSearch} placeholder="Search name, ID or phone…" icon="search-outline" />
        {drillList.length === 0 ? <EmptyState title="No borrowers" subtitle="Try a different filter or search" /> : (
          <View>
            {drillList.slice(0, 60).map((b: OccBorrower, i: number) => (
              <View key={b.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.border }}>
                <Avatar name={b.name} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: theme.colors.text }} numberOfLines={1}>{b.name}</Text>
                  <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>{b.id.toUpperCase()} · {b.village}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 3 }}>
                  <View style={{ backgroundColor: genderByKey(b.gender).color + '18', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
                    <Text style={{ fontSize: 10, fontWeight: '800', color: genderByKey(b.gender).color }}>{genderByKey(b.gender).label}</Text>
                  </View>
                  <Text style={{ fontSize: 9.5, color: theme.colors.muted }} numberOfLines={1}>{OCCUPATIONS.find(o => o.key === b.occupation)?.label} → {hhByKey(b.household).label}</Text>
                </View>
              </View>
            ))}
            {drillList.length > 60 && <Text style={{ fontSize: 11, color: theme.colors.muted, textAlign: 'center', marginTop: 8 }}>Showing 60 of {drillList.length} — refine filters to narrow down</Text>}
          </View>
        )}
      </Card>
      </FadeIn>
    </ScrollScreen>
  );
}
