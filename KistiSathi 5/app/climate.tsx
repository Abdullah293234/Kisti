import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import { CLIMATE_EVENTS, CLIMATE_TYPE_META, climateExposure } from '@/lib/supportData';
import { OCCUPATIONS } from '@/lib/occupationData';
import { theme, formatDate } from '@/lib/theme';
import { ScrollScreen, Header, Card, Chip, Stat, Badge, EmptyState, FadeIn } from '@/components/UI';

export default function ClimateMonitor() {
  const { profile } = useAuth();
  const isBM = profile?.role === 'branch_manager';
  const fmId = FIELD_MANAGERS.find(f => f.name === profile?.full_name)?.id ?? 'fm-01';
  const [sevFilter, setSevFilter] = useState('all');

  const events = CLIMATE_EVENTS.filter(e => sevFilter === 'all' || e.severity === sevFilter);
  const exposure = useMemo(() => climateExposure(isBM ? undefined : fmId), [isBM, fmId]);
  const occBreakdown = useMemo(() => {
    const m = new Map<string, number>();
    exposure.forEach(b => m.set(b.occupation, (m.get(b.occupation) ?? 0) + 1));
    return [...m.entries()].map(([k, v]) => ({ label: OCCUPATIONS.find(o => o.key === k)?.label ?? k, value: v })).sort((a, b) => b.value - a.value);
  }, [exposure]);

  const sevColor = { watch: theme.colors.orange, warning: '#B64242', severe: '#8B1E1E' } as const;

  return (
    <ScrollScreen>
      <Header title="Climate & livelihood monitoring" subtitle="Illustrative demo data — events do not confirm individual losses; borrower reporting or field verification is required." back />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Active events" value={String(CLIMATE_EVENTS.length)} tone="blue" icon="rainy-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Borrowers in exposed livelihoods" value={String(exposure.length)} tone="orange" icon="people-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Verified events" value={String(CLIMATE_EVENTS.filter(e => e.verified).length)} tone="green" icon="shield-checkmark-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Awaiting verification" value={String(CLIMATE_EVENTS.filter(e => !e.verified).length)} tone="red" icon="time-outline" /></View>
      </View>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Filters</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All severities" active={sevFilter === 'all'} onPress={() => setSevFilter('all')} />
          <Chip label="Watch" active={sevFilter === 'watch'} onPress={() => setSevFilter('watch')} />
          <Chip label="Warning" active={sevFilter === 'warning'} onPress={() => setSevFilter('warning')} />
          <Chip label="Severe" active={sevFilter === 'severe'} onPress={() => setSevFilter('severe')} />
        </View>
      </Card>

      {events.map((e, i) => {
        const meta = CLIMATE_TYPE_META[e.type];
        return (
          <FadeIn key={e.id} delay={i * 50}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: meta.color + '18', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={meta.icon as any} size={18} color={meta.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 14 }}>{meta.label} — {e.area}</Text>
                <Text style={{ fontSize: 11, color: theme.colors.muted }}>{formatDate(e.date)} · FM: {e.affectedFms.map(id => FIELD_MANAGERS.find(f => f.id === id)?.name.split(' ')[0]).join(', ')}</Text>
              </View>
              <View style={{ backgroundColor: sevColor[e.severity] + '18', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: sevColor[e.severity] }}>{e.severity.toUpperCase()}</Text>
              </View>
            </View>
            <Text style={{ fontSize: 12.5, color: theme.colors.text, lineHeight: 18 }}>{e.description}</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Badge status={e.verified ? 'resolved' : 'pending'} label={e.verified ? 'Verified event' : 'Pending field verification'} />
            </View>
            <Text style={{ fontSize: 11, color: theme.colors.muted, fontStyle: 'italic' }}>{e.note}</Text>
          </Card>
          </FadeIn>
        );
      })}

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>
          {isBM ? 'Branch exposure by livelihood' : 'Your area — exposed borrowers by occupation'}
        </Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>{exposure.length} borrowers in farming, fishing or day-labor livelihoods{isBM ? ' across the branch' : ' in your area'}. Exposure indicates possible relevance only — it does not confirm financial loss.</Text>
        {occBreakdown.length === 0 ? <EmptyState title="No exposed borrowers" /> : (
          <View style={{ gap: 8 }}>
            {occBreakdown.map(o => {
              const max = occBreakdown[0]?.value || 1;
              return (
                <View key={o.label} style={{ gap: 3 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 12.5, fontWeight: '700', color: theme.colors.text }}>{o.label}</Text>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: theme.colors.forest }}>{o.value}</Text>
                  </View>
                  <View style={{ height: 8, borderRadius: 4, backgroundColor: theme.colors.mintDeep, overflow: 'hidden' }}>
                    <View style={{ width: `${(o.value / max) * 100}%`, height: '100%', backgroundColor: theme.colors.orange, borderRadius: 4 }} />
                  </View>
                </View>
              );
            })}
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 4 }}>
          <Ionicons name="warning-outline" size={15} color={theme.colors.warning} />
          <Text style={{ flex: 1, fontSize: 11, color: theme.colors.muted, lineHeight: 16 }}>Do not infer individual damage from occupation or location. A disruption is "confirmed" only after borrower reporting or field verification, which then links to a hardship case.</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
