import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { theme, formatMoney } from '@/lib/theme';
import { riskRows, type RiskRow } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Chip, Stat, Badge, EmptyState, FadeIn } from '@/components/UI';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '@/components/Toast';

const BUCKETS = ['all', '1-30', '31-60', '61-90', '90+'] as const;
const BUCKET_COLORS: Record<string, string> = { '1-30': theme.colors.info, '31-60': theme.colors.orange, '61-90': theme.colors.warning, '90+': theme.colors.danger };

export default function Risk() {
  const { toast } = useToast();
  const [rows, setRows] = useState<RiskRow[]>([]);
  const [filter, setFilter] = useState<string>('all');

  const load = useCallback(async () => {
    const [b, l, p] = await Promise.all([
      supabase.from('borrowers').select('*'),
      supabase.from('loans').select('*'),
      supabase.from('payments').select('*')
    ]);
    setRows(riskRows(b.data ?? [], l.data ?? [], p.data ?? []));
  }, []);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const filtered = filter === 'all' ? rows : rows.filter(r => r.bucket === filter);
  const totalExposure = rows.reduce((s, r) => s + r.outstanding, 0);
  const critical = rows.filter(r => r.bucket === '61-90' || r.bucket === '90+').length;

  return (
    <ScrollScreen>
      <Header title="At-risk borrowers" subtitle="Delinquency buckets computed from outstanding loans and missed instalments." />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Stat label="At-risk borrowers" value={String(rows.length)} tone="red" icon="warning-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Exposure" value={formatMoney(totalExposure)} tone="orange" icon="cash-outline" /></View>
        <View style={{ flex: 1 }}><Stat label="Critical (60d+)" value={String(critical)} tone="red" icon="alert-circle-outline" /></View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {BUCKETS.map(b => <Chip key={b} label={b === 'all' ? 'All' : `${b} days`} active={filter === b} onPress={() => setFilter(b)} />)}
      </View>

      {filtered.length === 0 ? (
        <Card padded={false}><EmptyState icon="shield-checkmark-outline" title="No at-risk borrowers" subtitle={filter === 'all' ? 'All active loans are current.' : `No borrowers in the ${filter}-day bucket.`} /></Card>
      ) : (
        <Card padded={false} style={{ paddingVertical: 6 }}>
          {filtered.map((r, i) => (
            <FadeIn key={r.borrowerId} delay={i * 50}>
              <View style={{ paddingHorizontal: 14, paddingVertical: 13, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.hairline, gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: BUCKET_COLORS[r.bucket] + '1A', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="person-outline" size={19} color={BUCKET_COLORS[r.bucket]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 14 }}>{r.name}</Text>
                    <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{r.phone} · {r.missedEmis} missed EMI(s)</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontWeight: '800', color: theme.colors.danger, fontSize: 14 }}>{formatMoney(r.outstanding)}</Text>
                    <Text style={{ color: BUCKET_COLORS[r.bucket], fontSize: 11, fontWeight: '700' }}>{r.daysOverdue}d overdue</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: theme.colors.muted, fontSize: 11 }}>Suggested: {r.suggestedAction}</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Chip label="Call" icon="call-outline" active={false} onPress={() => toast(`Calling ${r.phone} (demo)`, { tone: 'info' })} />
                    <Chip label="Assign visit" icon="location-outline" active={false} onPress={() => toast('Field visit assigned to FM (demo)', { tone: 'info' })} />
                  </View>
                </View>
              </View>
            </FadeIn>
          ))}
        </Card>
      )}

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={18} color={theme.colors.info} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>Buckets: 1–30 days (early), 31–60 (warning), 61–90 (high risk), 90+ (critical). Calculated from loan due dates and pending payments — illustrative, not a credit score.</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
