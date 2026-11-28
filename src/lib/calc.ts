import { Client, Payment, Project, ProjectStatus, ProjectSummary, ClientSummary } from '../types';

export function projectReceived(payments: Payment[], projectId: string): number {
  return payments.filter(p => p.projectId === projectId).reduce((s,p)=>s+p.amount,0);
}
export function projectSummary(project: Project, payments: Payment[]): ProjectSummary {
  const received = projectReceived(payments, project.id);
  const remaining = Math.max(0, project.totalAmount - received);
  const percent = project.totalAmount > 0 ? Math.min(100, Math.round((received/project.totalAmount)*100)) : 0;
  const status: ProjectStatus = remaining <= 0 && project.totalAmount > 0 ? 'Paid' : received > 0 ? 'Partial' : 'Pending';
  return { project, received, remaining, percent, status, paymentCount: payments.filter(p=>p.projectId===project.id).length };
}
export function clientSummary(client: Client, projects: Project[], payments: Payment[]): ClientSummary {
  const cp = projects.filter(p=>p.clientId===client.id);
  const totalValue = cp.reduce((s,p)=>s+p.totalAmount,0);
  const ids = new Set(cp.map(p=>p.id));
  const received = payments.filter(p=>ids.has(p.projectId)).reduce((s,p)=>s+p.amount,0);
  return { client, projectCount: cp.length, totalValue, received, remaining: Math.max(0,totalValue-received) };
}
export function inPeriod(dateISO: string, period: 'daily'|'weekly'|'monthly'|'all'): boolean {
  if (period==='all') return true;
  const d = new Date(dateISO+'T00:00:00'); const now = new Date(); now.setHours(0,0,0,0);
  const diffDays = Math.floor((now.getTime()-d.getTime())/86400000);
  if (period==='daily') return diffDays===0;
  if (period==='weekly') return diffDays>=0 && diffDays<7;
  return d.getMonth()===now.getMonth() && d.getFullYear()===now.getFullYear();
}
