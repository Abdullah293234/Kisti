import React, { useEffect, useState } from 'react';
import { View, Text, Share } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { theme, formatMoney, formatDateTime } from '@/lib/theme';
import { Screen, Header, Card, Button, Badge, InfoRow } from '@/components/UI';
import { useToast } from '@/components/Toast';

export default function ReceiptScreen() {
  const { t } = useI18n();
  const { toast } = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [p, setP] = useState<any>(null);
  const [b, setB] = useState<any>(null);
  const [l, setL] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { data: pay } = await supabase.from('payments').select('*').eq('id', id).maybeSingle();
      setP(pay);
      if (pay) {
        const { data: bor } = await supabase.from('borrowers').select('*').eq('id', pay.borrower_id).maybeSingle();
        setB(bor);
        if (pay.loan_id) {
          const { data: loan } = await supabase.from('loans').select('*').eq('id', pay.loan_id).maybeSingle();
          setL(loan);
        }
      }
    })();
  }, [id]);

  const share = async () => {
    try {
      await Share.share({ message: `${t('Payment receipt')} ${p?.receipt_number}\n${b?.full_name} · ${formatMoney(p?.amount)} · ${p?.method}\n${t('Txn ref')}: ${p?.txn_ref}\n${formatDateTime(p?.paid_at)}` });
    } catch { /* user cancelled */ }
  };

  return (
    <Screen>
      <Header title={t('Payment receipt')} back />
      <Card>
        <View style={{ alignItems: 'center', paddingVertical: 10, gap: 6 }}>
          <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="receipt" size={30} color={theme.colors.green} />
          </View>
          <Text style={{ fontSize: 18, fontWeight: '900', color: theme.colors.forest }}>{b?.full_name ?? '—'}</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{b?.borrower_code} · {l?.loan_number ?? ''}</Text>
          <Badge status={p?.status} />
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border, marginTop: 8, paddingTop: 4 }}>
          <InfoRow label={t('Receipt no.')} value={p?.receipt_number ?? '—'} />
          <InfoRow label={t('Amount')} value={formatMoney(p?.amount)} />
          <InfoRow label={t('Payment method')} value={p?.method ?? '—'} />
          <InfoRow label={t('Transaction ref')} value={p?.txn_ref ?? '—'} />
          <InfoRow label={t('Installment no.')} value={p?.installment_no ? String(p.installment_no) : '—'} />
          <InfoRow label={t('Paid at')} value={formatDateTime(p?.paid_at)} />
          <InfoRow label={t('Status')} value={p?.status === 'paid' ? t('Successful') : p?.status ?? '—'} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 10, backgroundColor: theme.colors.mint, borderRadius: 10, padding: 10 }}>
          <Ionicons name="information-circle-outline" size={16} color={theme.colors.green} />
          <Text style={{ flex: 1, color: theme.colors.green, fontSize: 11, fontWeight: '600' }}>{t('This is a simulated demo receipt. No real money was transferred.')}</Text>
        </View>
      </Card>
      <Button title={t('Share receipt')} icon="share-social-outline" variant="secondary" onPress={share} />
    </Screen>
  );
}
