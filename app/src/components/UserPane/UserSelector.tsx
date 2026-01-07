import type { User, UserListItem } from '../../types';

interface UserSelectorProps {
  userList: UserListItem[];
  selectedUser: User | null;
  onSelect: (email: string | null) => void;
  disabled?: boolean;
  isLoadingDetails?: boolean;
}

export function UserSelector({ 
  userList, 
  selectedUser, 
  onSelect, 
  disabled,
  isLoadingDetails 
}: UserSelectorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const email = e.target.value;
    if (!email) {
      onSelect(null);
      return;
    }
    onSelect(email);
  };

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Select Customer</span>
        {userList.length > 0 && (
          <span className="badge badge-info">{userList.length} customers</span>
        )}
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="user-select">
          Customer Name
        </label>
        <select
          id="user-select"
          className="form-select"
          value={selectedUser?.email || ''}
          onChange={handleChange}
          disabled={disabled || isLoadingDetails}
        >
          <option value="">-- Select a customer --</option>
          {userList.map(user => (
            <option key={user.email} value={user.email}>
              {user.customer_name}
            </option>
          ))}
        </select>
        {isLoadingDetails && (
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
            Loading customer details...
          </p>
        )}
      </div>
    </div>
  );
}

export default UserSelector;

