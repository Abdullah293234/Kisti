import React, { useState } from 'react';
import { Alert, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Screen, Heading, Card, Field, PrimaryButton } from '@/components/UI';
import { theme } from '@/lib/theme';

export default function Login() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false);
  const login = async () => {
    if (!isSupabaseConfigured) { Alert.alert('Backend not configured','Add your Supabase URL and anon key to .env before signing in.'); return; }
    if (!email || !password) { Alert.alert('Missing details','Enter your email and password.'); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) Alert.alert('Sign in failed',error.message); else router.replace('/(tabs)');
  };
  return <ScrollView contentContainerStyle={{ flexGrow: 1 }}><Screen style={{ justifyContent:'center', padding:24 }}>
    <View style={{ alignItems:'center', gap:8, marginBottom:20 }}>
      <View style={{ width:68,height:68,borderRadius:22,backgroundColor:theme.colors.forest,alignItems:'center',justifyContent:'center' }}><Text style={{color:'white',fontSize:30,fontWeight:'900'}}>ক</Text></View>
      <Text style={{fontSize:30,fontWeight:'900',color:theme.colors.forest}}>KistiSathi</Text>
      <Text style={{color:theme.colors.muted}}>Your trusted instalment companion</Text>
    </View>
    <Card><Heading title="Welcome back" subtitle="Sign in to continue to your workspace" />
      <Field label="Email address" value={email} onChangeText={setEmail} placeholder="name@example.com" />
      <Field label="Password" value={password} onChangeText={setPassword} placeholder="Enter password" secureTextEntry />
      <PrimaryButton title={busy?'Signing in…':'Sign in'} onPress={login} disabled={busy} />
      <TouchableOpacity onPress={async()=>{ if(!email) Alert.alert('Email required','Enter your email first.'); else { const {error}=await supabase.auth.resetPasswordForEmail(email); Alert.alert(error?'Could not send':'Check your email',error?.message??'Password reset instructions have been sent if the account exists.'); } }}><Text style={{textAlign:'center',color:theme.colors.green,fontWeight:'700'}}>Forgot password?</Text></TouchableOpacity>
    </Card>
    {!isSupabaseConfigured && <Text style={{color:theme.colors.warning,textAlign:'center'}}>Setup required: configure Supabase environment variables to enable authentication.</Text>}
  </Screen></ScrollView>;
}
