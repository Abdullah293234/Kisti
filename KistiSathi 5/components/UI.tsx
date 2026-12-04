import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, ActivityIndicator, ViewStyle, ScrollView, Pressable, Image, ImageStyle, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { theme, statusTone, initials } from '@/lib/theme';
import { motionFlags } from '@/lib/settings';
import { useI18n } from '@/lib/i18n';

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[{ flex: 1, backgroundColor: theme.colors.background }, style]}>{children}</View>;
}

export function ScrollScreen({ children, style, contentStyle }: { children: React.ReactNode; style?: ViewStyle; contentStyle?: ViewStyle }) {
  return (
    <Screen style={style}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[{ padding: 18, gap: 14, paddingBottom: 44 }, contentStyle]} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </Screen>
  );
}

export function Header({ title, subtitle, back, right }: { title: string; subtitle?: string; back?: boolean; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 }}>
      {back !== false && (
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} hitSlop={10}
          style={({ pressed }) => [{ width: 38, height: 38, borderRadius: 19, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }]}>
          <Ionicons name="chevron-back" size={20} color={theme.colors.forest} />
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: theme.colors.forest }}>{title}</Text>
        {!!subtitle && <Text style={{ color: theme.colors.muted, fontSize: 13, marginTop: 2 }}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}

export function Heading({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: theme.colors.forest }}>{title}</Text>
        {!!subtitle && <Text style={{ color: theme.colors.muted, fontSize: 13 }}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}

export function Card({ children, style, onPress, padded = true }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void; padded?: boolean }) {
  const inner = (
    <View style={[{ backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderWidth: 1, borderColor: theme.colors.border, gap: 10, ...theme.shadow }, padded && { padding: 16 }, style]}>
      {children}
    </View>
  );
  if (!onPress) return inner;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] })}>
      {inner}
    </Pressable>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
export function Button({ title, onPress, disabled, loading, variant = 'primary', icon, style, small }: {
  title: string; onPress?: () => void; disabled?: boolean; loading?: boolean; variant?: ButtonVariant; icon?: keyof typeof Ionicons.glyphMap; style?: ViewStyle; small?: boolean;
}) {
  const palette: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: theme.colors.green, fg: '#fff' },
    secondary: { bg: theme.colors.mint, fg: theme.colors.green },
    outline: { bg: 'transparent', fg: theme.colors.green, border: theme.colors.green },
    danger: { bg: theme.colors.danger, fg: '#fff' },
    ghost: { bg: 'transparent', fg: theme.colors.text }
  };
  const p = palette[variant];
  return (
    <Pressable disabled={disabled || loading} onPress={onPress} accessibilityRole="button" accessibilityLabel={title}
      style={({ pressed }) => [{
        backgroundColor: disabled ? '#E4EAE6' : p.bg,
        borderWidth: variant === 'outline' ? 1.5 : 0,
        borderColor: p.border,
        borderRadius: theme.radius.md,
        paddingVertical: small ? 10 : 14,
        paddingHorizontal: 16,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        opacity: pressed && !disabled ? 0.85 : 1,
        transform: [{ scale: pressed && !disabled ? 0.98 : 1 }],
        ...style
      }]}>
      {loading ? <ActivityIndicator color={p.fg} size="small" /> : icon ? <Ionicons name={icon} size={17} color={p.fg} /> : null}
      <Text style={{ color: disabled ? theme.colors.muted : p.fg, fontWeight: '700', fontSize: small ? 13 : 15 }}>{title}</Text>
    </Pressable>
  );
}

// Backwards-compatible alias
export const PrimaryButton = (props: { title: string; onPress: () => void; disabled?: boolean }) => <Button {...props} />;

export function Badge({ status, label }: { status?: string | null; label?: string }) {
  const t = statusTone(status);
  const { t: tr } = useI18n();
  return (
    <View style={{ backgroundColor: t.bg, borderRadius: theme.radius.pill, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <Text style={{ color: t.fg, fontSize: 11, fontWeight: '700' }}>{label ?? tr(t.label)}</Text>
    </View>
  );
}

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!active }}
      style={({ pressed }) => [{
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: active ? theme.colors.green : theme.colors.surface,
        borderWidth: 1, borderColor: active ? theme.colors.green : theme.colors.border,
        borderRadius: theme.radius.pill, paddingHorizontal: 14, paddingVertical: 8,
        opacity: pressed ? 0.8 : 1
      }]}>
      {icon && <Ionicons name={icon} size={14} color={active ? '#fff' : theme.colors.muted} />}
      <Text style={{ color: active ? '#fff' : theme.colors.text, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Stat({ label, value, hint, icon, tone = 'green' }: { label: string; value: string; hint?: string; icon?: keyof typeof Ionicons.glyphMap; tone?: 'green' | 'orange' | 'blue' | 'red' }) {
  const tones = {
    green: { bg: theme.colors.mint, fg: theme.colors.green },
    orange: { bg: theme.colors.orangeSoft, fg: '#C77700' },
    blue: { bg: theme.colors.infoSoft, fg: theme.colors.info },
    red: { bg: theme.colors.dangerSoft, fg: theme.colors.danger }
  }[tone];
  return (
    <Card style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600', flex: 1 }}>{label}</Text>
        {icon && <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: tones.bg, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={15} color={tones.fg} /></View>}
      </View>
      <Text style={{ fontSize: 24, fontWeight: '800', color: theme.colors.forest, marginTop: 4 }}>{value}</Text>
      {!!hint && <Text style={{ color: theme.colors.muted, fontSize: 11, marginTop: 2 }}>{hint}</Text>}
    </Card>
  );
}

export function ListRow({ icon, iconBg, title, subtitle, right, onPress, chevron = true }: {
  icon?: keyof typeof Ionicons.glyphMap; iconBg?: string; title: string; subtitle?: string; right?: React.ReactNode; onPress?: () => void; chevron?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={title}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderWidth: 1, borderColor: theme.colors.border, padding: 14, opacity: pressed ? 0.85 : 1, ...theme.shadow }]}>
      {icon && (
        <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: iconBg ?? theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={20} color={theme.colors.green} />
        </View>
      )}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 15 }} numberOfLines={1}>{title}</Text>
        {!!subtitle && <Text style={{ color: theme.colors.muted, fontSize: 12 }} numberOfLines={2}>{subtitle}</Text>}
      </View>
      {right}
      {chevron && onPress && <Ionicons name="chevron-forward" size={18} color={theme.colors.muted} />}
    </Pressable>
  );
}

export function EmptyState({ icon = 'file-tray-outline', title, subtitle }: { icon?: keyof typeof Ionicons.glyphMap; title: string; subtitle?: string }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 32, gap: 8 }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={30} color={theme.colors.green} />
      </View>
      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 16 }}>{title}</Text>
      {!!subtitle && <Text style={{ color: theme.colors.muted, fontSize: 13, textAlign: 'center' }}>{subtitle}</Text>}
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, secureTextEntry, multiline, keyboardType, icon }: any) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.md, paddingHorizontal: 14 }}>
        {icon && <Ionicons name={icon} size={17} color={theme.colors.muted} style={{ marginRight: 8 }} />}
        <TextInput
          value={value} onChangeText={onChangeText} placeholder={placeholder} secureTextEntry={secureTextEntry}
          multiline={multiline} keyboardType={keyboardType}
          placeholderTextColor={theme.colors.muted}
          style={{ flex: 1, paddingVertical: multiline ? 12 : 13, color: theme.colors.text, fontSize: 15, minHeight: multiline ? 90 : undefined, textAlignVertical: multiline ? 'top' : 'center' }}
        />
      </View>
    </View>
  );
}

export function Avatar({ name, size = 44, color }: { name?: string | null; size?: number; color?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color ?? theme.colors.green, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.36 }}>{initials(name)}</Text>
    </View>
  );
}

export function ProgressBar({ value, max, color = theme.colors.green, height = 8 }: { value: number; max: number; color?: string; height?: number }) {
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: theme.colors.mintDeep, overflow: 'hidden' }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: theme.colors.hairline }} />;
}

export function FadeIn({ children, delay = 0, distance = 14, style }: { children: React.ReactNode; delay?: number; distance?: number; style?: ViewStyle }) {
  const anim = useRef(new Animated.Value(motionFlags.reduce ? 1 : 0)).current;
  useEffect(() => {
    if (motionFlags.reduce) return;
    Animated.timing(anim, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={[{
      opacity: anim,
      transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }]
    }, style]}>
      {children}
    </Animated.View>
  );
}

export function CountUp({ value, format = (n: number) => String(Math.round(n)), duration = 900, style }: { value: number; format?: (n: number) => string; duration?: number; style?: any }) {
  const [display, setDisplay] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const from = prev.current;
    prev.current = value;
    const start = Date.now();
    let raf: any;
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (value - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <Text style={style}>{format(display)}</Text>;
}

export function Pulse({ children, color = theme.colors.green, size = 10 }: { children?: React.ReactNode; color?: string; size?: number }) {
  const anim = useRef(new Animated.Value(motionFlags.reduce ? 1 : 0.4)).current;
  useEffect(() => {
    if (motionFlags.reduce) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0.4, duration: 900, useNativeDriver: true })
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return <Animated.View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0.4, 1], outputRange: [0.8, 1.5] }) }] }}>{children}</Animated.View>;
}

export function Logo({ width = 180, style }: { width?: number; style?: ImageStyle }) {
  return <Image source={require('../assets/images/logo.png')} resizeMode="contain" style={[{ width, height: width * (941 / 1672) }, style]} />;
}

// Presentation wrapper: shows the untouched logo asset inside a clean,
// lightly tinted card so it reads as a brand mark rather than a banner.
export function LogoBadge({ width = 190 }: { width?: number }) {
  return (
    <View style={{
      backgroundColor: theme.colors.mint, borderRadius: 22, paddingVertical: 18, paddingHorizontal: 26,
      alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: theme.colors.mintDeep,
      ...theme.shadow
    }}>
      <Logo width={width} />
    </View>
  );
}

export function Loading() { return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}><ActivityIndicator color={theme.colors.green} size="large" /></View>; }

export function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7 }}>
      <Text style={{ color: theme.colors.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: theme.colors.text, fontWeight: '600', fontSize: 13, flexShrink: 1, textAlign: 'right' }}>{value ?? '—'}</Text>
    </View>
  );
}
