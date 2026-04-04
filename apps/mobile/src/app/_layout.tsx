import React from 'react';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

const theme = {
  colors: {
    primary: '#10B981',
    secondary: '#F59E0B',
    error: '#EF4444',
    background: '#FFFFFF',
    surface: '#F9FAFB',
    text: '#111827',
    onSurface: '#6B7280',
    accent: '#3B82F6'
  }
};

export default function RootLayout() {
  return (
    <PaperProvider theme={theme}>
      <StatusBar style="auto" />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="check" options={{ title: 'Ergebnis' }} />
      </Stack>
    </PaperProvider>
  );
}
