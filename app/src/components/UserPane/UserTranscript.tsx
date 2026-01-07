import type { TranscriptMessage, CallStatus } from '../../types';

interface UserTranscriptProps {
  messages: TranscriptMessage[];
  callStatus: CallStatus;
  isTyping?: boolean;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function UserTranscript({ messages, callStatus, isTyping }: UserTranscriptProps) {
  // Filter to show user perspective - user messages and agent responses
  const visibleMessages = messages.filter(
    m => m.sender === 'user' || m.sender === 'agent' || m.sender === 'system'
  );

  return (
    <div className="transcript-container" style={{ height: '300px', overflowY: 'auto' }}>
      <div className="transcript-header">
        <span className="transcript-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Call Transcript
        </span>
        {callStatus === 'active' && (
          <span className="badge badge-success">
            <span style={{ width: 6, height: 6, background: 'currentColor', borderRadius: '50%', animation: 'blink 1s infinite' }}></span>
            Live
          </span>
        )}
      </div>

      <div className="transcript-messages">
        {callStatus === 'idle' ? (
          <div className="empty-state">
            <div className="empty-state-icon">📞</div>
            <h3>No Active Call</h3>
            <p>Start a call to see the live transcript from your perspective</p>
          </div>
        ) : (
          <>
            {visibleMessages.map(message => (
              <div key={message.id} className="transcript-message">
                <div className={`message-avatar ${message.sender}`}>
                  {message.sender === 'user' ? '👤' : message.sender === 'agent' ? '🤖' : '⚙️'}
                </div>
                <div className="message-content">
                  <span className="message-sender">
                    {message.sender === 'user' ? 'You' : message.senderName}
                  </span>
                  <div className="message-text">{message.text}</div>
                  <span className="message-time">{formatTime(message.timestamp)}</span>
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

            {callStatus === 'ended' && visibleMessages.length > 0 && (
              <div style={{ 
                textAlign: 'center', 
                padding: 'var(--spacing-md)',
                color: 'var(--color-text-muted)',
                fontSize: '0.85rem'
              }}>
                — Call Ended —
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default UserTranscript;


