import { getSupabaseClient } from '@/template';
export type Status = 'Recebido' | 'Em diagnóstico' | 'Aguardando aprovação' | 'Em reparo' | 'Pronto' | 'Entregue';
export const statuses: Status[] = ['Recebido', 'Em diagnóstico', 'Aguardando aprovação', 'Em reparo', 'Pronto', 'Entregue'];
export interface Company { name: string; document: string; phone: string; address: string }
export interface Client { id: string; name: string; phone: string; email: string }
export interface Employee { id: string; name: string; role: string; phone: string }
export interface Part { id: string; name: string; sku: string; stock: number; minimum: number; cost: number; price: number }
export interface Order { id: string; number: number; clientId: string; employeeId: string; device: string; serial: string; problem: string; notes: string; status: Status; labor: number; paid: number; partId: string; quantity: number; partPrice: number; partCost: number; date: string; due: string }
export interface Workshop { company: Company; clients: Client[]; employees: Employee[]; parts: Part[]; orders: Order[]; activeEmployeeId: string }
export interface CloudWorkshop { companyId: string; role: 'owner' | 'member'; revision: number; data: Workshop }
export const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
export const totalOrder = (o: Order) => o.labor + o.quantity * o.partPrice;
export const today = () => new Date().toISOString().slice(0, 10);
export const dateLabel = (date: string) => date ? date.split('-').reverse().join('/') : 'Não definida';
export const initialData = (): Workshop => ({
 company: { name: '', document: '', phone: '', address: '' },
 activeEmployeeId: '', clients: [], employees: [], parts: [], orders: []
});

export async function loadWorkshop(userId: string): Promise<CloudWorkshop | null> {
 const client = getSupabaseClient();
 const membership = await client.from('workshop_memberships').select('company_id, role').eq('user_id', userId).maybeSingle();
 if (membership.error) throw new Error(`Não foi possível consultar sua empresa: ${membership.error.message}`);
 if (!membership.data) return null;
 const companyId = membership.data.company_id as string;
 const [company, state] = await Promise.all([
  client.from('workshop_companies').select('name, document, phone, address').eq('id', companyId).single(),
  client.from('workshop_state').select('data, revision').eq('company_id', companyId).single()
 ]);
 if (company.error) throw new Error(`Não foi possível carregar a empresa: ${company.error.message}`);
 if (state.error) throw new Error(`Não foi possível carregar os dados: ${state.error.message}`);
 const stored = state.data.data as Partial<Workshop>;
 if (!stored || !['clients', 'employees', 'parts', 'orders'].every(key => Array.isArray(stored[key as keyof Workshop]))) throw new Error('A base da empresa tem um formato inválido. Contate o suporte.');
 return { companyId, role: membership.data.role === 'owner' ? 'owner' : 'member', revision: Number(state.data.revision), data: { company: company.data as Company, clients: stored.clients!, employees: stored.employees!, parts: stored.parts!, orders: stored.orders!, activeEmployeeId: '' } };
}

export async function createWorkshopCompany(company: Company): Promise<void> {
 const name = company.name.trim();
 if (!name || name.length > 120) throw new Error('Informe o nome da empresa com até 120 caracteres.');
 const { error } = await getSupabaseClient().rpc('create_workshop_company', { p_name: name, p_document: company.document.trim(), p_phone: company.phone.trim(), p_address: company.address.trim() });
 if (error) throw new Error(`Não foi possível cadastrar a empresa: ${error.message}`);
}

export async function persistWorkshop(companyId: string, revision: number, data: Workshop): Promise<number> {
 const payload = { company: data.company, clients: data.clients, employees: data.employees, parts: data.parts, orders: data.orders };
 const bytes = encodeURIComponent(JSON.stringify(payload)).replace(/%[0-9A-F]{2}|./g, 'x').length;
 if (bytes > 700000) throw new Error('A base atingiu o limite de armazenamento desta versão. Contate o suporte antes de incluir mais dados.');
 const result = await getSupabaseClient().rpc('save_workshop_cloud', { p_company_id: companyId, p_revision: revision, p_data: payload });
 if (result.error) throw new Error(`Não foi possível salvar na nuvem: ${result.error.message}`);
 if (typeof result.data !== 'number' && typeof result.data !== 'string') throw new Error('A nuvem não confirmou o salvamento. Atualize os dados antes de tentar novamente.');
 const nextRevision = Number(result.data);
 if (!Number.isSafeInteger(nextRevision) || nextRevision <= revision) throw new Error('A nuvem não confirmou a revisão dos dados. Atualize a oficina antes de tentar novamente.');
 return nextRevision;
}

export function validateOrderStock(data: Workshop, order: Order): Workshop {
 const previous = data.orders.find(o => o.id === order.id);
 const parts = data.parts.map(part => { const returned = previous?.partId === part.id ? previous.quantity : 0; const used = order.partId === part.id ? order.quantity : 0; const stock = part.stock + returned - used; if (stock < 0) throw new Error(`Estoque insuficiente para ${part.name}.`); return { ...part, stock }; });
 return { ...data, parts, orders: previous ? data.orders.map(o => o.id === order.id ? order : o) : [order, ...data.orders] };
}
