import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAlert } from '@/template';
import { colors, money, radius, spacing } from '@/constants/theme';
import { EditorTarget, useEditor } from '@/hooks/useEditor';
import { statuses } from '@/services/workshop';
import { Button, Chip, Field } from '@/components/ui/Controls';
interface EditorProps { target: EditorTarget; onClose: () => void }
export function Editor({ target, onClose }: EditorProps) {
 const { values, set, save, error, deleteItem, data, estimate } = useEditor(target, onClose); const { showAlert } = useAlert();
 const titles = { order: 'Ordem de serviço', client: 'Cliente', employee: 'Funcionário', part: 'Peça', company: 'Minha empresa' };
 const field = (key: string, label: string, numeric = false, multiline = false, placeholder = '') => <Field key={key} label={label} value={values[key] || ''} onChangeText={v => set(key, v)} numeric={numeric} multiline={multiline} placeholder={placeholder} />;
 const choices = (key: string, label: string, items: { id: string; name: string }[]) => <View style={s.field}><Text style={s.label}>{label}</Text><View style={s.wrap}>{items.map(x => <Chip key={x.id} label={x.name} selected={values[key] === x.id} onPress={() => set(key, x.id)} />)}</View>{items.length === 0 ? <Text style={s.hint}>Cadastre em Gestão antes de criar uma ordem.</Text> : null}</View>;
 return <Modal visible animationType="slide" onRequestClose={onClose}><SafeAreaView style={s.safe} edges={['top', 'bottom']}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.flex}><View style={s.header}><View><Text style={s.eyebrow}>{target.id ? 'EDITAR CADASTRO' : 'NOVO CADASTRO'}</Text><Text style={s.title}>{titles[target.kind]}</Text></View><Pressable accessibilityLabel="Fechar formulário" onPress={onClose} style={({ pressed }) => [s.close, { opacity: pressed ? 0.5 : 1 }]}><Feather name="x" size={24} color={colors.text} /></Pressable></View><ScrollView style={s.flex} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={s.form}>
 {target.kind === 'order' ? <>
 <View style={s.notice}><Feather name="clipboard" size={20} color={colors.accent} /><Text style={s.noticeText}>Do recebimento à entrega, tudo em um só lugar.</Text></View>
 {choices('clientId', 'Cliente *', data.clients)}{choices('employeeId', 'Técnico responsável *', data.employees)}
 {field('device', 'Equipamento *', false, false, 'Ex.: iPhone 13, Notebook Dell')}{field('serial', 'Número de série / IMEI')}{field('problem', 'Defeito relatado *', false, true)}
 {choices('status', 'Etapa do atendimento', statuses.map(x => ({ id: x, name: x })))}
 {field('due', 'Previsão de entrega', false, false, 'AAAA-MM-DD')}
 <Text style={s.section}>Peças e orçamento</Text>{choices('partId', 'Peça utilizada', [{ id: '', name: 'Sem peça' }, ...data.parts.map(p => ({ id: p.id, name: `${p.name} · ${p.stock} un.` }))])}
 {values.partId ? field('quantity', 'Quantidade *', true) : null}{field('labor', 'Mão de obra (R$)', true)}{field('paid', 'Valor já recebido (R$)', true)}
 <View style={s.estimate}><Text style={s.label}>Total do orçamento</Text><Text style={s.amount}>{money(estimate)}</Text><Text style={s.hint}>Peças pelo preço registrado + mão de obra</Text></View>
 {field('notes', 'Diagnóstico e observações', false, true)}
 </> : null}
 {target.kind === 'client' ? <>{field('name', 'Nome completo *')}{field('phone', 'Telefone / WhatsApp *')}{field('email', 'E-mail')}</> : null}
 {target.kind === 'employee' ? <><View style={s.notice}><Text style={s.noticeText}>Cadastro local da equipe. Acesso individual autenticado será uma próxima etapa.</Text></View>{field('name', 'Nome completo *')}{field('role', 'Função *')}{field('phone', 'Telefone')}</> : null}
 {target.kind === 'part' ? <>{field('name', 'Nome da peça *')}{field('sku', 'Código / SKU *')}{field('stock', 'Quantidade em estoque *', true)}{field('minimum', 'Estoque mínimo', true)}{field('cost', 'Custo unitário (R$)', true)}{field('price', 'Preço de venda (R$)', true)}<Text style={s.hint}>O estoque é baixado ao incluir a peça em uma ordem. Ao excluir a ordem, a peça retorna.</Text></> : null}
 {target.kind === 'company' ? <>{field('name', 'Nome da empresa *')}{field('document', 'CNPJ')}{field('phone', 'Telefone')}{field('address', 'Endereço')}</> : null}
 {error ? <View accessibilityRole="alert" style={s.error}><Feather name="alert-circle" size={18} color={colors.danger} /><Text style={s.errorText}>{error}</Text></View> : null}
 <Button label="Salvar alterações" icon="check" onPress={save} />
 {target.id && target.kind !== 'company' ? <Pressable style={({ pressed }) => [s.delete, { opacity: pressed ? 0.6 : 1 }]} onPress={() => showAlert('Excluir cadastro?', target.kind === 'order' ? 'A ordem será excluída e as peças retornarão ao estoque.' : 'Esta ação não pode ser desfeita.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Excluir', style: 'destructive', onPress: deleteItem }])}><Feather name="trash-2" size={18} color={colors.danger} /><Text style={s.errorText}>Excluir {titles[target.kind].toLowerCase()}</Text></Pressable> : null}
 </ScrollView></KeyboardAvoidingView></SafeAreaView></Modal>;
}
const s = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.surface }, flex: { flex: 1 }, header: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: spacing.lg, borderBottomWidth: 1, borderColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, eyebrow: { color: colors.accent, fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: spacing.xs }, title: { fontSize: 22, fontWeight: '700', color: colors.text }, close: { height: 48, width: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.canvas }, form: { padding: spacing.lg, gap: spacing.lg, width: '100%', maxWidth: 720, alignSelf: 'center', paddingBottom: spacing.xxl }, field: { gap: spacing.sm }, label: { fontSize: 16, fontWeight: '600', color: colors.text, includeFontPadding: false }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }, hint: { fontSize: 14, lineHeight: 22, color: colors.subtle }, section: { fontSize: 20, fontWeight: '700', color: colors.text }, notice: { padding: spacing.md, backgroundColor: colors.primarySoft, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, noticeText: { fontSize: 16, lineHeight: 26, color: colors.blue, flex: 1 }, estimate: { backgroundColor: colors.primarySoft, padding: spacing.lg, gap: spacing.sm, borderRadius: radius.md }, amount: { fontSize: 32, fontWeight: '700', color: colors.accent, includeFontPadding: false }, error: { backgroundColor: colors.dangerSoft, padding: spacing.md, borderRadius: radius.sm, flexDirection: 'row', gap: spacing.sm }, errorText: { fontSize: 14, color: colors.danger, flexShrink: 1 }, delete: { minHeight: 48, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.sm } });
