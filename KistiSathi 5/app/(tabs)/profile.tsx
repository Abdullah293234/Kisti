import React from 'react';
import {ScrollView,Text,Alert} from 'react-native';
import {router} from 'expo-router';
import {useAuth} from '@/lib/auth';
import {Screen,Heading,Card,PrimaryButton} from '@/components/UI';
import {roleLabels} from '@/lib/navigation';
export default function Profile(){
 const {profile,session,signOut}=useAuth();
 return <ScrollView><Screen><Heading title="Profile" subtitle="Demo account details."/>
 <Card><Text style={{fontWeight:'800',fontSize:20}}>{profile?.full_name??'Demo profile'}</Text><Text>{session?.user.email}</Text><Text>{profile?.phone}</Text><Text>{profile?.role?roleLabels[profile.role]:'Demo role'}</Text><Text style={{marginTop:8,color:'#258052'}}>Demo account · no real personal data</Text></Card>
 <PrimaryButton title="Switch demo role" onPress={()=>{signOut();router.replace('/(auth)/login')}}/>
 <PrimaryButton title="Sign out" onPress={()=>{signOut();router.replace('/(auth)/login')}}/>
 </Screen></ScrollView>;
}