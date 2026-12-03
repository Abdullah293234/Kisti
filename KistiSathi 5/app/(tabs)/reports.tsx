import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { theme, statusTone, formatMoney } from '@/lib/theme';
import { ScrollScreen, Heading, Card, Stat, Button, EmptyState } from '@/components/UI';
import { useToast } from '@/components/Toast';

export default function Reports() {
  const { toast } = useToast();
  const [cases, setCases] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  const load = useCallback(async () => {
    const [c, cp, p] = await Promise.all([
      supabase.from('hardship_cases').select('*'),
      supabase.from('complaints').select('*'),
      supabase.from('payments').select('*').eq('status', 'paid')
    ]);
    setCases(c.data ?? []); setComplaints(cp.data ?? []); setPayments(p.data ?? []);
  }, []);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const totalCases = cases.length;
  const approved = cases.filter(c => c.status === 'approved').length;
  const open = cases.filter(c => ['submitted', 'under_review', 'info_requested'].includes(c.status)).length;
  const collected = payments.reduce((s, p) => s + Number(p.amount), 0);
  const groups = ['submitted', 'under_review', 'info_requested', 'approved', 'rejected'].map(s => ({
    status: s, count: cases.filter(c => c.status === s).length, tone: statusTone(s)
  }));

  return (
    <ScrollScreen>
      <Heading title="Branch reports" subtitle="Operational totals across your branch — demo data." />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ width: '48%' }}><Stat label="Total cases" value={String(totalCases)} tone="blue" icon="folder-open-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Open cases" value={String(open)} tone="orange" icon="time-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Approved" value={String(approved)} tone="green" icon="checkmark-circle-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Collected" value={formatMoney(collected)} tone="green" icon="cash-outline" /></View>
      </View>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Cases by status</Text>
        {groups.every(g => g.count === 0) ? <EmptyState title="No case data" /> : groups.map(g => (
          <View key={g.status} style={{ gap: 5 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.text, textTransform: 'capitalize' }}>{g.tone.label}</Text>
              <Text style={{ fontSize: 12, fontWeight: '800', color: g.tone.fg }}>{g.count}</Text>
            </View>
            <View style={{ height: 7, borderRadius: 4, backgroundColor: theme.colors.mintDeep, overflow: 'hidden' }}>
              <View style={{ width: `${totalCases ? (g.count / totalCases) * 100 : 0}%`, height: '100%', backgroundColor: g.tone.fg, borderRadius: 4 }} />
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chatbubble-ellipses-outline" size={19} color={theme.colors.danger} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest }}>Complaints</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{complaints.length} total · {complaints.filter(c => c.status !== 'resolved').length} open</Text>
          </View>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title="Export CSV" variant="outline" icon="download-outline" onPress={() => toast('Export is disabled in demo mode — no backend connected', { tone: 'info' })} /></View>
        <View style={{ flex: 1 }}><Button title="Refresh" variant="secondary" icon="refresh-outline" onPress={() => void load()} /></View>
      </View>

      <Card>
        <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Demo report — figures are computed from sample records, not audited financial data.</Text>
      </Card>
    </ScrollScreen>
  );
}
