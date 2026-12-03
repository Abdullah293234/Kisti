import React from 'react';
import { View, Text, TouchableOpacity, TextInput, ActivityIndicator, ViewStyle } from 'react-native';
import { theme } from '@/lib/theme';

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[{ flex: 1, backgroundColor: theme.colors.background, padding: 18, gap: 14 }, style]}>{children}</View>;
}
export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return <View style={{ gap: 4 }}><Text style={{ fontSize: 26, fontWeight: '800', color: theme.colors.forest }}>{title}</Text>{!!subtitle && <Text style={{ color: theme.colors.muted, fontSize: 14 }}>{subtitle}</Text>}</View>;
}
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[{ backgroundColor: 'white', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: theme.colors.border, gap: 10 }, style]}>{children}</View>;
}
export function PrimaryButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return <TouchableOpacity disabled={disabled} onPress={onPress} style={{ backgroundColor: disabled ? '#9AA9A1' : theme.colors.green, padding: 15, borderRadius: 13, alignItems: 'center' }}><Text style={{ color: 'white', fontWeight: '700' }}>{title}</Text></TouchableOpacity>;
}
export function Field({ label, value, onChangeText, placeholder, secureTextEntry, multiline }: any) {
  return <View style={{ gap: 6 }}><Text style={{ fontWeight: '700', color: theme.colors.text }}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} secureTextEntry={secureTextEntry} multiline={multiline} style={{ borderWidth: 1, borderColor: theme.colors.border, borderRadius: 12, padding: 13, backgroundColor: 'white', minHeight: multiline ? 96 : 48, textAlignVertical: multiline ? 'top' : 'center' }} /></View>;
}
export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return <Card><Text style={{ color: theme.colors.muted, fontSize: 13 }}>{label}</Text><Text style={{ fontSize: 25, fontWeight: '800', color: theme.colors.forest }}>{value}</Text>{!!hint && <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{hint}</Text>}</Card>;
}
export function Loading() { return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}><ActivityIndicator color={theme.colors.green} size="large" /></View>; }
