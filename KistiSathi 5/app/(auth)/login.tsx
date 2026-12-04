import React, { useState } from 'react';
import { View, Text, Pressable, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { Screen, Card, Field, Button, LogoBadge } from '@/components/UI';
import { useSettings } from '@/lib/settings';
import { translate } from '@/lib/i18n';
import { useToast } from '@/components/Toast';
import { theme } from '@/lib/theme';
import type { AppRole } from '@/lib/types';

const meta: Record<AppRole, { icon: keyof typeof Ionicons.glyphMap; tint: string; tagline: string; hint: string }> = {
  branch_manager: { icon: 'business-outline', tint: theme.colors.forest, tagline: 'Branch Manager sign in', hint: 'Review hardship cases, reports and branch operations.' },
  field_manager: { icon: 'walk-outline', tint: theme.colors.green, tagline: 'Field Manager sign in', hint: 'Manage borrowers and capture Bangla voice notes.' },
  borrower: { icon: 'person-outline', tint: theme.colors.orange, tagline: 'Borrower sign in', hint: 'Track your loan, passbook and support requests.' }
};

export default function Login() {
  const { role: raw } = useLocalSearchParams<{ role?: string }>();
  const role: AppRole = raw === 'field_manager' || raw === 'branch_manager' ? raw : 'borrower';
  const { signIn } = useAuth();
  const { toast } = useToast();
  const { lang: pref } = useSettings();
  // Borrower-facing strings follow the persisted preference; staff stay English.
  const lang = role === 'borrower' ? pref : 'en';
  const tt = (k: string) => translate(lang, k);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const m = meta[role];

  const enter = () => {
    setBusy(true);
    setTimeout(() => {
      signIn(role);
      router.replace('/(tabs)');
    }, 450);
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 20, paddingHorizontal: 20 }}>
          <Pressable onPress={() => router.back()} style={styles.back} hitSlop={10}>
            <Ionicons name="chevron-back" size={22} color={theme.colors.forest} />
          </Pressable>
          <View style={styles.hero}>
            <LogoBadge width={110} />
            <View style={[styles.iconWrap, { backgroundColor: m.tint + '14' }]}>
              <Ionicons name={m.icon} size={34} color={m.tint} />
            </View>
            <Text style={styles.tagline}>{tt(m.tagline)}</Text>
            <Text style={styles.hint}>{tt(m.hint)}</Text>
          </View>
          <Card style={{ gap: 16 }}>
            <Field label={tt('Phone number')} icon="call-outline" value={phone} onChangeText={setPhone} placeholder="01XXXXXXXXX" keyboardType="phone-pad" />
            <Field label={tt('Password / PIN')} icon="lock-closed-outline" value={password} onChangeText={setPassword} placeholder={tt('Enter your PIN')} secureTextEntry={!showPass} />
            <Pressable onPress={() => setShowPass(s => !s)} style={{ position: 'absolute', right: 18, top: 58 }}>
              <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={theme.colors.muted} />
            </Pressable>
            <Pressable onPress={() => toast(tt('Password reset is disabled in demo mode'), { tone: 'info' })} style={{ alignSelf: 'flex-end' }}>
              <Text style={{ color: theme.colors.green, fontWeight: '700', fontSize: 13 }}>{tt('Forgot password?')}</Text>
            </Pressable>
            <Button title={busy ? tt('Signing in…') : tt('Sign in')} onPress={enter} loading={busy} icon="log-in-outline" />
            <Pressable onPress={() => { setPhone(role === 'borrower' ? '01711000001' : '01711000002'); setPassword('demo1234'); toast(tt('Demo credentials filled — tap Sign in'), { tone: 'info' }); }}>
              <Text style={{ textAlign: 'center', color: theme.colors.muted, fontSize: 13, fontWeight: '600' }}>{tt('Use demo credentials')}</Text>
            </Pressable>
          </Card>
          <Text style={styles.footer}>{tt('Secured demo session · no real credentials needed')}</Text>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { position: 'absolute', top: 10, left: 0, zIndex: 2, padding: 6 },
  hero: { alignItems: 'center', gap: 10, marginBottom: 22 },
  iconWrap: { width: 72, height: 72, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  tagline: { fontSize: 24, fontWeight: '800', color: theme.colors.forest },
  hint: { color: theme.colors.muted, fontSize: 13, textAlign: 'center', paddingHorizontal: 30 },
  footer: { textAlign: 'center', color: theme.colors.muted, fontSize: 11, marginTop: 16, fontWeight: '600' }
});
