import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View, Alert, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { roleLabels } from '@/lib/navigation';
import { Screen, Heading, Card, Stat, PrimaryButton } from '@/components/UI';
import { theme } from '@/lib/theme';

export default function Dashboard() {
 const {profile,session}=useAuth(); const [stats,setStats]=useState({cases:0,borrowers:0,paid:0});
 useEffect(()=>{ let active=true; (async()=>{ if(!session)return;
   const [c,b,p]=await Promise.all([
     supabase.from('hardship_cases').select('id',{count:'exact',head:true}),
     supabase.from('borrowers').select('id',{count:'exact',head:true}),
     supabase.from('payments').select('id',{count:'exact',head:true}).eq('status','paid')
   ]); if(active)setStats({cases:c.count??0,borrowers:b.count??0,paid:p.count??0});
 })(); return()=>{active=false}; },[session]);
 const role=profile?.role??'borrower';
 return <ScrollView><Screen>
   <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><View><Text style={{color:theme.colors.muted}}>Good day,</Text><Text style={{fontSize:22,fontWeight:'800',color:theme.colors.forest}}>{profile?.full_name??'KistiSathi user'}</Text><Text style={{color:theme.colors.green}}>{roleLabels[role]}</Text></View><TouchableOpacity onPress={()=>router.push('/notifications')}><Text style={{fontSize:22}}>♧</Text></TouchableOpacity></View>
   <Heading title={role==='borrower'?'Your loan overview':'Workspace overview'} subtitle="A clear view of your instalments and cases."/>
   {role==='borrower'? <Card><Text style={{color:theme.colors.muted}}>Outstanding balance</Text><Text style={{fontSize:30,fontWeight:'900',color:theme.colors.forest}}>৳ —</Text><Text style={{color:theme.colors.muted}}>Connect a loan account to see your live balance.</Text><PrimaryButton title="View loan details" onPress={()=>router.push('/loan')}/></Card>:
   <View style={{flexDirection:'row',gap:10}}><View style={{flex:1}}><Stat label="Open cases" value={String(stats.cases)}/></View><View style={{flex:1}}><Stat label="Borrowers" value={String(stats.borrowers)}/></View></View>}
   {role!=='borrower'&&<Stat label="Recorded paid payments" value={String(stats.paid)} hint="Count of payment records marked paid"/>}
   <Heading title="Quick actions"/>
   <View style={{gap:10}}>
    {(role==='branch_manager'?[['Review case queue','/cases'],['Branch reports','/reports'],['Complaints','/complaints']]:role==='field_manager'?[['Borrower directory','/borrowers'],['Create hardship case','/cases'],['Bangla Voice AI','/voice']]:[['Digital passbook','/passbook'],['Payment history','/passbook'],['My hardship cases','/cases']]).map(([label,path])=><TouchableOpacity key={path+label} onPress={()=>router.push(path as any)} style={{backgroundColor:'white',borderColor:theme.colors.border,borderWidth:1,borderRadius:14,padding:16,flexDirection:'row',justifyContent:'space-between'}}><Text style={{fontWeight:'700',color:theme.colors.text}}>{label}</Text><Text style={{color:theme.colors.green}}>›</Text></TouchableOpacity>)}
   </View>
   <Card><Text style={{fontWeight:'800',color:theme.colors.forest}}>Need assistance?</Text><Text style={{color:theme.colors.muted}}>Contact support or submit a complaint from your workspace.</Text><PrimaryButton title="Help & Support" onPress={()=>router.push('/help')}/></Card>
 </Screen></ScrollView>;
}
