import React from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from '@/lib/auth';
import { ToastProvider } from '@/components/Toast';
import { StatusBar } from 'expo-status-bar';
import { theme } from '@/lib/theme';
export default function RootLayout() {
  return (
    <AuthProvider>
      <ToastProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }} />
      </ToastProvider>
    </AuthProvider>
  );
}
