export interface User {
  id: string;
  wallet_address: string;
  email?: string;
  username?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Escrow {
  id: string;
  sender_id: string;
  receiver_id?: string;
  receiver_address: string;
  amount: number;
  token: string;
  status: 'pending' | 'active' | 'completed' | 'disputed' | 'cancelled' | 'refunded';
  description?: string;
  duration_days: number;
  expires_at?: string;
  require_dao_approval: boolean;
  risk_score?: number;
  blockchain_tx_hash?: string;
  blockchain_status?: string;
  created_at: string;
  completed_at?: string;
  cancelled_at?: string;
}

export interface EscrowCondition {
  id: string;
  escrow_id: string;
  condition_text: string;
  is_verified: boolean;
  verified_by?: string;
  verified_at?: string;
  created_at: string;
}

export interface EscrowApproval {
  id: string;
  escrow_id: string;
  approver_role: 'sender' | 'receiver' | 'agent' | 'dao';
  approver_id?: string;
  approved: boolean;
  signature?: string;
  approved_at?: string;
  created_at: string;
}

export interface AuditLogEvent {
  id: string;
  escrow_id: string;
  event_type: string;
  event_data?: any;
  actor_id?: string;
  blockchain_tx_hash?: string;
  created_at: string;
}

export interface CreateEscrowData {
  receiver_address: string;
  amount: number;
  token: string;
  description?: string;
  duration_days: number;
  require_dao_approval: boolean;
  conditions?: string[];
}

export interface EscrowWithDetails extends Escrow {
  sender?: User;
  receiver?: User;
  conditions?: EscrowCondition[];
  approvals?: EscrowApproval[];
  audit_logs?: AuditLogEvent[];
}
