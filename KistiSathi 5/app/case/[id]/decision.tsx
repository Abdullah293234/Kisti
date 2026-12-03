import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { getCase } from '@/lib/data';
import { theme } from '@/lib/theme';
import { ScrollScreen, Header, Card, Field, Button, Badge } from '@/components/UI';
import { useToast } from '@/components/Toast';

const OPTIONS: Record<string, { title: string; status: string; icon: keyof typeof Ionicons.glyphMap; color: string; hint: string }> = {
  approve: { title: 'Approve restructuring', status: 'approved', icon: 'checkmark-circle-outline', color: theme.colors.green, hint: 'The borrower will be offered revised instalments. Add a note describing the new terms.' },
  info: { title: 'Request more information', status: 'info_requested', icon: 'document-attach-outline', color: theme.colors.orange, hint: 'The case stays open until the borrower responds with documents or clarification.' },
  reject: { title: 'Reject request', status: 'rejected', icon: 'close-circle-outline', color: theme.colors.danger, hint: 'The hardship request will be closed. State the reason clearly for the record.' }
};

export default function CaseDecision() {
  const { id, decision } = useLocalSearchParams<{ id: string; decision: string }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const opt = OPTIONS[decision ?? ''] ?? OPTIONS.approve;
  const [item, setItem] = useState<any>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => { setItem(await getCase(id)); }, [id]);
  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const submit = async () => {
    if (!note.trim()) { toast('Please add a decision note for the record', { tone: 'error' }); return; }
    setBusy(true);
    await supabase.from('hardship_cases').update({
      status: opt.status, decision_note: note.trim(), decided_at: new Date().toISOString()
    }).eq('id', id);
    await supabase.from('case_activity_logs').insert({
      case_id: id, action: `Decision: ${opt.title}`, note: note.trim(), created_at: new Date().toISOString()
    });
    setBusy(false);
    toast(`Case ${opt.status === 'info_requested' ? 'sent back for information' : opt.status}`, { tone: 'success' });
    router.replace({ pathname: '/case/[id]/outcome', params: { id, decision: opt.status, title: opt.title } });
  };

  return (
    <ScrollScreen>
      <Header title="Review decision" subtitle={item?.case_number} />
      <Card style={{ borderColor: opt.color + '55', backgroundColor: opt.color + '0A' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: opt.color + '1A', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={opt.icon} size={24} color={opt.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: opt.color, fontSize: 17 }}>{opt.title}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{opt.hint}</Text>
          </View>
        </View>
        {item && <Badge status={item.status} />}
      </Card>

      <Field
        label="Decision note (required)"
        value={note}
        onChangeText={setNote}
        multiline
        placeholder="Explain the decision — terms, amounts or requested documents…"
      />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title="Cancel" variant="outline" onPress={() => router.back()} disabled={busy} /></View>
        <View style={{ flex: 2 }}><Button title={busy ? 'Saving…' : 'Confirm decision'} onPress={submit} loading={busy} /></View>
      </View>
    </ScrollScreen>
  );
}
