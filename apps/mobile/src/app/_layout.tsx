import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from '../context/AppContext';
import AppNavigator from '../navigation/AppNavigator';

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="auto" />
      <AppNavigator />
    </AppProvider>
  );
}
