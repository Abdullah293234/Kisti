import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/lib/auth';
import { roleNavigation } from '@/lib/navigation';
import { theme } from '@/lib/theme';
import { useSettings } from '@/lib/settings';

const routeNames = ['index', 'cases', 'borrowers', 'loan', 'passbook', 'reports', 'complaints', 'voice', 'profile', 'notifications', 'help', 'policy'];

export default function TabsLayout() {
  const { profile } = useAuth();
  const { t } = useSettings();
  const role = profile?.role ?? 'borrower';
  const items = roleNavigation[role];
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.green,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarLabelStyle: { fontSize: 10.5, fontWeight: '700' },
        tabBarStyle: {
          height: 64, paddingBottom: 8, paddingTop: 6,
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1, borderTopColor: theme.colors.border
        }
      }}>
      {routeNames.map(name => {
        const item = items.find(c => (c.route === '/' ? 'index' : c.route.slice(1)) === name);
        return (
          <Tabs.Screen key={name} name={name} options={{
            title: item ? t(item.title) : name[0].toUpperCase() + name.slice(1),
            href: item ? undefined : null,
            tabBarIcon: item ? ({ color, size, focused }) => (
              <Ionicons name={focused ? item.icon.replace('-outline', '') as any : item.icon as any} size={size} color={color} />
            ) : undefined
          }} />
        );
      })}
    </Tabs>
  );
}
