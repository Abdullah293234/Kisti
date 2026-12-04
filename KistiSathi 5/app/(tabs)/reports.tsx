import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { theme, statusTone, formatMoney } from '@/lib/theme';
import { monthlySeries } from '@/lib/data';
import { ScrollScreen, Heading, Card, Stat, Button, EmptyState, FadeIn, CountUp } from '@/components/UI';
import { AreaChart, BarChart, DonutChart, DonutLegend } from '@/components/charts';
import { useToast } from '@/components/Toast';

const STATUS_META: Record<string, { label: string; color: string }> = {
  submitted: { label: 'Submitted', color: theme.colors.info },
  under_review: { label: 'Under review', color: theme.colors.orange },
  info_requested: { label: 'Info requested', color: theme.colors.yellow },
  approved: { label: 'Approved', color: theme.colors.green },
  rejected: { label: 'Rejected', color: theme.colors.danger }
};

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

  const exportCsv = () => {
    const header = 'case_number,borrower_id,status,reason,created_at\n';
    const body = cases.map(c => [c.case_number, c.borrower_id, c.status, `"${(c.reason ?? '').replace(/"/g, '""')}"`, c.created_at].join(',')).join('\n');
    const csv = header + body;
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'kistisathi-cases.csv'; a.click();
      URL.revokeObjectURL(url);
      toast('CSV downloaded', { tone: 'success' });
    } else {
      toast('CSV export is available on the web build', { tone: 'info' });
    }
  };

  const totalCases = cases.length;
  const approved = cases.filter(c => c.status === 'approved').length;
  const open = cases.filter(c => ['submitted', 'under_review', 'info_requested'].includes(c.status)).length;
  const collected = payments.reduce((s, p) => s + Number(p.amount), 0);
  const caseTrend = monthlySeries(cases, 'created_at', undefined, 6);
  const payTrend = monthlySeries(payments, 'paid_at', 'amount', 6);
  const donutSegs = Object.entries(STATUS_META).map(([k, m]) => ({ ...m, value: cases.filter(c => c.status === k).length })).filter(s => s.value > 0);
  const barData = Object.entries(STATUS_META).map(([k, m]) => ({ label: m.label.split(' ')[0], value: cases.filter(c => c.status === k).length, color: m.color }));

  return (
    <ScrollScreen>
      <Heading title="Branch reports" subtitle="Operational totals across your branch — demo data." />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ width: '48%' }}><Stat label="Total cases" value={String(totalCases)} tone="blue" icon="folder-open-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Open cases" value={String(open)} tone="orange" icon="time-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Approved" value={String(approved)} tone="green" icon="checkmark-circle-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Collected" value={formatMoney(collected)} tone="green" icon="cash-outline" /></View>
      </View>

      <FadeIn delay={80}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Collections trend</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '600' }}>Paid instalments · 6 months</Text>
        </View>
        <AreaChart data={payTrend.values} labels={payTrend.labels} height={120} color={theme.colors.green} formatValue={v => formatMoney(v)} />
      </Card>
      </FadeIn>

      <FadeIn delay={140}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>New cases per month</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '600' }}>Submissions · 6 months</Text>
        </View>
        <AreaChart data={caseTrend.values} labels={caseTrend.labels} height={110} color={theme.colors.orange} />
      </Card>
      </FadeIn>

      <FadeIn delay={200}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Cases by status</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <DonutChart segments={donutSegs} size={128} thickness={18} centerValue={String(totalCases)} centerLabel="cases" />
          <DonutLegend segments={donutSegs} />
        </View>
      </Card>
      </FadeIn>

      <FadeIn delay={260}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Status counts</Text>
        <BarChart data={barData} height={120} formatValue={v => String(v)} />
      </Card>
      </FadeIn>

      <FadeIn delay={320}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chatbubble-ellipses-outline" size={19} color={theme.colors.danger} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest }}>Complaints</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{complaints.length} total · {complaints.filter(c => c.status !== 'resolved').length} open</Text>
          </View>
          <CountUp value={complaints.length} style={{ fontSize: 22, fontWeight: '900', color: theme.colors.forest }} />
        </View>
      </Card>
      </FadeIn>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title="Export CSV" variant="outline" icon="download-outline" onPress={exportCsv} /></View>
        <View style={{ flex: 1 }}><Button title="Refresh" variant="secondary" icon="refresh-outline" onPress={() => void load()} /></View>
      </View>

      <Card>
        <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Demo report — figures are computed from sample records, not audited financial data.</Text>
      </Card>
    </ScrollScreen>
  );
}
