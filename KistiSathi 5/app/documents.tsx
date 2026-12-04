import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { theme } from '@/lib/theme';
import { DOC_ITEMS } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Button, ProgressBar, FadeIn } from '@/components/UI';
import { useI18n } from '@/lib/i18n';
import { useToast } from '@/components/Toast';

export default function Documents() {
  const { toast } = useToast();
  const { t, lang } = useI18n();
  const [uploaded, setUploaded] = useState<Record<string, string>>({});

  const upload = async (key: string, label: string) => {
    const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (res.canceled) return;
    const name = res.assets[0].name;
    setUploaded(prev => ({ ...prev, [key]: name }));
    toast(`${label} — ${name}`, { tone: 'success' });
  };

  const done = DOC_ITEMS.filter(d => uploaded[d.key]).length;
  const requiredDone = DOC_ITEMS.filter(d => d.required && uploaded[d.key]).length;
  const requiredTotal = DOC_ITEMS.filter(d => d.required).length;

  return (
    <ScrollScreen>
      <Header title={t('Document checklist')} subtitle={t('KYC documents needed for your loan application.')} />

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{t('Completion')}</Text>
          <Text style={{ fontWeight: '800', color: theme.colors.green, fontSize: 14 }}>{done}/{DOC_ITEMS.length}</Text>
        </View>
        <ProgressBar value={done} max={DOC_ITEMS.length} color={theme.colors.green} height={8} />
        <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{requiredDone}/{requiredTotal} {t('required documents uploaded')}</Text>
      </Card>

      <Card padded={false} style={{ paddingVertical: 6 }}>
        {DOC_ITEMS.map((d, i) => {
          const file = uploaded[d.key];
          const label = lang === 'bn' && d.label_bn ? d.label_bn : d.label;
          return (
            <FadeIn key={d.key} delay={i * 40}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.hairline }}>
                <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: file ? theme.colors.mint : theme.colors.warningSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={file ? 'checkmark' : 'document-text-outline'} size={19} color={file ? theme.colors.green : theme.colors.warning} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 14 }}>{label}</Text>
                  <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{file ? file : d.required ? t('Required') : t('Optional')}</Text>
                </View>
                <Button small title={file ? t('Replace') : t('Upload')} variant={file ? 'ghost' : 'secondary'} onPress={() => void upload(d.key, label)} />
              </View>
            </FadeIn>
          );
        })}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="lock-closed-outline" size={18} color={theme.colors.green} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>{t('Files are picked locally and only their names are recorded in this demo — nothing is uploaded to a server. Uploads stay on your device.')}</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
