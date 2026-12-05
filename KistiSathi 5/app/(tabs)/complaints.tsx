import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { theme, formatDate } from '@/lib/theme';
import { ScrollScreen, Heading, Card, Field, Button, ListRow, Badge, EmptyState, Chip } from '@/components/UI';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

const CATEGORIES = [
  { key: 'Incorrect installment record', bn: 'কিস্তির ভুল রেকর্ড' },
  { key: 'Payment not reflected', bn: 'পেমেন্ট দেখাচ্ছে না' },
  { key: 'Unexpected charges', bn: 'অপ্রত্যাশিত চার্জ' },
  { key: 'Staff behaviour', bn: 'কর্মচারীর আচরণ' },
  { key: 'Personal information correction', bn: 'ব্যক্তিগত তথ্য সংশোধন' },
  { key: 'Loan information issue', bn: 'ঋণ তথ্য সমস্যা' },
  { key: 'Other', bn: 'অন্যান্য' }
];

export default function Complaints() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Payment');
  const [rows, setRows] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from('complaints').select('*').order('created_at', { ascending: false });
    setRows(data ?? []);
  }, []);
  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const submit = async () => {
    if (!subject.trim() || !body.trim()) { toast(t('Please add a subject and details'), { tone: 'error' }); return; }
    setBusy(true);
    await supabase.from('complaints').insert({
      submitted_by: profile?.id, subject: `[${category}] ${subject.trim()}`, description: body.trim(), status: 'received', created_at: new Date().toISOString()
    });
    setBusy(false); setSubject(''); setBody(''); setShowForm(false);
    toast(t('Complaint submitted — we will get back to you'), { tone: 'success' });
    await load();
  };

  return (
    <ScrollScreen>
      <Heading title={t('Complaints & Support')} subtitle={t('Raise a concern or get help using KistiSathi.')} />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {([
          ['help-buoy-outline', 'Help centre', '/help', theme.colors.green],
          ['document-text-outline', 'Policy guide', '/policy', theme.colors.info],
          ['notifications-outline', 'Alerts', '/notifications', theme.colors.orange]
        ] as const).map(([icon, label, path, tint]) => (
          <View key={label} style={{ flex: 1 }}>
            <Pressable onPress={() => router.push(path as any)} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
              <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 16 }}>
                <Ionicons name={icon} size={24} color={tint} />
                <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{t(label)}</Text>
              </Card>
            </Pressable>
          </View>
        ))}
      </View>

      <Button title={showForm ? t('Close form') : t('＋ Lodge a complaint')} variant={showForm ? 'secondary' : 'primary'} icon={showForm ? 'close' : 'chatbubble-ellipses-outline'} onPress={() => setShowForm(s => !s)} />

      {showForm && (
        <Card>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 16 }}>{t('New complaint')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORIES.map(c => <Chip key={c.key} label={lang === 'bn' ? c.bn : c.key} active={category === c.key} onPress={() => setCategory(c.key)} />)}
          </View>
          <Field label={t('Subject')} value={subject} onChangeText={setSubject} placeholder={t('Short summary')} icon="create-outline" />
          <Field label={t('Details')} value={body} onChangeText={setBody} multiline placeholder={t('What happened? Include dates and amounts if relevant…')} />
          <Button title={busy ? t('Submitting…') : t('Submit complaint')} onPress={submit} loading={busy} icon="send-outline" />
        </Card>
      )}

      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('My complaints')}</Text>
      {rows.length === 0 ? (
        <Card padded={false}><EmptyState icon="chatbubble-ellipses-outline" title={t('No complaints')} subtitle={t('Any issue you raise will be tracked here.')} /></Card>
      ) : rows.map(r => (
        <ListRow
          key={r.id}
          icon="chatbubble-ellipses-outline"
          iconBg={r.status === 'resolved' ? theme.colors.mint : theme.colors.orangeSoft}
          title={r.subject}
          subtitle={`${r.description ?? ''}\n${formatDate(r.created_at)}`}
          right={<Badge status={r.status} />}
          onPress={() => toast(`${r.subject} — ${t('status')}: ${r.status}`, { tone: 'info' })}
        />
      ))}
    </ScrollScreen>
  );
}
