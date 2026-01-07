import { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";
import { UserPane } from "./components/UserPane";
import { AgentPane } from "./components/AgentPane";
import { ResizableDivider } from "./components/ResizableDivider";
import { useAPIData } from "./hooks/useAPIData";
import logo from "./assets/logo.png";
import {
  useLocalStorage,
  type CallHistoryEntry,
} from "./hooks/useLocalStorage";
import { useNovaSonic } from "./hooks/useNovaSonic";
import { saveCallHistoryToAPI } from "./services/callHistoryApi";
import type {
  User,
  CallStatus,
  TranscriptMessage,
  KendraChunk,
  AgentState,
  NovaSonicVoice,
} from "./types";


// Generate unique ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function App() {
  // Load API data
  const { userList, users, isLoading, error, fetchUserDetails, isLoadingDetails } = useAPIData();

  // Local storage for history and settings
  const [, setCallHistory] = useLocalStorage<CallHistoryEntry[]>(
    "celink-call-history",
    []
  );
  const [autoPickUp, setAutoPickUp] = useLocalStorage<boolean>(
    "celink-auto-pickup",
    true
  );
  const [leftPaneWidth, setLeftPaneWidth] = useLocalStorage<number>(
    "celink-left-pane-width",
    50
  );
  const [selectedMicId, setSelectedMicId] = useLocalStorage<string>(
    "celink-selected-mic",
    ""
  );
  const [selectedSpeakerId, setSelectedSpeakerId] = useLocalStorage<string>(
    "celink-selected-speaker",
    ""
  );
  const [selectedVoice, setSelectedVoice] = useLocalStorage<NovaSonicVoice>(
    "celink-selected-voice",
    "tiffany"
  );
  const [randomVoice, setRandomVoice] = useLocalStorage<boolean>(
    "celink-random-voice",
    false
  );

  // State
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [callDuration, setCallDuration] = useState(0);
  const [callStartTime, setCallStartTime] = useState<Date | null>(null);
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
  const [kendraChunks, setKendraChunks] = useState<KendraChunk[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isKendraLoading, setIsKendraLoading] = useState(false);
  const [agentState, setAgentState] = useState<AgentState>({
    isListening: false,
    isSpeaking: false,
    canInterrupt: true,
  });

  // Handle user selection by email
  const handleUserSelect = useCallback(async (email: string | null) => {
    if (!email) {
      setSelectedUser(null);
      return;
    }

    // Check if we already have this user in memory
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      setSelectedUser(existingUser);
      return;
    }

    // Fetch user details from API
    const user = await fetchUserDetails(email);
    if (user) {
      setSelectedUser(user);
    }
  }, [users, fetchUserDetails]);

  // Refs for intervals and audio
  const callTimerRef = useRef<number | null>(null);
  const ringAudioRef = useRef<HTMLAudioElement | null>(null);
  const autoPickUpTimeoutRef = useRef<number | null>(null);
  const isPickingUpRef = useRef(false);
  const callStatusRef = useRef<CallStatus>("idle");
  const stopSessionRef = useRef<(() => void) | null>(null);
  const handleAgentEndedCallRef = useRef<(() => void) | null>(null);
  const handleEndCallRef = useRef<(() => void) | null>(null);

  // Add a message to transcript
  const addMessage = useCallback(
    (message: Omit<TranscriptMessage, "id" | "timestamp">) => {
      const newMessage: TranscriptMessage = {
        ...message,
        id: generateId(),
        timestamp: new Date(),
      };
      setTranscript((prev) => [...prev, newMessage]);
    },
    []
  );

  // Handle OpenSearch chunks from NovaSonic
  const handleOpenSearchChunks = useCallback((chunks: KendraChunk[]) => {
    setIsKendraLoading(true);
    setTimeout(() => {
      setKendraChunks(chunks);
      setIsKendraLoading(false);
    }, 300);
  }, []);

  // Handle agent state changes from NovaSonic
  const handleAgentStateChange = useCallback((state: AgentState) => {
    setAgentState(state);
    // Show typing when agent is about to speak
    setIsTyping(state.isSpeaking && !state.isListening);
  }, []);

  // Handle NovaSonic errors
  const handleNovaSonicError = useCallback(
    (errorMsg: string) => {
      console.error("NovaSonic error:", errorMsg);
      addMessage({
        sender: "system",
        senderName: "System",
        text: `Error: ${errorMsg}`,
      });
    },
    [addMessage]
  );

  // Initialize NovaSonic hook
  const { startSession, stopSession, permissionStatus, requestPermission, actualVoiceUsed } =
    useNovaSonic({
      user: selectedUser,
      userEmail: selectedUser?.email,
      selectedMicId,
      selectedSpeakerId,
      selectedVoice,
      randomVoice,
      onTranscriptMessage: addMessage,
      onOpenSearchChunks: handleOpenSearchChunks,
      onAgentStateChange: handleAgentStateChange,
      onError: handleNovaSonicError,
      onCallEnded: () => handleAgentEndedCallRef.current?.(),
    });

  // Store stopSession in ref for use in callbacks
  useEffect(() => {
    stopSessionRef.current = stopSession;
  }, [stopSession]);

  // Handle voice change (only works before call starts - voice is set at PromptStartEvent)
  const handleVoiceChange = useCallback(
    (voice: NovaSonicVoice) => {
      setSelectedVoice(voice);
    },
    [setSelectedVoice]
  );

  // Initialize ring audio
  useEffect(() => {
    ringAudioRef.current = new Audio("/ring.mp3");
    ringAudioRef.current.loop = true;
    ringAudioRef.current.volume = 0.5;

    return () => {
      if (ringAudioRef.current) {
        ringAudioRef.current.pause();
        ringAudioRef.current = null;
      }
    };
  }, []);

  // Clear all intervals/timeouts
  const clearAllTimers = useCallback(() => {
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }
    if (autoPickUpTimeoutRef.current) {
      clearTimeout(autoPickUpTimeoutRef.current);
      autoPickUpTimeoutRef.current = null;
    }
  }, []);

  // Stop ring tone
  const stopRingTone = useCallback(() => {
    if (ringAudioRef.current) {
      ringAudioRef.current.pause();
      ringAudioRef.current.currentTime = 0;
    }
  }, []);

  // Start ring tone
  const startRingTone = useCallback(() => {
    if (ringAudioRef.current) {
      ringAudioRef.current.currentTime = 0;
      ringAudioRef.current
        .play()
        .catch((e) => console.log("Audio play failed:", e));
    }
  }, []);

  // Save call to history
  const saveCallToHistory = useCallback(
    async (finalTranscript: TranscriptMessage[], duration: number) => {
      if (!selectedUser || !callStartTime) return;

      const historyEntry: CallHistoryEntry = {
        id: generateId(),
        userId: selectedUser.customer_id,
        userName: selectedUser.customer_name,
        userPhone: selectedUser.phone,
        startTime: callStartTime.toISOString(),
        endTime: new Date().toISOString(),
        duration: duration,
        transcript: finalTranscript.map((t) => ({
          sender: t.sender,
          senderName: t.senderName,
          text: t.text,
          timestamp: t.timestamp.toISOString(),
        })),
      };

      // Save to local storage first (immediate backup)
      setCallHistory((prev) => [historyEntry, ...prev].slice(0, 50));

      // Save to API (DynamoDB) in the background
      try {
        console.log('Sending call history to API:', historyEntry);
        const response = await saveCallHistoryToAPI(historyEntry);
        if (response.success) {
          console.log('Call history successfully saved to DynamoDB:', response.data);
          addMessage({
            sender: "system",
            senderName: "System",
            text: "Call history saved to cloud storage.",
          });
        } else {
          throw new Error(response.error || 'Failed to save call history');
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('Failed to save call history to API:', errorMessage);
        addMessage({
          sender: "system",
          senderName: "System",
          text: `Warning: Call history saved locally but failed to sync to cloud: ${errorMessage}`,
        });
      }
    },
    [selectedUser, callStartTime, setCallHistory, addMessage]
  );

  // Pick up the call - connects to NovaSonic
  const handlePickUp = useCallback(async () => {
    // Use ref for checking status to avoid stale closure issues with auto-pickup
    if (callStatusRef.current !== "ringing" || isPickingUpRef.current) return;

    isPickingUpRef.current = true;

    // Clear auto pickup timeout if it exists
    if (autoPickUpTimeoutRef.current) {
      clearTimeout(autoPickUpTimeoutRef.current);
      autoPickUpTimeoutRef.current = null;
    }

    stopRingTone();
    setCallStatus("active");
    callStatusRef.current = "active"; // Update ref immediately
    setCallStartTime(new Date());
    setAgentState({ isListening: true, isSpeaking: false, canInterrupt: true });

    // Start call timer
    callTimerRef.current = window.setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    try {
      // Start the NovaSonic session
      await startSession();
    } catch (error) {
      console.error("Failed to start NovaSonic session:", error);
      addMessage({
        sender: "system",
        senderName: "System",
        text: "Failed to connect to voice service. Please try again.",
      });
      // Revert to ended state on error
      setCallStatus("ended");
      callStatusRef.current = "ended";
      clearAllTimers();
    } finally {
      isPickingUpRef.current = false;
    }
  }, [stopRingTone, startSession, addMessage, clearAllTimers]);

  // Keep ref in sync with state
  useEffect(() => {
    callStatusRef.current = callStatus;
  }, [callStatus]);

  // Start call (from caller side)
  const handleStartCall = useCallback(() => {
    if (!selectedUser) return;

    // Reset state for new call
    setTranscript([]);
    setKendraChunks([]);
    setCallDuration(0);
    setCallStartTime(null);
    isPickingUpRef.current = false;

    // Ring first
    setCallStatus("ringing");
    callStatusRef.current = "ringing"; // Update ref immediately
    startRingTone();

    // Auto-answer after 3 seconds if autoPickUp is enabled
    if (autoPickUp) {
      autoPickUpTimeoutRef.current = window.setTimeout(() => {
        // Check if still ringing before auto-pickup using ref
        if (callStatusRef.current === "ringing" && !isPickingUpRef.current) {
          handlePickUp();
        }
      }, 3000);
    }
  }, [selectedUser, startRingTone, autoPickUp, handlePickUp]);

  // End call and reset state
  const handleEndCall = useCallback(() => {
    clearAllTimers();
    stopRingTone();

    // Stop NovaSonic session
    if (stopSessionRef.current) {
      stopSessionRef.current();
    }

    // Save to history before clearing (only if call was active)
    if (callStatus === "active" && callStartTime) {
      saveCallToHistory(transcript, callDuration);
    }

    // Add end message
    const endMessage: Omit<TranscriptMessage, "id" | "timestamp"> = {
      sender: "system",
      senderName: "System",
      text:
        callStatus === "ringing"
          ? "Call declined."
          : `Call ended. Duration: ${Math.floor(callDuration / 60)}:${(
              callDuration % 60
            )
              .toString()
              .padStart(2, "0")}`,
    };

    setTranscript((prev) => [
      ...prev,
      {
        ...endMessage,
        id: generateId(),
        timestamp: new Date(),
      },
    ]);

    setCallStatus("ended");
    callStatusRef.current = "ended";
    setAgentState({
      isListening: false,
      isSpeaking: false,
      canInterrupt: false,
    });
    setIsTyping(false);
  }, [
    clearAllTimers,
    stopRingTone,
    saveCallToHistory,
    transcript,
    callDuration,
    callStatus,
    callStartTime,
  ]);

  // Keep handleEndCall ref in sync
  useEffect(() => {
    handleEndCallRef.current = handleEndCall;
  }, [handleEndCall]);

  // Decline call (from agent side)
  const handleDecline = useCallback(() => {
    clearAllTimers();
    stopRingTone();

    setTranscript([
      {
        id: generateId(),
        sender: "system",
        senderName: "System",
        text: "Call declined by agent.",
        timestamp: new Date(),
      },
    ]);

    setCallStatus("ended");
    callStatusRef.current = "ended";
  }, [clearAllTimers, stopRingTone]);

  // Reset for new call
  const handleNewCall = useCallback(() => {
    setCallStatus("idle");
    callStatusRef.current = "idle";
    setTranscript([]);
    setKendraChunks([]);
    setCallDuration(0);
    setCallStartTime(null);
    setIsTyping(false);
    setAgentState({
      isListening: false,
      isSpeaking: false,
      canInterrupt: true,
    });
  }, []);

  // Handle start call button - either starts new or starts call
  const handleStartCallButton = useCallback(() => {
    if (callStatus === "ended") {
      handleNewCall();
      // Small delay then start call
      setTimeout(() => {
        handleStartCall();
      }, 100);
    } else {
      handleStartCall();
    }
  }, [callStatus, handleNewCall, handleStartCall]);

  // Handle interrupt (barge-in)
  const handleInterrupt = useCallback(() => {
    if (callStatus !== "active") return;

    setIsTyping(false);

    // Add interrupt message
    addMessage({
      sender: "system",
      senderName: "System",
      text: "Agent interrupted Nova Sonic to speak directly.",
    });

    setAgentState({
      isListening: false,
      isSpeaking: false,
      canInterrupt: true,
    });
  }, [callStatus, addMessage]);

  // Toggle auto pick up
  const handleToggleAutoPickUp = useCallback(() => {
    setAutoPickUp(!autoPickUp);
  }, [autoPickUp, setAutoPickUp]);

  // Toggle random voice
  const handleToggleRandomVoice = useCallback(() => {
    setRandomVoice(!randomVoice);
  }, [randomVoice, setRandomVoice]);

  // Handle agent-initiated call end (when user says goodbye and agent uses endCallTool)
  // This simulates clicking the "End Call" button in the UI
  const handleAgentEndedCall = useCallback(() => {
    console.log('Agent ended call via endCallTool - simulating End Call button click');
    // Small delay to allow the agent to finish speaking the goodbye message
    setTimeout(() => {
      // Simulate clicking the End Call button by calling the latest handleEndCall via ref
      if (handleEndCallRef.current) {
        handleEndCallRef.current();
      }
    }, 2000); // 2 second delay to allow agent to finish speaking
  }, []);

  // Update the ref with the handler function
  useEffect(() => {
    handleAgentEndedCallRef.current = handleAgentEndedCall;
  }, [handleAgentEndedCall]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
      stopRingTone();
    };
  }, [clearAllTimers, stopRingTone]);

  // Handle error
  if (error) {
    return (
      <div className="app">
        <header className="app-header">
          <div className="app-logo">
            <div className="app-logo-icon">C</div>
            <h1>VERSION 1</h1>
          </div>
        </header>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
            flexDirection: "column",
            gap: "var(--spacing-md)",
          }}
        >
          <div style={{ fontSize: "3rem" }}>⚠️</div>
          <h2 style={{ color: "var(--color-error)" }}>Error Loading Data</h2>
          <p style={{ color: "var(--color-text-secondary)" }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-logo">
  <img src={logo} alt="Version 1" className="app-logo-img" />

  <h1>VERSION 1</h1>
</div>
<span className="app-subtitle">
   AWS Nova Sonic + Amazon OpenSearch
</span>

      </header>

      <main className="app-content resizable">
        <div className="pane-wrapper" style={{ width: `${leftPaneWidth}%` }}>
          <UserPane
            userList={userList}
            selectedUser={selectedUser}
            onSelectUser={handleUserSelect}
            callStatus={callStatus}
            onStartCall={handleStartCallButton}
            onEndCall={handleEndCall}
            transcript={transcript}
            isLoading={isLoading}
            isTyping={isTyping}
            isLoadingDetails={selectedUser ? isLoadingDetails(selectedUser.email) : false}
            selectedMicId={selectedMicId}
            selectedSpeakerId={selectedSpeakerId}
            onMicChange={setSelectedMicId}
            onSpeakerChange={setSelectedSpeakerId}
            permissionStatus={permissionStatus}
            onRequestPermission={requestPermission}
          />
        </div>

        <ResizableDivider
          onResize={setLeftPaneWidth}
          initialLeftWidth={leftPaneWidth}
        />

        <div
          className="pane-wrapper"
          style={{ width: `${100 - leftPaneWidth}%` }}
        >
          <AgentPane
            user={selectedUser}
            callStatus={callStatus}
            callDuration={callDuration}
            transcript={transcript}
            kendraChunks={kendraChunks}
            agentState={agentState}
            autoPickUp={autoPickUp}
            onToggleAutoPickUp={handleToggleAutoPickUp}
            onPickUp={handlePickUp}
            onDecline={handleDecline}
            onInterrupt={handleInterrupt}
            isTyping={isTyping}
            isKendraLoading={isKendraLoading}
            selectedVoice={selectedVoice}
            onVoiceChange={handleVoiceChange}
            randomVoice={randomVoice}
            onToggleRandomVoice={handleToggleRandomVoice}
            actualVoiceUsed={actualVoiceUsed}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
