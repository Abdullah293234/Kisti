import React from 'react';
import { View, Text, Pressable, Alert, Switch } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { roleLabels } from '@/lib/navigation';
import { theme } from '@/lib/theme';
import { useSettings } from '@/lib/settings';
import { useI18n } from '@/lib/i18n';
import { ScrollScreen, Card, Button, Avatar, Divider } from '@/components/UI';

export default function Profile() {
  const { profile, session, signOut } = useAuth();
  const { dark, lang, reduceMotion, onboarded, set } = useSettings();
  const { t } = useI18n();
  const role = profile?.role ?? 'borrower';

  const menu = [
    ...(role === 'borrower' ? [
      { icon: 'shield-checkmark-outline' as const, label: 'Consent & privacy', sub: 'What we collect and corrections', route: '/privacy' },
      { icon: 'chatbubble-ellipses-outline' as const, label: 'Complaints & Support', sub: 'Raise an issue or track responses', route: '/complaints' },
    ] : [
      { icon: 'alert-circle-outline' as const, label: 'Support alerts', sub: 'Early warning borrower support flags', route: '/support-alerts' },
      { icon: 'chatbubble-ellipses-outline' as const, label: 'Complaint queue', sub: 'Review and resolve grievances', route: '/complaint-queue' },
      { icon: 'sync-outline' as const, label: 'Payment reconciliation', sub: 'Match demo payments to the ledger', route: '/reconciliation' },
      { icon: 'rainy-outline' as const, label: 'Climate & livelihoods', sub: 'Disruption monitoring by area', route: '/climate' },
      { icon: 'sparkles-outline' as const, label: 'Policy assistant', sub: 'Find relevant MFI policies', route: '/policy-assistant' },
      { icon: 'notifications-outline' as const, label: 'Notifications', sub: 'Case and payment alerts', route: '/notifications' },
    ]),
    ...(role === 'borrower' ? [{ icon: 'notifications-outline' as const, label: 'Notifications', sub: 'Payment and case alerts', route: '/notifications' }] : []),
    { icon: 'help-buoy-outline' as const, label: 'Help & Support', sub: 'Guides and contact options', route: '/help' },
    { icon: 'document-text-outline' as const, label: 'Policy Guide', sub: 'KistiSathi policies', route: '/policy' },
    { icon: 'swap-horizontal-outline' as const, label: 'Switch demo role', sub: 'Try another workspace', action: () => { signOut(); router.replace('/(auth)/role'); } },
    { icon: 'log-out-outline' as const, label: 'Sign out', sub: 'End this demo session', action: () => { signOut(); router.replace('/(auth)/role'); }, danger: true }
  ];

  return (
    <ScrollScreen>
      <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 10 }}>
        <Avatar name={profile?.full_name} size={72} />
        <Text style={{ fontSize: 20, fontWeight: '800', color: theme.colors.forest }}>{profile?.full_name ?? t('Demo user')}</Text>
        <Text style={{ color: theme.colors.green, fontWeight: '700', fontSize: 13 }}>{t(roleLabels[role])}</Text>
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
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Account')}</Text>
        <View style={{ gap: 2 }}>
          <Row label={t('Role')} value={t(roleLabels[role])} />
          <Row label={t('Phone')} value={profile?.phone ?? '—'} />
          <Row label="Email" value={session?.user.email ?? '—'} />
          <Row label={t('Member since')} value={t('Demo account')} />
        </View>
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Preferences')}</Text>
        <View style={{ gap: 4 }}>
          <PrefRow icon="moon-outline" tint={theme.colors.info} label={t('Dark mode')} sub={t('Easy on the eyes at night')} control={<Switch value={dark} onValueChange={v => set({ dark: v })} trackColor={{ false: theme.colors.border, true: theme.colors.green }} thumbColor="#fff" />} />
          {role === 'borrower' && (
          <PrefRow icon="language-outline" tint={theme.colors.green} label={t('Language')} sub={lang === 'bn' ? 'বাংলা — tap to switch to English' : 'English — tap to switch to বাংলা'} control={
            <Pressable onPress={() => set({ lang: lang === 'bn' ? 'en' : 'bn' })} style={{ backgroundColor: theme.colors.mint, borderRadius: theme.radius.pill, paddingHorizontal: 14, paddingVertical: 7 }}>
              <Text style={{ color: theme.colors.green, fontWeight: '800', fontSize: 13 }}>{lang === 'bn' ? 'EN' : 'বাং'}</Text>
            </Pressable>
          } />
          )}
          <PrefRow icon="hand-left-outline" tint={theme.colors.orange} label={t('Reduce motion')} sub={t('Minimize animations and transitions')} control={<Switch value={reduceMotion} onValueChange={v => set({ reduceMotion: v })} trackColor={{ false: theme.colors.border, true: theme.colors.green }} thumbColor="#fff" />} />
          <PrefRow icon="compass-outline" tint={theme.colors.green2} label={t('Replay onboarding')} sub={t('Show the welcome tour again')} control={
            <Pressable onPress={() => set({ onboarded: false })} style={{ backgroundColor: theme.colors.mint, borderRadius: theme.radius.pill, paddingHorizontal: 14, paddingVertical: 7 }}>
              <Text style={{ color: theme.colors.green, fontWeight: '800', fontSize: 13 }}>{t('Play')}</Text>
            </Pressable>
          } />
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
                <Text style={{ fontWeight: '700', color: m.danger ? theme.colors.danger : theme.colors.text, fontSize: 14 }}>{t(m.label)}</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{t(m.sub)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={theme.colors.muted} />
            </Pressable>
          </View>
        ))}
      </Card>

      <Button title={t('About this demo')} variant="ghost" onPress={() => Alert.alert(t('KistiSathi demo'), t('All screens run on sample data inside your device. No backend, payments or transcription services are connected.'))} />
      <Text style={{ textAlign: 'center', color: theme.colors.muted, fontSize: 11 }}>KistiSathi · instalment companion · v1.0 demo</Text>
    </ScrollScreen>
  );
}

function PrefRow({ icon, tint, label, sub, control }: { icon: keyof typeof Ionicons.glyphMap; tint: string; label: string; sub: string; control: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
      <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: tint + '14', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 14 }}>{label}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{sub}</Text>
      </View>
      {control}
    </View>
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
