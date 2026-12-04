import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { getBorrowerByProfile, getLoanForBorrower, getPaymentsForBorrower } from '@/lib/data';
import { theme, formatMoney, formatDate } from '@/lib/theme';
import { emiSchedule } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Button, Badge, EmptyState, ProgressBar, FadeIn } from '@/components/UI';
import { Ionicons } from '@expo/vector-icons';

const STATUS_META: Record<string, { bg: string; fg: string; label: string }> = {
  paid: { bg: theme.colors.mint, fg: theme.colors.green, label: 'Paid' },
  upcoming: { bg: theme.colors.infoSoft, fg: theme.colors.info, label: 'Upcoming' },
  overdue: { bg: theme.colors.dangerSoft, fg: theme.colors.danger, label: 'Overdue' }
};

export default function EmiCalendar() {
  const { profile } = useAuth();
  const { t } = useI18n();
  const [schedule, setSchedule] = useState<any[]>([]);

  const load = useCallback(async () => {
    const b = await getBorrowerByProfile(profile?.id);
    if (!b) { setSchedule([]); return; }
    const [loan, payments] = await Promise.all([getLoanForBorrower(b.id), getPaymentsForBorrower(b.id)]);
    setSchedule(emiSchedule(loan, payments));
  }, [profile?.id]);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const paid = schedule.filter(r => r.status === 'paid').length;
  const overdue = schedule.filter(r => r.status === 'overdue').length;
  const upcoming = schedule.find(r => r.status === 'upcoming');

  return (
    <ScrollScreen>
      <Header title={t('EMI calendar')} subtitle={t('Your instalment schedule — pay securely via mobile banking.')} />

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: theme.colors.muted, fontSize: 12, fontWeight: '600' }}>{t('PROGRESS')}</Text>
            <Text style={{ fontSize: 22, fontWeight: '900', color: theme.colors.forest }}>{paid}/{schedule.length} {t('paid')}</Text>
          </View>
          {overdue > 0 && <Badge status="overdue" label={`${overdue} ${t('overdue').toLowerCase()}`} />}
        </View>
        <ProgressBar value={paid} max={schedule.length || 1} color={theme.colors.green} height={8} />
        {upcoming && (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{t('Next')}: #{upcoming.n} · {formatMoney(upcoming.amount)}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{formatDate(upcoming.dueDate)}</Text>
          </View>
        )}
      </Card>

      <Button title={`${t('Pay next instalment')}${upcoming ? ` (${formatMoney(upcoming.amount)})` : ''}`} icon="phone-portrait-outline" onPress={() => router.push('/pay')} disabled={schedule.every(r => r.status === 'paid')} />

      {schedule.length === 0 ? (
        <Card padded={false}><EmptyState icon="calendar-outline" title={t('No schedule')} subtitle={t('No active loan found for this profile.')} /></Card>
      ) : (
        <Card padded={false} style={{ paddingVertical: 6 }}>
          {schedule.map((r, i) => {
            const m = STATUS_META[r.status];
            return (
              <FadeIn key={r.n} delay={i * 30}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 11, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.hairline }}>
                  <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: m.bg, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={r.status === 'paid' ? 'checkmark' : r.status === 'overdue' ? 'alert' : 'time-outline'} size={17} color={m.fg} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 14 }}>{t('Instalment')} #{r.n}</Text>
                    <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{formatDate(r.dueDate)}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 14 }}>{formatMoney(r.amount)}</Text>
                    <View style={{ backgroundColor: m.bg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
                      <Text style={{ color: m.fg, fontSize: 10, fontWeight: '700' }}>{t(m.label)}</Text>
                    </View>
                  </View>
                </View>
              </FadeIn>
            );
          })}
        </Card>
      )}

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={18} color={theme.colors.info} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>{t('Demo simulation — payments go through a simulated bKash / Nagad / Rocket flow. No real money moves and no PIN or OTP is ever requested.')}</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
