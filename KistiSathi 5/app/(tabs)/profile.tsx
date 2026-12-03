import React from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { roleLabels } from '@/lib/navigation';
import { theme } from '@/lib/theme';
import { ScrollScreen, Card, Button, Avatar, Divider } from '@/components/UI';

export default function Profile() {
  const { profile, session, signOut } = useAuth();
  const role = profile?.role ?? 'borrower';

  const menu = [
    { icon: 'chatbubble-ellipses-outline' as const, label: 'Complaints & Support', sub: 'Raise an issue or track responses', route: '/complaints' },
    { icon: 'notifications-outline' as const, label: 'Notifications', sub: 'Payment and case alerts', route: '/notifications' },
    { icon: 'help-buoy-outline' as const, label: 'Help & Support', sub: 'Guides and contact options', route: '/help' },
    { icon: 'document-text-outline' as const, label: 'Policy Guide', sub: 'KistiSathi policies', route: '/policy' },
    { icon: 'swap-horizontal-outline' as const, label: 'Switch demo role', sub: 'Try another workspace', action: () => { signOut(); router.replace('/(auth)/role'); } },
    { icon: 'log-out-outline' as const, label: 'Sign out', sub: 'End this demo session', action: () => { signOut(); router.replace('/(auth)/role'); }, danger: true }
  ];

  return (
    <ScrollScreen>
      <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 10 }}>
        <Avatar name={profile?.full_name} size={72} />
        <Text style={{ fontSize: 20, fontWeight: '800', color: theme.colors.forest }}>{profile?.full_name ?? 'Demo user'}</Text>
        <Text style={{ color: theme.colors.green, fontWeight: '700', fontSize: 13 }}>{roleLabels[role]}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          <View style={{ backgroundColor: theme.colors.mint, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 }}>
            <Text style={{ color: theme.colors.green, fontSize: 12, fontWeight: '700' }}>{profile?.phone}</Text>
          </View>
          <View style={{ backgroundColor: theme.colors.warningSoft, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 }}>
            <Text style={{ color: theme.colors.warning, fontSize: 12, fontWeight: '700' }}>Branch 01 · Gazipur</Text>
          </View>
        </View>
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Account</Text>
        <View style={{ gap: 2 }}>
          <Row label="Role" value={roleLabels[role]} />
          <Row label="Phone" value={profile?.phone ?? '—'} />
          <Row label="Email" value={session?.user.email ?? '—'} />
          <Row label="Member since" value="Demo account" />
        </View>
      </Card>

      <Card padded={false} style={{ paddingVertical: 6 }}>
        {menu.map((m, i) => (
          <View key={m.label}>
            {i > 0 && <Divider />}
            <Pressable
              onPress={() => m.route ? router.push(m.route as any) : m.action?.()}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13, opacity: pressed ? 0.7 : 1 })}>
              <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: m.danger ? theme.colors.dangerSoft : theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={m.icon} size={18} color={m.danger ? theme.colors.danger : theme.colors.green} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: m.danger ? theme.colors.danger : theme.colors.text, fontSize: 14 }}>{m.label}</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{m.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={theme.colors.muted} />
            </Pressable>
          </View>
        ))}
      </Card>

      <Button title="About this demo" variant="ghost" onPress={() => Alert.alert('KistiSathi demo', 'All screens run on sample data inside your device. No backend, payments or transcription services are connected.')} />
      <Text style={{ textAlign: 'center', color: theme.colors.muted, fontSize: 11 }}>KistiSathi · instalment companion · v1.0 demo</Text>
    </ScrollScreen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7 }}>
      <Text style={{ color: theme.colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: theme.colors.text, fontWeight: '600', fontSize: 13 }}>{value}</Text>
    </View>
  );
}
