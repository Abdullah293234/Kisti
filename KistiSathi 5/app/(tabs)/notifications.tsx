import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { theme, formatDateTime } from '@/lib/theme';
import { ScrollScreen, Heading, Card, Button, EmptyState, Divider } from '@/components/UI';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  payment: 'cash-outline', case: 'folder-open-outline', welcome: 'sparkles-outline', due: 'calendar-outline'
};

export default function Notifications() {
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const [rows, setRows] = useState<any[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase.from('notifications').select('*').order('created_at', { ascending: false });
    setRows(data ?? []);
  }, []);
  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const title = (n: any) => (lang === 'bn' && n.title_bn ? n.title_bn : n.title);
  const body = (n: any) => (lang === 'bn' && n.body_bn ? n.body_bn : n.body);

  const markAll = async () => {
    for (const n of rows.filter(r => !r.read_at)) {
      await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', n.id);
    }
    toast(t('All notifications marked as read'));
    await load();
  };

  const actionFor = (n: any): { label: string; route: string } | null => {
    const hay = (n.title + ' ' + n.body).toLowerCase();
    if (hay.includes('instalment') || hay.includes('payment') || hay.includes('due')) return { label: t('Pay now'), route: '/pay' };
    if (hay.includes('case') || hay.includes('hardship')) return { label: t('View case'), route: '/cases' };
    if (hay.includes('complaint') || hay.includes('support')) return { label: t('Get help'), route: '/complaints' };
    return null;
  };

  const markOne = async (n: any) => {
    if (!n.read_at) await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', n.id);
    toast(title(n), { tone: 'info' });
    await load();
  };

  const unread = rows.filter(r => !r.read_at).length;

  return (
    <ScrollScreen>
      <Heading
        title={t('Notifications')}
        subtitle={unread ? `${unread} ${t('unread')}` : t('You are all caught up')}
        action={unread > 0 ? <Button small title={t('Mark all read')} variant="secondary" onPress={markAll} /> : undefined}
      />
      {rows.length === 0 ? (
        <Card padded={false}><EmptyState icon="notifications-off-outline" title={t('No notifications')} subtitle={t('Payment receipts and case updates will appear here.')} /></Card>
      ) : (
        <Card padded={false} style={{ paddingVertical: 4 }}>
          {rows.map((n, i) => {
            const key = Object.keys(ICONS).find(k => n.title.toLowerCase().includes(k)) ?? 'welcome';
            return (
              <View key={n.id}>
                {i > 0 && <Divider />}
                <Pressable onPress={() => void markOne(n)} style={({ pressed }) => ({ flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 13, opacity: pressed ? 0.75 : 1, backgroundColor: n.read_at ? 'transparent' : theme.colors.mint + '55' })}>
                  <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: n.read_at ? '#EEF1EF' : theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={ICONS[key]} size={18} color={n.read_at ? theme.colors.muted : theme.colors.green} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ fontWeight: n.read_at ? '600' : '800', color: theme.colors.text, fontSize: 14, flex: 1 }}>{title(n)}</Text>
                      {!n.read_at && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.green }} />}
                    </View>
                    <Text style={{ color: theme.colors.muted, fontSize: 12, lineHeight: 17 }}>{body(n)}</Text>
                    <Text style={{ color: theme.colors.muted, fontSize: 10, marginTop: 2 }}>{formatDateTime(n.created_at)}</Text>
                    {!n.read_at && actionFor(n) && (
                      <Pressable
                        onPress={() => { void markOne(n); router.push(actionFor(n)!.route as any); }}
                        style={({ pressed }) => ({ alignSelf: 'flex-start', marginTop: 6, backgroundColor: theme.colors.green, borderRadius: theme.radius.pill, paddingHorizontal: 14, paddingVertical: 6, opacity: pressed ? 0.8 : 1 })}>
                        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>{actionFor(n)!.label}</Text>
                      </Pressable>
                    )}
                  </View>
                </Pressable>
              </View>
            );
          })}
        </Card>
      )}
    </ScrollScreen>
  );
}
