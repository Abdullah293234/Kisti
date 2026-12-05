import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import {
  CLIMATE_EVENTS, CLIMATE_TYPE_META, SEVERITY_META, ClimateEvent,
  climateSummary, exposureByOccupation, exposedBorrowers, eventsByType,
  eventsBySeverity, fmVerificationActivity, borrowerImpacts, VERIFY_META
} from '@/lib/supportData';
import { theme, formatDate } from '@/lib/theme';
import { ScrollScreen, Header, Card, Chip, Stat, Badge, EmptyState, FadeIn } from '@/components/UI';
import { DonutChart, HBarChart, BarChart } from '@/components/charts';

export default function ClimateMonitor() {
  const { profile } = useAuth();
  const isBM = profile?.role === 'branch_manager';
  const fmId = FIELD_MANAGERS.find(f => f.name === profile?.full_name)?.id ?? 'fm-01';

  const [typeFilter, setTypeFilter] = useState('all');
  const [sevFilter, setSevFilter] = useState('all');
  const [fmFilter, setFmFilter] = useState('all');
  const [occSel, setOccSel] = useState<string | null>(null);

  const events = useMemo(() => CLIMATE_EVENTS.filter(e => {
    if (typeFilter !== 'all' && e.type !== typeFilter) return false;
    if (sevFilter !== 'all' && e.severity !== sevFilter) return false;
    if (isBM ? fmFilter !== 'all' && !e.fmIds.includes(fmFilter) : !e.fmIds.includes(fmId)) return false;
    return true;
  }), [typeFilter, sevFilter, fmFilter, isBM, fmId]);

  const summary = useMemo(() => climateSummary(events), [events]);
  const occExposure = useMemo(() => exposureByOccupation(events.map(e => e.id)), [events]);
  const typeChart = useMemo(() => eventsByType(events), [events]);
  const sevChart = useMemo(() => eventsBySeverity(events), [events]);
  const fmActivity = useMemo(() => fmVerificationActivity(isBM && fmFilter !== 'all' ? fmFilter : undefined), [isBM, fmFilter]);
  const impacts = useMemo(() => borrowerImpacts(events.map(e => e.id)), [events]);

  // borrowers exposed for the selected occupation (deduped across events)
  const occBorrowers = useMemo(() => {
    if (!occSel) return [];
    const seen = new Map<string, any>();
    events.forEach(ev => exposedBorrowers(ev).forEach(b => { if (b.occupation === occSel && !seen.has(b.id)) seen.set(b.id, b); }));
    return [...seen.values()];
  }, [occSel, events]);

  const districts = useMemo(() => {
    const m = new Map<string, ClimateEvent[]>();
    events.forEach(e => { const l = m.get(e.district) ?? []; l.push(e); m.set(e.district, l); });
    return [...m.entries()];
  }, [events]);

  const verifyCounts = (['confirmed', 'not_confirmed', 'info_required', 'not_verified'] as const).map(k => ({
    key: k, ...VERIFY_META[k], value: impacts.filter(b => b.verification === k).length
  })).filter(s => s.value > 0);

  return (
    <ScrollScreen>
      <Header title="Climate & livelihood monitoring" subtitle="Illustrative demo data — not real-time climate information. Events never confirm individual losses; borrower reporting or field verification is required." back />

      {/* Summary cards with explanations */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Active events" value={String(summary.events)} hint="Reported or verified climate events in scope" tone="blue" icon="rainy-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Exposed borrowers" value={String(summary.exposed)} hint="Unique borrowers in affected FM areas with relevant livelihoods" tone="orange" icon="people-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Verified events" value={String(summary.verified)} hint="Events confirmed by field verification" tone="green" icon="shield-checkmark-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Awaiting verification" value={String(summary.pendingVerify)} hint="Events still in 'reported' status" tone="red" icon="time-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Borrower-reported impacts" value={String(summary.reportedImpacts)} hint="Impacts borrowers themselves reported" tone="blue" icon="chatbox-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Field-verified impacts" value={String(summary.confirmedImpacts)} hint="Impacts confirmed by field visit" tone="green" icon="checkmark-done-outline" /></View>
      </View>

      {/* Filters */}
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Filters</Text>
        <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.muted }}>EVENT TYPE</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All types" active={typeFilter === 'all'} onPress={() => setTypeFilter('all')} />
          {Object.entries(CLIMATE_TYPE_META).map(([k, m]) => <Chip key={k} label={m.label} active={typeFilter === k} onPress={() => setTypeFilter(k)} />)}
        </View>
        <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.muted, marginTop: 4 }}>SEVERITY</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All" active={sevFilter === 'all'} onPress={() => setSevFilter('all')} />
          {Object.entries(SEVERITY_META).map(([k, m]) => <Chip key={k} label={m.label} active={sevFilter === k} onPress={() => setSevFilter(k)} />)}
        </View>
        {isBM && (
          <>
            <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.muted, marginTop: 4 }}>FIELD MANAGER</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Chip label="All FMs" active={fmFilter === 'all'} onPress={() => setFmFilter('all')} />
              {FIELD_MANAGERS.map(f => <Chip key={f.id} label={f.name.split(' ')[0]} active={fmFilter === f.id} onPress={() => setFmFilter(f.id)} />)}
            </View>
          </>
        )}
      </Card>

      {/* Geographic overview */}
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Area overview</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>District / Upazila grouping — illustrative locations, not precise geography</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {districts.map(([d, evs]) => (
            <View key={d} style={{ backgroundColor: theme.colors.mint, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.colors.green }}>{d}</Text>
              <Text style={{ fontSize: 10, color: theme.colors.muted }}>{evs.length} event{evs.length > 1 ? 's' : ''} · {evs.map(e => e.upazila).join(', ')}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Event cards */}
      {events.length === 0 ? <Card><EmptyState title="No events" subtitle="Adjust filters to see climate events." /></Card> :
        events.map((e, i) => {
          const meta = CLIMATE_TYPE_META[e.type];
          const sev = SEVERITY_META[e.severity];
          const exposed = exposedBorrowers(e).length;
          const confirmed = borrowerImpacts(e.id).filter(b => b.verification === 'confirmed').length;
          return (
            <FadeIn key={e.id} delay={i * 40}>
            <TouchableOpacity onPress={() => router.push({ pathname: '/climate/[id]', params: { id: e.id } })} activeOpacity={0.85}>
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: meta.color + '18', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={meta.icon as any} size={18} color={meta.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 14 }}>{meta.label} — {e.area}</Text>
                  <Text style={{ fontSize: 11, color: theme.colors.muted }}>{e.code} · {e.district}, {e.upazila} · {formatDate(e.date)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={theme.colors.muted} />
              </View>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <View style={{ backgroundColor: sev.color + '18', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: sev.color }}>{sev.label.toUpperCase()}</Text>
                </View>
                <Badge status={e.status === 'verified' ? 'resolved' : 'pending'} label={e.status === 'verified' ? 'Event verified' : 'Reported — unverified'} />
                <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>{exposed} exposed · {confirmed} verified impacts</Text>
              </View>
              <Text style={{ fontSize: 11.5, color: theme.colors.muted }} numberOfLines={2}>{e.description}</Text>
            </Card>
            </TouchableOpacity>
            </FadeIn>
          );
        })}

      {/* Exposure by occupation */}
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Potentially exposed borrowers by occupation</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>Exposure = assigned FM area + livelihood relevance. Tap an occupation to see borrowers. Not confirmed impact.</Text>
        {occExposure.length === 0 ? <EmptyState title="No exposed borrowers" /> : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <DonutChart segments={occExposure.map(o => ({ label: o.label, value: o.count, color: o.color }))} size={120} thickness={18} centerValue={String(occExposure.reduce((s, x) => s + x.count, 0))} centerLabel="exposed" />
              <View style={{ flex: 1 }}>
                <HBarChart data={occExposure.map(o => ({ label: o.label, value: o.count, color: o.color, sublabel: `${o.pct}%` }))} formatValue={v => `${v}`} rowHeight={30} />
              </View>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {occExposure.map(o => (
                <TouchableOpacity key={o.key} onPress={() => setOccSel(occSel === o.key ? null : o.key)}>
                  <View style={{ backgroundColor: occSel === o.key ? o.color : theme.colors.mint, borderRadius: 99, paddingHorizontal: 11, paddingVertical: 6 }}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: occSel === o.key ? '#fff' : theme.colors.green }}>{o.label} · {o.count}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            {occSel && (
              <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.hairline, marginTop: 10, paddingTop: 8, gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: theme.colors.forest }}>{occExposure.find(o => o.key === occSel)?.label} — {occBorrowers.length} potentially exposed</Text>
                {occBorrowers.slice(0, 12).map(b => (
                  <View key={b.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.text }}>{b.name}</Text>
                    <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>{b.fmName.split(' ')[0]} · {b.village}</Text>
                  </View>
                ))}
                {occBorrowers.length > 12 && <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>Showing 12 of {occBorrowers.length}</Text>}
              </View>
            )}
          </>
        )}
      </Card>

      {/* Verification status + charts */}
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Borrower impact verification</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>Reported vs field-verified impacts are tracked separately</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {verifyCounts.map(v => (
            <View key={v.key} style={{ backgroundColor: v.color + '18', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }}>
              <Text style={{ fontSize: 15, fontWeight: '900', color: v.color }}>{v.value}</Text>
              <Text style={{ fontSize: 9.5, fontWeight: '700', color: v.color }}>{v.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Events by type</Text>
        <BarChart data={typeChart.map(t => ({ label: t.label.split(' ')[0], value: t.value, color: t.color }))} height={130} />
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Events by severity</Text>
        {sevChart.length === 0 ? <EmptyState title="No data" /> : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <DonutChart segments={sevChart.map(s => ({ label: s.label, value: s.value, color: s.color }))} size={120} thickness={18} centerValue={String(sevChart.reduce((s, x) => s + x.value, 0))} centerLabel="events" />
            <View style={{ flex: 1, gap: 8 }}>
              {sevChart.map(s => (
                <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: s.color }} />
                  <Text style={{ flex: 1, fontSize: 12.5, fontWeight: '600', color: theme.colors.text }}>{s.label}</Text>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: theme.colors.forest }}>{s.value}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </Card>

      {/* FM verification activity */}
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Field manager verification activity</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>Borrower impact records: assigned vs completed vs pending</Text>
        <View style={{ gap: 10 }}>
          {fmActivity.map(f => {
            const max = Math.max(...fmActivity.map(x => x.assigned), 1);
            return (
              <View key={f.fmId} style={{ gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 12.5, fontWeight: '700', color: theme.colors.text }}>{f.fmName}</Text>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: theme.colors.forest }}>{f.completed}/{f.assigned} done</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 3, height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: theme.colors.mintDeep }}>
                  <View style={{ flex: f.completed, backgroundColor: theme.colors.green }} />
                  <View style={{ flex: Math.max(f.pending, 0.001), backgroundColor: theme.colors.orange }} />
                </View>
                <Text style={{ fontSize: 9.5, color: theme.colors.muted }}>{f.completed} verified · {f.pending} pending · {f.assigned} assigned</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={16} color={theme.colors.info} />
          <Text style={{ flex: 1, fontSize: 11.5, color: theme.colors.muted, lineHeight: 17 }}>
            Statuses are tracked separately: event reported → event verified → borrower impact reported → impact field-verified → hardship case created. A climate event or occupation alone never establishes borrower loss — verification by staff is mandatory.
          </Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
