import type { User, CallStatus, NovaSonicVoice } from "../../types";
import { NOVA_SONIC_VOICES } from "../../types";

interface IncomingCallProps {
  user: User | null;
  callStatus: CallStatus;
  callDuration: number;
  autoPickUp: boolean;
  onToggleAutoPickUp: () => void;
  onPickUp: () => void;
  onDecline: () => void;
  selectedVoice: NovaSonicVoice;
  onVoiceChange: (voice: NovaSonicVoice) => void;
  randomVoice: boolean;
  onToggleRandomVoice: () => void;
  actualVoiceUsed: NovaSonicVoice | null;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
}

// Voice selector component - reusable for idle and ended states
function VoiceSelector({
  selectedVoice,
  onVoiceChange,
  disabled = false,
  showRandomPlaceholder = false,
}: {
  selectedVoice: NovaSonicVoice;
  onVoiceChange: (voice: NovaSonicVoice) => void;
  disabled?: boolean;
  showRandomPlaceholder?: boolean;
}) {
  return (
    <div className="voice-selector" style={{ marginTop: "var(--spacing-md)" }}>
      <label
        htmlFor="voice-select"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--spacing-sm)",
          fontSize: "0.85rem",
          color: disabled ? "var(--color-text-muted)" : "var(--color-text-secondary)",
          marginBottom: "var(--spacing-sm)",
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
        Agent Voice
      </label>
      <select
        id="voice-select"
        value={showRandomPlaceholder ? "" : selectedVoice}
        onChange={(e) => onVoiceChange(e.target.value as NovaSonicVoice)}
        className="voice-select"
        disabled={disabled}
        style={{
          width: "100%",
          padding: "10px 12px",
          borderRadius: "8px",
          border: "1px solid rgba(0, 180, 216, 0.3)",
          background: disabled ? "rgba(0, 180, 216, 0.03)" : "rgba(0, 180, 216, 0.08)",
          color: disabled ? "var(--color-text-muted)" : "#e4e6eb",
          fontSize: "0.9rem",
          cursor: disabled ? "not-allowed" : "pointer",
          outline: "none",
          transition: "border-color 0.2s ease, background 0.2s ease",
          WebkitAppearance: "none",
          MozAppearance: "none",
          appearance: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2300b4d8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 12px center",
          paddingRight: "36px",
          opacity: disabled ? 0.6 : 1,
        }}
      >
        {showRandomPlaceholder && (
          <option value="" disabled>
            Random
          </option>
        )}
        {NOVA_SONIC_VOICES.map((voice) => (
          <option
            key={voice.id}
            value={voice.id}
            style={{
              background: "#0a1628",
              color: "#e4e6eb",
              padding: "8px",
            }}
          >
            {voice.name} ({voice.language}, {voice.gender})
          </option>
        ))}
      </select>
    </div>
  );
}

export function IncomingCall({
  user,
  callStatus,
  callDuration,
  autoPickUp,
  onToggleAutoPickUp,
  onPickUp,
  onDecline,
  selectedVoice,
  onVoiceChange,
  randomVoice,
  onToggleRandomVoice,
  actualVoiceUsed,
}: IncomingCallProps) {
  if (callStatus === "idle") {
    return (
      <div
        className="card"
        style={{ textAlign: "center", padding: "var(--spacing-xl)" }}
      >
        <div
          style={{
            fontSize: "2.5rem",
            marginBottom: "var(--spacing-md)",
            opacity: 0.5,
          }}
        >
          📞
        </div>
        <h3
          style={{
            color: "var(--color-text-secondary)",
            fontWeight: 500,
            marginBottom: "var(--spacing-md)",
          }}
        >
          Waiting for Calls
        </h3>
        <p
          style={{
            fontSize: "0.9rem",
            color: "var(--color-text-muted)",
            marginBottom: "var(--spacing-lg)",
          }}
        >
          AWS Nova Sonic agent is ready to assist customers
        </p>

        {/* Auto Pick Up Toggle */}
        <button
          className={`auto-pickup-btn ${autoPickUp ? "active" : ""}`}
          onClick={onToggleAutoPickUp}
        >
          <div className="auto-pickup-indicator">
            <span
              className={`indicator-dot ${autoPickUp ? "active" : ""}`}
            ></span>
          </div>
          <div className="auto-pickup-text">
            <span className="auto-pickup-label">Auto Answer</span>
            <span className="auto-pickup-status">
              {autoPickUp ? "Enabled" : "Disabled"}
            </span>
          </div>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </button>

        {/* Random Voice Toggle */}
        <button
          className={`auto-pickup-btn ${randomVoice ? "active" : ""}`}
          onClick={onToggleRandomVoice}
          style={{ marginTop: "var(--spacing-md)" }}
        >
          <div className="auto-pickup-indicator">
            <span
              className={`indicator-dot ${randomVoice ? "active" : ""}`}
            ></span>
          </div>
          <div className="auto-pickup-text">
            <span className="auto-pickup-label">Random Voice</span>
            <span className="auto-pickup-status">
              {randomVoice ? "Enabled" : "Disabled"}
            </span>
          </div>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
          </svg>
        </button>

        {/* Voice Selection */}
        <VoiceSelector
          selectedVoice={selectedVoice}
          onVoiceChange={onVoiceChange}
          disabled={randomVoice}
          showRandomPlaceholder={randomVoice}
        />
      </div>
    );
  }

  if (callStatus === "ringing") {
    return (
      <div className={`call-status-banner ringing`}>
        <div className="call-status-info">
          <div className="call-status-icon ringing">📲</div>
          <div className="call-status-text">
            <h3>Incoming Call</h3>
            <p>
              {user?.customer_name || "Unknown Caller"} • {user?.phone || "N/A"}
            </p>
          </div>
        </div>

        <div className="call-actions">
          {autoPickUp && (
            <span className="auto-answer-badge">
              <span className="pulse-dot"></span>
              Auto-answering...
            </span>
          )}
          <button
            className="btn btn-success call-action-btn"
            onClick={onPickUp}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            Accept
          </button>
          <button
            className="btn btn-danger call-action-btn"
            onClick={onDecline}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" />
              <line x1="23" y1="1" x2="1" y2="23" />
            </svg>
            Decline
          </button>
        </div>
      </div>
    );
  }

  // Render "ended" state with voice picker
  if (callStatus === "ended") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--spacing-md)",
        }}
      >
        <div className={`call-status-banner ended`}>
          <div className="call-status-info">
            <div className={`call-status-icon ended`}>📴</div>
            <div className="call-status-text">
              <h3>Call Ended</h3>
              <p>
                {user?.customer_name || "Unknown Caller"} • {user?.phone || "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* Voice Selection - available after call ends for next call */}
        <div className="card" style={{ padding: "var(--spacing-md)" }}>
          <p
            style={{
              fontSize: "0.85rem",
              color: "var(--color-text-muted)",
              marginBottom: "var(--spacing-sm)",
              textAlign: "center",
            }}
          >
            Configure voice for next call
          </p>
          
          {/* Random Voice Toggle */}
          <button
            className={`auto-pickup-btn ${randomVoice ? "active" : ""}`}
            onClick={onToggleRandomVoice}
            style={{ marginBottom: "var(--spacing-md)" }}
          >
            <div className="auto-pickup-indicator">
              <span
                className={`indicator-dot ${randomVoice ? "active" : ""}`}
              ></span>
            </div>
            <div className="auto-pickup-text">
              <span className="auto-pickup-label">Random Voice</span>
              <span className="auto-pickup-status">
                {randomVoice ? "Enabled" : "Disabled"}
              </span>
            </div>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
            </svg>
          </button>

          <VoiceSelector
            selectedVoice={selectedVoice}
            onVoiceChange={onVoiceChange}
            disabled={randomVoice}
            showRandomPlaceholder={randomVoice}
          />
        </div>
      </div>
    );
  }

  // Render "active" state
  return (
    <div className={`call-status-banner ${callStatus}`}>
      <div className="call-status-info">
        <div className={`call-status-icon ${callStatus}`}>📞</div>
        <div className="call-status-text">
          <h3>Call In Progress</h3>
          <p>
            {user?.customer_name || "Unknown Caller"} • {user?.phone || "N/A"}
          </p>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--spacing-md)",
        }}
      >
        <span
          style={{
            padding: "6px 12px",
            borderRadius: "6px",
            background: randomVoice ? "rgba(147, 51, 234, 0.15)" : "rgba(0, 180, 216, 0.15)",
            color: randomVoice ? "#a855f7" : "#00b4d8",
            fontSize: "0.8rem",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
          title={randomVoice ? "Randomly selected voice" : "Selected voice"}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
          {actualVoiceUsed 
            ? (actualVoiceUsed.charAt(0).toUpperCase() + actualVoiceUsed.slice(1))
            : (selectedVoice.charAt(0).toUpperCase() + selectedVoice.slice(1))}
          {randomVoice && (
            <span style={{ 
              fontSize: "0.65rem", 
              opacity: 0.8,
              background: "rgba(147, 51, 234, 0.2)",
              padding: "2px 4px",
              borderRadius: "3px",
            }}>
              🎲
            </span>
          )}
        </span>
        <div className="call-timer">{formatDuration(callDuration)}</div>
      </div>
    </div>
  );
}

export default IncomingCall;
