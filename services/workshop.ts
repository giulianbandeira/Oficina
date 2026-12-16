import AsyncStorage from '@react-native-async-storage/async-storage';
export type Status = 'Recebido' | 'Em diagnóstico' | 'Aguardando aprovação' | 'Em reparo' | 'Pronto' | 'Entregue';
export const statuses: Status[] = ['Recebido', 'Em diagnóstico', 'Aguardando aprovação', 'Em reparo', 'Pronto', 'Entregue'];
export interface Company { name: string; document: string; phone: string; address: string }
export interface Client { id: string; name: string; phone: string; email: string }
export interface Employee { id: string; name: string; role: string; phone: string }
export interface Part { id: string; name: string; sku: string; stock: number; minimum: number; cost: number; price: number }
export interface Order { id: string; number: number; clientId: string; employeeId: string; device: string; serial: string; problem: string; notes: string; status: Status; labor: number; paid: number; partId: string; quantity: number; partPrice: number; partCost: number; date: string; due: string }
export interface Workshop { company: Company; clients: Client[]; employees: Employee[]; parts: Part[]; orders: Order[]; activeEmployeeId: string }
const key = 'oficina-workshop-v1';
export const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
export const totalOrder = (o: Order) => o.labor + o.quantity * o.partPrice;
export const today = () => new Date().toISOString().slice(0, 10);
export const dateLabel = (date: string) => date ? date.split('-').reverse().join('/') : 'Não definida';
export const initialData = (): Workshop => ({
 company: { name: 'TechFix Assistência', document: '', phone: '(11) 99999-0000', address: 'São Paulo, SP' }, activeEmployeeId: 'e1',
 clients: [{ id: 'c1', name: 'Mariana Costa', phone: '(11) 98812-3040', email: 'mariana@email.com' }, { id: 'c2', name: 'Lucas Ferreira', phone: '(11) 97721-1090', email: '' }, { id: 'c3', name: 'Ana Oliveira', phone: '(11) 96540-1122', email: '' }],
 employees: [{ id: 'e1', name: 'Rafael Santos', role: 'Técnico responsável', phone: '(11) 98800-1122' }, { id: 'e2', name: 'Beatriz Lima', role: 'Técnica de informática', phone: '(11) 97700-3344' }],
 parts: [{ id: 'p1', name: 'Tela iPhone 13', sku: 'TEL-IP13', stock: 8, minimum: 3, cost: 180, price: 320 }, { id: 'p2', name: 'SSD Kingston 480 GB', sku: 'SSD-480', stock: 2, minimum: 3, cost: 160, price: 240 }, { id: 'p3', name: 'Bateria Samsung A54', sku: 'BAT-A54', stock: 5, minimum: 2, cost: 65, price: 120 }, { id: 'p4', name: 'Conector USB-C', sku: 'CON-USBC', stock: 12, minimum: 4, cost: 12, price: 35 }],
 orders: [
 { id: 'o1', number: 1042, clientId: 'c1', employeeId: 'e1', device: 'iPhone 13', serial: 'IP13-1029', problem: 'Tela quebrada após queda. Touch não responde.', notes: 'Cliente solicita orçamento antes do reparo.', status: 'Aguardando aprovação', labor: 130, paid: 0, partId: 'p1', quantity: 1, partPrice: 320, partCost: 180, date: today(), due: today() },
 { id: 'o2', number: 1041, clientId: 'c2', employeeId: 'e2', device: 'Notebook Dell Inspiron', serial: 'DELL-8902', problem: 'Lentidão ao iniciar o sistema.', notes: 'Troca de SSD e instalação do sistema.', status: 'Em reparo', labor: 180, paid: 200, partId: 'p2', quantity: 1, partPrice: 240, partCost: 160, date: today(), due: '' },
 { id: 'o3', number: 1040, clientId: 'c3', employeeId: 'e1', device: 'Samsung Galaxy A54', serial: '', problem: 'Bateria descarrega rapidamente.', notes: 'Testes concluídos, pronto para retirada.', status: 'Pronto', labor: 100, paid: 220, partId: 'p3', quantity: 1, partPrice: 120, partCost: 65, date: today(), due: today() },
 { id: 'o4', number: 1039, clientId: 'c2', employeeId: 'e1', device: 'MacBook Air M1', serial: '', problem: 'Limpeza preventiva e revisão.', notes: '', status: 'Recebido', labor: 150, paid: 0, partId: '', quantity: 0, partPrice: 0, partCost: 0, date: today(), due: '' }
 ]
});
export async function loadWorkshop(): Promise<Workshop> { const raw = await AsyncStorage.getItem(key); return raw ? JSON.parse(raw) : initialData(); }
export async function persistWorkshop(data: Workshop): Promise<void> { await AsyncStorage.setItem(key, JSON.stringify(data)); }
export function validateOrderStock(data: Workshop, order: Order): Workshop {
 const previous = data.orders.find(o => o.id === order.id);
 const parts = data.parts.map(part => { const returned = previous?.partId === part.id ? previous.quantity : 0; const used = order.partId === part.id ? order.quantity : 0; const stock = part.stock + returned - used; if (stock < 0) throw new Error(`Estoque insuficiente para ${part.name}.`); return { ...part, stock }; });
 return { ...data, parts, orders: previous ? data.orders.map(o => o.id === order.id ? order : o) : [order, ...data.orders] };
}
