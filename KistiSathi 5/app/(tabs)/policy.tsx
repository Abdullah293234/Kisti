import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/lib/theme';
import { ScrollScreen, Heading, Card } from '@/components/UI';

const SECTIONS = [
  {
    icon: 'cash-outline' as const,
    title: 'Instalment payments',
    body: 'Instalments are due monthly on the date shown in your loan details. Payments can be made via bKash, Nagad or cash through authorised field officers. Always collect and verify your receipt.'
  },
  {
    icon: 'heart-outline' as const,
    title: 'Hardship support',
    body: 'Borrowers facing temporary income disruption (illness, disaster, job loss) may apply for restructuring. Approved cases may receive reduced instalments, a payment holiday, or an extended tenure — decided case by case.'
  },
  {
    icon: 'shield-checkmark-outline' as const,
    title: 'Data & privacy',
    body: 'Voice recordings and documents are stored privately and shared only with authorised branch staff. Recording always requires the borrower\u2019s consent.'
  },
  {
    icon: 'warning-outline' as const,
    title: 'Consequences of default',
    body: 'Repeated missed instalments may pause eligibility for new loans and hardship support. Contact your branch early if you anticipate difficulty — early requests are viewed more favourably.'
  }
];

export default function Policy() {
  return (
    <ScrollScreen>
      <Heading title="Policy Guide" subtitle="KistiSathi microfinance policies · v1.2 (demo)" />
      {SECTIONS.map(s => (
        <Card key={s.title}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={s.icon} size={19} color={theme.colors.green} />
            </View>
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{s.title}</Text>
              <Text style={{ color: theme.colors.muted, fontSize: 13, lineHeight: 20 }}>{s.body}</Text>
            </View>
          </View>
        </Card>
      ))}
      <Card>
        <Text style={{ color: theme.colors.muted, fontSize: 12, textAlign: 'center' }}>This guide is illustrative demo content. Always refer to your organisation's official policy documents.</Text>
      </Card>
    </ScrollScreen>
  );
}
