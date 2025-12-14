export enum LeadStatus {
  NEW = 'New',
  VERIFIED = 'Verified',
  INVALID = 'Invalid',
  SOLD = 'Sold'
}

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  resortInterest: string;
  status: LeadStatus;
  estimatedValue: number;
  generatedDate: string;
  notes?: string;
}

export interface GenerationConfig {
  quantity: number;
  targetResortType: string;
}

export interface DashboardStats {
  totalLeads: number;
  verifiedLeads: number;
  potentialRevenue: number;
  avgLeadScore: number;
}