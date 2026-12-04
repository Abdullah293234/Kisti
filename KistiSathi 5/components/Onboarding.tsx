import React, { useState } from 'react';
import { View, Text, Modal, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/lib/theme';
import { useSettings } from '@/lib/settings';
import { Button } from './UI';

const SLIDES: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  { icon: 'sparkles-outline', title: 'Welcome to KistiSathi', body: 'Your instalment companion — loans, payments, cases and support in one place.' },
  { icon: 'folder-open-outline', title: 'Hardship support', body: 'Facing a tough month? Raise a hardship case and the branch team will review options like restructuring.' },
  { icon: 'mic-outline', title: 'Voice notes in Bangla', body: 'Field staff can record borrower interviews — transcribed to Bangla for review before use.' },
  { icon: 'notifications-outline', title: 'Stay on top', body: 'Payment reminders, case updates and receipts arrive as notifications with quick actions.' }
];

export function OnboardingTour({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const slide = SLIDES[step];
  const last = step === SLIDES.length - 1;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onDone}>
      <View style={{ flex: 1, backgroundColor: 'rgba(11,44,33,0.92)', alignItems: 'center', justifyContent: 'center', padding: 28 }}>
        <Pressable onPress={onDone} style={{ position: 'absolute', top: 56, right: 28, padding: 8 }}>
          <Ionicons name="close" size={26} color="rgba(255,255,255,0.8)" />
        </Pressable>
        <View style={{ alignItems: 'center', gap: 18, maxWidth: 340 }}>
          <View style={{ width: 84, height: 84, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={slide.icon} size={40} color={theme.colors.yellow} />
          </View>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '900', textAlign: 'center' }}>{slide.title}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 21, textAlign: 'center' }}>{slide.body}</Text>
          <View style={{ flexDirection: 'row', gap: 7, marginVertical: 8 }}>
            {SLIDES.map((_, i) => (
              <View key={i} style={{ width: i === step ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i === step ? theme.colors.yellow : 'rgba(255,255,255,0.3)' }} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
            <View style={{ flex: 1 }}><Button title="Skip" variant="ghost" onPress={onDone} /></View>
            <View style={{ flex: 2 }}>
              <Button title={last ? 'Get started' : 'Next'} onPress={() => last ? onDone() : setStep(s => s + 1)} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
