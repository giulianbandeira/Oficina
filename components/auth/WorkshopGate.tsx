import React, { memo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useWorkshop } from '@/hooks/useWorkshop';
import { useAccount } from '@/hooks/useAccount';
import { Button } from '@/components/ui/Controls';
import { colors, radius, spacing } from '@/constants/theme';

export function WorkshopLoading() {
 return <SafeAreaView edges={['top', 'bottom']} style={s.safe}><StatusBar style="light" /><ActivityIndicator color={colors.accent} /><Text style={s.description}>Conectando sua oficina...</Text></SafeAreaView>;
}
interface WorkshopUnavailableProps { message: string; onRetry: () => void; onLogout: () => void; pending?: boolean }
export const WorkshopUnavailable = memo(function WorkshopUnavailable({ message, onRetry, onLogout, pending = false }: WorkshopUnavailableProps) {
 return <SafeAreaView edges={['top', 'bottom']} style={s.safe}><StatusBar style="light" /><View style={s.card}><Feather name="cloud-off" size={40} color={colors.accent} /><Text style={s.title}>Sua oficina está na nuvem</Text><View style={s.error}><Feather name="alert-circle" size={20} color={colors.danger} /><Text accessibilityRole="alert" style={s.errorText}>{message}</Text></View><Text style={s.description}>Verifique sua conexão para consultar os dados da empresa. Nenhuma base local será usada.</Text><Button label="Tentar novamente" icon="refresh-cw" onPress={onRetry} disabled={pending} /><Button label="Sair da conta" icon="log-out" secondary onPress={onLogout} loading={pending} /></View></SafeAreaView>;
});
export function WorkshopGate() {
 const w = useWorkshop(); const account = useAccount();
 if (account.loading) return <WorkshopLoading />;
 if (!account.user) return <Redirect href="/login" />;
 if (!w.ready) return <WorkshopLoading />;
 if (!w.companyId && w.storageError) return <WorkshopUnavailable message={w.storageError} onRetry={() => { void w.refresh().catch(() => undefined); }} onLogout={account.logout} pending={account.pending} />;
 return <Redirect href={w.companyId ? '/(tabs)' : '/company'} />;
}
const s = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.md }, card: { width: '100%', maxWidth: 520, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.lg, borderWidth: 1, borderColor: colors.border }, title: { fontSize: 22, fontWeight: '700', color: colors.text, includeFontPadding: false }, description: { fontSize: 16, lineHeight: 26, color: colors.subtle }, error: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.dangerSoft, borderRadius: radius.sm }, errorText: { flex: 1, fontSize: 16, lineHeight: 26, color: colors.danger } });
