import type { TranscriptMessage, CallStatus, AgentState } from "../../types";

interface AgentTranscriptProps {
  messages: TranscriptMessage[];
  callStatus: CallStatus;
  agentState: AgentState;
  onInterrupt: () => void;
  isTyping?: boolean;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function AgentTranscript({
  messages,
  callStatus,
  agentState,
  onInterrupt,
  isTyping,
}: AgentTranscriptProps) {
  const isActive = callStatus === "active";

  return (
    <div className="transcript-container" style={{ flex: 1, height: '400px', overflowY: 'auto' }}>
      <div className="transcript-header">
        <span className="transcript-title">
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
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </svg>
          Live Transcript
        </span>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--spacing-sm)",
          }}
        >
          {agentState.isListening && (
            <span className="badge badge-info">
              <span
                style={{
                  width: 6,
                  height: 6,
                  background: "currentColor",
                  borderRadius: "50%",
                  animation: "blink 1s infinite",
                }}
              ></span>
              Listening
            </span>
          )}
          {agentState.isSpeaking && (
            <span className="badge badge-success">
              <span
                style={{
                  width: 6,
                  height: 6,
                  background: "currentColor",
                  borderRadius: "50%",
                  animation: "blink 0.5s infinite",
                }}
              ></span>
              Speaking
            </span>
          )}
        </div>
      </div>

      <div className="transcript-messages">
        {callStatus === "idle" ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎙️</div>
            <h3>Agent Ready</h3>
            <p>AWS Nova Sonic will transcribe the conversation in real-time</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div key={message.id} className="transcript-message">
                <div className={`message-avatar ${message.sender}`}>
                  {message.sender === "user"
                    ? "👤"
                    : message.sender === "agent"
                    ? "🤖"
                    : "⚙️"}
                </div>
                <div className="message-content">
                  <span className="message-sender">
                    {message.senderName}
                    {message.sender === "agent" && (
                      <span
                        style={{
                          marginLeft: "var(--spacing-sm)",
                          fontSize: "0.7rem",
                          color: "var(--color-accent)",
                          fontWeight: 400,
                        }}
                      >
                        AWS Nova Sonic
                      </span>
                    )}
                  </span>
                  <div className="message-text">
                    {message.text.replace(/\[[^\]]*\]/g, "")}
                  </div>
                  <span className="message-time">
                    {formatTime(message.timestamp)}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="transcript-message">
                <div className="message-avatar agent">🤖</div>
                <div className="message-content">
                  <span className="message-sender">Nova Sonic Agent</span>
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Interrupt Controls */}
      {isActive && false && (
        <div
          style={{
            height: "100%",
            padding: "var(--spacing-md)",
            borderTop: "1px solid var(--color-border)",
            display: "flex",
            gap: "var(--spacing-md)",
            alignItems: "center",
          }}
        >
          <button
            className="interrupt-btn"
            onClick={onInterrupt}
            disabled={!agentState.canInterrupt}
            style={{ flex: 1 }}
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
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
            Interrupt & Speak
          </button>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--color-text-muted)",
              maxWidth: "150px",
            }}
          >
            Override Nova Sonic to speak directly to the customer
          </div>
        </div>
      )}
    </div>
  );
}

export default AgentTranscript;
