import { useState, useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { DefaultSystemPrompt } from '../server/consts.js';
import type { TranscriptMessage, KendraChunk, AgentState, User, NovaSonicVoice } from '../types';
import { NOVA_SONIC_VOICES } from '../types';

export type PermissionStatus = 'granted' | 'denied' | 'prompt' | 'checking';

// Build system prompt with user data
function buildSystemPrompt(user?: User | null): string {
  // Start with the base system prompt from consts.ts
  let prompt = DefaultSystemPrompt;

  // Add user context if available
  if (user) {
    prompt += `

**User Context (Use this for personalized questions' responses)**:
- Name: ${user.customer_name ?? "N/A"}
- Email: ${user.email ?? "N/A"}
- Phone: ${user.phone ?? "N/A"}
- Address: ${user.address ?? "N/A"}${user.region_state ? `, ${user.region_state}` : ""}
- Account Number: ${user.account_number ?? "N/A"}
- Account Status: ${user.account_status ?? "N/A"}
- Account Open Date: ${user.account_open_date ?? "N/A"}
- Last Payment Date: ${user.last_payment_date ?? "N/A"}
- Current Account Balance: $${(user.account_balance ?? 0).toLocaleString() || "N/A"}
- Loan Amount: $${(user.loan_amount ?? 0).toLocaleString() || "N/A"}
- Loan Balance: $${(user.loan_balance ?? 0).toLocaleString() || "N/A"}
- Loan Start Date: ${user.loan_start_date ?? "N/A"}
- Loan Maturity Date: ${user.loan_maturity_date ?? "N/A"}
- Credit Card Balance: $${(user.credit_card_balance ?? 0).toLocaleString() || "N/A"}
- Credit Limit: $${(user.credit_limit ?? 0).toLocaleString() || "N/A"}
- Online Savings Balance: $${(user.online_savings_balance ?? 0).toLocaleString() || "N/A"}
- Tiered Savings Balance: $${(user.tiered_savings_balance ?? 0).toLocaleString() || "N/A"}
- Rewards Points Balance: ${user.rewards_points_balance ?? 0}
- Payment Method: ${user.payment_method ?? "N/A"}
- Payment Due Date: ${user.payment_due_date ?? "N/A"}
- Payment Fee: $${(user.payment_fee ?? 0).toLocaleString() || "N/A"}
- Account Manager: ${user.account_manager_name ?? "N/A"}
- FDIC Insured: ${user.fdic_insured ?? "N/A"}
- KYC Status: ${user.kyc_status ?? "N/A"}
- Overall Status: ${user.status ?? "N/A"}

When the user asks about their personal account details (balance, LOC, loan info, etc.), you can answer directly from the User Context above.`;
  }

  return prompt;
}

interface OpenSearchResult {
  chunk_id?: string;
  chunk_text?: string;
  document_title?: string;
  score?: number;
  source?: string;
}

interface ToolResultData {
  toolUseId: string;
  toolName: string;
  result: {
    results?: OpenSearchResult[];
    [key: string]: any;
  };
}

export interface UseNovaSonicOptions {
  user?: User | null;
  userEmail?: string;
  selectedMicId?: string;
  selectedSpeakerId?: string;
  selectedVoice?: NovaSonicVoice;
  randomVoice?: boolean;
  onTranscriptMessage?: (message: Omit<TranscriptMessage, 'id' | 'timestamp'>) => void;
  onOpenSearchChunks?: (chunks: KendraChunk[]) => void;
  onAgentStateChange?: (state: AgentState) => void;
  onError?: (error: string) => void;
  onCallEnded?: () => void;
}

export interface UseNovaSonicReturn {
  isConnected: boolean;
  isStreaming: boolean;
  isInitialized: boolean;
  permissionStatus: PermissionStatus;
  startSession: () => Promise<void>;
  stopSession: () => void;
  checkPermissions: () => Promise<PermissionStatus>;
  requestPermission: () => Promise<PermissionStatus>;
  agentState: AgentState;
  actualVoiceUsed: NovaSonicVoice | null;
}

// Generate unique ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Get a random voice from available voices
function getRandomVoice(): NovaSonicVoice {
  const randomIndex = Math.floor(Math.random() * NOVA_SONIC_VOICES.length);
  return NOVA_SONIC_VOICES[randomIndex].id;
}

// Convert OpenSearch results to KendraChunk format
function convertToKendraChunks(results: OpenSearchResult[]): KendraChunk[] {
  return results.map((result, index) => ({
    id: result.chunk_id || `os-${index}-${generateId()}`,
    title: result.document_title || 'Knowledge Base Result',
    content: result.chunk_text || '',
    source: result.source || 'Amazon OpenSearch',
    relevanceScore: result.score || 0.8,
    category: 'general' as const,
  }));
}

// Base64 to Float32Array conversion for audio playback
function base64ToFloat32Array(base64String: string): Float32Array {
  const binaryString = window.atob(base64String);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const int16Array = new Int16Array(bytes.buffer);
  const float32Array = new Float32Array(int16Array.length);
  for (let i = 0; i < int16Array.length; i++) {
    float32Array[i] = int16Array[i] / 32768.0;
  }

  return float32Array;
}

// ArrayBuffer to base64 conversion for audio sending
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const binary: string[] = [];
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary.push(String.fromCharCode(bytes[i]));
  }
  return btoa(binary.join(''));
}

export function useNovaSonic(options: UseNovaSonicOptions = {}): UseNovaSonicReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('checking');
  const [agentState, setAgentState] = useState<AgentState>({
    isListening: false,
    isSpeaking: false,
    canInterrupt: true,
  });
  const [actualVoiceUsed, setActualVoiceUsed] = useState<NovaSonicVoice | null>(null);

  // Use refs for callbacks to avoid dependency issues
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const socketRef = useRef<Socket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioPlayerRef = useRef<any>(null);
  const currentRoleRef = useRef<string>('');
  const displayAssistantTextRef = useRef(false);
  const isStreamingRef = useRef(false);

  const TARGET_SAMPLE_RATE = 16000;
  const isFirefox = typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('firefox');

  // Check microphone permissions
  const checkPermissions = useCallback(async (): Promise<PermissionStatus> => {
    try {
      setPermissionStatus('checking');

      // Try to query permission status
      if (navigator.permissions && navigator.permissions.query) {
        try {
          const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
          const status = result.state as PermissionStatus;
          setPermissionStatus(status);

          // Listen for permission changes
          result.onchange = () => {
            setPermissionStatus(result.state as PermissionStatus);
          };

          return status;
        } catch {
          // permissions.query not supported for microphone, fallback
        }
      }

      // Fallback: try to enumerate devices to check if we have labels (indicates permission)
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasLabels = devices.some(d => d.kind === 'audioinput' && d.label);

      if (hasLabels) {
        setPermissionStatus('granted');
        return 'granted';
      }

      setPermissionStatus('prompt');
      return 'prompt';
    } catch (error) {
      console.error('Error checking permissions:', error);
      setPermissionStatus('prompt');
      return 'prompt';
    }
  }, []);

  // Request microphone permission
  const requestPermission = useCallback(async (): Promise<PermissionStatus> => {
    try {
      setPermissionStatus('checking');

      // Request microphone access to trigger permission prompt
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Stop the stream immediately - we just wanted to trigger permission
      stream.getTracks().forEach(track => track.stop());

      setPermissionStatus('granted');
      return 'granted';
    } catch (error: any) {
      console.error('Permission request failed:', error);

      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setPermissionStatus('denied');
        return 'denied';
      }

      setPermissionStatus('prompt');
      return 'prompt';
    }
  }, []);

  // Check permissions on mount
  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  // Update agent state
  const updateAgentState = useCallback((newState: Partial<AgentState>) => {
    setAgentState(prev => {
      const updated = { ...prev, ...newState };
      optionsRef.current.onAgentStateChange?.(updated);
      return updated;
    });
  }, []);

  // Initialize audio player with speaker selection
  const initAudioPlayer = useCallback(async () => {
    try {
      const { AudioPlayer } = await import('../lib/AudioPlayer');
      audioPlayerRef.current = new AudioPlayer();
      await audioPlayerRef.current.start();

      // Apply speaker selection if available
      if (optionsRef.current.selectedSpeakerId && audioPlayerRef.current.setSinkId) {
        try {
          await audioPlayerRef.current.setSinkId(optionsRef.current.selectedSpeakerId);
          console.log('Speaker selection applied:', optionsRef.current.selectedSpeakerId);
        } catch (e) {
          console.warn('Could not set speaker device:', e);
        }
      }

      console.log('Audio player initialized');
    } catch (error) {
      console.error('Failed to initialize audio player:', error);
    }
  }, []);

  // Initialize microphone with device selection
  const initMicrophone = useCallback(async () => {
    try {
      const audioConstraints: MediaTrackConstraints = {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      };

      // Apply microphone device selection if specified
      if (optionsRef.current.selectedMicId) {
        audioConstraints.deviceId = { exact: optionsRef.current.selectedMicId };
      }

      audioStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
      });

      if (isFirefox) {
        audioContextRef.current = new AudioContext();
      } else {
        audioContextRef.current = new AudioContext({
          sampleRate: TARGET_SAMPLE_RATE,
        });
      }

      // Update permission status since we successfully got access
      setPermissionStatus('granted');

      console.log('Microphone initialized');
    } catch (error: any) {
      console.error('Failed to initialize microphone:', error);

      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setPermissionStatus('denied');
      }

      optionsRef.current.onError?.('Failed to access microphone');
      throw error;
    }
  }, [isFirefox]);

  // Stop audio streaming
  const stopStreaming = useCallback(() => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }

    isStreamingRef.current = false;
    setIsStreaming(false);
    setAgentState({ isListening: false, isSpeaking: false, canInterrupt: true });
    console.log('Audio streaming stopped');
  }, []);

  // Setup socket event handlers
  const setupSocketHandlers = useCallback((socket: Socket) => {
    socket.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
      setIsInitialized(false);
      setIsStreaming(false);
      isStreamingRef.current = false;
    });

    socket.on('error', (error: any) => {
      console.error('Socket error:', error);
      optionsRef.current.onError?.(error.message || 'Socket error occurred');
    });

    socket.on('contentStart', (data: any) => {
      console.log('Content start:', data);
      currentRoleRef.current = data.role;

      if (data.type === 'TEXT') {
        if (data.role === 'USER') {
          updateAgentState({ isListening: false });
        } else if (data.role === 'ASSISTANT') {
          try {
            if (data.additionalModelFields) {
              const additionalFields = JSON.parse(data.additionalModelFields);
              displayAssistantTextRef.current = additionalFields.generationStage === 'SPECULATIVE';
            } else {
              displayAssistantTextRef.current = false;
            }
          } catch {
            displayAssistantTextRef.current = false;
          }
        }
      } else if (data.type === 'AUDIO') {
        updateAgentState({ isListening: true, isSpeaking: false });
      }
    });

    socket.on('textOutput', (data: any) => {
      console.log('Text output:', data);

      if (currentRoleRef.current === 'USER') {
        optionsRef.current.onTranscriptMessage?.({
          sender: 'user',
          senderName: 'Customer',
          text: data.content,
        });
        updateAgentState({ isListening: false });
      } else if (currentRoleRef.current === 'ASSISTANT' && displayAssistantTextRef.current) {
        optionsRef.current.onTranscriptMessage?.({
          sender: 'agent',
          senderName: 'Nova Sonic Agent',
          text: data.content,
        });
        updateAgentState({ isSpeaking: true });
      }
    });

    socket.on('audioOutput', (data: any) => {
      if (data.content && audioPlayerRef.current) {
        try {
          const audioData = base64ToFloat32Array(data.content);
          audioPlayerRef.current.playAudio(audioData);
          updateAgentState({ isSpeaking: true });
        } catch (error) {
          console.error('Error processing audio data:', error);
        }
      }
    });

    socket.on('contentEnd', (data: any) => {
      console.log('Content end:', data);

      if (data.type === 'TEXT') {
        if (currentRoleRef.current === 'ASSISTANT') {
          updateAgentState({ isSpeaking: false });
        }

        if (data.stopReason?.toUpperCase() === 'INTERRUPTED') {
          console.log('Interrupted by user');
          audioPlayerRef.current?.bargeIn();
        }
      } else if (data.type === 'AUDIO') {
        updateAgentState({ isListening: true });
      }
    });

    socket.on('toolUse', (data: any) => {
      console.log('Tool use:', data.toolName);
    });

    socket.on('toolResult', (data: ToolResultData) => {
      console.log('Tool result:', data);

      if (data.toolName?.toLowerCase() === 'knowledgebasetool' && data.result?.results) {
        const chunks = convertToKendraChunks(data.result.results);
        optionsRef.current.onOpenSearchChunks?.(chunks);
      }
    });

    socket.on('streamComplete', () => {
      console.log('Stream complete');
      stopStreaming();
    });

    socket.on('audioReady', () => {
      console.log('Audio ready - triggering agent to speak first with greeting');
      // Now that audio is ready, send empty user turn to trigger agent greeting
      // This makes the agent speak first instead of waiting for user input
      socket.emit('triggerAgentGreeting');
    });

    socket.on('sessionClosed', () => {
      console.log('Session closed');
      setIsInitialized(false);
    });

    socket.on('callEnded', (data: any) => {
      console.log('Call ended by agent:', data);
      optionsRef.current.onCallEnded?.();
    });
  }, [updateAgentState, stopStreaming]);

  // Start audio streaming
  const startStreaming = useCallback(() => {
    if (!audioContextRef.current || !audioStreamRef.current || !socketRef.current) {
      console.error('Audio context or stream not initialized');
      return;
    }

    const samplingRatio = audioContextRef.current.sampleRate / TARGET_SAMPLE_RATE;

    sourceNodeRef.current = audioContextRef.current.createMediaStreamSource(audioStreamRef.current);
    processorRef.current = audioContextRef.current.createScriptProcessor(512, 1, 1);

    processorRef.current.onaudioprocess = (e) => {
      if (!isStreamingRef.current) return;

      const inputData = e.inputBuffer.getChannelData(0);
      const numSamples = Math.round(inputData.length / samplingRatio);
      const pcmData = isFirefox ? new Int16Array(numSamples) : new Int16Array(inputData.length);

      if (isFirefox) {
        for (let i = 0; i < numSamples; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[Math.floor(i * samplingRatio)])) * 0x7fff;
        }
      } else {
        for (let i = 0; i < inputData.length; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7fff;
        }
      }

      const base64Data = arrayBufferToBase64(pcmData.buffer);
      socketRef.current?.emit('audioInput', base64Data);
    };

    sourceNodeRef.current.connect(processorRef.current);
    processorRef.current.connect(audioContextRef.current.destination);

    isStreamingRef.current = true;
    setIsStreaming(true);
    updateAgentState({ isListening: true });
    console.log('Audio streaming started');
  }, [isFirefox, updateAgentState]);

  // Initialize session with server
  const initializeSession = useCallback(async (): Promise<void> => {
    if (!socketRef.current?.connected) {
      throw new Error('Socket not connected');
    }

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Connection timeout')), 10000);

      socketRef.current!.emit('initializeConnection', (ack: { success: boolean; error?: string }) => {
        clearTimeout(timeout);
        if (ack?.success) {
          // IMPORTANT: Voice must be set BEFORE promptStart (voiceId is in audioOutputConfiguration)
          const voice = optionsRef.current.randomVoice
            ? getRandomVoice()
            : (optionsRef.current.selectedVoice || 'tiffany');
          setActualVoiceUsed(voice);
          socketRef.current!.emit('voiceSelection', { voice });
          console.log('Voice selected:', voice, optionsRef.current.randomVoice ? '(random)' : '');

          socketRef.current!.emit('promptStart');

          // Build system prompt with full user data
          const prompt = buildSystemPrompt(optionsRef.current.user);
          socketRef.current!.emit('systemPrompt', prompt);
          socketRef.current!.emit('audioStart');

          setIsInitialized(true);
          resolve();
        } else {
          reject(new Error(ack?.error || 'Connection failed'));
        }
      });
    });
  }, []);


  // Start full session (connect, initialize, start streaming)
  const startSession = useCallback(async () => {
    try {
      if (!audioPlayerRef.current) {
        await initAudioPlayer();
      }

      if (!audioStreamRef.current) {
        await initMicrophone();
      }

      if (!socketRef.current?.connected) {
        socketRef.current = io({
          transports: ['websocket'],
          reconnection: true,
          reconnectionAttempts: 3,
        });
        setupSocketHandlers(socketRef.current);

        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Socket connection timeout')), 5000);
          socketRef.current!.once('connect', () => {
            clearTimeout(timeout);
            resolve();
          });
          socketRef.current!.once('connect_error', (err) => {
            clearTimeout(timeout);
            reject(err);
          });
        });
      }

      await initializeSession();
      startStreaming();

      optionsRef.current.onTranscriptMessage?.({
        sender: 'system',
        senderName: 'System',
        text: 'Call connected. AWS Nova Sonic agent is now active.',
      });

      // The greeting will be sent when 'audioReady' event is received
      // This ensures the session is fully initialized before triggering agent response

    } catch (error) {
      console.error('Failed to start session:', error);
      optionsRef.current.onError?.(error instanceof Error ? error.message : 'Failed to start session');
      throw error;
    }
  }, [initAudioPlayer, initMicrophone, initializeSession, setupSocketHandlers, startStreaming]);

  // Stop session
  const stopSession = useCallback(() => {
    stopStreaming();
    audioPlayerRef.current?.bargeIn();

    if (socketRef.current?.connected) {
      socketRef.current.emit('stopAudio');
    }

    setIsInitialized(false);
    setActualVoiceUsed(null);
  }, [stopStreaming]);

  // Cleanup on unmount only
  useEffect(() => {
    return () => {
      if (processorRef.current) {
        processorRef.current.disconnect();
      }
      if (sourceNodeRef.current) {
        sourceNodeRef.current.disconnect();
      }
      if (audioPlayerRef.current) {
        audioPlayerRef.current.stop();
      }
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  return {
    isConnected,
    isStreaming,
    isInitialized,
    permissionStatus,
    startSession,
    stopSession,
    checkPermissions,
    requestPermission,
    agentState,
    actualVoiceUsed,
  };
}
 