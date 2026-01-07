import { useState, useEffect } from 'react';
import type { User, CSVRow } from '../types';

// Parse CSV string to array of objects
function parseCSV(csvText: string): CSVRow[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim());
  const rows: CSVRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === headers.length) {
      const row: CSVRow = {};
      headers.forEach((header, index) => {
        row[header] = values[index];
      });
      rows.push(row);
    }
  }

  return rows;
}

// Handle CSV values that might contain commas within quotes
function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
}

// Convert CSV row to User type
function rowToUser(row: CSVRow): User {
  return {
    customer_id: row.customer_id || '',
    customer_name: row.customer_name || '',
    dob: row.dob || '',
    account_type: row.account_type || '',
    account_number: row.account_number || '',
    balance: parseFloat(row.balance) || 0,
    email: row.email || '',
    phone: row.phone || '',
    address: row.address || '',
    region_state: row['region/state'] || '',
    channel: row.channel || '',
    status: row.status || '',
    priority: row.priority || '',
    loan_amount: parseFloat(row.loan_amount) || 0,
    loan_balance: parseFloat(row.loan_balance) || 0,
    loan_interest_rate: parseFloat(row.loan_interest_rate) || 0,
    loan_start_date: row.loan_start_date || '',
    loan_maturity_date: row.loan_maturity_date || '',
    loan_status: row.loan_status || '',
    deposit_daily_limit: parseFloat(row.deposit_daily_limit) || 0,
    deposit_per_check_limit: parseFloat(row.deposit_per_check_limit) || 0,
    deposit_check_count_today: parseInt(row.deposit_check_count_today) || 0,
    deposit_hold_time: row.deposit_hold_time || '',
    deposit_monthly_total: parseFloat(row.deposit_monthly_total) || 0,
    deposit_status: row.deposit_status || '',
    account_balance: parseFloat(row.account_balance) || 0,
    account_number_ref: row.account_number_ref || '',
    account_routing_number: row.account_routing_number || '',
    account_beneficiary_count: parseInt(row.account_beneficiary_count) || 0,
    account_external_linked: row.account_external_linked || '',
    account_status: row.account_status || '',
    cd_amount: parseFloat(row.cd_amount) || 0,
    cd_interest_rate: parseFloat(row.cd_interest_rate) || 0,
    cd_maturity_date: row.cd_maturity_date || '',
    cd_status: row.cd_status || '',
    tiered_savings_balance: parseFloat(row.tiered_savings_balance) || 0,
    online_savings_balance: parseFloat(row.online_savings_balance) || 0,
    fdic_insured: row.fdic_insured || '',
    fdic_coverage_limit: row.fdic_coverage_limit || '',
    complaint_status: row.complaint_status || '',
    fraud_protection_status: row.fraud_protection_status || '',
    wire_transfer_allowed: row.wire_transfer_allowed || '',
    login_security_status: row.login_security_status || '',
    credit_card_balance: parseFloat(row.credit_card_balance) || 0,
    credit_limit: parseFloat(row.credit_limit) || 0,
    payment_due_date: row.payment_due_date || '',
    rewards_points_balance: parseFloat(row.rewards_points_balance) || 0,
    billing_cycle_date: row.billing_cycle_date || '',
    dispute_status: row.dispute_status || '',
    last_payment_amount: parseFloat(row.last_payment_amount) || 0,
    last_payment_date: row.last_payment_date || '',
    scheduled_payment_date: row.scheduled_payment_date || '',
    transfer_limit: parseFloat(row.transfer_limit) || 0,
    transfer_status: row.transfer_status || '',
    payment_method: row.payment_method || '',
    loan_collateral_type: row.loan_collateral_type || '',
    loan_guarantor_name: row.loan_guarantor_name || '',
    loan_guarantor_relation: row.loan_guarantor_relation || '',
    loan_signature_type: row.loan_signature_type || '',
    loan_document_status: row.loan_document_status || '',
    deposit_channel: row.deposit_channel || '',
    deposit_verification_status: row.deposit_verification_status || '',
    deposit_fee: parseFloat(row.deposit_fee) || 0,
    deposit_currency: row.deposit_currency || '',
    deposit_overdraft_flag: row.deposit_overdraft_flag || '',
    deposit_exception_reason: row.deposit_exception_reason || '',
    account_open_date: row.account_open_date || '',
    account_close_date: row.account_close_date || '',
    account_branch: row.account_branch || '',
    account_manager_name: row.account_manager_name || '',
    account_overdraft_protection: row.account_overdraft_protection || '',
    account_alerts_enabled: row.account_alerts_enabled || '',
    cd_open_date: row.cd_open_date || '',
    cd_penalty_amount: parseFloat(row.cd_penalty_amount) || 0,
    cd_rollover_flag: row.cd_rollover_flag || '',
    savings_interest_accrued: parseFloat(row.savings_interest_accrued) || 0,
    savings_withdrawal_limit: parseFloat(row.savings_withdrawal_limit) || 0,
    savings_bonus_rate: parseFloat(row.savings_bonus_rate) || 0,
    kyc_status: row.kyc_status || '',
    aml_flag: row.aml_flag || '',
    fraud_case_id: row.fraud_case_id || '',
    fraud_case_status: row.fraud_case_status || '',
    complaint_resolution_date: row.complaint_resolution_date || '',
    accessibility_support_flag: row.accessibility_support_flag || '',
    card_type: row.card_type || '',
    card_network: row.card_network || '',
    card_expiry_date: row.card_expiry_date || '',
    card_cvv_status: row.card_cvv_status || '',
    card_block_status: row.card_block_status || '',
    card_rewards_tier: row.card_rewards_tier || '',
    payment_reference_id: row.payment_reference_id || '',
    payment_currency: row.payment_currency || '',
    payment_fee: parseFloat(row.payment_fee) || 0,
    transfer_channel: row.transfer_channel || '',
    transfer_verification_status: row.transfer_verification_status || '',
    transfer_exception_reason: row.transfer_exception_reason || '',
  };
}


// Custom hook to load and parse CSV data
export function useCSVData(csvPath: string = '/barclays_customers_data.csv') {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCSV() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(csvPath);
        if (!response.ok) {
          throw new Error(`Failed to load CSV: ${response.statusText}`);
        }

        const csvText = await response.text();
        const rows = parseCSV(csvText);
        const parsedUsers = rows.map(rowToUser);

        setUsers(parsedUsers);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load customer data');
        console.error('CSV loading error:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadCSV();
  }, [csvPath]);

  return { users, isLoading, error };
}

export default useCSVData;


