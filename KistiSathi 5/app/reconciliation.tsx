import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import { reconciliationRows, LEDGER_META, type ReconRow } from '@/lib/supportData';
import { theme, formatMoney } from '@/lib/theme';
import { ScrollScreen, Header, Card, Chip, Stat, Badge, EmptyState, FadeIn, Button } from '@/components/UI';
import { useToast } from '@/components/Toast';

export default function Reconciliation() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const isBM = profile?.role === 'branch_manager';
  const fmId = FIELD_MANAGERS.find(f => f.name === profile?.full_name)?.id ?? 'fm-01';
  const [ledgerFilter, setLedgerFilter] = useState('all');
  const [local, setLocal] = useState<Record<string, ReconRow['ledger']>>({});

  const rows = useMemo(() => {
    const base = reconciliationRows(isBM ? undefined : fmId);
    return base.map(r => local[r.paymentRef] ? { ...r, ledger: local[r.paymentRef] } : r);
  }, [isBM, fmId, local]);

  const filtered = rows.filter(r => ledgerFilter === 'all' || r.ledger === ledgerFilter);
  const counts = {
    matched: rows.filter(r => r.ledger === 'matched').length,
    attention: rows.filter(r => ['unmatched', 'duplicate'].includes(r.ledger)).length,
    pending: rows.filter(r => r.ledger === 'pending').length,
    failed: rows.filter(r => r.ledger === 'failed').length
  };

  const review = (r: ReconRow) => {
    // Simulated staff review: unmatched/duplicate can be marked matched after "verification"
    if (r.ledger === 'unmatched' || r.ledger === 'duplicate') {
      setLocal(p => ({ ...p, [r.paymentRef]: 'matched' }));
      toast(`${r.paymentRef} marked as matched after review (demo)`, { tone: 'success' });
    } else {
      toast('Record is already consistent — no action needed', { tone: 'info' });
    }
  };

  return (
    <ScrollScreen>
      <Header title="Payment reconciliation" subtitle={isBM ? 'Branch-wide demo payment ledger matching — simulated bKash/Nagad/Rocket records.' : 'Your borrowers\' demo payment records — simulated.'} back />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Matched" value={String(counts.matched)} tone="green" icon="checkmark-done-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Needs review" value={String(counts.attention)} tone="red" icon="alert-circle-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Pending" value={String(counts.pending)} tone="orange" icon="time-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Failed" value={String(counts.failed)} tone="blue" icon="close-circle-outline" /></View>
      </View>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Ledger status filter</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All" active={ledgerFilter === 'all'} onPress={() => setLedgerFilter('all')} />
          {Object.entries(LEDGER_META).map(([k, m]) => <Chip key={k} label={m.label} active={ledgerFilter === k} onPress={() => setLedgerFilter(k)} />)}
        </View>
      </Card>

      {filtered.length === 0 ? <Card><EmptyState title="No records" subtitle="No payments match this filter." /></Card> :
        filtered.slice(0, 30).map((r, i) => {
          const meta = LEDGER_META[r.ledger];
          return (
            <FadeIn key={r.paymentRef} delay={i * 30}>
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: meta.color + '18', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={r.method === 'bKash' ? 'phone-portrait-outline' : r.method === 'Nagad' ? 'phone-portrait-outline' : 'phone-portrait-outline'} size={17} color={meta.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 13 }}>{r.paymentRef}</Text>
                  <Text style={{ fontSize: 11, color: theme.colors.muted }}>{r.borrowerName} · {r.method} · Inst #{r.installment}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 3 }}>
                  <Text style={{ fontWeight: '900', color: theme.colors.forest, fontSize: 14 }}>{formatMoney(r.amount)}</Text>
                  <View style={{ backgroundColor: meta.color + '18', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
                    <Text style={{ fontSize: 9.5, fontWeight: '800', color: meta.color }}>{meta.label}</Text>
                  </View>
                </View>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>Loan {r.loanId} · {r.borrowerId.toUpperCase()}</Text>
                <Badge status={r.status} />
              </View>
              {(r.ledger === 'unmatched' || r.ledger === 'duplicate' || r.ledger === 'pending') && (
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={{ flex: 1 }}><Button small title="Mark matched (reviewed)" icon="checkmark-done-outline" onPress={() => review(r)} /></View>
                  <View style={{ flex: 1 }}><Button small title="Flag issue" variant="secondary" icon="flag-outline" onPress={() => toast('Issue flagged for branch review (demo)', { tone: 'info' })} /></View>
                </View>
              )}
            </Card>
            </FadeIn>
          );
        })}
      <Card>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={16} color={theme.colors.info} />
          <Text style={{ flex: 1, fontSize: 11.5, color: theme.colors.muted, lineHeight: 17 }}>
            Simulated reconciliation of demo payment records only. A "matched" status here does not verify a real bKash/Nagad/Rocket transaction, and this screen never modifies the official loan ledger.
          </Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
