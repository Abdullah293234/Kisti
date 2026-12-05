import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import { supportAlerts, ALERT_CATEGORY_META, type SupportAlert } from '@/lib/supportData';
import { theme, formatDate } from '@/lib/theme';
import { ScrollScreen, Header, Card, Chip, Stat, Badge, EmptyState, FadeIn, Button, Avatar } from '@/components/UI';
import { useToast } from '@/components/Toast';

export default function SupportAlerts() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const isBM = profile?.role === 'branch_manager';
  const fmId = FIELD_MANAGERS.find(f => f.name === profile?.full_name)?.id ?? 'fm-01';
  const [catFilter, setCatFilter] = useState('all');
  const [fmFilter, setFmFilter] = useState('all');
  const [local, setLocal] = useState<Record<string, Partial<SupportAlert>>>({});

  const alerts = useMemo(() => {
    const base = supportAlerts(isBM ? undefined : fmId);
    return base.map(a => ({ ...a, ...local[a.id] }));
  }, [isBM, fmId, local]);

  const filtered = alerts.filter(a =>
    (catFilter === 'all' || a.category === catFilter) &&
    (isBM ? fmFilter === 'all' || a.fmId === fmFilter : true)
  );

  const counts = {
    total: alerts.length,
    followUp: alerts.filter(a => a.category === 'follow_up').length,
    verification: alerts.filter(a => a.category === 'verification').length,
    unreviewed: alerts.filter(a => !a.reviewed).length
  };

  const markReviewed = (a: SupportAlert) => {
    setLocal(p => ({ ...p, [a.id]: { ...p[a.id], reviewed: true } }));
    toast('Alert marked as reviewed (demo)', { tone: 'success' });
  };

  return (
    <ScrollScreen>
      <Header
        title={isBM ? 'Branch borrower support monitoring' : 'My borrowers — support alerts'}
        subtitle="Rule-based support flags from mock data — not credit-risk grades. Human verification is always required."
        back
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Active alerts" value={String(counts.total)} tone="orange" icon="alert-circle-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Need follow-up" value={String(counts.followUp)} tone="blue" icon="flag-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Pending verification" value={String(counts.verification)} tone="green" icon="shield-checkmark-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Unreviewed" value={String(counts.unreviewed)} tone="red" icon="eye-outline" /></View>
      </View>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Filters</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All categories" active={catFilter === 'all'} onPress={() => setCatFilter('all')} />
          {Object.entries(ALERT_CATEGORY_META).map(([k, m]) => <Chip key={k} label={m.label} active={catFilter === k} onPress={() => setCatFilter(k)} />)}
        </View>
        {isBM && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            <Chip label="All field managers" active={fmFilter === 'all'} onPress={() => setFmFilter('all')} />
            {FIELD_MANAGERS.map(f => <Chip key={f.id} label={f.name.split(' ')[0]} active={fmFilter === f.id} onPress={() => setFmFilter(f.id)} />)}
          </View>
        )}
      </Card>

      {filtered.length === 0 ? <Card><EmptyState title="No alerts" subtitle="No borrowers match the selected filters." /></Card> :
        filtered.slice(0, 30).map((a, i) => {
          const meta = ALERT_CATEGORY_META[a.category];
          return (
            <FadeIn key={a.id} delay={i * 40}>
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Avatar name={a.borrowerName} size={38} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 14 }}>{a.borrowerName}</Text>
                  <Text style={{ fontSize: 11, color: theme.colors.muted }}>{a.borrowerCode} · {a.fmName}{isBM ? '' : ''} · {formatDate(a.createdAt)}</Text>
                </View>
                <View style={{ backgroundColor: meta.color + '18', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: meta.color }}>{meta.label}</Text>
                </View>
              </View>
              <View style={{ gap: 4 }}>
                {a.indicators.map((ind, j) => (
                  <View key={j} style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start' }}>
                    <Ionicons name="ellipse" size={7} color={theme.colors.orange} style={{ marginTop: 5 }} />
                    <Text style={{ flex: 1, fontSize: 12, color: theme.colors.text }}>{ind}</Text>
                  </View>
                ))}
              </View>
              <Text style={{ fontSize: 11, color: theme.colors.muted, fontStyle: 'italic' }}>{a.reason}</Text>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: theme.colors.mint, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 }}>
                  <Ionicons name="flag-outline" size={12} color={theme.colors.green} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.green }}>{a.recommendedAction}</Text>
                </View>
                {a.caseId && <Badge status="submitted" label={`Case ${a.caseId}`} />}
                <Badge status={a.verification === 'verified' ? 'resolved' : 'pending'} label={a.verification === 'verified' ? 'Verified' : 'Pending verification'} />
                {a.reviewed && <Badge status="closed" label="Reviewed" />}
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}><Button small title="Borrower" variant="secondary" icon="person-outline" onPress={() => router.push({ pathname: '/borrower/[id]', params: { id: a.borrowerId } })} /></View>
                {!a.reviewed && <View style={{ flex: 1 }}><Button small title="Mark reviewed" icon="checkmark" onPress={() => markReviewed(a)} /></View>}
              </View>
            </Card>
            </FadeIn>
          );
        })}
      <Card>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={16} color={theme.colors.info} />
          <Text style={{ flex: 1, fontSize: 11.5, color: theme.colors.muted, lineHeight: 17 }}>
            Alerts are generated by transparent rules over mock borrower data (installment delays, reported income changes, active cases). They flag borrowers who may need support — they are not predictions of default and never affect loan decisions automatically. All alerts require human follow-up and verification.
          </Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
