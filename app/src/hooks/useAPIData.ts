import { useCallback, useEffect, useState } from "react";
import type { User, UserListItem } from "../types";

const API_BASE_URL = "https://kvptx700ee.execute-api.us-east-1.amazonaws.com/default/user_details";
// API Response types
interface UserListResponse {
    user_email: string;
    user_details: {
        users: UserListItem[];
        total_count: number;
    };
}

interface UserDetailsResponse {
    user_email: string;
    user_details: Record<string, string>;
}

/** Safe numeric parser that accepts strings, numbers, null, undefined */
function parseNumeric(value: unknown): number {
  if (value === undefined || value === null || value === "") return 0;
  if (typeof value === "number") return isNaN(value) ? 0 : value;
  const n = parseFloat(String(value).replace(/[^0-9.\-eE]/g, ""));
  return isNaN(n) ? 0 : n;
}

/** Convert raw API details into a fully populated User object (safe defaults) */
function apiDetailsToUser(detailsRaw: Record<string, any> = {}, emailOverride?: string): User {
  const d = detailsRaw ?? {};

  const s = (k: string, fallback: any = "") => {
    // support nested keys like "region/state"
    if (k.includes(".")) {
      const parts = k.split(".");
      let cur: any = d;
      for (const p of parts) {
        if (cur == null) return fallback;
        cur = cur[p];
      }
      return cur == null ? fallback : cur;
    }
    return d[k] == null ? fallback : d[k];
  };

  return {
    // identity
    email: String(emailOverride ?? s("email", s("user_email", s("contact_email", "")))),

    // required flags / metadata
    accessibility_support_flag: String(s("accessibility_support_flag", "")),
    account_alerts_enabled: String(s("account_alerts_enabled", "")),
    account_balance: parseNumeric(s("account_balance", s("balance", 0))),
    account_beneficiary_count: parseNumeric(s("account_beneficiary_count", 0)),
    account_branch: String(s("account_branch", "")),
    account_close_date: String(s("account_close_date", "")),
    account_external_linked: String(s("account_external_linked", "")),
    account_manager_name: String(s("account_manager_name", "")),
    account_number: String(s("account_number", s("acct_number", s("account_no", "")))),
    account_number_ref: String(s("account_number_ref", "")),
    account_open_date: String(s("account_open_date", "")),
    account_overdraft_protection: String(s("account_overdraft_protection", "No")),
    account_routing_number: String(s("account_routing_number", s("routing_number", ""))),
    account_status: String(s("account_status", "")),
    account_type: String(s("account_type", s("acct_type", ""))),
    address: String(s("address", s("property_address", ""))),
    aml_flag: String(s("aml_flag", "")),
    balance: parseNumeric(s("balance", s("account_balance", 0))),
    billing_cycle_date: String(s("billing_cycle_date", "")),

    // card fields
    card_block_status: String(s("card_block_status", "")),
    card_cvv_status: String(s("card_cvv_status", "")),
    card_expiry_date: String(s("card_expiry_date", "")),
    card_network: String(s("card_network", "")),
    card_rewards_tier: String(s("card_rewards_tier", "")),
    card_type: String(s("card_type", "")),

    // CDs
    cd_amount: parseNumeric(s("cd_amount", 0)),
    cd_interest_rate: parseNumeric(s("cd_interest_rate", 0)),
    cd_maturity_date: String(s("cd_maturity_date", "")),
    cd_open_date: String(s("cd_open_date", "")),
    cd_penalty_amount: parseNumeric(s("cd_penalty_amount", 0)),
    cd_rollover_flag: String(s("cd_rollover_flag", "No")),
    cd_status: String(s("cd_status", "")),

    channel: String(s("channel", "")),

    complaint_resolution_date: String(s("complaint_resolution_date", "")),
    complaint_status: String(s("complaint_status", "")),

    credit_card_balance: parseNumeric(s("credit_card_balance", 0)),
    credit_limit: parseNumeric(s("credit_limit", 0)),

    // customer identity
    customer_id: String(s("customer_id", s("customerId", s("id", "")))),
    customer_name: String(s("customer_name", s("name", s("full_name", s("customer_name", ""))))),

    // deposit fields
    deposit_channel: String(s("deposit_channel", "")),
    deposit_check_count_today: parseNumeric(s("deposit_check_count_today", 0)),
    deposit_currency: String(s("deposit_currency", "")),
    deposit_daily_limit: parseNumeric(s("deposit_daily_limit", 0)),
    deposit_exception_reason: String(s("deposit_exception_reason", "")),
    deposit_fee: parseNumeric(s("deposit_fee", 0)),
    deposit_hold_time: String(s("deposit_hold_time", "")),
    deposit_monthly_total: parseNumeric(s("deposit_monthly_total", 0)),
    deposit_overdraft_flag: String(s("deposit_overdraft_flag", "No")),
    deposit_per_check_limit: parseNumeric(s("deposit_per_check_limit", 0)),
    deposit_status: String(s("deposit_status", "")),
    deposit_verification_status: String(s("deposit_verification_status", "")),

    dispute_status: String(s("dispute_status", "")),

    dob: String(s("dob", s("date_of_birth", ""))),

    fdic_coverage_limit: String(s("fdic_coverage_limit", "")),
    fdic_insured: String(s("fdic_insured", "No")),

    fraud_case_id: String(s("fraud_case_id", "")),
    fraud_case_status: String(s("fraud_case_status", "")),
    fraud_protection_status: String(s("fraud_protection_status", "")),

    kyc_status: String(s("kyc_status", "")),

    last_payment_amount: parseNumeric(s("last_payment_amount", 0)),
    last_payment_date: String(s("last_payment_date", "")),

    loan_amount: parseNumeric(s("loan_amount", 0)),
    loan_balance: parseNumeric(s("loan_balance", 0)),
    loan_collateral_type: String(s("loan_collateral_type", "")),
    loan_document_status: String(s("loan_document_status", "")),
    loan_guarantor_name: String(s("loan_guarantor_name", "")),
    loan_guarantor_relation: String(s("loan_guarantor_relation", "")),
    loan_interest_rate: parseNumeric(s("loan_interest_rate", 0)),
    loan_maturity_date: String(s("loan_maturity_date", "")),
    loan_signature_type: String(s("loan_signature_type", "")),
    loan_start_date: String(s("loan_start_date", "")),
    loan_status: String(s("loan_status", "")),

    login_security_status: String(s("login_security_status", "")),

    online_savings_balance: parseNumeric(s("online_savings_balance", 0)),

    payment_currency: String(s("payment_currency", "")),
    payment_due_date: String(s("payment_due_date", "")),
    payment_fee: parseNumeric(s("payment_fee", 0)),
    payment_method: String(s("payment_method", "")),
    payment_reference_id: String(s("payment_reference_id", "")),

    phone: String(s("phone", s("mobile", s("contact_number", "")))),
    priority: String(s("priority", "")),

    region_state: String(s("region/state", s("region_state", s("region", s("state", ""))))),

    rewards_points_balance: parseNumeric(s("rewards_points_balance", 0)),
    savings_bonus_rate: parseNumeric(s("savings_bonus_rate", 0)),
    savings_interest_accrued: parseNumeric(s("savings_interest_accrued", 0)),
    savings_withdrawal_limit: parseNumeric(s("savings_withdrawal_limit", 0)),
    scheduled_payment_date: String(s("scheduled_payment_date", "")),
    status: String(s("status", "")),
    tiered_savings_balance: parseNumeric(s("tiered_savings_balance", 0)),

    transfer_channel: String(s("transfer_channel", "")),
    transfer_exception_reason: String(s("transfer_exception_reason", "")),
    transfer_limit: parseNumeric(s("transfer_limit", 0)),
    transfer_status: String(s("transfer_status", "")),
    transfer_verification_status: String(s("transfer_verification_status", "")),

    wire_transfer_allowed: String(s("wire_transfer_allowed", "No")),
  };
}

// Custom hook to load user data from API
export function useAPIData() {
    const [userList, setUserList] = useState<UserListItem[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [loadingDetails, setLoadingDetails] = useState<Set<string>>(new Set());

    // Fetch the list of all users on mount
    useEffect(() => {
        async function fetchUserList() {
            try {
                setIsLoading(true);
                setError(null);

                const response = await fetch(`${API_BASE_URL}?user_email=*`);
                if (!response.ok) {
                    throw new Error(`Failed to fetch user list: ${response.statusText}`);
                }

                const data: UserListResponse = await response.json();
                setUserList(data.user_details.users);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load user data');
                console.error('API loading error:', err);
            } finally {
                setIsLoading(false);
            }
        }

        fetchUserList();
    }, []);

    // Fetch detailed user data for a specific email
    const fetchUserDetails = useCallback(async (email: string): Promise<User | null> => {
        // Check if we already have this user's details
        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
            return existingUser;
        }

        // Check if we're already loading this user
        if (loadingDetails.has(email)) {
            return null;
        }

        try {
            setLoadingDetails(prev => new Set(prev).add(email));

            const response = await fetch(`${API_BASE_URL}?user_email=${encodeURIComponent(email)}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch user details: ${response.statusText}`);
            }

            const data: UserDetailsResponse = await response.json();
            const user = apiDetailsToUser(data.user_details, email);

            // Add to users list
            setUsers(prev => [...prev, user]);

            return user;
        } catch (err) {
            console.error('Failed to fetch user details:', err);
            setError(err instanceof Error ? err.message : 'Failed to load user details');
            return null;
        } finally {
            setLoadingDetails(prev => {
                const newSet = new Set(prev);
                newSet.delete(email);
                return newSet;
            });
        }
    }, [users, loadingDetails]);

    return {
        userList,
        users,
        isLoading,
        error,
        fetchUserDetails,
        isLoadingDetails: (email: string) => loadingDetails.has(email)
    };
}

export default useAPIData;

 