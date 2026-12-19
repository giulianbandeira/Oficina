import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AlertProvider, AuthProvider } from '@/template';
import { WorkshopProvider } from '@/contexts/WorkshopContext';
import { colors } from '@/constants/theme';
export default function RootLayout() {
 return <AlertProvider><SafeAreaProvider><AuthProvider><WorkshopProvider><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}><Stack.Screen name="index" /><Stack.Screen name="login" /><Stack.Screen name="company" /><Stack.Screen name="(tabs)" /></Stack></WorkshopProvider></AuthProvider></SafeAreaProvider></AlertProvider>;
}
