import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { theme, formatDate } from '@/lib/theme';
import { ScrollScreen, Heading, Card, Field, Button, ListRow, Badge, EmptyState, Chip } from '@/components/UI';
import { useToast } from '@/components/Toast';

export default function Complaints() {
  const { profile } = useAuth();
  const { toast } = useToast();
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
    if (!subject.trim() || !body.trim()) { toast('Please add a subject and details', { tone: 'error' }); return; }
    setBusy(true);
    await supabase.from('complaints').insert({
      submitted_by: profile?.id, subject: `[${category}] ${subject.trim()}`, description: body.trim(), status: 'received', created_at: new Date().toISOString()
    });
    setBusy(false); setSubject(''); setBody(''); setShowForm(false);
    toast('Complaint submitted — we will get back to you', { tone: 'success' });
    await load();
  };

  const categories = ['Payment', 'App issue', 'Service', 'Other'];

  return (
    <ScrollScreen>
      <Heading title="Complaints & Support" subtitle="Raise a concern or get help using KistiSathi." />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Pressable onPress={() => router.push('/help')} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
            <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 16 }}>
              <Ionicons name="help-buoy-outline" size={24} color={theme.colors.green} />
              <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>Help centre</Text>
            </Card>
          </Pressable>
        </View>
        <View style={{ flex: 1 }}>
          <Pressable onPress={() => router.push('/policy')} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
            <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 16 }}>
              <Ionicons name="document-text-outline" size={24} color={theme.colors.info} />
              <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>Policy guide</Text>
            </Card>
          </Pressable>
        </View>
        <View style={{ flex: 1 }}>
          <Pressable onPress={() => router.push('/notifications')} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
            <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 16 }}>
              <Ionicons name="notifications-outline" size={24} color={theme.colors.orange} />
              <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>Alerts</Text>
            </Card>
          </Pressable>
        </View>
      </View>

      <Button title={showForm ? 'Close form' : '＋ Lodge a complaint'} variant={showForm ? 'secondary' : 'primary'} icon={showForm ? 'close' : 'chatbubble-ellipses-outline'} onPress={() => setShowForm(s => !s)} />

      {showForm && (
        <Card>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 16 }}>New complaint</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {categories.map(c => <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />)}
          </View>
          <Field label="Subject" value={subject} onChangeText={setSubject} placeholder="Short summary" icon="create-outline" />
          <Field label="Details" value={body} onChangeText={setBody} multiline placeholder="What happened? Include dates and amounts if relevant…" />
          <Button title={busy ? 'Submitting…' : 'Submit complaint'} onPress={submit} loading={busy} icon="send-outline" />
        </Card>
      )}

      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>My complaints</Text>
      {rows.length === 0 ? (
        <Card padded={false}><EmptyState icon="chatbubble-ellipses-outline" title="No complaints" subtitle="Any issue you raise will be tracked here." /></Card>
      ) : rows.map(r => (
        <ListRow
          key={r.id}
          icon="chatbubble-ellipses-outline"
          iconBg={r.status === 'resolved' ? theme.colors.mint : theme.colors.orangeSoft}
          title={r.subject}
          subtitle={`${r.description ?? ''}\n${formatDate(r.created_at)}`}
          right={<Badge status={r.status} />}
          onPress={() => toast(`${r.subject} — status: ${r.status}`, { tone: 'info' })}
        />
      ))}
    </ScrollScreen>
  );
}
