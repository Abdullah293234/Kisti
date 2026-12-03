import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getCase } from '@/lib/data';
import { theme, statusTone, formatDateTime } from '@/lib/theme';
import { ScrollScreen, Card, Button, Badge } from '@/components/UI';

export default function CaseOutcome() {
  const { id, decision, title } = useLocalSearchParams<{ id: string; decision?: string; title?: string }>();
  const [item, setItem] = useState<any>(null);

  const load = useCallback(async () => { setItem(await getCase(id)); }, [id]);
  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const status = decision ?? item?.status ?? 'submitted';
  const tone = statusTone(status);
  const approved = status === 'approved';

  const nextSteps: Record<string, string[]> = {
    approved: ['The borrower is notified in the app', 'Revised instalment schedule is drafted', 'Field officer confirms the new plan on the next visit'],
    info_requested: ['The borrower receives a notification listing required documents', 'The case reopens automatically once documents are shared', 'You can follow progress in the activity timeline'],
    rejected: ['The borrower is notified with your decision note', 'They may submit a fresh request with new evidence', 'The case is closed and archived']
  };

  return (
    <ScrollScreen contentStyle={{ justifyContent: 'center' }}>
      <View style={{ alignItems: 'center', gap: 14, marginBottom: 8 }}>
        <View style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: tone.fg + '33' }}>
          <Ionicons name={approved ? 'checkmark' : status === 'rejected' ? 'close' : 'document-text-outline'} size={44} color={tone.fg} />
        </View>
        <Text style={{ fontSize: 24, fontWeight: '900', color: theme.colors.forest }}>{tone.label}</Text>
        <Text style={{ color: theme.colors.muted, fontSize: 14, textAlign: 'center' }}>{title ?? item?.case_number}</Text>
      </View>

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>What happens next</Text>
        {(nextSteps[status] ?? nextSteps.submitted).map((s, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
              <Text style={{ color: theme.colors.green, fontSize: 11, fontWeight: '900' }}>{i + 1}</Text>
            </View>
            <Text style={{ flex: 1, color: theme.colors.text, fontSize: 13, lineHeight: 19 }}>{s}</Text>
          </View>
        ))}
      </Card>

      {item?.decision_note && (
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 14 }}>Decision note</Text>
            <Badge status={item.status} />
          </View>
          <Text style={{ color: theme.colors.muted, fontSize: 13 }}>{item.decision_note}</Text>
          {!!item.decided_at && <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{formatDateTime(item.decided_at)}</Text>}
        </Card>
      )}

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title="View case" variant="secondary" onPress={() => router.replace({ pathname: '/case/[id]', params: { id } })} /></View>
        <View style={{ flex: 1 }}><Button title="Case queue" onPress={() => router.replace('/cases')} /></View>
      </View>
    </ScrollScreen>
  );
}
