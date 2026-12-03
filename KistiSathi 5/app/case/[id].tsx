import React,{useEffect,useState} from 'react';
import {ScrollView,Text,Alert} from 'react-native';
import {useLocalSearchParams} from 'expo-router';
import {supabase} from '@/lib/supabase';
import {Screen,Heading,Card} from '@/components/UI';
export default function CaseDetail(){const {id}=useLocalSearchParams<{id:string}>();const [item,setItem]=useState<any>(null);const [logs,setLogs]=useState<any[]>([]);
 useEffect(()=>{(async()=>{const [{data,error},{data:activity}]=await Promise.all([supabase.from('hardship_cases').select('*').eq('id',id).single(),supabase.from('case_activity_logs').select('*').eq('case_id',id).order('created_at',{ascending:false})]);if(error)Alert.alert('Case unavailable',error.message);setItem(data);setLogs(activity??[])})();},[id]);
 return <ScrollView><Screen><Heading title="Case details" subtitle={item?.case_number??String(id)}/><Card><Text style={{fontWeight:'800'}}>Status: {item?.status??'Loading…'}</Text><Text>Reason: {item?.reason}</Text><Text>{item?.description}</Text></Card><Heading title="Activity timeline"/>{logs.map(l=><Card key={l.id}><Text style={{fontWeight:'700'}}>{l.action}</Text><Text>{l.note}</Text><Text>{new Date(l.created_at).toLocaleString()}</Text></Card>)}</Screen></ScrollView>;
}
