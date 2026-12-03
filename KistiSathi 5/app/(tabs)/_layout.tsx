import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { roleNavigation } from '@/lib/navigation';
import { theme } from '@/lib/theme';

const routeNames = ['index','cases','borrowers','loan','passbook','reports','complaints','voice','profile','notifications','help'];
export default function TabsLayout() {
  const { profile } = useAuth();
  const role = profile?.role ?? 'borrower';
  const items = roleNavigation[role];
  return <Tabs screenOptions={{ headerShown:false, tabBarActiveTintColor:theme.colors.green, tabBarInactiveTintColor:theme.colors.muted, tabBarStyle:{height:64,paddingBottom:8,paddingTop:6,backgroundColor:'white'} }}>
    {routeNames.map(name => {
      const item = items.find(candidate => (candidate.route === '/' ? 'index' : candidate.route.slice(1)) === name);
      return <Tabs.Screen key={name} name={name} options={{
        title: item?.title ?? name,
        href: item ? undefined : null,
        tabBarIcon: item ? ({color,size}) => <Ionicons name={item.icon as any} size={size} color={color}/> : undefined
      }} />;
    })}
  </Tabs>;
}
