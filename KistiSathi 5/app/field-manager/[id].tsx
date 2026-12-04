import React, { useMemo } from 'react';
import { View, Text, Linking, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FIELD_MANAGERS, FM_HISTORY, fmStats, fmActivity, aggregate, type PeriodKey } from '@/lib/fieldData';
import { theme, formatMoney, formatDate } from '@/lib/theme';
import { ScrollScreen, Header, Card, Button, Avatar, Badge, Divider, Stat, InfoRow, EmptyState, FadeIn, ProgressBar } from '@/components/UI';
import { AreaChart } from '@/components/charts';
import { useToast } from '@/components/Toast';

const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: 'month', label: 'This month' }, { key: 'last_month', label: 'Last month' },
  { key: '3m', label: '3 months' }, { key: '6m', label: '6 months' }, { key: 'year', label: 'This year' }
];

export default function FieldManagerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { toast } = useToast();
  const fm = FIELD_MANAGERS.find(f => f.id === id);
  const [period, setPeriod] = React.useState<PeriodKey>('6m');
  const stats = useMemo(() => fm ? fmStats(fm.id, period) : null, [fm?.id, period]);
  const hist = FM_HISTORY[id ?? ''] ?? [];
  const series = hist.slice(-6);
  const activity = useMemo(() => fmActivity(id ?? '', 6), [id]);

  if (!fm) {
    return <ScrollScreen><Header title="Field manager" /><Card><EmptyState title="Not found" subtitle="This field manager does not exist in the demo dataset." /></Card></ScrollScreen>;
  }

  const call = () => {
    if (Platform.OS === 'web') { toast(`Call ${fm.name} · ${fm.phone}`, { tone: 'info' }); return; }
    Linking.openURL(`tel:${fm.phone}`).catch(() => toast('Calling not available in demo', { tone: 'info' }));
  };

  return (
    <ScrollScreen>
      <Header title={fm.name} subtitle={`${fm.employeeId} · ${fm.area}`} />

      <FadeIn>
      <Card style={{ alignItems: 'center', paddingVertical: 22, gap: 10 }}>
        <Avatar name={fm.name} size={70} color={fm.color} />
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={{ fontSize: 19, fontWeight: '800', color: theme.colors.forest }}>{fm.name}</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{fm.employeeId} · Joined {fm.joined}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            {fm.active
              ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: theme.colors.mint, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 }}><Ionicons name="pulse" size={12} color={theme.colors.green} /><Text style={{ color: theme.colors.green, fontSize: 12, fontWeight: '800' }}>ACTIVE</Text></View>
              : <Badge status="closed" label="INACTIVE" />}
            <View style={{ backgroundColor: theme.colors.infoSoft, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 }}>
              <Text style={{ color: theme.colors.info, fontSize: 12, fontWeight: '700' }}>{fm.borrowersAssigned} borrowers</Text>
            </View>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, width: '100%', marginTop: 6 }}>
          <View style={{ flex: 1 }}><Button small title="Call" variant="secondary" icon="call-outline" onPress={call} /></View>
          <View style={{ flex: 1 }}><Button small title="Message" variant="outline" icon="chatbubble-outline" onPress={() => toast('Messaging is illustrative in this demo', { tone: 'info' })} /></View>
          <View style={{ flex: 1 }}><Button small title="Performance" icon="trending-up-outline" onPress={() => router.push({ pathname: '/performance', params: { fm: fm.id } })} /></View>
        </View>
      </Card>
      </FadeIn>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Collection performance</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {PERIODS.map(p => (
            <View key={p.key} style={{ borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: period === p.key ? theme.colors.green : theme.colors.border }}>
              <Button small variant={period === p.key ? 'primary' : 'ghost'} title={p.label} onPress={() => setPeriod(p.key)} />
            </View>
          ))}
        </View>
        {stats && (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={{ fontSize: 26, fontWeight: '900', color: theme.colors.forest }}>{formatMoney(stats.collected)}</Text>
              <Text style={{ fontSize: 12, fontWeight: '800', color: stats.achievement >= 100 ? theme.colors.green : theme.colors.orange }}>{stats.achievement}% of target</Text>
            </View>
            <ProgressBar value={stats.collected} max={stats.target || 1} color={stats.achievement >= 100 ? theme.colors.green : theme.colors.orange} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Stat label="Target" value={formatMoney(stats.target)} /></View>
              <View style={{ flex: 1 }}><Stat label="Collections" value={String(stats.collections)} /></View>
            </View>
          </>
        )}
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>6-month collection trend</Text>
        <AreaChart data={series.map(s => s.collected)} labels={series.map(s => s.label)} height={110} color={fm.color} formatValue={v => formatMoney(v)} />
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Workload & cases</Text>
        {stats && (
          <View>
            <InfoRow label="Borrowers handled" value={String(stats.borrowersHandled)} />
            <InfoRow label="Successful collections" value={String(stats.successfulCollections)} />
            <InfoRow label="Cases resolved" value={String(stats.resolvedCases)} />
            <InfoRow label="Cases pending" value={String(stats.pendingCases)} />
            <InfoRow label="Lifetime collections" value={formatMoney(stats.allTimeCollected)} />
          </View>
        )}
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Recent activity</Text>
        {activity.map((a, i) => (
          <View key={a.id} style={{ flexDirection: 'row', gap: 11, alignItems: 'flex-start' }}>
            <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={a.icon as any} size={16} color={theme.colors.green} />
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: theme.colors.text }}>{a.text}</Text>
              <Text style={{ fontSize: 11, color: theme.colors.muted }}>{formatDate(a.at)}</Text>
            </View>
            {i < activity.length - 1 && <View />}
          </View>
        ))}
      </Card>

      <Button title="Open full performance analytics" variant="secondary" icon="trending-up-outline" onPress={() => router.push({ pathname: '/performance', params: { fm: fm.id } })} />
    </ScrollScreen>
  );
}
