import React from 'react';
import { View, Text, Linking, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/lib/theme';
import { ScrollScreen, Heading, Card, Button, ListRow } from '@/components/UI';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

const FAQS = [
  { q: 'How do I pay my instalment?', q_bn: 'কিস্তি কীভাবে পরিশোধ করব?', a: 'Pay through bKash, Nagad or cash via your field officer. Marked payments appear in your passbook within 24 hours.', a_bn: 'বিকাশ, নগদ বা ফিল্ড অফিসারের মাধ্যমে নগদে পরিশোধ করুন। রেকর্ডকৃত পেমেন্ট ২৪ ঘণ্টার মধ্যে পাসবুকে দেখা যায়।' },
  { q: 'What is a hardship case?', q_bn: 'কষ্টের কেস কী?', a: 'If income is disrupted (illness, disaster, job loss), submit a hardship request. The branch reviews it and may restructure your instalments.', a_bn: 'আয় ব্যাহত হলে (অসুস্থতা, দুর্যোগ, চাকরি হারানো) কষ্টের অনুরোধ জমা দিন। শাখা পর্যালোচনা করে কিস্তি পুনর্বিন্যাস করতে পারে।' },
  { q: 'How long does a case review take?', q_bn: 'কেস পর্যালোচনায় কতদিন লাগে?', a: 'Most reviews complete within 3–5 working days. You can track status under My Cases.', a_bn: 'বেশিরভাগ পর্যালোচনা ৩-৫ কার্যদিবসে শেষ হয়। আমার কেস থেকে স্ট্যাটাস দেখুন।' },
  { q: 'My receipt is missing', q_bn: 'আমার রসিদ পাওয়া যায়নি', a: 'Lodge a complaint under Complaints & Support with the payment date and amount — we will reissue it.', a_bn: 'অভিযোগ ও সহায়তায় পেমেন্টের তারিখ ও পরিমাণসহ অভিযোগ করুন — আমরা রসিদ পুনরায় দেব।' }
];

export default function Help() {
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const bn = lang === 'bn';
  const callSupport = () => {
    const url = Platform.OS === 'web' ? null : 'tel:09678000000';
    if (url) Linking.openURL(url).catch(() => toast(t('Calling is not available in this demo'), { tone: 'info' }));
    else toast(t('Helpline: 09678-000000 (demo)'), { tone: 'info' });
  };

  return (
    <ScrollScreen>
      <Heading title={t('Help & Support')} subtitle={t('Answers, contacts and quick links.')} />

      <Card style={{ backgroundColor: theme.colors.forest, borderColor: theme.colors.forest, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 50, height: 50, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="headset-outline" size={26} color={theme.colors.yellow} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>{t('Need a hand?')}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12 }}>{t('Our support team is available Sat–Thu, 9am–6pm.')}</Text>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title={t('Call support')} variant="secondary" icon="call-outline" onPress={callSupport} /></View>
        <View style={{ flex: 1 }}><Button title={t('Lodge complaint')} variant="outline" icon="chatbubble-ellipses-outline" onPress={() => router.push('/complaints')} /></View>
      </View>

      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Frequently asked')}</Text>
      {FAQS.map(f => (
        <Card key={f.q}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <Ionicons name="help-circle-outline" size={18} color={theme.colors.green} style={{ marginTop: 2 }} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 14 }}>{bn ? f.q_bn : f.q}</Text>
              <Text style={{ color: theme.colors.muted, fontSize: 13, lineHeight: 19 }}>{bn ? f.a_bn : f.a}</Text>
            </View>
          </View>
        </Card>
      ))}

      <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Quick links')}</Text>
      <ListRow icon="document-text-outline" title={t('Policy guide')} subtitle={t('Repayment and hardship policies')} onPress={() => router.push('/policy')} />
      <ListRow icon="person-outline" title={t('My profile')} subtitle={t('Account and role details')} onPress={() => router.push('/profile')} />
    </ScrollScreen>
  );
}
