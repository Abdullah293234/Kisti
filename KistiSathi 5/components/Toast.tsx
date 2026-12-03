import React, { createContext, useContext, useRef, useState, useCallback } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/lib/theme';

type ToastItem = { id: number; message: string; icon?: keyof typeof Ionicons.glyphMap; tone?: 'success' | 'error' | 'info' };
type ToastCtx = { toast: (message: string, opts?: Omit<ToastItem, 'id' | 'message'>) => void };

const Ctx = createContext<ToastCtx>({ toast: () => {} });
export const useToast = () => useContext(Ctx);

const tones = {
  success: { bg: theme.colors.forest, icon: 'checkmark-circle' as const },
  error: { bg: theme.colors.danger, icon: 'alert-circle' as const },
  info: { bg: theme.colors.green2, icon: 'information-circle' as const }
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);
  const toast = useCallback((message: string, opts?: Omit<ToastItem, 'id' | 'message'>) => {
    const id = ++idRef.current;
    setItems(prev => [...prev.slice(-2), { id, message, ...opts }]);
    setTimeout(() => setItems(prev => prev.filter(t => t.id !== id)), 2800);
  }, []);
  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <View style={styles.wrap} pointerEvents="none">
        {items.map(t => <ToastCard key={t.id} item={t} />)}
      </View>
    </Ctx.Provider>
  );
}

function ToastCard({ item }: { item: ToastItem }) {
  const tone = tones[item.tone ?? 'success'];
  const anim = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, tension: 80, friction: 12 }).start();
  }, []);
  return (
    <Animated.View style={[styles.card, { backgroundColor: tone.bg, opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }, { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }] }]}>
      <Ionicons name={item.icon ?? tone.icon} size={18} color="#fff" />
      <Text style={styles.text}>{item.message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 56, left: 18, right: 18, gap: 8, zIndex: 999 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, ...theme.shadow },
  text: { color: '#fff', fontWeight: '600', fontSize: 13, flex: 1 }
});
