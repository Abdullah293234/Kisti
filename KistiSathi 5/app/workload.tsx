import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { theme } from '@/lib/theme';
import { workloadMatrix } from '@/lib/featureData';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import { ScrollScreen, Header, Card, FadeIn } from '@/components/UI';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function heatColor(v: number) {
  if (v === 0) return theme.colors.hairline;
  if (v <= 3) return theme.colors.mint;
  if (v <= 6) return '#FDE9C8';
  if (v <= 8) return theme.colors.orangeSoft;
  return theme.colors.dangerSoft;
}
function heatText(v: number) {
  if (v <= 3) return theme.colors.green;
  if (v <= 6) return theme.colors.warning;
  return theme.colors.danger;
}

export default function Workload() {
  const matrix = useMemo(() => workloadMatrix(), []);
  const max = Math.max(...matrix.flatMap(m => m.cells));

  return (
    <ScrollScreen>
      <Header title="Team workload" subtitle="Case load and field activity intensity by field manager and weekday." />

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '700' }}>LOW</Text>
          {[0, 3, 6, 9].map(v => (
            <View key={v} style={{ width: 18, height: 18, borderRadius: 6, backgroundColor: heatColor(v) }} />
          ))}
          <Text style={{ color: theme.colors.muted, fontSize: 11, fontWeight: '700' }}>HIGH</Text>
          <Text style={{ marginLeft: 'auto', color: theme.colors.muted, fontSize: 10 }}>intensity 0–{max}</Text>
        </View>
      </Card>

      <Card padded={false} style={{ paddingVertical: 10, paddingHorizontal: 10 }}>
        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          <View style={{ width: 74 }} />
          {DAYS.map(d => (
            <Text key={d} style={{ flex: 1, textAlign: 'center', fontSize: 10, fontWeight: '800', color: theme.colors.muted }}>{d}</Text>
          ))}
        </View>
        {matrix.map((row, ri) => {
          const fm = FIELD_MANAGERS.find(f => f.id === row.fmId);
          return (
            <FadeIn key={row.fmId} delay={ri * 60}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <View style={{ width: 74, paddingRight: 8 }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.text }} numberOfLines={1}>{row.fmName}</Text>
                  <Text style={{ fontSize: 9, color: theme.colors.muted }}>{fm?.active ? 'Active' : 'Inactive'}</Text>
                </View>
                {row.cells.map((v, ci) => (
                  <View key={ci} style={{ flex: 1, marginHorizontal: 2, height: 30, borderRadius: 8, backgroundColor: heatColor(v), alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 10, fontWeight: '800', color: heatText(v) }}>{v}</Text>
                  </View>
                ))}
              </View>
            </FadeIn>
          );
        })}
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Reading the heatmap</Text>
        <View style={{ gap: 6 }}>
          <Text style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>• Each cell is a relative workload intensity score (0–10) for that field manager's day — cases handled, visits done and collections logged.</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>• Darker cells flag heavy days — useful for spotting overload before burnout or missed visits.</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>• Demo values are generated deterministically; a real system would aggregate from field activity logs.</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
