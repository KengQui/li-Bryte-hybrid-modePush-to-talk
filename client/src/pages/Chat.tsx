import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { ChatStatusBar } from "./sections/ChatStatusBar";
import { ChatHeader } from "./sections/ChatHeader";
import { ChatContent } from "./sections/ChatContent";
import { ChatFooter } from "./sections/ChatFooter";
import { QuickActions } from "./sections/QuickActions";
import { VoiceModeFooter, type VoiceModeStage } from "./sections/VoiceModeFooter";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";

export const Chat = (): JSX.Element => {
  const [, setLocation] = useLocation();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [pendingTextMessage, setPendingTextMessage] = useState<string | null>(null);
  const [pendingResponse, setPendingResponse] = useState(false);
  const cancelResponseRef = useRef<(() => void) | null>(null);
  const [isKeypadActive, setIsKeypadActive] = useState(false);
  const [hasUserMessaged, setHasUserMessaged] = useState(false);
  const urlParams = new URLSearchParams(window.location.search);
  const modeParam = urlParams.get('mode');
  const initialMode = modeParam === 'voice' ? 'voice' : modeParam === 'keypad' ? 'keypad' : 'text';
  const visitNumber = parseInt(urlParams.get('visit') || '0', 10);
  const fromTimecard = urlParams.get('fromTimecard') === 'true';
  const autoTransition = urlParams.get('autoTransition') === 'true';
  const restoreHistory = urlParams.get('restoreHistory') === 'true';
  const pendingMessageParam = urlParams.get('pendingMessage');
  const isTwoModes = urlParams.get('twoModes') === 'true';
  const [twoModesFooter, setTwoModesFooter] = useState<'voice' | 'keypad'>(isTwoModes ? 'keypad' : 'voice');

  const {
    transcript,
    isListening,
    isFinal,
    error: speechError,
    startListening,
    stopListening,
    retryListening,
    resetTranscript,
    isSupported,
  } = useSpeechRecognition();
  
  const [isVoiceMode, setIsVoiceMode] = useState(!isTwoModes && initialMode === 'voice' && isSupported);
  const [twoModesTranscriptReady, setTwoModesTranscriptReady] = useState<string | null>(null);
  const [finalizedTranscript, setFinalizedTranscript] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isSoundMuted, setIsSoundMuted] = useState(false);
  const [voiceSessionActive, setVoiceSessionActive] = useState(false);
  const idleListenTimerRef = useRef<NodeJS.Timeout | null>(null);

  const clearIdleTimer = () => {
    if (idleListenTimerRef.current) {
      clearTimeout(idleListenTimerRef.current);
      idleListenTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (isListening && isVoiceMode) {
      if (transcript) {
        clearIdleTimer();
      } else {
        clearIdleTimer();
        idleListenTimerRef.current = setTimeout(() => {
          stopListening();
          idleListenTimerRef.current = null;
        }, 15000);
      }
    } else {
      clearIdleTimer();
    }
    return () => clearIdleTimer();
  }, [isListening, isVoiceMode, transcript, stopListening]);

  useEffect(() => {
    if (isFinal && transcript) {
      setFinalizedTranscript(transcript);
    }
  }, [isFinal, transcript]);

  const voiceAutoSendTimerRef = useRef<NodeJS.Timeout | null>(null);
  const voiceSentRef = useRef(false);
  useEffect(() => {
    if (isVoiceMode && isFinal && transcript && !isTwoModes && !voiceSentRef.current) {
      voiceSentRef.current = true;
      stopListening();
      setPendingResponse(true);
      const msg = transcript;
      voiceAutoSendTimerRef.current = setTimeout(() => {
        resetTranscript();
        setFinalizedTranscript(null);
        setPendingTextMessage(msg);
        setHasUserMessaged(true);
        voiceSentRef.current = false;
        voiceAutoSendTimerRef.current = null;
      }, 600);
    }
  }, [isVoiceMode, isFinal, transcript, isTwoModes]);

  useEffect(() => {
    if (isThinking || isSpeaking) {
      setPendingResponse(false);
    }
  }, [isThinking, isSpeaking]);

  useEffect(() => {
    if ((isThinking || isSpeaking) && isListening) {
      stopListening();
    }
  }, [isThinking, isSpeaking, isListening, stopListening]);

  const voiceSessionTimerRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (voiceSessionTimerRef.current) {
      clearTimeout(voiceSessionTimerRef.current);
      voiceSessionTimerRef.current = null;
    }
    if (isThinking || isSpeaking || isListening) {
      return;
    }
    if (voiceSessionActive) {
      voiceSessionTimerRef.current = setTimeout(() => {
        setVoiceSessionActive(false);
      }, 2000);
    }
    return () => {
      if (voiceSessionTimerRef.current) {
        clearTimeout(voiceSessionTimerRef.current);
      }
    };
  }, [isThinking, isSpeaking, isListening, voiceSessionActive]);

  const handleTapToSpeak = () => {
    if (!isSupported) return;
    setVoiceSessionActive(true);
    resetTranscript();
    setFinalizedTranscript(null);
    if (speechError) {
      retryListening();
    } else {
      startListening();
    }
  };

  const handleStopListening = () => {
    stopListening();
    setVoiceSessionActive(false);
    setFinalizedTranscript(null);
  };

  const handleVoiceModeChange = (enabled: boolean) => {
    if (enabled && !isSupported) {
      return;
    }
    setIsVoiceMode(enabled);
    if (enabled) {
      setVoiceSessionActive(true);
      setFinalizedTranscript(null);
      if (speechError) {
        retryListening();
      } else {
        startListening();
      }
    } else {
      stopListening();
      setFinalizedTranscript(null);
      setVoiceSessionActive(false);
    }
  };

  useEffect(() => {
    if (isListening) {
      setFinalizedTranscript(null);
    }
  }, [isListening]);

  const pendingMessageFired = useRef(false);
  useEffect(() => {
    if (pendingMessageParam && !pendingMessageFired.current) {
      pendingMessageFired.current = true;
      setPendingTextMessage(pendingMessageParam);
    }
  }, [pendingMessageParam]);

  const displayTranscript = (isThinking || isSpeaking) ? undefined : (transcript || finalizedTranscript || undefined);


  useEffect(() => {
    if (isTwoModes && isFinal && transcript) {
      setTwoModesTranscriptReady(transcript);
      stopListening();
      setIsVoiceMode(false);
    }
  }, [isTwoModes, isFinal, transcript]);

  const getVoiceModeStage = (): VoiceModeStage => {
    if (speechError) return "Error";
    if (isThinking) return "Bryte thinking";
    if (isSpeaking) return "Bryte speaking - Response generating";
    if (twoModesTranscriptReady) return "Transcript ready";
    if (isListening && transcript) return "User speaking";
    if (isListening) return "User ready to speak";
    return "Bryte ready to listen";
  };

  const handleTwoModesMicTap = () => {
    if (!isSupported) return;
    setTwoModesTranscriptReady(null);
    setIsVoiceMode(true);
    if (speechError) {
      retryListening();
    } else {
      startListening();
    }
  };

  const handleTwoModesSendTap = () => {
    if (twoModesTranscriptReady) {
      const msg = twoModesTranscriptReady;
      setTwoModesTranscriptReady(null);
      setFinalizedTranscript(msg);
      setPendingTextMessage(msg);
      setHasUserMessaged(true);
    } else if (isListening && transcript) {
      const msg = transcript;
      stopListening();
      setIsVoiceMode(false);
      setTwoModesTranscriptReady(null);
      setFinalizedTranscript(msg);
      setPendingTextMessage(msg);
      setHasUserMessaged(true);
    }
  };

  const handleTwoModesKeyboardTap = () => {
    stopListening();
    setTwoModesFooter('keypad');
    setIsVoiceMode(false);
    setIsKeypadActive(true);
  };

  const handleTwoModesBackToVoice = () => {
    stopListening();
    setTwoModesFooter('voice');
    setTwoModesTranscriptReady(null);
    setIsVoiceMode(false);
    setIsKeypadActive(false);
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="flex items-start">
        <div className="relative w-[375px] h-[812px] bg-white overflow-hidden rounded-[48px]">
          <div 
            className="flex flex-col h-full overflow-hidden pt-[50px]"
            style={{ 
              backgroundImage: "linear-gradient(90deg, rgba(245, 235, 220, 0.2) 0%, rgba(245, 235, 220, 0.2) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)" 
            }}
          >
            <ChatStatusBar />
            <ChatHeader fromTimecard={fromTimecard} restoreHistory={restoreHistory} />
            <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <ChatContent 
                onSpeakingChange={setIsSpeaking} 
                onThinkingChange={setIsThinking}
                liveTranscript={isVoiceMode || (isTwoModes && twoModesFooter === 'voice') ? undefined : displayTranscript}
                isListening={isVoiceMode || (isTwoModes && twoModesFooter === 'voice') ? false : isListening}
                isTranscriptFinal={isVoiceMode || (isTwoModes && twoModesFooter === 'voice') ? false : isFinal}
                isVoiceMode={isTwoModes && twoModesFooter === 'voice' ? true : isVoiceMode}
                visitNumber={visitNumber}
                pendingTextMessage={pendingTextMessage}
                onTextMessageConsumed={() => setPendingTextMessage(null)}
                isKeypadActive={isKeypadActive}
                isSoundMuted={isSoundMuted}
                fromTimecard={fromTimecard}
                autoTransition={autoTransition}
                restoreHistory={restoreHistory}
                isTwoModes={isTwoModes}
                cancelRef={cancelResponseRef}
              />
            </div>
            {visitNumber >= 4 && !fromTimecard && !hasUserMessaged && !isVoiceMode && !isKeypadActive && !(isTwoModes && twoModesFooter === 'voice') && (
              <div>
                <QuickActions
                  onActionClick={(action) => { setHasUserMessaged(true); setPendingTextMessage(action); }}
                  onClockClick={() => setLocation(`/clock?fromChat=true&visit=${visitNumber}`)}
                />
              </div>
            )}
            <div>
            {isTwoModes && twoModesFooter === 'voice' ? (
              <VoiceModeFooter
                stage={getVoiceModeStage()}
                transcript={twoModesTranscriptReady || displayTranscript}
                onMicTap={handleTwoModesMicTap}
                onSendTap={handleTwoModesSendTap}
                onKeyboardTap={handleTwoModesKeyboardTap}
              />
            ) : (
              <ChatFooter 
                isSpeaking={isSpeaking} 
                isThinking={isThinking} 
                initialMode={isTwoModes ? 'text' : initialMode}
                isListening={isListening}
                onVoiceModeChange={isTwoModes ? (enabled) => {
                  if (!enabled) {
                    handleVoiceModeChange(false);
                  } else {
                    handleTwoModesBackToVoice();
                  }
                } : handleVoiceModeChange}
                onSendMessage={setPendingTextMessage}
                speechSupported={isSupported}
                speechError={speechError}
                onRetryListening={retryListening}
                isMuted={isMuted}
                onMuteChange={setIsMuted}
                visitNumber={visitNumber}
                onKeypadActiveChange={setIsKeypadActive}
                isSoundMuted={isSoundMuted}
                onSoundMuteChange={setIsSoundMuted}
                onCancelResponse={() => {
                  cancelResponseRef.current?.();
                  resetTranscript();
                  setFinalizedTranscript(null);
                }}
                onTapToSpeak={handleTapToSpeak}
                onStopListening={handleStopListening}
                voiceSessionActive={voiceSessionActive}
                transcript={displayTranscript}
                pendingResponse={pendingResponse}
              />
            )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
