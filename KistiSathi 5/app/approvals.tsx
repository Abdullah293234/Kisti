import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme, formatMoney, formatDate } from '@/lib/theme';
import { approvalQueue, type Approval } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Button, Badge, Chip, ProgressBar, FadeIn, EmptyState } from '@/components/UI';
import { useToast } from '@/components/Toast';

const STAGES: { key: Approval['stage']; label: string }[] = [
  { key: 'application', label: 'Application' },
  { key: 'verification', label: 'Verification' },
  { key: 'approved', label: 'Approved' },
  { key: 'disbursed', label: 'Disbursed' }
];

export default function Approvals() {
  const { toast } = useToast();
  const [items, setItems] = useState<Approval[]>(() => approvalQueue());
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all' ? items : items.filter(i => i.stage === filter);
  const pending = items.filter(i => i.stage === 'application' || i.stage === 'verification');

  const advance = (id: string, action: 'approve' | 'verify' | 'disburse' | 'reject') => {
    setItems(prev => prev.map(i => {
      if (i.id !== id) return i;
      const stage: Approval['stage'] = action === 'verify' ? 'verification' : action === 'approve' ? 'approved' : action === 'disburse' ? 'disbursed' : i.stage;
      return { ...i, stage: action === 'reject' ? 'application' : stage };
    }));
    toast(`Application ${action === 'reject' ? 'returned for more info' : action + 'd'} (demo)`, { tone: action === 'reject' ? 'info' : 'success' });
  };

  const stageIdx = (s: Approval['stage']) => STAGES.findIndex(x => x.key === s);

  return (
    <ScrollScreen>
      <Header title="Approval workflow" subtitle="Loan applications moving through verification to disbursement." />

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Pipeline</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{pending.length} awaiting action</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {STAGES.map((s, i) => {
            const count = items.filter(x => x.stage === s.key).length;
            return (
              <View key={s.key} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <View style={{ width: '100%', height: 6, borderRadius: 3, backgroundColor: i <= stageIdx('approved') ? theme.colors.green : theme.colors.hairline }} />
                <Text style={{ fontSize: 9, fontWeight: '700', color: theme.colors.muted, textAlign: 'center' }}>{s.label}</Text>
                <Text style={{ fontSize: 14, fontWeight: '900', color: theme.colors.forest }}>{count}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
        {STAGES.map(s => <Chip key={s.key} label={s.label} active={filter === s.key} onPress={() => setFilter(s.key)} />)}
      </View>

      {filtered.length === 0 ? (
        <Card padded={false}><EmptyState icon="checkmark-done-outline" title="Queue clear" subtitle="No applications in this stage." /></Card>
      ) : (
        filtered.map((a, i) => (
          <FadeIn key={a.id} delay={i * 50}>
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="person-outline" size= {20} color={theme.colors.green} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{a.applicant}</Text>
                  <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{a.product} · {formatMoney(a.amount)} · {formatDate(a.submittedAt)}</Text>
                </View>
                <Badge status={a.stage === 'disbursed' ? 'resolved' : a.stage === 'approved' ? 'approved' : a.stage === 'verification' ? 'under_review' : 'submitted'} label={STAGES[stageIdx(a.stage)].label} />
              </View>

              <View style={{ gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Documents</Text>
                  <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 12 }}>{a.docsComplete}/{a.docsTotal}</Text>
                </View>
                <ProgressBar value={a.docsComplete} max={a.docsTotal} color={a.docsComplete === a.docsTotal ? theme.colors.green : theme.colors.orange} height={6} />
                <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{a.riskNote}</Text>
              </View>

              {a.stage !== 'disbursed' && (
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {a.stage === 'application' && <View style={{ flex: 1 }}><Button small title="Start verification" variant="secondary" onPress={() => advance(a.id, 'verify')} /></View>}
                  {(a.stage === 'application' || a.stage === 'verification') && <View style={{ flex: 1 }}><Button small title="Approve" icon="checkmark" onPress={() => advance(a.id, 'approve')} /></View>}
                  {a.stage === 'approved' && <View style={{ flex: 1 }}><Button small title="Disburse" icon="cash-outline" onPress={() => advance(a.id, 'disburse')} /></View>}
                  <View style={{ flex: 1 }}><Button small title="Request info" variant="outline" onPress={() => advance(a.id, 'reject')} /></View>
                </View>
              )}
            </Card>
          </FadeIn>
        ))
      )}

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="shield-checkmark-outline" size={18} color={theme.colors.green} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>Demo workflow — actions update the local queue only. Document completeness and risk notes are illustrative.</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
