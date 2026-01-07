import { useState, useEffect, useCallback } from 'react';

export interface AudioDevice {
  deviceId: string;
  label: string;
  kind: 'audioinput' | 'audiooutput';
}

export type PermissionStatus = 'granted' | 'denied' | 'prompt' | 'checking';

interface DeviceSettingsProps {
  selectedMicId: string;
  selectedSpeakerId: string;
  onMicChange: (deviceId: string) => void;
  onSpeakerChange: (deviceId: string) => void;
  permissionStatus: PermissionStatus;
  onRequestPermission: () => void;
  disabled?: boolean;
}

export function DeviceSettings({
  selectedMicId,
  selectedSpeakerId,
  onMicChange,
  onSpeakerChange,
  permissionStatus,
  onRequestPermission,
  disabled,
}: DeviceSettingsProps) {
  const [microphones, setMicrophones] = useState<AudioDevice[]>([]);
  const [speakers, setSpeakers] = useState<AudioDevice[]>([]);
  const [isLoadingDevices, setIsLoadingDevices] = useState(true);

  // Enumerate audio devices
  const enumerateDevices = useCallback(async () => {
    try {
      setIsLoadingDevices(true);
      const devices = await navigator.mediaDevices.enumerateDevices();
      
      const mics: AudioDevice[] = devices
        .filter(device => device.kind === 'audioinput')
        .map((device, index) => ({
          deviceId: device.deviceId,
          label: device.label || `Microphone ${index + 1}`,
          kind: 'audioinput' as const,
        }));

      const spks: AudioDevice[] = devices
        .filter(device => device.kind === 'audiooutput')
        .map((device, index) => ({
          deviceId: device.deviceId,
          label: device.label || `Speaker ${index + 1}`,
          kind: 'audiooutput' as const,
        }));

      setMicrophones(mics);
      setSpeakers(spks);

      // Auto-select first device if none selected
      if (!selectedMicId && mics.length > 0) {
        onMicChange(mics[0].deviceId);
      }
      if (!selectedSpeakerId && spks.length > 0) {
        onSpeakerChange(spks[0].deviceId);
      }
    } catch (error) {
      console.error('Error enumerating devices:', error);
    } finally {
      setIsLoadingDevices(false);
    }
  }, [selectedMicId, selectedSpeakerId, onMicChange, onSpeakerChange]);

  // Listen for device changes
  useEffect(() => {
    if (permissionStatus === 'granted') {
      enumerateDevices();
      
      // Listen for device changes (e.g., plugging in a headset)
      navigator.mediaDevices.addEventListener('devicechange', enumerateDevices);
      return () => {
        navigator.mediaDevices.removeEventListener('devicechange', enumerateDevices);
      };
    }
  }, [permissionStatus, enumerateDevices]);

  const getPermissionStatusIcon = () => {
    switch (permissionStatus) {
      case 'granted':
        return '✓';
      case 'denied':
        return '✗';
      case 'checking':
        return '⏳';
      default:
        return '?';
    }
  };

  const getPermissionStatusClass = () => {
    switch (permissionStatus) {
      case 'granted':
        return 'badge-success';
      case 'denied':
        return 'badge-error';
      case 'checking':
        return 'badge-warning';
      default:
        return 'badge-info';
    }
  };

  const getPermissionStatusText = () => {
    switch (permissionStatus) {
      case 'granted':
        return 'Mic Access Granted';
      case 'denied':
        return 'Mic Access Denied';
      case 'checking':
        return 'Checking...';
      default:
        return 'Mic Permission Needed';
    }
  };

  return (
    <div className="card device-settings">
      <div className="card-header">
        <span className="card-title">Audio Settings</span>
        <span className={`badge ${getPermissionStatusClass()}`}>
          {getPermissionStatusIcon()} {getPermissionStatusText()}
        </span>
      </div>

      {permissionStatus === 'denied' && (
        <div className="device-settings-warning">
          <span className="warning-icon">⚠️</span>
          <p>Microphone access was denied. Please enable it in your browser settings to use voice features.</p>
        </div>
      )}

      {permissionStatus === 'prompt' && (
        <div className="device-settings-prompt">
          <p>Grant microphone permission to enable voice chat.</p>
          <button 
            className="btn btn-primary btn-sm" 
            onClick={onRequestPermission}
            disabled={disabled}
          >
            🎤 Allow Microphone
          </button>
        </div>
      )}

      {permissionStatus === 'granted' && (
        <div className="device-settings-selectors">
          {isLoadingDevices ? (
            <div className="device-loading">
              <span>Loading devices...</span>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="mic-select">
                  🎤 Microphone
                </label>
                <select
                  id="mic-select"
                  className="form-select"
                  value={selectedMicId}
                  onChange={(e) => onMicChange(e.target.value)}
                  disabled={disabled}
                >
                  {microphones.length === 0 ? (
                    <option value="">No microphones found</option>
                  ) : (
                    microphones.map(mic => (
                      <option key={mic.deviceId} value={mic.deviceId}>
                        {mic.label}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="speaker-select">
                  🔊 Speaker
                </label>
                <select
                  id="speaker-select"
                  className="form-select"
                  value={selectedSpeakerId}
                  onChange={(e) => onSpeakerChange(e.target.value)}
                  disabled={disabled}
                >
                  {speakers.length === 0 ? (
                    <option value="">No speakers found</option>
                  ) : (
                    speakers.map(spk => (
                      <option key={spk.deviceId} value={spk.deviceId}>
                        {spk.label}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default DeviceSettings;


