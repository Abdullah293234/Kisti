import React,{useEffect,useState} from 'react';
import {ScrollView,Text,Alert} from 'react-native';
import {supabase} from '@/lib/supabase';
import {useAuth} from '@/lib/auth';
import {Screen,Heading,Card} from '@/components/UI';
export default function Loan(){const {profile}=useAuth();const [loans,setLoans]=useState<any[]>([]);
 useEffect(()=>{(async()=>{if(!profile)return;const {data: borrower}=await supabase.from('borrowers').select('id').eq('profile_id',profile.id).maybeSingle();if(!borrower){setLoans([]);return;}const {data,error}=await supabase.from('loans').select('id,loan_number,principal_amount,outstanding_amount,status,started_at').eq('borrower_id',borrower.id);if(error)Alert.alert('Loan details unavailable',error.message);else setLoans(data??[])})();},[profile]);
 return <ScrollView><Screen><Heading title="Loan details" subtitle="Your current loan accounts."/>{loans.map(l=><Card key={l.id}><Text style={{fontWeight:'800'}}>{l.loan_number}</Text><Text>Principal: ৳{Number(l.principal_amount).toLocaleString()}</Text><Text>Outstanding: ৳{Number(l.outstanding_amount).toLocaleString()}</Text><Text>Status: {l.status}</Text></Card>)}{!loans.length&&<Card><Text>No loan is linked to this profile yet.</Text></Card>}</Screen></ScrollView>;
}
