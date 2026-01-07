import type {
  User,
  CallStatus,
  TranscriptMessage,
  KendraChunk,
  AgentState,
  NovaSonicVoice,
} from "../../types";
import { IncomingCall } from "./IncomingCall";
import { CustomerInfo } from "./CustomerInfo";
import { AgentTranscript } from "./AgentTranscript";
import { KendraChunks } from "./KendraChunks";

interface AgentPaneProps {
  user: User | null;
  callStatus: CallStatus;
  callDuration: number;
  transcript: TranscriptMessage[];
  kendraChunks: KendraChunk[];
  agentState: AgentState;
  autoPickUp: boolean;
  onToggleAutoPickUp: () => void;
  onPickUp: () => void;
  onDecline: () => void;
  onInterrupt: () => void;
  isTyping?: boolean;
  isKendraLoading?: boolean;
  selectedVoice: NovaSonicVoice;
  onVoiceChange: (voice: NovaSonicVoice) => void;
  randomVoice: boolean;
  onToggleRandomVoice: () => void;
  actualVoiceUsed: NovaSonicVoice | null;
}

export function AgentPane({
  user,
  callStatus,
  callDuration,
  transcript,
  kendraChunks,
  agentState,
  autoPickUp,
  onToggleAutoPickUp,
  onPickUp,
  onDecline,
  onInterrupt,
  isTyping,
  isKendraLoading,
  selectedVoice,
  onVoiceChange,
  randomVoice,
  onToggleRandomVoice,
  actualVoiceUsed,
}: AgentPaneProps) {
  const showCustomerInfo = callStatus !== "idle" && user;

  return (
    <div className="pane">
      <div className="pane-header">
        <h2>
          <span className="pane-header-icon agent">🤖</span>
          AWS Nova Sonic Agent
        </h2>
      </div>

      <div className="pane-content">
        <IncomingCall
          user={user}
          callStatus={callStatus}
          callDuration={callDuration}
          autoPickUp={autoPickUp}
          onToggleAutoPickUp={onToggleAutoPickUp}
          onPickUp={onPickUp}
          onDecline={onDecline}
          selectedVoice={selectedVoice}
          onVoiceChange={onVoiceChange}
          randomVoice={randomVoice}
          onToggleRandomVoice={onToggleRandomVoice}
          actualVoiceUsed={actualVoiceUsed}
        />

        {showCustomerInfo && <CustomerInfo user={user} />}

        <KendraChunks chunks={kendraChunks} isLoading={isKendraLoading} />

        <AgentTranscript
          messages={transcript}
          callStatus={callStatus}
          agentState={agentState}
          onInterrupt={onInterrupt}
          isTyping={isTyping}
        />
      </div>
    </div>
  );
}

export default AgentPane;
