import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { getCase, getCaseLogs, getBorrower, getLoanForBorrower } from '@/lib/data';
import { theme, statusTone, formatMoney, formatDate, formatDateTime } from '@/lib/theme';
import { ScrollScreen, Header, Card, Button, Badge, Avatar, Divider, EmptyState } from '@/components/UI';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

const DECIDABLE = ['submitted', 'under_review', 'info_requested'];

export default function CaseReview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const bn = lang === 'bn';
  const [item, setItem] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [borrower, setBorrower] = useState<any>(null);
  const [loan, setLoan] = useState<any>(null);

  const load = useCallback(async () => {
    const [c, l] = await Promise.all([getCase(id), getCaseLogs(id)]);
    setItem(c); setLogs(l);
    if (c?.borrower_id) {
      const br = await getBorrower(c.borrower_id);
      setBorrower(br);
      setLoan(await getLoanForBorrower(c.borrower_id));
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const canDecide = profile?.role === 'branch_manager' && item && DECIDABLE.includes(item.status);
  const tone = statusTone(item?.status);
  const reason = bn && item?.reason_bn ? item.reason_bn : item?.reason;
  const desc = bn && item?.description_bn ? item.description_bn : item?.description;
  const note = bn && item?.decision_note_bn ? item.decision_note_bn : item?.decision_note;

  const decisions = [
    { key: 'approve', label: t('Approve'), sub: t('Restructure instalments'), icon: 'checkmark-circle-outline' as const, color: theme.colors.green },
    { key: 'info', label: t('Request info'), sub: t('Ask for documents'), icon: 'document-attach-outline' as const, color: theme.colors.orange },
    { key: 'reject', label: t('Reject'), sub: t('Decline the request'), icon: 'close-circle-outline' as const, color: theme.colors.danger }
  ];

  return (
    <ScrollScreen>
      <Header title={item?.case_number ?? t('Case review')} subtitle={t('Hardship case details and decision')} />
      {!item ? <Card><EmptyState title={t('Loading case…')} /></Card> : (
        <View style={{ flex: 1 }}>
          <View style={{ gap: 12 }}>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontSize: 17, fontWeight: '800', color: theme.colors.forest }}>{item.case_number}</Text>
                  <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{t('Submitted')} {formatDate(item.created_at)}</Text>
                </View>
                <Badge status={item.status} />
              </View>
              <Divider />
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Avatar name={borrower?.full_name} size={44} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: theme.colors.text }}>{borrower?.full_name ?? t('Borrower')}</Text>
                  <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{borrower?.borrower_code} · {borrower?.phone}</Text>
                </View>
                {borrower && profile?.role === 'branch_manager' && (
                  <Pressable onPress={() => router.push({ pathname: '/borrower/[id]', params: { id: borrower.id } })} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
                    <Text style={{ color: theme.colors.green, fontWeight: '700', fontSize: 13 }}>{t('Profile')} ›</Text>
                  </Pressable>
                )}
              </View>
            </Card>

            <Card>
              <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Reason')}</Text>
              <Text style={{ fontWeight: '700', color: theme.colors.text }}>{reason}</Text>
              <Text style={{ color: theme.colors.muted, fontSize: 13, lineHeight: 19 }}>{desc}</Text>
              {loan && (
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                  <Pill label={`${t('Loan')} ${loan.loan_number}`} />
                  <Pill label={`${t('Outstanding')} ${formatMoney(loan.outstanding_amount)}`} />
                  <Pill label={`${t('Status')} ${t(loan.status)}`} />
                </View>
              )}
            </Card>

            {note && (
              <Card style={{ borderColor: tone.fg + '55', backgroundColor: tone.bg + '33' }}>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Ionicons name="ribbon-outline" size={16} color={tone.fg} />
                  <Text style={{ fontWeight: '800', color: tone.fg, fontSize: 13 }}>{t('Decision note')}</Text>
                </View>
                <Text style={{ color: theme.colors.text, fontSize: 13 }}>{note}</Text>
                {!!item.decided_at && <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{formatDateTime(item.decided_at)}</Text>}
              </Card>
            )}

            {canDecide && (
              <Card>
                <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Make a decision')}</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{t('Choose how to proceed with this hardship request.')}</Text>
                <View style={{ gap: 10 }}>
                  {decisions.map(d => (
                    <Pressable key={d.key} onPress={() => router.push({ pathname: '/case/[id]/decision', params: { id: item.id, decision: d.key } })}
                      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderColor: d.color + '55', backgroundColor: d.color + '0D', borderRadius: theme.radius.md, padding: 13, opacity: pressed ? 0.8 : 1 })}>
                      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: d.color + '1A', alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name={d.icon} size={19} color={d.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: '800', color: d.color, fontSize: 14 }}>{d.label}</Text>
                        <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{d.sub}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={17} color={d.color} />
                    </Pressable>
                  ))}
                </View>
              </Card>
            )}

            {profile?.role === 'field_manager' && DECIDABLE.includes(item.status) && (
              <Button title={t('Add field note')} variant="secondary" icon="chatbox-ellipses-outline" onPress={() => toast(t('Field notes are attached from the Voice AI flow'), { tone: 'info' })} />
            )}
          </View>

          <View style={{ gap: 8, marginTop: 4 }}>
            <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Activity timeline')}</Text>
            {logs.length === 0 ? <Card><EmptyState title={t('No activity yet')} /></Card> :
              logs.map((l, i) => (
                <View key={l.id} style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ alignItems: 'center', width: 22 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: i === 0 ? theme.colors.green : theme.colors.iosGray, marginTop: 5 }} />
                    {i < logs.length - 1 && <View style={{ width: 2, flex: 1, backgroundColor: theme.colors.border, marginTop: 4 }} />}
                  </View>
                  <Card style={{ flex: 1, marginBottom: i < logs.length - 1 ? 8 : 0 }}>
                    <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{bn && l.action_bn ? l.action_bn : l.action}</Text>
                    <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{bn && l.note_bn ? l.note_bn : l.note}</Text>
                    <Text style={{ color: theme.colors.muted, fontSize: 10 }}>{formatDateTime(l.created_at)}</Text>
                  </Card>
                </View>
              ))}
          </View>
        </View>
      )}
    </ScrollScreen>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <View style={{ backgroundColor: theme.colors.mint, borderRadius: theme.radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ color: theme.colors.green, fontSize: 11, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}
