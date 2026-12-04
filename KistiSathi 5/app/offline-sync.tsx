import React, { useState } from 'react';
import { View, Text, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme, formatDateTime } from '@/lib/theme';
import { offlineQueue, type SyncItem } from '@/lib/featureData';
import { ScrollScreen, Header, Card, Button, Badge, ProgressBar, FadeIn } from '@/components/UI';
import { useToast } from '@/components/Toast';

export default function OfflineSync() {
  const { toast } = useToast();
  const [online, setOnline] = useState(false);
  const [items, setItems] = useState<SyncItem[]>(offlineQueue);
  const [syncing, setSyncing] = useState(false);
  const [progress, setProgress] = useState(0);

  const pending = items.filter(i => !i.synced);
  const synced = items.filter(i => i.synced);

  const sync = async () => {
    if (!online) { toast('You are offline — go online to sync', { tone: 'error' }); return; }
    if (pending.length === 0) { toast('Nothing to sync', { tone: 'info' }); return; }
    setSyncing(true); setProgress(0);
    // simulate upload with progress
    for (let p = 0; p <= 100; p += 20) {
      await new Promise(r => setTimeout(r, 220));
      setProgress(p);
    }
    setItems(prev => prev.map(i => ({ ...i, synced: true })));
    setSyncing(false); setProgress(0);
    toast(`${pending.length} item(s) synced to branch server (demo)`, { tone: 'success' });
  };

  return (
    <ScrollScreen>
      <Header title="Offline sync" subtitle="Field submissions queue when you're offline — sync when back in coverage." />

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: online ? theme.colors.mint : theme.colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={online ? 'wifi' : 'wifi-outline'} size={24} color={online ? theme.colors.green : theme.colors.danger} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 16 }}>{online ? 'Online' : 'Offline mode'}</Text>
          <Text style={{ color: theme.colors.muted, fontSize: 12 }}>{online ? 'Connected — ready to sync' : 'No connection — submissions will queue locally'}</Text>
        </View>
        <Switch value={online} onValueChange={setOnline} trackColor={{ false: theme.colors.border, true: theme.colors.green }} thumbColor="#fff" />
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Sync queue</Text>
          <Text style={{ fontWeight: '800', color: theme.colors.orange, fontSize: 14 }}>{pending.length} pending</Text>
        </View>
        {syncing && <ProgressBar value={progress} max={100} color={theme.colors.green} height={8} />}
        <Button
          title={syncing ? `Syncing… ${progress}%` : `Sync now (${pending.length})`}
          icon="cloud-upload-outline" onPress={sync} loading={syncing} disabled={!online || pending.length === 0}
        />
      </Card>

      <Card padded={false} style={{ paddingVertical: 6 }}>
        {items.map((it, i) => (
          <FadeIn key={it.id} delay={i * 50}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.colors.hairline }}>
              <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: it.synced ? theme.colors.mint : theme.colors.warningSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={it.synced ? 'cloud-done-outline' : 'cloud-upload-outline'} size={19} color={it.synced ? theme.colors.green : theme.colors.warning} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 14 }}>{it.summary}</Text>
                <Text style={{ color: theme.colors.muted, fontSize: 11 }}>{it.kind} · {formatDateTime(it.createdAt)}</Text>
              </View>
              {it.synced ? <Badge status="resolved" label="Synced" /> : <Badge status="pending" label="Pending" />}
            </View>
          </FadeIn>
        ))}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="phone-portrait-outline" size={18} color={theme.colors.info} />
          <Text style={{ flex: 1, color: theme.colors.muted, fontSize: 12, lineHeight: 18 }}>Demo simulation — the queue and progress are illustrative. On a real device this would use a local database plus background sync.</Text>
        </View>
      </Card>
    </ScrollScreen>
  );
}
