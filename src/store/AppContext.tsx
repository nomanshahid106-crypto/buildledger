import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Client, Payment, Project } from '../types';
import { uid, todayISO } from '../lib/format';

const KEY = 'buildledger_data_v1';

interface Data { clients: Client[]; projects: Project[]; payments: Payment[]; }
interface Ctx extends Data {
  loading: boolean;
  addClient: (c: Omit<Client,'id'|'createdAt'>, id?: string) => void;
  deleteClient: (id: string) => void;
  addProject: (p: Omit<Project,'id'|'createdAt'>, id?: string) => void;
  deleteProject: (id: string) => void;
  addPayment: (p: Omit<Payment,'id'|'createdAt'>, id?: string) => void;
  deletePayment: (id: string) => void;
  clientById: (id: string) => Client | undefined;
  projectById: (id: string) => Project | undefined;
}
const AppCtx = createContext<Ctx | null>(null);

function seed(): Data {
  const now = new Date().toISOString();
  const c1 = 'client_demo1', c2 = 'client_demo2';
  const p1 = 'project_demo1', p2 = 'project_demo2', p3 = 'project_demo3';
  return {
    clients: [
      { id: c1, name: 'Ahmed Raza', phone: '0300 1234567', address: 'Main Bazaar, Rahim Yar Khan', createdAt: now },
      { id: c2, name: 'Bilal Hussain', phone: '0321 9876543', address: 'Satellite Town', createdAt: now },
    ],
    projects: [
      { id: p1, clientId: c1, name: 'House Construction - Plot 12', location: 'Gulshan-e-Iqbal', description: 'Complete grey structure material', totalAmount: 850000, createdAt: now },
      { id: p2, clientId: c1, name: 'Boundary Wall', location: 'Gulshan-e-Iqbal', totalAmount: 180000, createdAt: now },
      { id: p3, clientId: c2, name: 'Commercial Shop Renovation', location: 'Sadar Bazaar', totalAmount: 420000, createdAt: now },
    ],
    payments: [
      { id: uid('pay'), projectId: p1, amount: 300000, date: todayISO(), method: 'Bank Transfer', notes: 'Advance payment', createdAt: now },
      { id: uid('pay'), projectId: p1, amount: 200000, date: todayISO(), method: 'Cash', createdAt: now },
      { id: uid('pay'), projectId: p2, amount: 180000, date: todayISO(), method: 'Cash', notes: 'Full payment', createdAt: now },
      { id: uid('pay'), projectId: p3, amount: 100000, date: todayISO(), method: 'Online', createdAt: now },
    ],
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>({ clients: [], projects: [], payments: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => { (async () => {
    try { const raw = await AsyncStorage.getItem(KEY); if (raw) setData(JSON.parse(raw)); else { const s = seed(); setData(s); await AsyncStorage.setItem(KEY, JSON.stringify(s)); } }
    catch { setData(seed()); } finally { setLoading(false); }
  })(); }, []);

  useEffect(() => { if (!loading) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(()=>{}); }, [data, loading]);

  const value = useMemo<Ctx>(() => ({
    ...data, loading,
    clientById: (id) => data.clients.find(c=>c.id===id),
    projectById: (id) => data.projects.find(p=>p.id===id),
    addClient: (c, id) => setData(d => id ? { ...d, clients: d.clients.map(x=>x.id===id?{...x,...c}:x) } : { ...d, clients: [{...c, id: uid('client'), createdAt: new Date().toISOString()}, ...d.clients] }),
    deleteClient: (id) => setData(d => { const pids = new Set(d.projects.filter(p=>p.clientId===id).map(p=>p.id)); return { clients: d.clients.filter(c=>c.id!==id), projects: d.projects.filter(p=>p.clientId!==id), payments: d.payments.filter(p=>!pids.has(p.projectId)) }; }),
    addProject: (p, id) => setData(d => id ? { ...d, projects: d.projects.map(x=>x.id===id?{...x,...p}:x) } : { ...d, projects: [{...p, id: uid('project'), createdAt: new Date().toISOString()}, ...d.projects] }),
    deleteProject: (id) => setData(d => ({ ...d, projects: d.projects.filter(p=>p.id!==id), payments: d.payments.filter(p=>p.projectId!==id) })),
    addPayment: (p, id) => setData(d => id ? { ...d, payments: d.payments.map(x=>x.id===id?{...x,...p}:x) } : { ...d, payments: [{...p, id: uid('pay'), createdAt: new Date().toISOString()}, ...d.payments] }),
    deletePayment: (id) => setData(d => ({ ...d, payments: d.payments.filter(p=>p.id!==id) })),
  }), [data, loading]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
export function useApp(): Ctx { const c = useContext(AppCtx); if (!c) throw new Error('useApp outside provider'); return c; }
