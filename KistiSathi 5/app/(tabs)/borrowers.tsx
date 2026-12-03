import React,{useEffect,useState} from 'react';
import {ScrollView,Text,Alert} from 'react-native';
import {supabase} from '@/lib/supabase';
import {Screen,Heading,Card,Field} from '@/components/UI';
export default function Borrowers(){const [rows,setRows]=useState<any[]>([]);const [q,setQ]=useState('');
 useEffect(()=>{(async()=>{const {data,error}=await supabase.from('borrowers').select('id,full_name,phone,borrower_code').order('full_name');if(error)Alert.alert('Could not load borrowers',error.message);else setRows(data??[])})();},[]);
 const filtered=rows.filter(r=>(r.full_name??'').toLowerCase().includes(q.toLowerCase())||(r.borrower_code??'').toLowerCase().includes(q.toLowerCase()));
 return <ScrollView><Screen><Heading title="Borrower directory" subtitle="Borrowers accessible to your field assignment."/><Field label="Search" value={q} onChangeText={setQ} placeholder="Name or borrower ID"/>{filtered.map(r=><Card key={r.id}><Text style={{fontWeight:'800'}}>{r.full_name}</Text><Text>{r.borrower_code} · {r.phone}</Text></Card>)}{!filtered.length&&<Card><Text>No matching borrower records.</Text></Card>}</Screen></ScrollView>;
}
