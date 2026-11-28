export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Cheque' | 'Online' | 'Other';

export interface Client {
  id: string;
  name: string;
  phone: string;
  address: string;
  notes?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  location: string;
  description?: string;
  totalAmount: number;
  createdAt: string;
}

export interface Payment {
  id: string;
  projectId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  method: PaymentMethod;
  notes?: string;
  createdAt: string;
}

export type ProjectStatus = 'Paid' | 'Partial' | 'Pending';

export interface ProjectSummary {
  project: Project;
  received: number;
  remaining: number;
  percent: number;
  status: ProjectStatus;
  paymentCount: number;
}

export interface ClientSummary {
  client: Client;
  projectCount: number;
  totalValue: number;
  received: number;
  remaining: number;
}
