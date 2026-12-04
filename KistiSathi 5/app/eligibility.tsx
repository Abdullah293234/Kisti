import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme, formatMoney } from '@/lib/theme';
import { checkEligibility, OCCUPATIONS } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Field, Button, Chip, ProgressBar, FadeIn } from '@/components/UI';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

export default function Eligibility() {
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const bn = lang === 'bn';
  const [income, setIncome] = useState('');
  const [dependents, setDependents] = useState('2');
  const [existing, setExisting] = useState('0');
  const [occupation, setOccupation] = useState('farmer');
  const [history, setHistory] = useState<'good' | 'fair' | 'poor'>('good');
  const [result, setResult] = useState<ReturnType<typeof checkEligibility> | null>(null);

  const run = () => {
    const inc = Number(income);
    if (!inc || inc <= 0) { toast(t('Enter a valid monthly income'), { tone: 'error' }); return; }
    setResult(checkEligibility({
      monthlyIncome: inc,
      dependents: Math.max(0, Number(dependents) || 0),
      existingLoans: Math.max(0, Number(existing) || 0),
      occupation,
      repaymentHistory: history
    }));
  };

  const gradeColor = result ? (result.score >= 75 ? theme.colors.green : result.score >= 55 ? theme.colors.info : result.score >= 35 ? theme.colors.orange : theme.colors.danger) : theme.colors.green;
  const histLabel: Record<string, string> = { good: 'Good', fair: 'Fair', poor: 'Poor' };
  const histBn: Record<string, string> = { good: 'ভালো', fair: 'মোটামুটি', poor: 'দুর্বল' };

  return (
    <ScrollScreen>
      <Header title={t('Loan eligibility')} subtitle={t('Check an indicative borrowing limit — no credit check, demo only.')} />

      <Card>
        <Field label={t('Monthly income (৳)')} value={income} onChangeText={setIncome} placeholder="e.g. 25000" keyboardType="numeric" icon="cash-outline" />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label={t('Dependents')} value={dependents} onChangeText={setDependents} keyboardType="numeric" /></View>
          <View style={{ flex: 1 }}><Field label={t('Existing loans')} value={existing} onChangeText={setExisting} keyboardType="numeric" /></View>
        </View>
        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{t('Occupation')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {OCCUPATIONS.slice(0, 6).map(o => <Chip key={o.key} label={bn && o.label_bn ? o.label_bn : o.label} active={occupation === o.key} onPress={() => setOccupation(o.key)} />)}
          </View>
        </View>
        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{t('Repayment history')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['good', 'fair', 'poor'] as const).map(h => <Chip key={h} label={bn ? histBn[h] : histLabel[h]} active={history === h} onPress={() => setHistory(h)} />)}
          </View>
        </View>
        <Button title={t('Check eligibility')} icon="calculator-outline" onPress={run} />
      </Card>

      {result && (
        <FadeIn>
        <Card style={{ borderColor: gradeColor }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600' }}>{t('INDICATIVE ELIGIBLE AMOUNT')}</Text>
              <Text style={{ fontSize: 28, fontWeight: '900', color: theme.colors.forest }}>{formatMoney(result.eligible)}</Text>
            </View>
            <View style={{ alignItems: 'center', backgroundColor: gradeColor + '18', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 }}>
              <Text style={{ fontSize: 20, fontWeight: '900', color: gradeColor }}>{result.score}</Text>
              <Text style={{ fontSize: 10, fontWeight: '700', color: gradeColor }}>{(bn ? (result as any).grade_bn ?? result.grade : result.grade).toUpperCase()}</Text>
            </View>
          </View>
          <ProgressBar value={result.score} max={100} color={gradeColor} height={8} />
          <View style={{ gap: 6, marginTop: 4 }}>
            {(bn && (result as any).notes_bn ? (result as any).notes_bn : result.notes).map((n: string, i: number) => (
              <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                <Ionicons name="ellipse" size={6} color={theme.colors.muted} style={{ marginTop: 6 }} />
                <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 17 }}>{n}</Text>
              </View>
            ))}
          </View>
          <Button title={t('Start application')} variant="secondary" icon="arrow-forward" onPress={() => toast(t('Application flow is illustrative — visit your field manager to apply'), { tone: 'info' })} />
        </Card>
        </FadeIn>
      )}

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="shield-checkmark-outline" size={18} color={theme.colors.green} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>{t('This estimate uses a simple affordability rule (≈35% of income, adjusted for dependents, existing loans and history). It is not a credit decision or a guarantee of approval.')}</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
