import React, { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useAuth } from '@/template';
import { Client, Company, createWorkshopCompany, Employee, initialData, loadWorkshop, Order, Part, persistWorkshop, validateOrderStock, Workshop } from '@/services/workshop';

interface WorkshopContextType {
 data: Workshop; ready: boolean; companyId: string | null; role: 'owner' | 'member' | null;
 saving: boolean; storageError: string; lastSynced: string;
 refresh: () => Promise<void>; createCompany: (company: Company) => Promise<void>;
 saveCompany: (value: Company) => Promise<void>; saveClient: (value: Client) => Promise<void>;
 saveEmployee: (value: Employee) => Promise<void>; savePart: (value: Part) => Promise<void>; saveOrder: (value: Order) => Promise<void>;
 remove: (kind: 'clients' | 'employees' | 'parts' | 'orders', id: string) => Promise<void>;
 selectEmployee: (id: string) => void;
}
export const WorkshopContext = createContext<WorkshopContextType | undefined>(undefined);
export function WorkshopProvider({ children }: { children: React.ReactNode }) {
 const { user, loading } = useAuth();
 const [data, setData] = useState<Workshop>(initialData);
 const [ready, setReady] = useState(false);
 const [companyId, setCompanyId] = useState<string | null>(null);
 const [role, setRole] = useState<'owner' | 'member' | null>(null);
 const [saving, setSaving] = useState(false);
 const [storageError, setStorageError] = useState('');
 const [lastSynced, setLastSynced] = useState('');
 const [sessionIdentity, setSessionIdentity] = useState('');
 const dataRef = useRef(data);
 const companyRef = useRef<string | null>(null);
 const roleRef = useRef<'owner' | 'member' | null>(null);
 const userIdRef = useRef('');
 const revisionRef = useRef(0);
 const savingRef = useRef(false);
 const fetchingRef = useRef<number | null>(null);
 const requestRef = useRef(0);
 const epochRef = useRef(0);
 const mutationRef = useRef(0);

 const refresh = useCallback(async () => {
  const userId = userIdRef.current;
  if (!userId || savingRef.current || fetchingRef.current !== null) return;
  const epoch = epochRef.current;
  const mutation = mutationRef.current;
  const request = ++requestRef.current;
  fetchingRef.current = request;
  try {
   const snapshot = await loadWorkshop(userId);
   if (epoch !== epochRef.current || mutation !== mutationRef.current || savingRef.current || fetchingRef.current !== request) return;
   if (snapshot) {
    const activeEmployeeId = snapshot.data.employees.some(e => e.id === dataRef.current.activeEmployeeId) ? dataRef.current.activeEmployeeId : '';
    const next = { ...snapshot.data, activeEmployeeId };
    dataRef.current = next; setData(next);
    companyRef.current = snapshot.companyId; setCompanyId(snapshot.companyId);
    roleRef.current = snapshot.role; setRole(snapshot.role);
    revisionRef.current = snapshot.revision;
    setLastSynced(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
   } else {
    const next = initialData(); dataRef.current = next; setData(next);
    companyRef.current = null; setCompanyId(null); roleRef.current = null; setRole(null); revisionRef.current = 0; setLastSynced('');
   }
   setStorageError('');
  } catch (cause) {
   if (epoch === epochRef.current && fetchingRef.current === request && mutation === mutationRef.current) setStorageError(cause instanceof Error ? cause.message : 'Não foi possível acessar a nuvem. Verifique sua conexão.');
   throw cause;
  } finally {
   if (epoch === epochRef.current && fetchingRef.current === request) { fetchingRef.current = null; setReady(true); }
  }
 }, []);

 useEffect(() => {
  epochRef.current += 1;
  userIdRef.current = loading ? '' : user?.id || '';
  setSessionIdentity(userIdRef.current);
  const empty = initialData(); dataRef.current = empty; setData(empty);
  companyRef.current = null; setCompanyId(null); roleRef.current = null; setRole(null);
  revisionRef.current = 0; savingRef.current = false; fetchingRef.current = null; mutationRef.current = 0;
  setSaving(false); setStorageError(''); setLastSynced(''); setReady(!loading && !user);
  if (loading || !user) return;
  void refresh().catch(() => undefined);
  const timer = setInterval(() => { if (AppState.currentState === 'active' || AppState.currentState == null) void refresh().catch(() => undefined); }, 15000);
  const subscription = AppState.addEventListener('change', state => { if (state === 'active') void refresh().catch(() => undefined); });
  return () => { clearInterval(timer); subscription.remove(); epochRef.current += 1; };
 }, [user?.id, loading, refresh]);

 const commit = useCallback(async (next: Workshop) => {
  if (!userIdRef.current || !companyRef.current) throw new Error('Entre na sua conta e cadastre a empresa antes de salvar.');
  if (savingRef.current) throw new Error('Aguarde a confirmação do salvamento em andamento.');
  const epoch = epochRef.current;
  const previous = dataRef.current;
  const id = companyRef.current;
  savingRef.current = true; setSaving(true); mutationRef.current += 1;
  dataRef.current = next; setData(next); setStorageError('');
  try {
   const revision = await persistWorkshop(id, revisionRef.current, next);
   if (epoch !== epochRef.current) throw new Error('A sessão mudou. Entre novamente para continuar.');
   revisionRef.current = revision;
   setLastSynced(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
  } catch (cause) {
   if (epoch === epochRef.current) {
    dataRef.current = previous; setData(previous);
    savingRef.current = false; setSaving(false); fetchingRef.current = null;
    try { await refresh(); } catch { /* Keep the save error and editor contents available for retry. */ }
    if (epoch === epochRef.current) setStorageError(cause instanceof Error ? cause.message : 'Alteração não salva. Verifique a conexão e tente novamente.');
   }
   throw cause;
  } finally { if (epoch === epochRef.current) { savingRef.current = false; setSaving(false); } }
 }, [refresh]);

 const createCompany = useCallback(async (company: Company) => {
  if (!userIdRef.current) throw new Error('Entre na sua conta para cadastrar a empresa.');
  if (savingRef.current) throw new Error('Aguarde o cadastro em andamento.');
  const epoch = epochRef.current;
  savingRef.current = true; setSaving(true); mutationRef.current += 1;
  try { await createWorkshopCompany(company); }
  finally { if (epoch === epochRef.current) { savingRef.current = false; setSaving(false); } }
  if (epoch !== epochRef.current) throw new Error('A sessão mudou. Entre novamente para continuar.');
  fetchingRef.current = null;
  await refresh();
  if (epoch !== epochRef.current) throw new Error('A sessão mudou. Entre novamente para continuar.');
  if (!companyRef.current) throw new Error('A empresa ainda não foi confirmada. Atualize a página e tente novamente.');
 }, [refresh]);
 const saveCompany = useCallback(async (company: Company) => {
  if (roleRef.current !== 'owner') throw new Error('Somente o responsável pode editar a empresa.');
  if (!company.name.trim() || company.name.trim().length > 120) throw new Error('Informe o nome da empresa com até 120 caracteres.');
  await commit({ ...dataRef.current, company });
 }, [commit]);
 const saveClient = useCallback(async (value: Client) => { const d = dataRef.current; await commit({ ...d, clients: d.clients.some(x => x.id === value.id) ? d.clients.map(x => x.id === value.id ? value : x) : [...d.clients, value] }); }, [commit]);
 const saveEmployee = useCallback(async (value: Employee) => { const d = dataRef.current; await commit({ ...d, employees: d.employees.some(x => x.id === value.id) ? d.employees.map(x => x.id === value.id ? value : x) : [...d.employees, value] }); }, [commit]);
 const savePart = useCallback(async (value: Part) => { const d = dataRef.current; await commit({ ...d, parts: d.parts.some(x => x.id === value.id) ? d.parts.map(x => x.id === value.id ? value : x) : [...d.parts, value] }); }, [commit]);
 const saveOrder = useCallback(async (value: Order) => { await commit(validateOrderStock(dataRef.current, value)); }, [commit]);
 const selectEmployee = useCallback((activeEmployeeId: string) => {
  if (savingRef.current || !dataRef.current.employees.some(e => e.id === activeEmployeeId)) return;
  mutationRef.current += 1;
  const next = { ...dataRef.current, activeEmployeeId }; dataRef.current = next; setData(next);
 }, []);
 const remove = useCallback(async (kind: 'clients' | 'employees' | 'parts' | 'orders', id: string) => {
  let d = dataRef.current;
  if (kind !== 'orders' && d.orders.some(o => kind === 'clients' ? o.clientId === id : kind === 'employees' ? o.employeeId === id : o.partId === id)) throw new Error('Este cadastro está vinculado a uma ordem de serviço.');
  if (kind === 'orders') {
   const order = d.orders.find(x => x.id === id);
   d = { ...d, parts: d.parts.map(p => p.id === order?.partId ? { ...p, stock: p.stock + (order?.quantity || 0) } : p) };
  }
  const next = { ...d, [kind]: d[kind].filter(x => x.id !== id) };
  if (kind === 'employees' && d.activeEmployeeId === id) next.activeEmployeeId = '';
  await commit(next);
 }, [commit]);
 const current = !loading && sessionIdentity === (user?.id || '');
 return <WorkshopContext.Provider value={{ data: current ? data : initialData(), ready: current && ready, companyId: current ? companyId : null, role: current ? role : null, saving: current && saving, storageError: current ? storageError : '', lastSynced: current ? lastSynced : '', refresh, createCompany, saveCompany, saveClient, saveEmployee, savePart, saveOrder, remove, selectEmployee }}>{children}</WorkshopContext.Provider>;
}
