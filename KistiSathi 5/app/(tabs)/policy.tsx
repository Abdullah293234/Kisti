import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/lib/theme';
import { ScrollScreen, Heading, Card } from '@/components/UI';
import { useI18n } from '@/lib/i18n';

const SECTIONS = [
  {
    icon: 'cash-outline' as const,
    title: 'Instalment payments', title_bn: 'কিস্তি পরিশোধ',
    body: 'Instalments are due monthly on the date shown in your loan details. Payments can be made via bKash, Nagad or cash through authorised field officers. Always collect and verify your receipt.',
    body_bn: 'কিস্তি আপনার ঋণের বিবরণে দেখানো তারিখে প্রতি মাসে প্রদেয়। বিকাশ, নগদ বা অনুমোদিত ফিল্ড অফিসারের মাধ্যমে নগদে পরিশোধ করা যায়। সবসময় রসিদ নিয়ে যাচাই করুন।'
  },
  {
    icon: 'heart-outline' as const,
    title: 'Hardship support', title_bn: 'কষ্ট সহায়তা',
    body: 'Borrowers facing temporary income disruption (illness, disaster, job loss) may apply for restructuring. Approved cases may receive reduced instalments, a payment holiday, or an extended tenure — decided case by case.',
    body_bn: 'অস্থায়ী আয় ব্যাঘাতের (অসুস্থতা, দুর্যোগ, চাকরি হারানো) মুখোমুখি ঋণগ্রহীতা পুনর্গঠনের আবেদন করতে পারেন। অনুমোদিত কেসে কম কিস্তি, পেমেন্ট বিরতি বা বাড়ানো মেয়াদ পাওয়া যেতে পারে — প্রতিটি কেসে সিদ্ধান্ত নেওয়া হয়।'
  },
  {
    icon: 'shield-checkmark-outline' as const,
    title: 'Data & privacy', title_bn: 'তথ্য ও গোপনীয়তা',
    body: 'Voice recordings and documents are stored privately and shared only with authorised branch staff. Recording always requires the borrower’s consent.',
    body_bn: 'ভয়েস রেকর্ডিং ও নথি গোপনে সংরক্ষিত থাকে এবং শুধু অনুমোদিত শাখা কর্মীদের সাথে শেয়ার হয়। রেকর্ড করতে সবসময় ঋণগ্রহীর সম্মতি লাগে।'
  },
  {
    icon: 'warning-outline' as const,
    title: 'Consequences of default', title_bn: 'পরিশোধ না করার পরিণতি',
    body: 'Repeated missed instalments may pause eligibility for new loans and hardship support. Contact your branch early if you anticipate difficulty — early requests are viewed more favourably.',
    body_bn: 'বারবার কিস্তি মিস করলে নতুন ঋণ ও কষ্ট সহায়তার যোগ্যতা বন্ধ হতে পারে। সমস্যা সহজে হওয়ার আগেই শাখায় যোগাযোগ করুন — আগের অনুরোধে বেশি সহানুভূতি দেখানো হয়।'
  }
];

export default function Policy() {
  const { lang, t } = useI18n();
  const bn = lang === 'bn';
  return (
    <ScrollScreen>
      <Heading title={t('Policy guide')} subtitle={bn ? 'কিসতি সাথী মাইক্রোফাইন্যান্স নীতি · v1.2 (ডেমো)' : 'KistiSathi microfinance policies · v1.2 (demo)'} />
      {SECTIONS.map(s => (
        <Card key={s.title}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={s.icon} size={19} color={theme.colors.green} />
            </View>
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{bn ? s.title_bn : s.title}</Text>
              <Text style={{ color: theme.colors.muted, fontSize: 13, lineHeight: 20 }}>{bn ? s.body_bn : s.body}</Text>
            </View>
          </View>
        </Card>
      ))}
      <Card>
        <Text style={{ color: theme.colors.muted, fontSize: 12, textAlign: 'center' }}>{bn ? 'এই গাইডটি একটি নমুনা ডেমো বিষয়বস্তু। সবসময় আপনার প্রতিষ্ঠানের অফিসিয়াল নীতি ডকুমেন্ট দেখুন।' : 'This guide is illustrative demo content. Always refer to your organisation\'s official policy documents.'}</Text>
      </Card>
    </ScrollScreen>
  );
}
