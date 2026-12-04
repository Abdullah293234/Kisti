import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme, formatMoney } from '@/lib/theme';
import { GROUPS, type SelfHelpGroup } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Button, Badge, ProgressBar, FadeIn } from '@/components/UI';
import { useToast } from '@/components/Toast';

export default function Groups() {
  const { toast } = useToast();
  const [selected, setSelected] = useState<SelfHelpGroup | null>(null);

  return (
    <ScrollScreen>
      <Header title="Self-help groups" subtitle="Center meetings, joint liability and group loan coverage." />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Card style={{ alignItems: 'center', paddingVertical: 14, gap: 4 }}>
            <Text style={{ fontSize: 22, fontWeight: '900', color: theme.colors.forest }}>{GROUPS.length}</Text>
            <Text style={{ fontSize: 11, color: theme.colors.muted, fontWeight: '600' }}>GROUPS</Text>
          </Card>
        </View>
        <View style={{ flex: 1 }}>
          <Card style={{ alignItems: 'center', paddingVertical: 14, gap: 4 }}>
            <Text style={{ fontSize: 22, fontWeight: '900', color: theme.colors.green }}>{GROUPS.reduce((s, g) => s + g.members, 0)}</Text>
            <Text style={{ fontSize: 11, color: theme.colors.muted, fontWeight: '600' }}>MEMBERS</Text>
          </Card>
        </View>
        <View style={{ flex: 1 }}>
          <Card style={{ alignItems: 'center', paddingVertical: 14, gap: 4 }}>
            <Text style={{ fontSize: 22, fontWeight: '900', color: theme.colors.orange }}>{Math.round(GROUPS.reduce((s, g) => s + g.attendance, 0) / GROUPS.length)}%</Text>
            <Text style={{ fontSize: 11, color: theme.colors.muted, fontWeight: '600' }}>AVG ATTENDANCE</Text>
          </Card>
        </View>
      </View>

      {GROUPS.map((g, i) => (
        <FadeIn key={g.id} delay={i * 60}>
          <Card onPress={() => setSelected(g)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="people" size={22} color={theme.colors.green} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{g.name}</Text>
                  {g.jointLiability && <Badge status="active" label="Joint" />}
                </View>
                <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{g.center} · meets {g.meetingDay} · led by {g.leader}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.muted} />
            </View>
            <View style={{ flexDirection: 'row', gap: 16, marginTop: 4 }}>
              <Text style={{ color: theme.colors.text, fontSize: 12, fontWeight: '700' }}>{g.members} members</Text>
              <Text style={{ color: theme.colors.text, fontSize: 12, fontWeight: '700' }}>{g.loans} active loans</Text>
              <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{g.attendance}% attendance</Text>
            </View>
            <ProgressBar value={g.attendance} max={100} color={g.attendance >= 85 ? theme.colors.green : g.attendance >= 75 ? theme.colors.orange : theme.colors.danger} height={6} />
          </Card>
        </FadeIn>
      ))}

      {selected && (
        <Card style={{ borderColor: theme.colors.green }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 16 }}>{selected.name}</Text>
            <Button small title="Close" variant="ghost" onPress={() => setSelected(null)} />
          </View>
          <View style={{ gap: 2 }}>
            <Text style={{ color: theme.colors.muted, fontSize: 13 }}>Center: {selected.center}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 13 }}>Meeting: every {selected.meetingDay}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 13 }}>Leader: {selected.leader}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 13 }}>Members: {selected.members} · Active loans: {selected.loans}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 13 }}>Joint liability: {selected.jointLiability ? 'Yes — members guarantee each other' : 'No — individual liability'}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Button small title="Log meeting" variant="secondary" icon="calendar-outline" onPress={() => toast(`Meeting attendance logged for ${selected.name} (demo)`, { tone: 'success' })} /></View>
            <View style={{ flex: 1 }}><Button small title="Group report" variant="outline" icon="document-text-outline" onPress={() => toast('Group report queued for export (demo)', { tone: 'info' })} /></View>
          </View>
        </Card>
      )}

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={18} color={theme.colors.info} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>Self-help groups are illustrative. Joint-liability groups share repayment responsibility — a default by one member can affect the whole group.</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
