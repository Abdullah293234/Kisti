import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { theme } from '@/lib/theme';
import { Logo } from '@/components/UI';

export default function Splash() {
  const { session } = useAuth();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 60, friction: 9, useNativeDriver: true })
    ]).start();
    const t = setTimeout(() => router.replace(session ? '/(tabs)' : '/(auth)/role'), 1900);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.logoWrap, { opacity: fade, transform: [{ scale }] }]}>
        <View style={styles.logoCard}>
          <Logo width={150} />
        </View>
        <Text style={styles.tagline}>কিস্তি সহায়তা · Instalment Companion</Text>
      </Animated.View>
      <View style={styles.bottom}>
        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
        <Text style={styles.hint}>Loading your workspace…</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.forest, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { alignItems: 'center', gap: 18 },
  logoCard: {
    backgroundColor: '#fff',
    borderRadius: 28,
    paddingHorizontal: 28,
    paddingVertical: 26,
    ...theme.shadow
  },
  tagline: { color: theme.colors.mint, fontSize: 14, fontWeight: '600' },
  bottom: { position: 'absolute', bottom: 56, alignItems: 'center', gap: 12 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' },
  dotActive: { backgroundColor: theme.colors.yellow, width: 22 },
  hint: { color: 'rgba(255,255,255,0.65)', fontSize: 12 }
});
