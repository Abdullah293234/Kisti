import React, { useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import { todayVisits, weekAttendance, type Visit } from '@/lib/featureData';
import { theme, formatDate } from '@/lib/theme';
import { ScrollScreen, Header, Card, Button, Badge, ProgressBar, FadeIn, EmptyState } from '@/components/UI';
import { useToast } from '@/components/Toast';

export default function FieldVisits() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const fmId = FIELD_MANAGERS.find(f => f.name === profile?.full_name)?.id ?? 'fm-01';
  const fm = FIELD_MANAGERS.find(f => f.id === fmId);

  const [visits, setVisits] = useState<Visit[]>(() => todayVisits(fmId));
  const week = useMemo(() => weekAttendance(fmId), [fmId]);

  const toggleVisit = (id: string) => {
    setVisits(prev => prev.map(v => v.id === id ? { ...v, status: v.status === 'done' ? 'pending' : 'done', checkedInAt: v.status === 'done' ? undefined : new Date().toISOString() } : v));
    toast('Visit status updated (demo)', { tone: 'info' });
  };

  const done = visits.filter(v => v.status === 'done').length;
  const collectionsToday = week[week.length - 1]?.collections ?? 0;

  return (
    <ScrollScreen>
      <Header title="Field visits" subtitle={`${fm?.name ?? 'You'} · ${fm?.area ?? ''}`} />

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600' }}>TODAY'S ROUTE</Text>
            <Text style={{ fontSize: 22, fontWeight: '900', color: theme.colors.forest }}>{done}/{visits.length} done</Text>
          </View>
          <View style={{ alignItems: 'center', backgroundColor: theme.colors.mint, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 }}>
            <Text style={{ fontSize: 18, fontWeight: '900', color: theme.colors.green }}>{collectionsToday}</Text>
            <Text style={{ fontSize: 10, fontWeight: '700', color: theme.colors.green }}>COLLECTIONS</Text>
          </View>
        </View>
        <ProgressBar value={done} max={visits.length || 1} color={theme.colors.green} height={8} />
      </Card>

      <Card padded={false} style={{ paddingVertical: 6 }}>
        {visits.map((v, i) => (
          <FadeIn key={v.id} delay={i * 60}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.hairline }}>
              <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: v.status === 'done' ? theme.colors.mint : theme.colors.warningSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={v.status === 'done' ? 'checkmark' : 'location'} size={19} color={v.status === 'done' ? theme.colors.green : theme.colors.warning} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 14 }}>{v.borrower}</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{v.village} · {v.purpose} · {v.time}</Text>
                {v.checkedInAt && <Text style={{ color: theme.colors.green, fontSize: 10, fontWeight: '700' }}>Checked in {formatDate(v.checkedInAt)}</Text>}
              </View>
              <Button small title={v.status === 'done' ? 'Undo' : 'Check in'} variant={v.status === 'done' ? 'ghost' : 'primary'} onPress={() => toggleVisit(v.id)} />
            </View>
          </FadeIn>
        ))}
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>This week's attendance</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {week.map(d => (
            <View key={d.day} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: theme.colors.muted }}>{d.day}</Text>
              <View style={{
                width: 34, height: 34, borderRadius: 17,
                backgroundColor: d.visited === null ? theme.colors.hairline : d.visited ? theme.colors.mint : theme.colors.dangerSoft,
                alignItems: 'center', justifyContent: 'center'
              }}>
                <Ionicons name={d.visited === null ? 'remove' : d.visited ? 'checkmark' : 'close'} size={15} color={d.visited === null ? theme.colors.muted : d.visited ? theme.colors.green : theme.colors.danger} />
              </View>
              <Text style={{ fontSize: 9, color: theme.colors.muted }}>{d.collections ?? '—'}</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: theme.colors.muted, fontSize: 11, textAlign: 'center' }}>Bottom number = collections logged that day (demo)</Text>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="navigate-outline" size={18} color={theme.colors.info} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>Visit list and attendance are illustrative — generated for {fm?.name ?? 'your'} area ({fm?.area}). Check-ins update only on this device.</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
