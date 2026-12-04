import React, { useState } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/lib/theme';
import { LITERACY_MODULES } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Button, FadeIn } from '@/components/UI';
import { useI18n } from '@/lib/i18n';

export default function Learn() {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState<any>(null);
  const title = (m: any) => (lang === 'bn' && m.title_bn ? m.title_bn : m.title);
  const paras = (m: any) => (lang === 'bn' && m.body_bn ? m.body_bn : m.body);

  return (
    <ScrollScreen>
      <Header title={t('Money lessons')} subtitle={t('Short financial literacy modules — Bangla-friendly topics.')} />

      {LITERACY_MODULES.map((m, i) => (
        <FadeIn key={m.id} delay={i * 50}>
          <Card onPress={() => setOpen(m)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={{ width: 48, height: 48, borderRadius: 15, backgroundColor: m.color + '1A', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={m.icon as any} size={23} color={m.color} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>{title(m)}</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{paras(m).length} {t('short reads')} · ~{m.minutes} {t('min')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.muted} />
            </View>
          </Card>
        </FadeIn>
      ))}

      <Modal visible={!!open} animationType="slide" transparent onRequestClose={() => setOpen(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: theme.colors.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, maxHeight: '80%' }}>
            {open && (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: open.color + '1A', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={open.icon as any} size={21} color={open.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 18 }}>{title(open)}</Text>
                    <Text style={{ color: theme.colors.muted, fontSize: 12 }}>~{open.minutes} {t('min read')}</Text>
                  </View>
                  <Pressable onPress={() => setOpen(null)} hitSlop={10}>
                    <Ionicons name="close" size={24} color={theme.colors.muted} />
                  </Pressable>
                </View>
                <View style={{ gap: 12, marginBottom: 16 }}>
                  {paras(open).map((p: string, i: number) => (
                    <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
                      <Text style={{ color: open.color, fontWeight: '900', fontSize: 15 }}>•</Text>
                      <Text style={{ flex: 1, color: theme.colors.text, fontSize: 14, lineHeight: 22 }}>{p}</Text>
                    </View>
                  ))}
                </View>
                <Button title={t('Got it')} onPress={() => setOpen(null)} />
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollScreen>
  );
}
