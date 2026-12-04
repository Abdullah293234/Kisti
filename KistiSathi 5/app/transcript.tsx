import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { theme, formatDate } from '@/lib/theme';
import { getTranscript } from '@/lib/data';
import { ScrollScreen, Header, Card, Button, Badge, Field, EmptyState } from '@/components/UI';
import { useToast } from '@/components/Toast';

const SAMPLE_BN = 'ভাই, এইবার বন্যার কারণে ফসলের বড় ক্ষতি হয়েছে। আগের চেয়ে আয় অনেক কমে গেছে। কিছুদিন কিস্তি কমিয়ে দিলেই ভালো হয়। আমি চেষ্টা করব, পরের মাসে সব ঠিক হয়ে গেলে বাকি টাকা পরিশোধ করে দেব।';

export default function TranscriptReview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { toast } = useToast();
  const [item, setItem] = useState<any>(null);
  const [edit, setEdit] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const t = await getTranscript(id);
    setItem(t);
    setEdit(t?.transcript ?? '');
  }, [id]);
  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const runDemoTranscription = async () => {
    setBusy(true);
    await supabase.from('transcripts').update({ transcript: SAMPLE_BN, status: 'pending_review' }).eq('id', id);
    setBusy(false);
    toast('Demo transcription generated — review the Bangla text', { tone: 'success' });
    await load();
  };

  const approve = async () => {
    setBusy(true);
    await supabase.from('transcripts').update({ transcript: edit || item?.transcript, status: 'approved' }).eq('id', id);
    setBusy(false);
    toast('Transcript approved and ready to attach to a case', { tone: 'success' });
    router.back();
  };

  const flag = async () => {
    setBusy(true);
    await supabase.from('transcripts').update({ status: 'rejected' }).eq('id', id);
    setBusy(false);
    toast('Flagged for re-recording', { tone: 'info' });
    router.back();
  };

  const createCaseFromTranscript = async () => {
    if (!item?.borrower_id) { toast('No borrower linked to this recording', { tone: 'error' }); return; }
    setBusy(true);
    const caseNumber = `KS-HC-${1000 + Math.floor(Math.random() * 900)}`;
    const { data: inserted } = await supabase.from('hardship_cases').insert({
      case_number: caseNumber, borrower_id: item.borrower_id, created_by: 'demo-field',
      branch_id: 'branch-01', status: 'submitted',
      reason: 'Field report (voice note)',
      description: `Auto-drafted from transcript ${item.id}.\n\n${(edit || item.transcript || '').slice(0, 500)}`,
      created_at: new Date().toISOString()
    });
    const cid = inserted?.[0]?.id;
    if (cid) {
      await supabase.from('case_activity_logs').insert({
        case_id: cid, action: 'Case submitted', note: `Case ${caseNumber} created from approved voice transcript.`, created_at: new Date().toISOString()
      });
      await supabase.from('transcripts').update({ case_id: cid, status: 'approved' }).eq('id', id);
    }
    setBusy(false);
    toast(`Case ${caseNumber} created from transcript`, { tone: 'success' });
    router.push({ pathname: '/case/[id]', params: { id: cid } });
  };

  return (
    <ScrollScreen>
      <Header title="Transcript review" subtitle="Check the Bangla transcription before using it." />
      {!item ? <Card><EmptyState title="Loading…" /></Card> : (
        <View style={{ flex: 1 }}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="mic-outline" size={20} color={theme.colors.green} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: theme.colors.text }}>{item.audio_name ?? 'Field recording'}</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{item.language ?? 'Bangla'} · {item.duration ?? '—'} · {formatDate(item.created_at)}</Text>
              </View>
              <Badge status={item.status === 'pending_review' ? 'under_review' : item.status} />
            </View>
          </Card>

          {item.transcript ? (
            <Card>
              <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Bangla transcript</Text>
              <Field label="Transcript (editable)" value={edit} onChangeText={setEdit} multiline />
            </Card>
          ) : (
            <Card>
              <EmptyState icon="hourglass-outline" title="Transcription pending" subtitle="The speech provider is not connected in demo mode. Generate a sample transcript to preview the review flow." />
              <Button title="Generate demo transcript" variant="secondary" icon="sparkles-outline" onPress={runDemoTranscription} loading={busy} />
            </Card>
          )}

          {item.transcript && item.status === 'approved' && (
            <Button title="Create case from transcript" variant="secondary" icon="folder-open-outline" onPress={createCaseFromTranscript} loading={busy} />
          )}
          {item.transcript && item.status !== 'approved' && (
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Button title="Approve" icon="checkmark" onPress={approve} loading={busy} /></View>
              <View style={{ flex: 1 }}><Button title="Flag" variant="outline" icon="flag-outline" onPress={flag} disabled={busy} /></View>
            </View>
          )}
        </View>
      )}
    </ScrollScreen>
  );
}
