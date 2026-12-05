import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CONSENT_RECORDS, correctionRequests, type CorrectionRequest } from '@/lib/supportData';
import { theme, formatDate } from '@/lib/theme';
import { ScrollScreen, Header, Card, Field, Button, Chip, Badge, EmptyState, FadeIn } from '@/components/UI';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

const FIELDS = ['Personal details', 'Occupation', 'Contact information', 'Loan information', 'Payment record'];

export default function PrivacyScreen() {
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const [requests, setRequests] = useState<CorrectionRequest[]>(() => correctionRequests());
  const [showForm, setShowForm] = useState(false);
  const [field, setField] = useState(FIELDS[0]);
  const [requested, setRequested] = useState('');
  const [note, setNote] = useState('');

  const submit = () => {
    if (!requested.trim()) { toast(t('Please describe the correct information'), { tone: 'error' }); return; }
    const ref = `COR-${2000 + requests.length}`;
    setRequests(r => [{
      id: `cr-new-${Date.now()}`, ref, field, currentValue: '—', requestedValue: requested.trim(),
      status: 'submitted', createdAt: new Date().toISOString(), note: note.trim() || undefined
    }, ...r]);
    setRequested(''); setNote(''); setShowForm(false);
    toast(t('Correction request submitted'), { tone: 'success' });
  };

  return (
    <ScrollScreen>
      <Header title={t('Consent & privacy')} subtitle={t('What we collect, why, and how to request corrections.')} back />

      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Information we collect')}</Text>
        {CONSENT_RECORDS.map((c, i) => (
          <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.hairline }}>
            <Ionicons name={c.status === 'granted' ? 'checkmark-circle' : 'close-circle'} size={18} color={c.status === 'granted' ? theme.colors.green : theme.colors.muted} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{t(c.item)}</Text>
              <Text style={{ fontSize: 11, color: theme.colors.muted }}>{t(c.purpose)} · {formatDate(c.date)}</Text>
            </View>
            <Badge status={c.status === 'granted' ? 'approved' : 'closed'} label={c.status === 'granted' ? t('Allowed') : t('Not shared')} />
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 4 }}>
          <Ionicons name="information-circle-outline" size={15} color={theme.colors.info} />
          <Text style={{ flex: 1, fontSize: 11, color: theme.colors.muted, lineHeight: 16 }}>{t('This is a demo consent view — not a legally verified consent record. You can withdraw consent by contacting the branch.')}</Text>
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Correction requests')}</Text>
          <Button small title={showForm ? t('Close') : t('New request')} variant={showForm ? 'secondary' : 'primary'} icon={showForm ? 'close' : 'create-outline'} onPress={() => setShowForm(s => !s)} />
        </View>
        <Text style={{ fontSize: 11.5, color: theme.colors.muted, lineHeight: 17 }}>{t('Spotted wrong information? Request a correction — staff will review it. You cannot directly change loan or payment records.')}</Text>

        {showForm && (
          <View style={{ gap: 10, borderTopWidth: 1, borderTopColor: theme.colors.hairline, paddingTop: 12 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.muted }}>{t('WHAT IS WRONG?')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {FIELDS.map(f => <Chip key={f} label={t(f)} active={field === f} onPress={() => setField(f)} />)}
            </View>
            <Field label={t('Correct information')} value={requested} onChangeText={setRequested} placeholder={t('What should it say instead?')} />
            <Field label={t('Note (optional)')} value={note} onChangeText={setNote} placeholder={t('Any extra detail…')} multiline />
            <Button title={t('Submit request')} icon="send-outline" onPress={submit} />
          </View>
        )}

        {requests.length === 0 ? <EmptyState title={t('No requests')} /> : requests.map((r, i) => (
          <FadeIn key={r.id} delay={i * 40}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: i === 0 && !showForm ? 0 : 1, borderTopColor: theme.colors.hairline }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: theme.colors.mint, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="create-outline" size={16} color={theme.colors.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>{r.ref} — {t(r.field)}</Text>
              <Text style={{ fontSize: 11, color: theme.colors.muted }} numberOfLines={1}>{r.requestedValue} · {formatDate(r.createdAt)}</Text>
            </View>
            <Badge status={r.status === 'approved' ? 'approved' : r.status === 'rejected' ? 'rejected' : r.status === 'under_review' ? 'under_review' : 'submitted'} />
          </View>
          </FadeIn>
        ))}
      </Card>
    </ScrollScreen>
  );
}
