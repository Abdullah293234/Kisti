import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { FIELD_MANAGERS } from '@/lib/fieldData';
import { staffComplaints, type StaffComplaint } from '@/lib/supportData';
import { theme, formatDate } from '@/lib/theme';
import { ScrollScreen, Header, Card, Chip, Stat, Badge, EmptyState, FadeIn, Button } from '@/components/UI';
import { useToast } from '@/components/Toast';

const STATUS_FLOW: StaffComplaint['status'][] = ['submitted', 'under_review', 'info_required', 'resolved', 'closed'];

export default function ComplaintQueue() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const isBM = profile?.role === 'branch_manager';
  const fmId = FIELD_MANAGERS.find(f => f.name === profile?.full_name)?.id ?? 'fm-01';
  const [statusFilter, setStatusFilter] = useState('all');
  const [hideSensitive, setHideSensitive] = useState(!isBM);
  const [local, setLocal] = useState<Record<string, Partial<StaffComplaint>>>({});

  const complaints = useMemo(() => {
    const base = staffComplaints(isBM ? undefined : fmId);
    return base.map(c => ({ ...c, ...local[c.id] }));
  }, [isBM, fmId, local]);

  const visible = complaints.filter(c =>
    (statusFilter === 'all' || c.status === statusFilter) &&
    !(hideSensitive && c.sensitive && !isBM)
  );

  const counts = {
    open: complaints.filter(c => !['resolved', 'closed'].includes(c.status)).length,
    review: complaints.filter(c => c.status === 'under_review').length,
    info: complaints.filter(c => c.status === 'info_required').length,
    resolved: complaints.filter(c => c.status === 'resolved').length
  };

  const advance = (c: StaffComplaint) => {
    const idx = STATUS_FLOW.indexOf(c.status);
    const next = STATUS_FLOW[Math.min(idx + 1, STATUS_FLOW.length - 1)];
    setLocal(p => ({ ...p, [c.id]: { ...p[c.id], status: next, updatedAt: new Date().toISOString() } }));
    toast(`${c.ref} → ${next.replace('_', ' ')} (demo)`, { tone: 'success' });
  };

  return (
    <ScrollScreen>
      <Header title={isBM ? 'Complaint management' : 'Complaint follow-up'} subtitle={isBM ? 'Branch-wide grievance queue — assign, review and resolve.' : 'Complaints related to your assigned borrowers. Sensitive complaints are restricted to the Branch Manager.'} back />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Open" value={String(counts.open)} tone="orange" icon="chatbox-ellipses-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Under review" value={String(counts.review)} tone="blue" icon="search-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Info required" value={String(counts.info)} tone="green" icon="document-outline" /></View>
        <View style={{ flexBasis: '47%', flexGrow: 1 }}><Stat label="Resolved" value={String(counts.resolved)} tone="green" icon="checkmark-done-outline" /></View>
      </View>

      <Card>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All statuses" active={statusFilter === 'all'} onPress={() => setStatusFilter('all')} />
          {STATUS_FLOW.map(s => <Chip key={s} label={s.replace('_', ' ')} active={statusFilter === s} onPress={() => setStatusFilter(s)} />)}
        </View>
        {!isBM && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <Ionicons name="lock-closed-outline" size={13} color={theme.colors.muted} />
            <Text style={{ fontSize: 11, color: theme.colors.muted, flex: 1 }}>Sensitive complaints (staff behaviour, personal data) are visible only to the Branch Manager.</Text>
          </View>
        )}
      </Card>

      {visible.length === 0 ? <Card><EmptyState title="No complaints" subtitle="Nothing matches the current filters." /></Card> :
        visible.slice(0, 30).map((c, i) => (
          <FadeIn key={c.id} delay={i * 30}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.orangeSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="chatbubble-ellipses-outline" size={17} color={theme.colors.orange} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: theme.colors.text, fontSize: 13 }}>{c.ref} — {c.subject}</Text>
                <Text style={{ fontSize: 11, color: theme.colors.muted }}>{c.borrowerName} · {c.fmName} · {c.category}</Text>
              </View>
              <Badge status={c.status === 'info_required' ? 'info_requested' : c.status} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 10.5, color: theme.colors.muted }}>Submitted {formatDate(c.createdAt)} · updated {formatDate(c.updatedAt)}</Text>
              {c.sensitive && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Ionicons name="lock-closed" size={11} color={theme.colors.danger} /><Text style={{ fontSize: 10, fontWeight: '700', color: theme.colors.danger }}>SENSITIVE</Text></View>}
            </View>
            {c.resolution && <Text style={{ fontSize: 11.5, color: theme.colors.muted, fontStyle: 'italic' }}>Resolution: {c.resolution}</Text>}
            {isBM && !['resolved', 'closed'].includes(c.status) && (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}><Button small title="Advance status" icon="arrow-forward" onPress={() => advance(c)} /></View>
                {c.status === 'submitted' && <View style={{ flex: 1 }}><Button small title="Assign to me" variant="secondary" icon="person-add-outline" onPress={() => { setLocal(p => ({ ...p, [c.id]: { ...p[c.id], assignedTo: 'Branch Manager', status: 'under_review' } })); toast(`${c.ref} assigned & under review (demo)`, { tone: 'success' }); }} /></View>}
              </View>
            )}
            {!isBM && !['resolved', 'closed'].includes(c.status) && (
              <Button small title="Add follow-up note" variant="secondary" icon="chatbox-outline" onPress={() => toast('Follow-up note saved to complaint record (demo)', { tone: 'info' })} />
            )}
          </Card>
          </FadeIn>
        ))}
    </ScrollScreen>
  );
}
