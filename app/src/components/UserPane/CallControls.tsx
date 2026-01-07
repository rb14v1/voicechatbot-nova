import type { CallStatus, User } from '../../types';
import type { PermissionStatus } from './DeviceSettings';

interface CallControlsProps {
  callStatus: CallStatus;
  canStartCall: boolean;
  selectedUser: User | null;
  permissionStatus: PermissionStatus;
  onStartCall: () => void;
  onEndCall: () => void;
}

export function CallControls({ 
  callStatus, 
  canStartCall, 
  selectedUser,
  permissionStatus,
  onStartCall, 
  onEndCall 
}: CallControlsProps) {
  const isIdle = callStatus === 'idle';
  const isRinging = callStatus === 'ringing';
  const isActive = callStatus === 'active';
  const isEnded = callStatus === 'ended';

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Call Actions</span>
        {isRinging && (
          <span className="badge badge-warning">
            <span style={{ width: 6, height: 6, background: 'currentColor', borderRadius: '50%', animation: 'blink 0.5s infinite' }}></span>
            Ringing
          </span>
        )}
        {isActive && (
          <span className="badge badge-success">
            <span style={{ width: 6, height: 6, background: 'currentColor', borderRadius: '50%', animation: 'blink 1s infinite' }}></span>
            Connected
          </span>
        )}
      </div>
      
      <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexDirection: 'column' }}>
        {isIdle && (
          <button
            className="btn btn-primary"
            onClick={onStartCall}
            disabled={!canStartCall}
            style={{ width: '100%' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
            </svg>
            Start Call
          </button>
        )}

        {isRinging && (
          <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-tertiary)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-sm)', animation: 'ring 0.5s ease infinite' }}>📞</div>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', margin: 0 }}>
              Waiting for agent to answer...
            </p>
          </div>
        )}

        {isActive && (
          <button
            className="btn btn-danger"
            onClick={onEndCall}
            style={{ width: '100%' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/>
              <line x1="23" y1="1" x2="1" y2="23"/>
            </svg>
            End Call
          </button>
        )}

        {isEnded && (
          <button
            className="btn btn-primary"
            onClick={onStartCall}
            disabled={!canStartCall}
            style={{ width: '100%' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
            </svg>
            New Call
          </button>
        )}
      </div>

      {!canStartCall && isIdle && (
        <p style={{ 
          fontSize: '0.8rem', 
          color: 'var(--color-text-muted)', 
          marginTop: 'var(--spacing-sm)',
          textAlign: 'center'
        }}>
          {!selectedUser 
            ? 'Select a customer to start a call'
            : permissionStatus !== 'granted'
            ? 'Microphone permission required to start a call'
            : 'Unable to start call'}
        </p>
      )}
    </div>
  );
}

export default CallControls;
