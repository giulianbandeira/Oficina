import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dimensions } from 'react-native';
import { useAccount } from './useAccount';
import { useWorkshop } from './useWorkshop';
import { EditorTarget } from './useEditor';
import { Client, Employee, Order, Part, statuses } from '@/services/workshop';
export type Section = 'dashboard' | 'orders' | 'inventory' | 'finance' | 'management';
export type ListItem = { kind: 'order'; value: Order } | { kind: 'part'; value: Part } | { kind: 'client'; value: Client } | { kind: 'employee'; value: Employee };
export function useWorkspace(section: Section) {
 const workshop = useWorkshop(); const { data, stats } = workshop; const account = useAccount();
 const [refreshing, setRefreshing] = useState(false);
 const refresh = useCallback(async () => { setRefreshing(true); try { await workshop.refresh(); } catch { /* The cloud error is displayed by the workspace. */ } finally { setRefreshing(false); } }, [workshop.refresh]);
 const [search, setSearch] = useState(''); const [filter, setFilter] = useState('Todas'); const [mine, setMine] = useState(false); const [group, setGroup] = useState('Empresa'); const [editor, setEditor] = useState<EditorTarget | null>(null); const [width, setWidth] = useState(375);
 useEffect(() => { const update = () => setWidth(Dimensions.get('window').width || 375); update(); const sub = Dimensions.addEventListener('change', update); return () => sub.remove(); }, []);
 const items = useMemo<ListItem[]>(() => { const query = search.trim().toLowerCase(); if (section === 'inventory') return data.parts.filter(p => (!query || `${p.name} ${p.sku}`.toLowerCase().includes(query)) && (filter !== 'Estoque baixo' || p.stock <= p.minimum)).map(value => ({ kind: 'part', value }));
 if (section === 'management') { if (group === 'Clientes') return data.clients.filter(c => `${c.name} ${c.phone}`.toLowerCase().includes(query)).map(value => ({ kind: 'client', value })); if (group === 'Equipe') return data.employees.filter(e => `${e.name} ${e.role}`.toLowerCase().includes(query)).map(value => ({ kind: 'employee', value })); return []; }
 let orders = data.orders.filter(o => `${o.number} ${o.device} ${data.clients.find(c => c.id === o.clientId)?.name || ''}`.toLowerCase().includes(query));
 if (section === 'orders') orders = orders.filter(o => (filter === 'Todas' || o.status === filter) && (!mine || o.employeeId === data.activeEmployeeId));
 if (section === 'finance' && filter === 'Pendentes') orders = orders.filter(o => o.paid < o.labor + o.quantity * o.partPrice);
 if (section === 'dashboard') orders = orders.filter(o => o.status !== 'Entregue').slice(0, 4);
 return orders.map(value => ({ kind: 'order', value })); }, [data, section, search, filter, mine, group]);
 const newTarget: EditorTarget = { kind: section === 'inventory' ? 'part' : section === 'management' ? group === 'Clientes' ? 'client' : group === 'Equipe' ? 'employee' : 'company' : 'order' };
 const distribution = useMemo(() => statuses.map(status => ({ status, count: data.orders.filter(o => o.status === status).length })), [data.orders]);
 return { ...workshop, refresh, refreshing, logout: account.logout, accountEmail: account.user?.email || '', hasAccount: Boolean(account.user), accountLoading: account.loading, logoutPending: account.pending, items, search, setSearch, filter, setFilter, mine, setMine, group, setGroup, editor, setEditor, width, newTarget, distribution, activeEmployee: data.employees.find(e => e.id === data.activeEmployeeId), stats };
}
