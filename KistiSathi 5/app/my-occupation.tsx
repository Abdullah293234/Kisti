import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import { OCCUPATIONS, occByKey, fmBorrowers, fmOccupationStats, type OccBorrower } from '@/lib/occupationData';
import { theme } from '@/lib/theme';
import { ScrollScreen, Header, Card, Field, Chip, Stat, Badge, ListRow, EmptyState, FadeIn } from '@/components/UI';
import { DonutChart, DonutLegend, HBarChart } from '@/components/charts';
import { useToast } from '@/components/Toast';

export default function MyOccupation() {
  const { profile } = useAuth();
  const { toast } = useToast();
  // Field managers see their own book; fall back to first FM in demo
  const fmId = FIELD_MANAGERS.find(f => f.name === profile?.full_name)?.id
    ?? (profile?.role === 'field_manager' ? 'fm-01' : 'fm-01');
  const fm = FIELD_MANAGERS.find(f => f.id === fmId);
  const [selected, setSelected] = useState<string | null>(null);
  const [q, setQ] = useState('');

  const borrowers = useMemo(() => fmBorrowers(fmId), [fmId]);
  const stats = useMemo(() => fmOccupationStats(fmId), [fmId]);
  const total = borrowers.length;
  const topOcc = stats[0];

  const filtered = useMemo(() => {
    let list = borrowers;
    if (selected) list = list.filter(b => b.occupation === selected);
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      list = list.filter(b => b.name.toLowerCase().includes(s) || b.phone.includes(s) || b.village.toLowerCase().includes(s));
    }
    return list;
  }, [borrowers, selected, q]);

  const hbar = stats.map(s => ({
    label: s.occupation.label,
    sublabel: `${s.count} borrowers · ${s.pct}%`,
    value: s.count,
    color: s.occupation.color
  }));

  const donutSegs = stats.map(s => ({ value: s.count, color: s.occupation.color, label: s.occupation.label }));

  return (
    <ScrollScreen>
      <Header title="My Borrowers by Occupation" subtitle={fm ? `${fm.name} · ${fm.area}` : 'Assigned borrower mix'} />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Stat label="Assigned borrowers" value={String(total)} tone="green" icon="people-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Top occupation" value={topOcc?.occupation.label ?? '—'} tone="orange" icon="briefcase-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Categories" value={String(stats.length)} tone="blue" icon="grid-outline" /></View>
      </View>

      <FadeIn delay={60}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Occupation distribution</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <DonutChart segments={donutSegs} size={128} thickness={18} centerValue={String(total)} centerLabel="borrowers" />
          <DonutLegend segments={donutSegs} />
        </View>
      </Card>
      </FadeIn>

      <FadeIn delay={120}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Borrowers by occupation</Text>
        <HBarChart data={hbar} formatValue={v => String(v)} rowHeight={34} />
      </Card>
      </FadeIn>

      <FadeIn delay={180}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Browse borrowers</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All" active={selected === null} onPress={() => setSelected(null)} />
          {OCCUPATIONS.map(o => (
            <Chip key={o.key} label={o.label} active={selected === o.key} onPress={() => setSelected(selected === o.key ? null : o.key)} />
          ))}
        </View>
        <Field label="Search borrowers" icon="search-outline" value={q} onChangeText={setQ} placeholder="Name, phone or village" />
        <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600' }}>{filtered.length} borrower{filtered.length === 1 ? '' : 's'}{selected ? ` · ${occByKey(selected).label}` : ''}</Text>
      </Card>
      </FadeIn>

      {filtered.length === 0 ? (
        <Card padded={false}><EmptyState icon="people-outline" title="No borrowers match" subtitle="Try clearing the search or selecting a different occupation." /></Card>
      ) : filtered.map((b, i) => (
        <FadeIn key={b.id} delay={Math.min(i * 30, 300)} distance={8}>
        <ListRow
          icon="person-outline"
          iconBg={occByKey(b.occupation).color + '18'}
          title={b.name}
          subtitle={`${b.phone} · ${b.village}`}
          right={<Badge status="active" label={occByKey(b.occupation).label} />}
          onPress={() => toast(`${b.name} · ${occByKey(b.occupation).label} · ${b.phone}`, { tone: 'info' })}
        />
        </FadeIn>
      ))}
    </ScrollScreen>
  );
}
