import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { Screen, Heading, Card, Field, PrimaryButton } from '@/components/UI';
import { theme } from '@/lib/theme';

export default function Cases() {
 const {profile}=useAuth(); const [rows,setRows]=useState<any[]>([]); const [show,setShow]=useState(false);
 const [subject,setSubject]=useState(''); const [details,setDetails]=useState(''); const [busy,setBusy]=useState(false);
 const load=async()=>{const {data,error}=await supabase.from('hardship_cases').select('id,case_number,status,reason,created_at').order('created_at',{ascending:false}); if(error)Alert.alert('Could not load cases',error.message); else setRows(data??[]);};
 useEffect(()=>{void load()},[]);
 const create=async()=>{if(!subject||!details){Alert.alert('Required','Enter a reason and details.');return;}setBusy(true);
 let borrowerId: string | null = null; let caseBranchId = profile?.branch_id ?? null; if(profile?.role==='borrower'){ const {data: borrower, error: borrowerError}=await supabase.from('borrowers').select('id,branch_id').eq('profile_id',profile.id).maybeSingle(); if(borrowerError || !borrower){setBusy(false);Alert.alert('Borrower profile missing','Ask your administrator to link your login to a borrower record.');return;} borrowerId=borrower.id; caseBranchId=borrower.branch_id; } const {error}=await supabase.from('hardship_cases').insert({borrower_id:borrowerId,created_by:profile?.id,branch_id:caseBranchId,reason:subject,description:details,status:'submitted'});
 setBusy(false); if(error)Alert.alert('Could not create case',error.message);else{setShow(false);setSubject('');setDetails('');await load();Alert.alert('Submitted','Your case was submitted.');}};
 return <ScrollView><Screen><Heading title="Hardship cases" subtitle="Track submissions, reviews and decisions."/>
 {profile?.role!=='branch_manager'&&<PrimaryButton title={show?'Close form':'＋ New hardship case'} onPress={()=>setShow(!show)}/>}
 {show&&<Card><Heading title="New case" subtitle="Provide a short reason and supporting details."/><Field label="Reason" value={subject} onChangeText={setSubject} placeholder="e.g. Temporary income disruption"/><Field label="Details" value={details} onChangeText={setDetails} multiline placeholder="Explain the situation…"/><PrimaryButton title={busy?'Submitting…':'Submit case'} onPress={create} disabled={busy}/></Card>}
 {rows.length===0?<Card><Text style={{color:theme.colors.muted}}>No cases are available for this account yet.</Text></Card>:rows.map(row=><TouchableOpacity key={row.id} onPress={()=>router.push({pathname:'/case/[id]',params:{id:row.id}})}><Card><View style={{flexDirection:'row',justifyContent:'space-between'}}><Text style={{fontWeight:'800',color:theme.colors.forest}}>{row.case_number??'Case'}</Text><Text style={{color:theme.colors.green,fontWeight:'700'}}>{row.status}</Text></View><Text style={{color:theme.colors.text}}>{row.reason}</Text><Text style={{fontSize:12,color:theme.colors.muted}}>{new Date(row.created_at).toLocaleDateString()}</Text></Card></TouchableOpacity>)}
 </Screen></ScrollView>;
}
