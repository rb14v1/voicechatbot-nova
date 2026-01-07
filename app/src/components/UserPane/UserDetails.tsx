import { useState } from 'react';
import type { User } from '../../types';

interface UserDetailsProps {
  user: User;
  expanded?: boolean;
}

// Format currency
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

// Format date
function formatDate(dateStr: string): string {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// Get status badge class
function getStatusBadge(status: string): string {
  const lowerStatus = status.toLowerCase();
  if (lowerStatus === 'active' || lowerStatus === 'resolved') return 'badge-success';
  if (lowerStatus === 'in progress' || lowerStatus === 'pending') return 'badge-warning';
  if (lowerStatus === 'open' || lowerStatus === 'suspended') return 'badge-error';
  return 'badge-info';
}

export function UserDetails({ user, expanded: initialExpanded = false }: UserDetailsProps) {
  const [isExpanded, setIsExpanded] = useState(initialExpanded);

  return (
    <div className="card slide-up">
      <div className="card-header">
        <span className="card-title">Customer Details</span>
        <span className={`badge ${getStatusBadge(user.loan_status)}`}>
          {user.loan_status}
        </span>
      </div>

      {/* Always Visible: Name and Phone */}
      {/* Always Visible: Name and Phone */}
<div className="caller-quick-info">
{/* fix 1: populate initials even if name has single word, split logic changed */}
  <div className="caller-avatar">
  {user.customer_name?.split(' ').map(n => n[0]).join('').slice(0, 2) || '??'}
</div>
  <div className="caller-basic">
    <div className="caller-name">{user.customer_name}</div>
    <div className="caller-phone">{user.phone}</div>
  </div>
</div>

{/* Expandable Section */}
<button 
  className="expand-toggle"
  onClick={() => setIsExpanded(!isExpanded)}
>
  <span>{isExpanded ? 'Hide Details' : 'Show More Details'}</span>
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
    {/* Personal Info */}
    <div className="details-grid" style={{ marginBottom: 'var(--spacing-lg)' }}>
      <div className="detail-item">
        <span className="detail-label">Email</span>
        <span className="detail-value" style={{ fontSize: '0.85rem' }}>{user.email}</span>
      </div>
    </div>

    {/* Address */}
    <div style={{ marginBottom: 'var(--spacing-lg)' }}>
      <span className="detail-label">Property Address</span>
      <span className="detail-value" style={{ display: 'block', marginTop: '4px' }}>
        {user.address}, {user.region_state}
      </span>
    </div>

    {/* Loan / Account Info */}
    <div className="details-grid" style={{ marginBottom: 'var(--spacing-lg)' }}>
      <div className="detail-item">
        <span className="detail-label">Account Number</span>
        <span className="detail-value highlight">{user.account_number}</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">Account Type</span>
        <span className="detail-value">{user.account_type}</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">Account Balance</span>
        <span className="detail-value large">{formatCurrency(user.account_balance)}</span>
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
        <span className="detail-label">Loan Interest Rate</span>
        <span className="detail-value">{user.loan_interest_rate}%</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">Loan Start Date</span>
        <span className="detail-value">{formatDate(user.loan_start_date)}</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">Loan Maturity Date</span>
        <span className="detail-value">{formatDate(user.loan_maturity_date)}</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">Loan Status</span>
        <span className="detail-value">{user.loan_status}</span>
      </div>
    </div>

    {/* Manager / Card Info */}
    <div className="details-grid" style={{ marginBottom: 'var(--spacing-lg)' }}>
      <div className="detail-item">
        <span className="detail-label">Account Manager</span>
        <span className="detail-value">{user.account_manager_name}</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">Credit Card Balance</span>
        <span className="detail-value">{formatCurrency(user.credit_card_balance)}</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">Credit Limit</span>
        <span className="detail-value">{formatCurrency(user.credit_limit)}</span>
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
        <span className="detail-label">Card Status</span>
        <span className="detail-value">{user.card_block_status}</span>
      </div>
    </div>

    {/* Complaint / Fraud Info */}
    <div className="details-grid" style={{ marginBottom: 'var(--spacing-lg)' }}>
      <div className="detail-item">
        <span className="detail-label">Complaint Status</span>
        <span className="detail-value">{user.complaint_status}</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">Fraud Protection</span>
        <span className="detail-value">{user.fraud_protection_status}</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">FDIC Insured</span>
        <span className="detail-value">{user.fdic_insured}</span>
      </div>
      <div className="detail-item">
        <span className="detail-label">FDIC Coverage Limit</span>
        <span className="detail-value">{user.fdic_coverage_limit}</span>
      </div>
    </div>
  </div>
)}
    </div>
  );
}
export default UserDetails;
