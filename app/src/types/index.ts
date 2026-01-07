// User/Customer Data from API
export interface User {
  email: string;
  accessibility_support_flag: string;
  account_alerts_enabled: string;
  account_balance: number;
  account_beneficiary_count: number;
  account_branch: string;
  account_close_date: string;
  account_external_linked: string;
  account_manager_name: string;
  account_number: string;
  account_number_ref: string;
  account_open_date: string;
  account_overdraft_protection: string;
  account_routing_number: string;
  account_status: string;
  account_type: string;
  address: string;
  aml_flag: string;
  balance: number;
  billing_cycle_date: string;
  card_block_status: string;
  card_cvv_status: string;
  card_expiry_date: string;
  card_network: string;
  card_rewards_tier: string;
  card_type: string;
  cd_amount: number;
  cd_interest_rate: number;
  cd_maturity_date: string;
  cd_open_date: string;
  cd_penalty_amount: number;
  cd_rollover_flag: string;
  cd_status: string;
  channel: string;
  complaint_resolution_date: string;
  complaint_status: string;
  credit_card_balance: number;
  credit_limit: number;
  customer_id: string;
  customer_name: string;
  deposit_channel: string;
  deposit_check_count_today: number;
  deposit_currency: string;
  deposit_daily_limit: number;
  deposit_exception_reason: string;
  deposit_fee: number;
  deposit_hold_time: string;
  deposit_monthly_total: number;
  deposit_overdraft_flag: string;
  deposit_per_check_limit: number;
  deposit_status: string;
  deposit_verification_status: string;
  dispute_status: string;
  dob: string;
  fdic_coverage_limit: string;
  fdic_insured: string;
  fraud_case_id: string;
  fraud_case_status: string;
  fraud_protection_status: string;
  kyc_status: string;
  last_payment_amount: number;
  last_payment_date: string;
  loan_amount: number;
  loan_balance: number;
  loan_collateral_type: string;
  loan_document_status: string;
  loan_guarantor_name: string;
  loan_guarantor_relation: string;
  loan_interest_rate: number;
  loan_maturity_date: string;
  loan_signature_type: string;
  loan_start_date: string;
  loan_status: string;
  login_security_status: string;
  online_savings_balance: number;
  payment_currency: string;
  payment_due_date: string;
  payment_fee: number;
  payment_method: string;
  payment_reference_id: string;
  phone: string;
  priority: string;
  region_state: string; // mapped from "region/state"
  rewards_points_balance: number;
  savings_bonus_rate: number;
  savings_interest_accrued: number;
  savings_withdrawal_limit: number;
  scheduled_payment_date: string;
  status: string;
  tiered_savings_balance: number;
  transfer_channel: string;
  transfer_exception_reason: string;
  transfer_limit: number;
  transfer_status: string;
  transfer_verification_status: string;
  wire_transfer_allowed: string;
}


// Simplified user list item for dropdown
export interface UserListItem {
  customer_name: string;
  email: string;
}


// Call Status
export type CallStatus = 'idle' | 'ringing' | 'active' | 'ended';

// Call State
export interface CallState {
  status: CallStatus;
  startTime: Date | null;
  endTime: Date | null;
  duration: number; // in seconds
}

// Transcript Message
export interface TranscriptMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  senderName: string;
  text: string;
  timestamp: Date;
  isTyping?: boolean;
}

// Kendra Knowledge Base Chunk
export interface KendraChunk {
  id: string;
  title: string;
  content: string;
  source: string;
  relevanceScore: number;
  category: 'policy' | 'faq' | 'procedure' | 'general';
}

// Agent State
export interface AgentState {
  isListening: boolean;
  isSpeaking: boolean;
  canInterrupt: boolean;
}

// App Context State
export interface AppState {
  users: User[];
  selectedUser: User | null;
  callState: CallState;
  transcript: TranscriptMessage[];
  kendraChunks: KendraChunk[];
  agentState: AgentState;
  isLoading: boolean;
  error: string | null;
}

// CSV parsing helper type
export type CSVRow = Record<string, string>;

// Nova Sonic Voice Selection
// index.ts

// ... (keep your existing User and other interfaces) ...

// FIXED: Only include voices supported by Amazon Nova Sonic
export type NovaSonicVoice = 
  | 'tiffany' | 'matthew' 
  | 'amy' 
  | 'lupe' | 'carlos'
  | 'ambre' | 'florian'
  | 'greta' | 'lennart'
  | 'beatrice' | 'lorenzo';

export interface NovaSonicVoiceOption {
  id: NovaSonicVoice;
  name: string;
  language: string;
  gender: string;
}

export const NOVA_SONIC_VOICES: NovaSonicVoiceOption[] = [
  // English (US)
  { id: 'tiffany', name: 'Tiffany', language: 'English (US)', gender: 'Feminine' },
  { id: 'matthew', name: 'Matthew', language: 'English (US)', gender: 'Masculine' },
  
  // English (UK)
  { id: 'amy', name: 'Amy', language: 'English (UK)', gender: 'Feminine' },
  
  // Spanish (US/Global)
  { id: 'lupe', name: 'Lupe', language: 'Spanish', gender: 'Feminine' },
  { id: 'carlos', name: 'Carlos', language: 'Spanish', gender: 'Masculine' },

  // French
  { id: 'ambre', name: 'Ambre', language: 'French', gender: 'Feminine' },
  { id: 'florian', name: 'Florian', language: 'French', gender: 'Masculine' },

  // German
  { id: 'greta', name: 'Greta', language: 'German', gender: 'Feminine' },
  { id: 'lennart', name: 'Lennart', language: 'German', gender: 'Masculine' },

  // Italian
  { id: 'beatrice', name: 'Beatrice', language: 'Italian', gender: 'Feminine' },
  { id: 'lorenzo', name: 'Lorenzo', language: 'Italian', gender: 'Masculine' },
];