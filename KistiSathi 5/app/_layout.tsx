import React from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from '@/lib/auth';
import { ToastProvider } from '@/components/Toast';
import { SettingsProvider } from '@/lib/settings';
import { StatusBar } from 'expo-status-bar';
import { theme } from '@/lib/theme';
import { useSettings } from '@/lib/settings';

function ThemedStack() {
  const { dark } = useSettings();
  return <>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }} />
  </>;
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <ToastProvider>
          <ThemedStack />
        </ToastProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}
