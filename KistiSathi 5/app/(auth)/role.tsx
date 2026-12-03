import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/UI';
import { theme } from '@/lib/theme';
import type { AppRole } from '@/lib/types';

const roles: { role: AppRole; title: string; desc: string; icon: keyof typeof Ionicons.glyphMap; tint: string }[] = [
  { role: 'branch_manager', title: 'Branch Manager', desc: 'Review cases, monitor reports and support your branch team.', icon: 'business-outline', tint: theme.colors.forest },
  { role: 'field_manager', title: 'Field Manager', desc: 'Visit borrowers, log cases and capture voice notes in Bangla.', icon: 'walk-outline', tint: theme.colors.green },
  { role: 'borrower', title: 'Borrower', desc: 'Check your loan, passbook and hardship support in one place.', icon: 'person-outline', tint: theme.colors.orange }
];

export default function RoleSelection() {
  return (
    <Screen>
      <View style={{ flex: 1, padding: 20 }}>
      <View style={styles.hero}>
        <View style={styles.logo}>
          <Text style={styles.logoGlyph}>ক</Text>
        </View>
        <Text style={styles.brand}>KistiSathi</Text>
        <Text style={styles.sub}>Who are you signing in as?</Text>
      </View>
      <View style={{ gap: 12, marginTop: 8 }}>
        {roles.map(r => (
          <Pressable key={r.role} onPress={() => router.push({ pathname: '/(auth)/login', params: { role: r.role } })}
            style={({ pressed }) => [styles.card, { borderLeftColor: r.tint, opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] }]}>
            <View style={[styles.iconWrap, { backgroundColor: r.tint + '14' }]}>
              <Ionicons name={r.icon} size={26} color={r.tint} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.cardTitle}>{r.title}</Text>
              <Text style={styles.cardDesc}>{r.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.muted} />
          </Pressable>
        ))}
      </View>
      <View style={{ marginTop: 'auto', alignItems: 'center', paddingBottom: 12 }}>
        <Text style={styles.demo}>Interactive demo · sample data only</Text>
      </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: 48, paddingBottom: 20, gap: 10 },
  logo: { width: 76, height: 76, borderRadius: 22, backgroundColor: theme.colors.green, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: theme.colors.mintDeep },
  logoGlyph: { color: '#fff', fontSize: 38, fontWeight: '900' },
  brand: { fontSize: 30, fontWeight: '800', color: theme.colors.forest },
  sub: { color: theme.colors.muted, fontSize: 15 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: 'white', borderRadius: theme.radius.lg, borderWidth: 1, borderColor: theme.colors.border,
    borderLeftWidth: 4, padding: 16, ...theme.shadow
  },
  iconWrap: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 17, fontWeight: '800', color: theme.colors.text },
  cardDesc: { fontSize: 12.5, color: theme.colors.muted, lineHeight: 17 },
  demo: { color: theme.colors.muted, fontSize: 12, fontWeight: '600' }
});
