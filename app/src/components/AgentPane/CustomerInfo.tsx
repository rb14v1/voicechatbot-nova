import { useState } from 'react';
import type { User } from '../../types';

interface CustomerInfoProps {
  user: User;
}

function formatCurrency(amount: number | undefined): string {
  if (amount === undefined || amount === null || isNaN(Number(amount))) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(Number(amount));
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getStatusBadge(status: string | undefined): string {
  const s = (status || '').toLowerCase();
  if (s === 'active' || s === 'resolved' || s === 'open') return 'badge-success';
  if (s === 'in progress' || s === 'pending' || s === 'hold') return 'badge-warning';
  if (s === 'suspended' || s === 'cancelled' || s === 'failed' || s === 'rejected') return 'badge-error';
  return 'badge-info';
}

export function CustomerInfo({ user }: CustomerInfoProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // fix 2: If user is missing or doesn't have a name yet, show a loading state
  if (!user || !user.customer_name) {
    return (
      <div className="card slide-up">
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          Loading customer profile...
        </div>
      </div>
    );
  }
  // -----------------------------
  
  return (
    <div className="card slide-up">
      <div className="card-header">
        <span className="card-title">Customer 360° View</span>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <span className={`badge ${getStatusBadge(user.loan_status)}`}>
            {user.loan_status}
          </span>
          <span className={`badge ${getStatusBadge(user.account_status)}`}>
            {user.account_status}
          </span>
        </div>
      </div>

      {/* Always Visible: Name and Phone */}
      <div className="caller-quick-info">
        <div className="caller-avatar agent-view">
          {user.customer_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </div>
        <div className="caller-basic">
          <div className="caller-name">{user.customer_name}</div>
          <div className="caller-phone">{user.phone}</div>
          <div className="caller-loan">Account #{user.account_number}</div>
        </div>
      </div>

      {/* Quick Stats Bar */}
      <div
        style={{
          display: 'flex',
          gap: 'var(--spacing-md)',
          padding: 'var(--spacing-md)',
          background: 'var(--color-tertiary)',
          borderRadius: 'var(--radius-md)',
          marginTop: 'var(--spacing-md)',
        }}
      >
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div
            style={{
              fontSize: '1rem',
              fontWeight: 700,
              color: 'var(--color-accent)',
              fontFamily: 'var(--font-display)',
            }}
          >
            {formatCurrency(user.account_balance)}
          </div>
          <div
            style={{
              fontSize: '0.65rem',
              color: 'var(--color-text-muted)',
              textTransform: 'uppercase',
            }}
          >
            Account Balance
          </div>
        </div>
        <div style={{ width: '1px', background: 'var(--color-border)' }} />
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div
            style={{
              fontSize: '1rem',
              fontWeight: 700,
              color: 'var(--color-success)',
              fontFamily: 'var(--font-display)',
            }}
          >
            {formatCurrency(user.loan_amount)}
          </div>
          <div
            style={{
              fontSize: '0.65rem',
              color: 'var(--color-text-muted)',
              textTransform: 'uppercase',
            }}
          >
            Loan Amount
          </div>
        </div>
        <div style={{ width: '1px', background: 'var(--color-border)' }} />
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div
            style={{
              fontSize: '1rem',
              fontWeight: 700,
              color: 'var(--color-text-primary)',
              fontFamily: 'var(--font-display)',
            }}
          >
            {formatCurrency(user.loan_balance)}
          </div>
          <div
            style={{
              fontSize: '0.65rem',
              color: 'var(--color-text-muted)',
              textTransform: 'uppercase',
            }}
          >
            Loan Balance
          </div>
        </div>
      </div>

      {/* Alerts */}
      {(user.complaint_status || user.fraud_protection_status) && (
        <div
          style={{
            marginTop: 'var(--spacing-md)',
            padding: 'var(--spacing-sm) var(--spacing-md)',
            background: 'var(--color-warning-light)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-warning)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
            <span style={{ color: 'var(--color-warning)' }}>⚠️</span>
            <span style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: '0.85rem' }}>
              Complaint: {user.complaint_status || 'N/A'} • Fraud: {user.fraud_protection_status || 'N/A'}
            </span>
          </div>
        </div>
      )}

      {/* Expandable Section */}
      <button
        className="expand-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
        style={{ marginTop: 'var(--spacing-md)' }}
      >
        <span>{isExpanded ? 'Hide Full Details' : 'Show Full Details'}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {isExpanded && (
        <div className="expandable-content">
          {/* Identity & Contact */}
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Customer ID</span>
              <span className="detail-value">{user.customer_id}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">DOB</span>
              <span className="detail-value">{formatDate(user.dob)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Email</span>
              <span className="detail-value" style={{ fontSize: '0.8rem' }}>
                {user.email}
              </span>
            </div>
            <div className="detail-item" style={{ gridColumn: 'span 2' }}>
              <span className="detail-label">Address</span>
              <span className="detail-value">
                {user.address}, {user.region_state}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Channel</span>
              <span className="detail-value">{user.channel}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Priority</span>
              <span className="detail-value">{user.priority}</span>
            </div>
          </div>

          {/* Account & Loan */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              Account & Loan Details
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Account Number</span>
                <span className="detail-value">{user.account_number}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Account Type</span>
                <span className="detail-value">{user.account_type}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Account Status</span>
                <span className={`badge ${getStatusBadge(user.account_status)}`}>{user.account_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Account Balance</span>
                <span className="detail-value">{formatCurrency(user.account_balance)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Loan Amount</span>
                <span className="detail-value">{formatCurrency(user.loan_amount)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Loan Balance</span>
                <span className="detail-value">{formatCurrency(user.loan_balance)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Interest Rate</span>
                <span className="detail-value">{user.loan_interest_rate}%</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Loan Start</span>
                <span className="detail-value">{formatDate(user.loan_start_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Loan Maturity</span>
                <span className="detail-value">{formatDate(user.loan_maturity_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Loan Status</span>
                <span className={`badge ${getStatusBadge(user.loan_status)}`}>{user.loan_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Account Manager</span>
                <span className="detail-value">{user.account_manager_name}</span>
              </div>
            </div>
          </div>

          {/* Payments & Transfers */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              Payments & Transfers
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Payment Method</span>
                <span className="detail-value">{user.payment_method}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Last Payment Date</span>
                <span className="detail-value">{formatDate(user.last_payment_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Last Payment Amount</span>
                <span className="detail-value">{formatCurrency(user.last_payment_amount)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Scheduled Payment Date</span>
                <span className="detail-value">{formatDate(user.scheduled_payment_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Transfer Limit</span>
                <span className="detail-value">{formatCurrency(user.transfer_limit)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Transfer Status</span>
                <span className={`badge ${getStatusBadge(user.transfer_status)}`}>{user.transfer_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Transfer Channel</span>
                <span className="detail-value">{user.transfer_channel}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Transfer Verification</span>
                <span className="detail-value">{user.transfer_verification_status}</span>
              </div>
            </div>
          </div>

          {/* Deposits */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              Deposits
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Daily Limit</span>
                <span className="detail-value">{formatCurrency(user.deposit_daily_limit)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Per Check Limit</span>
                <span className="detail-value">{formatCurrency(user.deposit_per_check_limit)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Checks Today</span>
                <span className="detail-value">{user.deposit_check_count_today}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Hold Time</span>
                <span className="detail-value">{user.deposit_hold_time}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Monthly Total</span>
                <span className="detail-value">{formatCurrency(user.deposit_monthly_total)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Status</span>
                <span className={`badge ${getStatusBadge(user.deposit_status)}`}>{user.deposit_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Channel</span>
                <span className="detail-value">{user.deposit_channel}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Verification</span>
                <span className="detail-value">{user.deposit_verification_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Fee</span>
                <span className="detail-value">{formatCurrency(user.deposit_fee)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Currency</span>
                <span className="detail-value">{user.deposit_currency}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Overdraft</span>
                <span className="detail-value">{user.deposit_overdraft_flag}</span>
              </div>
              {user.deposit_exception_reason && (
                <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                  <span className="detail-label">Exception Reason</span>
                  <span className="detail-value">{user.deposit_exception_reason}</span>
                </div>
              )}
            </div>
          </div>

          {/* CDs & Savings */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              CDs & Savings
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">CD Amount</span>
                <span className="detail-value">{formatCurrency(user.cd_amount)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">CD Interest</span>
                <span className="detail-value">{user.cd_interest_rate}%</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">CD Maturity</span>
                <span className="detail-value">{formatDate(user.cd_maturity_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">CD Status</span>
                <span className={`badge ${getStatusBadge(user.cd_status)}`}>{user.cd_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Tiered Savings</span>
                <span className="detail-value">{formatCurrency(user.tiered_savings_balance)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Online Savings</span>
                <span className="detail-value">{formatCurrency(user.online_savings_balance)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Savings Interest Accrued</span>
                <span className="detail-value">{formatCurrency(user.savings_interest_accrued)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Savings Withdrawal Limit</span>
                <span className="detail-value">{user.savings_withdrawal_limit}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Savings Bonus Rate</span>
                <span className="detail-value">{user.savings_bonus_rate}%</span>
              </div>
            </div>
          </div>

          {/* Security & Compliance */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              Security & Compliance
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Login Security</span>
                <span className="detail-value">{user.login_security_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">FDIC Insured</span>
                <span className="detail-value">{user.fdic_insured}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">FDIC Coverage Limit</span>
                <span className="detail-value">{user.fdic_coverage_limit}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">KYC Status</span>
                <span className="detail-value">{user.kyc_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">AML Flag</span>
                <span className="detail-value">{user.aml_flag}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Fraud Case ID</span>
                <span className="detail-value">{user.fraud_case_id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Fraud Case Status</span>
                <span className={`badge ${getStatusBadge(user.fraud_case_status)}`}>{user.fraud_case_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Complaint Status</span>
                <span className={`badge ${getStatusBadge(user.complaint_status)}`}>{user.complaint_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Complaint Resolution Date</span>
                <span className="detail-value">{formatDate(user.complaint_resolution_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Accessibility Support</span>
                <span className="detail-value">{user.accessibility_support_flag}</span>
              </div>
            </div>
          </div>

          {/* Cards & Rewards */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              Cards & Rewards
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Credit Card Balance</span>
                <span className="detail-value">{formatCurrency(user.credit_card_balance)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Credit Limit</span>
                <span className="detail-value">{formatCurrency(user.credit_limit)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Rewards Points</span>
                <span className="detail-value">{user.rewards_points_balance}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Card Type</span>
                <span className="detail-value">{user.card_type}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Card Network</span>
                <span className="detail-value">{user.card_network}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Card Expiry</span>
                <span className="detail-value">{user.card_expiry_date}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Card CVV Status</span>
                <span className="detail-value">{user.card_cvv_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Card Block Status</span>
                <span className={`badge ${getStatusBadge(user.card_block_status)}`}>{user.card_block_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Card Rewards Tier</span>
                <span className="detail-value">{user.card_rewards_tier}</span>
              </div>
            </div>
          </div>

          {/* Account Meta */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              Account Meta
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Open Date</span>
                <span className="detail-value">{formatDate(user.account_open_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Close Date</span>
                <span className="detail-value">{formatDate(user.account_close_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Branch</span>
                <span className="detail-value">{user.account_branch}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Overdraft Protection</span>
                <span className="detail-value">{user.account_overdraft_protection}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Alerts Enabled</span>
                <span className="detail-value">{user.account_alerts_enabled}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Beneficiaries</span>
                <span className="detail-value">{user.account_beneficiary_count}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">External Linked</span>
                <span className="detail-value">{user.account_external_linked}</span>
              </div>
            </div>
          </div>

          {/* Collateral & Docs */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              Collateral & Documentation
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Collateral Type</span>
                <span className="detail-value">{user.loan_collateral_type}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Guarantor Name</span>
                <span className="detail-value">{user.loan_guarantor_name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Guarantor Relation</span>
                <span className="detail-value">{user.loan_guarantor_relation}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Signature Type</span>
                <span className="detail-value">{user.loan_signature_type}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Document Status</span>
                <span className={`badge ${getStatusBadge(user.loan_document_status)}`}>{user.loan_document_status}</span>
              </div>
            </div>
          </div>

          {/* Payments Meta */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              Payments Meta
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Payment Due Date</span>
                <span className="detail-value">{formatDate(user.payment_due_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Billing Cycle Date</span>
                <span className="detail-value">{formatDate(user.billing_cycle_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Dispute Status</span>
                <span className={`badge ${getStatusBadge(user.dispute_status)}`}>{user.dispute_status}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Payment Reference ID</span>
                <span className="detail-value">{user.payment_reference_id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Payment Currency</span>
                <span className="detail-value">{user.payment_currency}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Payment Fee</span>
                <span className="detail-value">{formatCurrency(user.payment_fee)}</span>
              </div>
            </div>
          </div>

          {/* CD Meta */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              CD Meta
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">CD Open Date</span>
                <span className="detail-value">{formatDate(user.cd_open_date)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">CD Penalty Amount</span>
                <span className="detail-value">{formatCurrency(user.cd_penalty_amount)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">CD Rollover</span>
                <span className="detail-value">{user.cd_rollover_flag}</span>
              </div>
            </div>
          </div>

          {/* Routing & References */}
          <div
            style={{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              background: 'var(--color-tertiary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span className="detail-label" style={{ marginBottom: 'var(--spacing-sm)', display: 'block' }}>
              Routing & References
            </span>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Account Number Ref</span>
                <span className="detail-value">{user.account_number_ref}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Routing Number</span>
                <span className="detail-value">{user.account_routing_number}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerInfo;
