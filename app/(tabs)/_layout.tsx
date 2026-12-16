import React from 'react';
import Tabs from 'expo-router/tabs';
import { Feather } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
export default function TabLayout() {
 const insets = useSafeAreaInsets();
 return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.subtle, tabBarActiveBackgroundColor: colors.primarySoft, tabBarItemStyle: { borderRadius: 12, marginHorizontal: 2 }, tabBarLabelStyle: { fontSize: 11, fontWeight: '600', includeFontPadding: false }, tabBarStyle: { height: Platform.select({ ios: insets.bottom + 60, android: insets.bottom + 60, default: 70 }), paddingTop: 8, paddingBottom: Platform.select({ ios: insets.bottom + 8, android: insets.bottom + 8, default: 8 }), paddingHorizontal: 16, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, elevation: 0 } }}>
 <Tabs.Screen name="index" options={{ title: 'Painel', tabBarIcon: ({ color, size }) => <Feather name="grid" size={24} color={color} /> }} />
 <Tabs.Screen name="orders" options={{ title: 'Serviços', tabBarIcon: ({ color, size }) => <Feather name="clipboard" size={24} color={color} /> }} />
 <Tabs.Screen name="inventory" options={{ title: 'Peças', tabBarIcon: ({ color, size }) => <Feather name="box" size={24} color={color} /> }} />
 <Tabs.Screen name="finance" options={{ title: 'Financeiro', tabBarIcon: ({ color, size }) => <Feather name="pie-chart" size={24} color={color} /> }} />
 <Tabs.Screen name="management" options={{ title: 'Gestão', tabBarIcon: ({ color, size }) => <Feather name="users" size={24} color={color} /> }} />
 </Tabs>;
}
