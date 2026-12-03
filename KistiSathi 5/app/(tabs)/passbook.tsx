import React,{useEffect,useState} from 'react';
import {ScrollView,Text,Alert} from 'react-native';
import {supabase} from '@/lib/supabase';
import {useAuth} from '@/lib/auth';
import {Screen,Heading,Card} from '@/components/UI';
export default function Passbook(){const {profile}=useAuth();const [payments,setPayments]=useState<any[]>([]);
 useEffect(()=>{(async()=>{if(!profile)return;const {data: borrower}=await supabase.from('borrowers').select('id').eq('profile_id',profile.id).maybeSingle();if(!borrower){setPayments([]);return;}const {data,error}=await supabase.from('payments').select('id,amount,status,paid_at,receipt_number').eq('borrower_id',borrower.id).order('paid_at',{ascending:false});if(error)Alert.alert('Passbook unavailable',error.message);else setPayments(data??[])})();},[profile]);
 return <ScrollView><Screen><Heading title="Digital passbook" subtitle="Recorded instalments and payment receipts."/>{payments.map(p=><Card key={p.id}><Text style={{fontWeight:'800'}}>৳{Number(p.amount).toLocaleString()}</Text><Text>{p.status} · {p.receipt_number??'Receipt pending'}</Text><Text>{p.paid_at?new Date(p.paid_at).toLocaleDateString():'Not paid yet'}</Text></Card>)}{!payments.length&&<Card><Text>No payment history is available.</Text></Card>}</Screen></ScrollView>;
}
