import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import {
  CLIMATE_EVENTS, CLIMATE_TYPE_META, SEVERITY_META, VERIFY_META, DISRUPTION_CATS,
  exposedBorrowers, borrowerImpacts, eventActivity,
  type ClimateEvent, type VerifyResult, type BorrowerImpact
} from '@/lib/supportData';
import { occByKey } from '@/lib/occupationData';
import { theme, formatDate, formatDateTime } from '@/lib/theme';
import { ScrollScreen, Header, Card, Chip, Badge, EmptyState, Button, Avatar, FadeIn } from '@/components/UI';
import { useToast } from '@/components/Toast';

const RESULTS: { key: VerifyResult; label: string }[] = [
  { key: 'not_verified', label: 'Not yet verified' },
  { key: 'confirmed', label: 'Impact confirmed' },
  { key: 'not_confirmed', label: 'Not confirmed' },
  { key: 'info_required', label: 'Info required' }
];

export default function ClimateEventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const isBM = profile?.role === 'branch_manager';
  const fmId = FIELD_MANAGERS.find(f => f.name === profile?.full_name)?.id ?? 'fm-01';
  const ev: ClimateEvent | undefined = CLIMATE_EVENTS.find(e => e.id === id);
  const [impacts, setImpacts] = useState<BorrowerImpact[]>(() => borrowerImpacts(id));
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<VerifyResult>('not_verified');
  const [notes, setNotes] = useState('');

  const exposed = useMemo(() => ev ? exposedBorrowers(ev) : [], [ev]);
  const timeline = useMemo(() => ev ? eventActivity(ev.id) : [], [ev]);
  const sel = impacts.find(b => b.id === selected);
  const canVerify = !isBM && ev?.fmIds.includes(fmId);

  if (!ev) return <ScrollScreen><Header title="Event not found" back /><Card><EmptyState title="Unknown climate event" /></Card></ScrollScreen>;

  const meta = CLIMATE_TYPE_META[ev.type];
  const sev = SEVERITY_META[ev.severity];

  const submitVerification = () => {
    if (!sel) return;
    setImpacts(list => list.map(b => b.id === sel.id ? {
      ...b, verification: result, verifiedAt: result !== 'not_verified' ? new Date().toISOString() : undefined,
      verifiedBy: result !== 'not_verified' ? FM_NAMES(fmId) : undefined, verifyNotes: notes || undefined
    } : b));
    toast(`Verification recorded: ${RESULTS.find(r => r.key === result)?.label} (demo)`, { tone: 'success' });
    setSelected(null); setNotes(''); setResult('not_verified');
  };

  const createCase = (b: BorrowerImpact) => {
    // Link into existing case flow — params carried for the case form context
    router.push({ pathname: '/cases', params: { borrower: b.borrowerId, climateEvent: ev.code, impact: b.id } } as any);
    toast('Opening case form with climate event reference (demo)', { tone: 'info' });
  };

  return (
    <ScrollScreen>
      <Header title={`${meta.label} — ${ev.code}`} subtitle={`${ev.district}, ${ev.upazila} · ${formatDate(ev.date)}`} back />

      {/* 1-4: overview, location, description, severity/status */}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: meta.color + '18', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={meta.icon as any} size={20} color={meta.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 15 }}>{ev.area}</Text>
            <Text style={{ fontSize: 11, color: theme.colors.muted }}>{ev.district} District · {ev.upazila} Upazila{ev.duration ? ` · ${ev.duration}` : ''}</Text>
          </View>
        </View>
        <Text style={{ fontSize: 12.5, color: theme.colors.text, lineHeight: 19 }}>{ev.description}</Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <View style={{ backgroundColor: sev.color + '18', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: sev.color }}>SEVERITY: {sev.label.toUpperCase()}</Text>
          </View>
          <Badge status={ev.status === 'verified' ? 'resolved' : 'pending'} label={ev.status === 'verified' ? 'Event verified' : 'Reported — awaiting verification'} />
          <Badge status="received" label={`Source: ${ev.source}`} />
        </View>
        <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>Last updated {formatDate(ev.lastUpdated)} · Severity describes the event, not borrower finances.</Text>
      </Card>

      {/* 5: assigned FMs */}
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Assigned field managers</Text>
        {ev.fmIds.map(fm => {
          const f = FIELD_MANAGERS.find(x => x.id === fm);
          return (
            <View key={fm} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
              <Avatar name={f?.name} size={32} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{f?.name}</Text>
                <Text style={{ fontSize: 11, color: theme.colors.muted }}>{f?.area}</Text>
              </View>
              {fm === fmId && !isBM && <Badge status="active" label="You" />}
            </View>
          );
        })}
      </Card>

      {/* 6: potentially exposed borrowers by occupation */}
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Potentially exposed borrowers ({exposed.length})</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>FM service area + livelihood relevance — potential exposure only, not confirmed impact</Text>
        {exposed.length === 0 ? <EmptyState title="No exposed borrowers" /> : (
          <View style={{ gap: 6 }}>
            {exposed.slice(0, 15).map(b => {
              const imp = impacts.find(x => x.borrowerId === b.id);
              return (
                <TouchableOpacityWrap key={b.id} onPress={() => setSelected(imp?.id ?? null)}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: theme.colors.hairline }}>
                    <Avatar name={b.name} size={32} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{b.name}</Text>
                      <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>{occByKey(b.occupation).label} · {b.village} · HH: {occByKey(b.household).label}</Text>
                    </View>
                    {imp && <VerifyPill result={imp.verification} />}
                  </View>
                </TouchableOpacityWrap>
              );
            })}
            {exposed.length > 15 && <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>Showing 15 of {exposed.length}</Text>}
          </View>
        )}
      </Card>

      {/* 7+8: borrower impact reports & verification records */}
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Borrower impact reports & verification</Text>
        <Text style={{ fontSize: 11, color: theme.colors.muted }}>Borrower-reported situations and field verification results — kept separate</Text>
        {impacts.filter(b => b.reportedAt).length === 0 ? <EmptyState title="No reports yet" subtitle="Borrower-reported impacts will appear here." /> : (
          <View style={{ gap: 8 }}>
            {impacts.filter(b => b.reportedAt || b.verification !== 'not_verified').slice(0, 15).map(b => (
              <View key={b.id} style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: 12, padding: 10, gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 12.5 }}>{b.borrowerName}</Text>
                  <VerifyPill result={b.verification} />
                </View>
                <Text style={{ fontSize: 11, color: theme.colors.muted }}>{b.reportedSituation}</Text>
                <Text style={{ fontSize: 10, color: theme.colors.muted }}>Disruption: {DISRUPTION_CATS.find(d => d.key === b.disruption)?.label} · reported {b.reportedAt ? formatDate(b.reportedAt) : '—'}</Text>
                {b.verifyNotes && <Text style={{ fontSize: 10.5, color: theme.colors.green, fontStyle: 'italic' }}>{b.verifiedBy}: {b.verifyNotes}</Text>}
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={{ flex: 1 }}><Button small title={b.caseCreated ? `Case ${b.caseId} created` : 'Create hardship case'} variant={b.caseCreated ? 'secondary' : 'primary'} icon={b.caseCreated ? 'folder-open-outline' : 'add-circle-outline'} disabled={b.caseCreated} onPress={() => createCase(b)} /></View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* FM verification form */}
        {canVerify && (
          <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.hairline, marginTop: 10, paddingTop: 12, gap: 10 }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 14 }}>Record verification</Text>
            <Text style={{ fontSize: 11, color: theme.colors.muted }}>Select a borrower above, then choose a verification result. You must review manually — nothing is auto-confirmed.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {RESULTS.map(r => <Chip key={r.key} label={r.label} active={result === r.key} onPress={() => setResult(r.key)} />)}
            </View>
            <FieldLite value={notes} onChangeText={setNotes} placeholder="Verification notes (field observations, evidence)…" />
            <Button title={sel ? `Submit verification for ${sel.borrowerName.split(' ')[0]}` : 'Select a borrower report first'} disabled={!sel} icon="shield-checkmark-outline" onPress={submitVerification} />
          </View>
        )}
        {isBM && <Text style={{ fontSize: 11, color: theme.colors.muted, marginTop: 6 }}>Branch Managers review verified impacts and linked hardship cases — verification itself is recorded by the assigned Field Manager.</Text>}
      </Card>

      {/* 10: activity timeline */}
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Event activity timeline</Text>
        {timeline.map((a, i) => (
          <View key={a.id} style={{ flexDirection: 'row', gap: 10, paddingVertical: 7, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.hairline }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.colors.green, marginTop: 4 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: theme.colors.text }}>{a.action}</Text>
              <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>{a.actor} ({a.actorRole.replace('_', ' ')}) · {formatDateTime(a.at)}</Text>
              {!!a.note && <Text style={{ fontSize: 10.5, color: theme.colors.muted, fontStyle: 'italic' }}>{a.note}</Text>}
            </View>
          </View>
        ))}
      </Card>
    </ScrollScreen>
  );
}

function VerifyPill({ result }: { result: VerifyResult }) {
  const m = VERIFY_META[result];
  return (
    <View style={{ backgroundColor: m.color + '18', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text style={{ fontSize: 9, fontWeight: '800', color: m.color }}>{m.label}</Text>
    </View>
  );
}

import { TouchableOpacity, TextInput } from 'react-native';
function TouchableOpacityWrap({ children, onPress }: { children: React.ReactNode; onPress: () => void }) {
  return <TouchableOpacity onPress={onPress} activeOpacity={0.7}>{children}</TouchableOpacity>;
}
function FieldLite({ value, onChangeText, placeholder }: { value: string; onChangeText: (v: string) => void; placeholder: string }) {
  return (
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={theme.colors.muted} multiline
      style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: 12, padding: 10, fontSize: 13, color: theme.colors.text, minHeight: 60, textAlignVertical: 'top', backgroundColor: theme.colors.surface }} />
  );
}
function FM_NAMES(fmId: string) { return FIELD_MANAGERS.find(f => f.id === fmId)?.name ?? fmId; }
