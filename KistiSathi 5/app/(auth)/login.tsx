import React from 'react';
import { Text, View, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { Screen, Heading, Card, PrimaryButton } from '@/components/UI';
import { theme } from '@/lib/theme';

export default function Login() {
  const { signIn } = useAuth();
  const enter = (role:'borrower'|'field_manager'|'branch_manager') => {
    signIn(role);
    router.replace('/(tabs)');
  };
  return <ScrollView contentContainerStyle={{flexGrow:1}}><Screen style={{justifyContent:'center',padding:24}}>
    <View style={{alignItems:'center',gap:8,marginBottom:20}}>
      <View style={{width:68,height:68,borderRadius:22,backgroundColor:theme.colors.forest,alignItems:'center',justifyContent:'center'}}><Text style={{color:'white',fontSize:30,fontWeight:'900'}}>ক</Text></View>
      <Text style={{fontSize:30,fontWeight:'900',color:theme.colors.forest}}>KistiSathi</Text>
      <Text style={{color:theme.colors.muted}}>Your trusted instalment companion</Text>
      <Text style={{color:theme.colors.green,fontWeight:'700'}}>INTERACTIVE DEMO · NO ACCOUNT REQUIRED</Text>
    </View>
    <Card><Heading title="Welcome to the demo" subtitle="Choose a sample role to explore the app. No email, password, server, or database is needed."/>
      <PrimaryButton title="Continue as Borrower" onPress={()=>enter('borrower')}/>
      <PrimaryButton title="Continue as Field Manager" onPress={()=>enter('field_manager')}/>
      <PrimaryButton title="Continue as Branch Manager" onPress={()=>enter('branch_manager')}/>
      <TouchableOpacity onPress={()=>Alert.alert('Demo mode','All information is sample data. Changes are temporary and are not saved to a server.')}><Text style={{textAlign:'center',color:theme.colors.green,fontWeight:'700',marginTop:12}}>About this demo</Text></TouchableOpacity>
    </Card>
  </Screen></ScrollView>;
}
