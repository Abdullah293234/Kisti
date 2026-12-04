import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/lib/theme';
import { FAMILY_MEMBERS, REFERRAL_CODE } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Button, Badge } from '@/components/UI';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

export default function Referrals() {
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const [family, setFamily] = useState(FAMILY_MEMBERS);
  const [invited, setInvited] = useState(false);

  const toggle = (id: string) => {
    setFamily(prev => prev.map(f => f.id === id ? { ...f, linked: !f.linked } : f));
    toast(t('Family link updated (demo)'), { tone: 'info' });
  };

  return (
    <ScrollScreen>
      <Header title={t('Referrals & family')} subtitle={t('Invite neighbours and link family members to your account.')} />

      <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 22 }}>
        <View style={{ width: 60, height: 60, borderRadius: 20, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="gift-outline" size={28} color={theme.colors.green} />
        </View>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 16 }}>{t('Your referral code')}</Text>
        <View style={{ backgroundColor: theme.colors.mint, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 10 }}>
          <Text style={{ fontSize: 22, fontWeight: '900', color: theme.colors.green, letterSpacing: 2 }}>{REFERRAL_CODE}</Text>
        </View>
        <Text style={{ color: theme.colors.muted, fontSize: 12, textAlign: 'center' }}>{t('Share with a neighbour — when they join KistiSathi, both accounts get a small benefit (illustrative).')}</Text>
        <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
          <View style={{ flex: 1 }}><Button title={invited ? t('Invite sent ✓') : t('Invite via SMS')} variant="secondary" icon="chatbubble-outline" onPress={() => { setInvited(true); toast(t('Demo invite "sent" — no SMS actually dispatched'), { tone: 'info' }); }} /></View>
          <View style={{ flex: 1 }}><Button title={t('Copy code')} variant="outline" icon="copy-outline" onPress={() => toast(`${t('Code')} ${REFERRAL_CODE} ${t('copied')}`, { tone: 'info' })} /></View>
        </View>
      </Card>

      <Card padded={false} style={{ paddingVertical: 6 }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Linked family members')}</Text>
        </View>
        {family.map((f, i) => (
          <View key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.hairline }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="person" size={18} color={theme.colors.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 14 }}>{f.name}</Text>
              <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{lang === 'bn' && f.relation_bn ? f.relation_bn : f.relation}</Text>
            </View>
            {f.linked ? <Badge status="active" label={t('Linked')} /> : <Button small title={t('Link')} variant="outline" onPress={() => toggle(f.id)} />}
          </View>
        ))}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="people-outline" size={18} color={theme.colors.info} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>{t('Linked family members can view shared group-loan progress. Linking is a demo toggle — no accounts are actually connected.')}</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
