import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Animated, Easing, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '@/lib/supabase';
import { theme, formatDate } from '@/lib/theme';
import { ScrollScreen, Heading, Card, Button, ListRow, Badge, EmptyState } from '@/components/UI';
import { useToast } from '@/components/Toast';

export default function Voice() {
  const { toast } = useToast();
  const [file, setFile] = useState<any>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [transcripts, setTranscripts] = useState<any[]>([]);
  const pulse = useRef(new Animated.Value(1)).current;
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from('transcripts').select('*').order('created_at', { ascending: false });
    setTranscripts(data ?? []);
  }, []);
  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  useEffect(() => {
    if (recording) {
      Animated.loop(Animated.sequence([
        Animated.timing(pulse, { toValue: 1.25, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
      ])).start();
      timer.current = setInterval(() => setSeconds(s => s + 1), 1000);
    } else {
      pulse.setValue(1);
      if (timer.current) clearInterval(timer.current);
    }
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [recording]);

  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: ['audio/*'], copyToCacheDirectory: true });
    if (!result.canceled) { setFile(result.assets[0]); toast(`Selected ${result.assets[0].name}`, { tone: 'info' }); }
  };

  const submitForTranscription = async () => {
    if (!file) { toast('Choose an audio file first', { tone: 'error' }); return; }
    const { data } = await supabase.from('transcripts').insert({
      borrower_id: 'borrower-02', case_id: null, status: 'pending_review',
      audio_name: file.name, duration: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
      language: 'Bangla', transcript: null, created_at: new Date().toISOString()
    });
    setFile(null); setSeconds(0);
    toast('Audio queued for Bangla transcription', { tone: 'success' });
    void load();
    const id = data?.[0]?.id;
    if (id) router.push({ pathname: '/transcript', params: { id } });
  };

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <ScrollScreen>
      <Heading title="Bangla Voice AI" subtitle="Record or upload a field note — transcribed to Bangla text for review." />

      <Card style={{ alignItems: 'center', gap: 14, paddingVertical: 24 }}>
        <Animated.View style={{ transform: [{ scale: recording ? pulse : 1 }] }}>
          <Pressable onPress={() => setRecording(r => !r)} style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: recording ? theme.colors.danger : theme.colors.green, alignItems: 'center', justifyContent: 'center', ...theme.shadow }}>
            <Ionicons name={recording ? 'stop' : 'mic'} size={36} color="#fff" />
          </Pressable>
        </Animated.View>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 16 }}>{recording ? 'Recording…' : 'Tap to record'}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 13 }}>{recording ? fmt(seconds) : 'Capture a borrower interview in Bangla'}</Text>
        {recording && (
          <View style={{ flexDirection: 'row', gap: 4, alignItems: 'flex-end', height: 26 }}>
            {[0.5, 0.9, 0.4, 1, 0.7, 0.6, 0.9, 0.5, 0.8, 0.4, 0.7, 0.6].map((h, i) => (
              <View key={i} style={{ width: 4, height: 26 * h, borderRadius: 2, backgroundColor: theme.colors.green }} />
            ))}
          </View>
        )}
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title="Upload audio" variant="secondary" icon="cloud-upload-outline" onPress={pick} /></View>
        <View style={{ flex: 1 }}><Button title="Transcribe" variant="primary" icon="sparkles-outline" onPress={submitForTranscription} disabled={!file && !recording} /></View>
      </View>
      {file && <Text style={{ color: theme.colors.muted, fontSize: 12, textAlign: 'center' }}>{file.name} · {Math.round((file.size ?? 0) / 1024)} KB</Text>}

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Recent transcripts</Text>
        {transcripts.length === 0 ? <Text style={{ color: theme.colors.muted, fontSize: 13 }}>No recordings yet.</Text> :
          transcripts.map(t => (
            <ListRow
              key={t.id}
              icon="document-text-outline"
              iconBg={t.status === 'approved' ? theme.colors.mint : theme.colors.warningSoft}
              title={t.audio_name ?? 'Field recording'}
              subtitle={`${t.language ?? 'Bangla'} · ${t.duration ?? '—'} · ${formatDate(t.created_at)}`}
              right={<Badge status={t.status === 'pending_review' ? 'under_review' : t.status} />}
              onPress={() => router.push({ pathname: '/transcript', params: { id: t.id } })}
            />
          ))}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="shield-checkmark-outline" size={20} color={theme.colors.green} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>Always take the borrower's consent before recording. Recordings are stored privately and reviewed before attaching to a case.</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
