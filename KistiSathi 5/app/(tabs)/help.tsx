import React from 'react';
import { View, Text, Linking, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/lib/theme';
import { ScrollScreen, Heading, Card, Button, ListRow } from '@/components/UI';
import { useToast } from '@/components/Toast';

const FAQS = [
  { q: 'How do I pay my instalment?', a: 'Pay through bKash, Nagad or cash via your field officer. Marked payments appear in your passbook within 24 hours.' },
  { q: 'What is a hardship case?', a: 'If income is disrupted (illness, disaster, job loss), submit a hardship request. The branch reviews it and may restructure your instalments.' },
  { q: 'How long does a case review take?', a: 'Most reviews complete within 3–5 working days. You can track status under My Cases.' },
  { q: 'My receipt is missing', a: 'Lodge a complaint under Complaints & Support with the payment date and amount — we will reissue it.' }
];

export default function Help() {
  const { toast } = useToast();
  const callSupport = () => {
    const url = Platform.OS === 'web' ? null : 'tel:09678000000';
    if (url) Linking.openURL(url).catch(() => toast('Calling is not available in this demo', { tone: 'info' }));
    else toast('Helpline: 09678-000000 (demo)', { tone: 'info' });
  };

  return (
    <ScrollScreen>
      <Heading title="Help & Support" subtitle="Answers, contacts and quick links." />

      <Card style={{ backgroundColor: theme.colors.forest, borderColor: theme.colors.forest, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 50, height: 50, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="headset-outline" size={26} color={theme.colors.yellow} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Need a hand?</Text>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12 }}>Our support team is available Sat–Thu, 9am–6pm.</Text>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title="Call support" variant="secondary" icon="call-outline" onPress={callSupport} /></View>
        <View style={{ flex: 1 }}><Button title="Lodge complaint" variant="outline" icon="chatbubble-ellipses-outline" onPress={() => router.push('/complaints')} /></View>
      </View>

      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Frequently asked</Text>
      {FAQS.map(f => (
        <Card key={f.q}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <Ionicons name="help-circle-outline" size={18} color={theme.colors.green} style={{ marginTop: 2 }} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 14 }}>{f.q}</Text>
              <Text style={{ color: theme.colors.muted, fontSize: 13, lineHeight: 19 }}>{f.a}</Text>
            </View>
          </View>
        </Card>
      ))}

      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Quick links</Text>
      <ListRow icon="document-text-outline" title="Policy guide" subtitle="Repayment and hardship policies" onPress={() => router.push('/policy')} />
      <ListRow icon="person-outline" title="My profile" subtitle="Account and role details" onPress={() => router.push('/profile')} />
    </ScrollScreen>
  );
}
