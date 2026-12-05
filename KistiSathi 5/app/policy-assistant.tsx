import React, { useRef, useState } from 'react';
import { View, Text, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { policyAnswer, POLICY_SUGGESTIONS, type PolicyAnswer } from '@/lib/supportData';
import { theme } from '@/lib/theme';
import { ScrollScreen, Header, Card, Button, Chip, FadeIn } from '@/components/UI';

type Msg = { role: 'user' | 'assistant'; text: string; answer?: PolicyAnswer };

export default function PolicyAssistant() {
  const { profile } = useAuth();
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'assistant', text: 'Assalamu alaikum! I can help you find relevant institutional policies for hardship cases, payments and field procedures. This is a simulated assistant using sample policy documents — always confirm with the official policy manual.' }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const ask = (q: string) => {
    const question = q.trim();
    if (!question) return;
    const answer = policyAnswer(question);
    setMsgs(m => [...m, { role: 'user', text: question }, { role: 'assistant', text: answer.explanation, answer }]);
    setInput('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollScreen>
        <Header title="Policy assistant" subtitle={`${profile?.role === 'branch_manager' ? 'Branch Manager' : 'Field Manager'} · simulated — sample policies only, final decisions stay with staff`} back />

        <Card style={{ borderColor: theme.colors.orange + '55', backgroundColor: theme.colors.orangeSoft + '55' }}>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
            <Ionicons name="sparkles-outline" size={16} color={theme.colors.orange} />
            <Text style={{ flex: 1, fontSize: 11.5, color: theme.colors.text, lineHeight: 17 }}>
              This assistant retrieves excerpts from <Text style={{ fontWeight: '800' }}>sample policy documents</Text> for demonstration. It does not make loan or hardship decisions and may not reflect your institution's real policies.
            </Text>
          </View>
        </Card>

        <View style={{ gap: 10 }}>
          {msgs.map((m, i) => (
            <FadeIn key={i} delay={i * 30}>
            <View style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '88%' }}>
              <View style={{
                backgroundColor: m.role === 'user' ? theme.colors.green : theme.colors.surface,
                borderWidth: m.role === 'assistant' ? 1 : 0, borderColor: theme.colors.border,
                borderRadius: 16, borderBottomRightRadius: m.role === 'user' ? 4 : 16, borderBottomLeftRadius: m.role === 'assistant' ? 4 : 16,
                padding: 12, gap: 8
              }}>
                <Text style={{ fontSize: 13, color: m.role === 'user' ? '#fff' : theme.colors.text, lineHeight: 19 }}>{m.text}</Text>
                {m.answer && (
                  <View style={{ gap: 6, borderTopWidth: 1, borderTopColor: theme.colors.hairline, paddingTop: 8 }}>
                    <Text style={{ fontSize: 10.5, fontWeight: '800', color: theme.colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 }}>Referenced policies</Text>
                    {m.answer.policy.map(p => (
                      <View key={p.id} style={{ backgroundColor: theme.colors.mint, borderRadius: 8, padding: 8, gap: 2 }}>
                        <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.colors.green }}>{p.title} — {p.section}</Text>
                        <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>{p.ref}</Text>
                      </View>
                    ))}
                    <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.orange }}>Next step: {m.answer.nextStep}</Text>
                  </View>
                )}
              </View>
            </View>
            </FadeIn>
          ))}
        </View>

        <Card>
          <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.muted, marginBottom: 4 }}>SUGGESTED QUESTIONS</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {POLICY_SUGGESTIONS.map(q => <Chip key={q} label={q} onPress={() => ask(q)} />)}
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', paddingBottom: 8 }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 14, paddingHorizontal: 12 }}>
            <Ionicons name="chatbubble-outline" size={16} color={theme.colors.muted} style={{ marginRight: 8 }} />
            <TextInput
              value={input} onChangeText={setInput} onSubmitEditing={() => ask(input)}
              placeholder="Ask about a policy…" placeholderTextColor={theme.colors.muted}
              style={{ flex: 1, paddingVertical: 12, fontSize: 14, color: theme.colors.text }}
            />
          </View>
          <Button small title="Ask" icon="send" onPress={() => ask(input)} disabled={!input.trim()} />
        </View>
      </ScrollScreen>
    </KeyboardAvoidingView>
  );
}
