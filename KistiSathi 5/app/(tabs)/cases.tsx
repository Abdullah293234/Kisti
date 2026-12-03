import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { getBorrowerByProfile } from '@/lib/data';
import { theme } from '@/lib/theme';
import { ScrollScreen, Heading, Card, Field, Button, Chip, EmptyState, FadeIn } from '@/components/UI';
import { DonutChart, DonutLegend } from '@/components/charts';
import { useToast } from '@/components/Toast';
import { CaseRow } from './index';
import { statusTone } from '@/lib/theme';

const FILTERS = ['All', 'submitted', 'under_review', 'info_requested', 'approved', 'rejected'] as const;

export default function Cases() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const role = profile?.role ?? 'borrower';
  const [rows, setRows] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>('All');
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [myBorrower, setMyBorrower] = useState<any>(null);
  const [borrowers, setBorrowers] = useState<any[]>([]);
  const [pickedBorrower, setPickedBorrower] = useState<string | null>(null);

  useEffect(() => {
    if (showForm && role !== 'borrower' && borrowers.length === 0) {
      supabase.from('borrowers').select('*').eq('branch_id', profile?.branch_id ?? 'branch-01').order('full_name')
        .then(({ data }: any) => setBorrowers(data ?? []));
    }
  }, [showForm, role, borrowers.length, profile?.branch_id]);

  const load = useCallback(async () => {
    let q = supabase.from('hardship_cases').select('*').order('created_at', { ascending: false });
    if (role === 'borrower') {
      const b = await getBorrowerByProfile(profile?.id);
      setMyBorrower(b);
      if (b) q = supabase.from('hardship_cases').select('*').eq('borrower_id', b.id).order('created_at', { ascending: false });
      else { setRows([]); return; }
    } else if (role === 'field_manager') {
      // Field managers see cases they created plus branch cases
    }
    const { data } = await q;
    setRows(data ?? []);
  }, [profile?.id, role]);

  useEffect(() => { void load(); }, [load]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const create = async () => {
    if (!subject.trim() || !details.trim()) { toast('Please fill in the reason and details', { tone: 'error' }); return; }
    setBusy(true);
    let borrowerId: string | null = null;
    let caseBranchId = profile?.branch_id ?? null;
    if (role === 'borrower') {
      const b = myBorrower ?? await getBorrowerByProfile(profile?.id);
      if (!b) { setBusy(false); toast('No borrower profile linked to this account', { tone: 'error' }); return; }
      borrowerId = b.id; caseBranchId = b.branch_id;
    } else {
      const b = borrowers.find(x => x.id === pickedBorrower);
      if (!b) { setBusy(false); toast('Please select the borrower this case is for', { tone: 'error' }); return; }
      borrowerId = b.id; caseBranchId = b.branch_id;
    }
    const caseNumber = `KS-HC-${1000 + rows.length + Math.floor(Math.random() * 90)}`;
    const { data: inserted } = await supabase.from('hardship_cases').insert({
      case_number: caseNumber, borrower_id: borrowerId, created_by: profile?.id,
      branch_id: caseBranchId, status: 'submitted', reason: subject.trim(), description: details.trim(),
      created_at: new Date().toISOString()
    });
    const newCaseId = inserted?.[0]?.id;
    if (newCaseId) {
      await supabase.from('case_activity_logs').insert({
        case_id: newCaseId, action: 'Case submitted', note: `${profile?.full_name ?? 'User'} submitted ${caseNumber}.`, created_at: new Date().toISOString()
      });
    }
    setBusy(false); setShowForm(false); setSubject(''); setDetails('');
    toast('Hardship case submitted for review', { tone: 'success' });
    await load();
  };

  const filtered = filter === 'All' ? rows : rows.filter(r => r.status === filter);
  const isStaff = role !== 'borrower';

  return (
    <ScrollScreen>
      <Heading
        title={role === 'branch_manager' ? 'Case queue' : 'My cases'}
        subtitle={role === 'branch_manager' ? 'Review and decide on hardship requests.' : 'Track your hardship support requests.'}
        action={isStaff ? <Button small title="＋ New case" onPress={() => setShowForm(s => !s)} /> : undefined}
      />

      {role === 'borrower' && (
        <Button title={showForm ? 'Close form' : '＋ New hardship case'} variant={showForm ? 'secondary' : 'primary'} icon={showForm ? 'close' : 'add'} onPress={() => setShowForm(s => !s)} />
      )}

      {showForm && (
        <Card>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 16 }}>New hardship case</Text>
          {isStaff && (
            <View style={{ gap: 8 }}>
              <Text style={{ fontWeight: '700', color: theme.colors.text, fontSize: 13 }}>Borrower</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {borrowers.map(b => (
                  <Chip key={b.id} label={`${b.full_name} · ${b.borrower_code}`} active={pickedBorrower === b.id} onPress={() => setPickedBorrower(b.id)} />
                ))}
                {borrowers.length === 0 && <Text style={{ color: theme.colors.muted, fontSize: 12 }}>Loading borrowers…</Text>}
              </View>
            </View>
          )}
          <Field label="Reason" value={subject} onChangeText={setSubject} placeholder="e.g. Temporary income disruption" icon="alert-circle-outline" />
          <Field label="Details" value={details} onChangeText={setDetails} multiline placeholder="Explain the situation and expected duration…" />
          <Button title={busy ? 'Submitting…' : 'Submit case'} onPress={create} loading={busy} icon="send-outline" />
        </Card>
      )}

      {isStaff && rows.length > 0 && (
        <FadeIn delay={40}>
        <Card>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Queue overview</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <DonutChart
              size={104} thickness={15}
              centerValue={String(rows.length)} centerLabel="cases"
              segments={['submitted', 'under_review', 'info_requested', 'approved', 'rejected']
                .map(s => ({ value: rows.filter(r => r.status === s).length, color: statusTone(s).fg, label: s }))
                .filter(s => s.value > 0)}
            />
            <DonutLegend segments={['submitted', 'under_review', 'info_requested', 'approved', 'rejected']
              .map(s => ({ value: rows.filter(r => r.status === s).length, color: statusTone(s).fg, label: statusTone(s).label }))
              .filter(s => s.value > 0)} />
          </View>
        </Card>
        </FadeIn>
      )}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map(f => <Chip key={f} label={f === 'All' ? 'All' : f.replace('_', ' ')} active={filter === f} onPress={() => setFilter(f)} />)}
      </View>

      {filtered.length === 0 ? (
        <Card padded={false}><EmptyState icon="folder-open-outline" title="No cases found" subtitle={filter === 'All' ? 'No hardship cases yet — tap New case to create one.' : `No cases with status “${filter.replace('_', ' ')}”.`} /></Card>
      ) : filtered.map(c => <CaseRow key={c.id} c={c} showBorrower={isStaff} />)}
    </ScrollScreen>
  );
}
