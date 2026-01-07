import type { User, UserListItem, CallStatus, TranscriptMessage } from '../../types';
import { UserSelector } from './UserSelector';
import { UserDetails } from './UserDetails';
import { CallControls } from './CallControls';
import { UserTranscript } from './UserTranscript';
import { DeviceSettings, type PermissionStatus } from './DeviceSettings';

interface UserPaneProps {
  userList: UserListItem[];
  selectedUser: User | null;
  onSelectUser: (email: string | null) => void;
  callStatus: CallStatus;
  onStartCall: () => void;
  onEndCall: () => void;
  transcript: TranscriptMessage[];
  isLoading?: boolean;
  isTyping?: boolean;
  isLoadingDetails?: boolean;
  // Device settings props
  selectedMicId: string;
  selectedSpeakerId: string;
  onMicChange: (deviceId: string) => void;
  onSpeakerChange: (deviceId: string) => void;
  permissionStatus: PermissionStatus;
  onRequestPermission: () => void;
}

export function UserPane({
  userList,
  selectedUser,
  onSelectUser,
  callStatus,
  onStartCall,
  onEndCall,
  transcript,
  isLoading,
  isTyping,
  isLoadingDetails,
  selectedMicId,
  selectedSpeakerId,
  onMicChange,
  onSpeakerChange,
  permissionStatus,
  onRequestPermission,
}: UserPaneProps) {
  const isCallActive = callStatus === 'active' || callStatus === 'ringing';

  return (
    <div className="pane">
      <div className="pane-header">
        <h2>
          <span className="pane-header-icon user">👤</span>
          Caller Simulation
        </h2>
      </div>

      <div className="pane-content">
        {isLoading ? (
          <div className="empty-state">
            <div className="empty-state-icon" style={{ animation: 'pulse 1.5s infinite' }}>⏳</div>
            <h3>Loading Customers...</h3>
            <p>Fetching customer data from API</p>
          </div>
        ) : (
          <>
            <DeviceSettings
              selectedMicId={selectedMicId}
              selectedSpeakerId={selectedSpeakerId}
              onMicChange={onMicChange}
              onSpeakerChange={onSpeakerChange}
              permissionStatus={permissionStatus}
              onRequestPermission={onRequestPermission}
              disabled={isCallActive}
            />

            <UserSelector
              userList={userList}
              selectedUser={selectedUser}
              onSelect={onSelectUser}
              disabled={isCallActive}
              isLoadingDetails={isLoadingDetails}
            />

            {selectedUser && (
              <UserDetails user={selectedUser} />
            )}

            <CallControls
              callStatus={callStatus}
              canStartCall={!!selectedUser && permissionStatus === 'granted'}
              onStartCall={onStartCall}
              selectedUser={selectedUser}
              permissionStatus={permissionStatus}
              onEndCall={onEndCall}
            />

            <UserTranscript
              messages={transcript}
              callStatus={callStatus}
              isTyping={isTyping}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default UserPane;
