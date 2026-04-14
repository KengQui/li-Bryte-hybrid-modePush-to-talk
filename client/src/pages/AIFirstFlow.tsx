import { useState, useEffect, useRef } from "react";
import { ChatStatusBar } from "./sections/ChatStatusBar";
import { ChatHeader } from "./sections/ChatHeader";
import { ChatContent } from "./sections/ChatContent";
import { ChatFooter } from "./sections/ChatFooter";
import { BottomNavigationSection } from "./sections/BottomNavigationSection";
import { DashboardContentSection } from "./sections/DashboardContentSection";

import { useSpeechRecognition } from "@/hooks/use-speech-recognition";

type ViewMode = "ai" | "traditional";

const imgBryteLogo = "/images/bryte-logo.svg";
const imgAddIcon = "/images/add-icon.svg";

const GridIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <rect x="5" y="5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
    <rect x="13" y="5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
    <rect x="5" y="13" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
    <rect x="13" y="13" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

const AIToggle = ({ mode, onToggle }: { mode: ViewMode; onToggle: (m: ViewMode) => void }) => {
  return (
    <div className="flex items-center justify-center shrink-0 py-[4px]">
      <div
        className="relative w-[157px] h-[50px] rounded-[200px]"
        style={{
          background: mode === "ai"
            ? "linear-gradient(90deg, rgba(245, 235, 220, 0.75) 0%, rgba(245, 235, 220, 0.75) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)"
            : "#f5f5f5"
        }}
      >
        <div
          className="absolute h-[36px] top-[7px] w-[73px] bg-white rounded-[30px] shadow-[0px_0px_23px_0px_rgba(0,0,0,0.08)] transition-all duration-200"
          style={{ left: mode === "ai" ? "7px" : "77px" }}
        />
        <button
          onClick={() => onToggle("ai")}
          className="absolute left-[22px] top-[13px] size-[24px] flex items-center justify-center cursor-pointer z-10"
          data-testid="toggle-ai-view"
        >
          <img src={imgBryteLogo} alt="AI Experience" className="size-[21px]" />
        </button>
        <button
          onClick={() => onToggle("traditional")}
          className="absolute left-[101px] top-[13px] size-[24px] flex items-center justify-center cursor-pointer z-10 text-black"
          data-testid="toggle-traditional-view"
        >
          <GridIcon />
        </button>
      </div>
    </div>
  );
};

const imgGoForward = "/images/go-forward-icon.svg";
const imgStarShooting = "/images/star-shooting-icon.svg";

const AILandingPage = ({ onStartChat }: { onStartChat: (message: string) => void }) => {
  const handleChipClick = (text: string) => {
    onStartChat(text);
  };

  return (
    <div
      className="flex flex-col flex-1 min-h-0 overflow-hidden"
      style={{ backgroundColor: "#fdfbf8" }}
    >
      <div className="flex flex-col flex-1 justify-between w-full">
        <div className="shrink-0 px-[24px] pt-[16px]">
          <div className="size-[40px] rounded-[12px] border-2 border-white overflow-hidden shrink-0">
            <img src="/figmaAssets/avatar.png" alt="User" className="size-full object-cover" />
          </div>
        </div>

        <div className="flex flex-col gap-[12px] items-center text-center shrink-0 w-full h-[275px] justify-center">
          <div className="flex flex-col font-['DM_Sans',sans-serif] font-medium justify-center leading-[30px] text-[#13352c] tracking-[-0.72px] w-[302px]">
            <p className="text-[40px] mb-0 leading-[48px]">☀️</p>
            <p className="text-[24px] mb-0">Good Morning! </p>
            <p className="text-[24px] mb-0">how can I help you today?</p>
          </div>
          <p className="font-['DM_Sans',sans-serif] font-normal text-[16px] text-[rgba(0,0,0,0.8)] tracking-[-0.16px] leading-[22px] w-[288px] mb-0">
            Simply ask me for what you need - your pay, shifts, time off or just a topic you're looking for.
          </p>
        </div>

        <div className="flex flex-col items-start w-full shrink-0">
          <div className="flex items-center justify-end gap-[12px] px-[16px] py-[12px] w-full overflow-clip">
            <button
              onClick={() => handleChipClick("Clock")}
              className="bg-white border border-[rgba(0,0,0,0.15)] flex gap-[8px] items-center justify-center h-[34px] min-w-[32px] px-[12px] rounded-[16px] shrink-0 cursor-pointer hover:bg-gray-50 transition-colors"
              data-testid="chip-clock"
            >
              <span className="font-['DM_Sans',sans-serif] font-normal text-[14px] text-[rgba(0,0,0,0.95)] leading-[1.14]">
                Clock
              </span>
              <div className="relative shrink-0 size-[24px]">
                <div className="absolute" style={{ inset: '16.67% 18.41% 20.06% 16.67%' }}>
                  <img alt="" className="absolute block max-w-none size-full" src={imgGoForward} />
                </div>
              </div>
            </button>
            <button
              onClick={() => handleChipClick("Find open shifts")}
              className="bg-white border border-[rgba(0,0,0,0.15)] flex gap-[8px] items-center justify-center h-[34px] min-w-[32px] px-[12px] rounded-[16px] shrink-0 cursor-pointer hover:bg-gray-50 transition-colors"
              data-testid="chip-find-shifts"
            >
              <span className="font-['DM_Sans',sans-serif] font-normal text-[14px] text-[rgba(0,0,0,0.95)] leading-[1.29]">
                Find open shifts
              </span>
            </button>
            <button
              onClick={() => handleChipClick("Surprise me")}
              className="bg-white border border-[rgba(0,0,0,0.15)] flex items-center justify-center p-[6px] rounded-[16px] shrink-0 size-[34px] cursor-pointer hover:bg-gray-50 transition-colors"
              data-testid="chip-star"
            >
              <div className="overflow-clip relative shrink-0 size-[24px]">
                <div className="absolute" style={{ inset: '8.33% 5.84% 4.85% 8.33%' }}>
                  <img alt="" className="absolute block max-w-none size-full" src={imgStarShooting} />
                </div>
              </div>
            </button>
          </div>

          <div className="shrink-0 shadow-[0px_0px_23px_0px_rgba(0,0,0,0.08)] w-full">
            <div className="bg-white border-[#ebdccd] border-l border-r border-t flex gap-[4px] items-center justify-center pb-[16px] pl-[16px] pr-[8px] pt-[8px] rounded-tl-[12px] rounded-tr-[12px] w-full">
              <div className="flex flex-1 items-center self-stretch">
                <div className="flex flex-1 gap-[8px] h-full items-center justify-center pr-[4px] py-[6px] rounded-[10000px]">
                  <button
                    onClick={() => onStartChat("")}
                    className="flex flex-1 h-[34px] items-center justify-center cursor-pointer"
                    data-testid="button-ai-prompt"
                  >
                    <div className="flex flex-1 flex-col font-['DM_Sans',sans-serif] font-normal justify-center text-[16px] text-[rgba(0,0,0,0.6)] text-left tracking-[0.15px]">
                      <p className="leading-[24px] mb-0">Search or ask Bryte</p>
                    </div>
                  </button>
                </div>
              </div>
              <div className="flex gap-[8px] items-center justify-center rounded-[10000px] shrink-0 size-[40px]">
                <div className="flex items-center p-[6px] rounded-[50px] shrink-0 cursor-pointer hover:bg-black/5 transition-colors">
                  <div className="relative shrink-0 size-[24px]">
                    <div className="absolute" style={{ inset: '20.83%' }}>
                      <img alt="" className="absolute block max-w-none size-full" src={imgAddIcon} />
                    </div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onStartChat("")}
                className="flex h-[40px] items-center justify-center pl-[8px] pr-[12px] rounded-[100px] shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                style={{ backgroundImage: "linear-gradient(158deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }}
                data-testid="button-ai-voice"
              >
                <div className="flex gap-[4px] items-center justify-center shrink-0">
                  <div className="overflow-clip relative shrink-0 size-[32px]">
                    <div className="absolute h-[6px] left-[5.6px] rounded-[4px] top-[13px] w-[3.4px]" style={{ backgroundImage: "linear-gradient(120deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }} />
                    <div className="absolute h-[10px] left-[11.4px] rounded-[4px] top-[11px] w-[3.4px]" style={{ backgroundImage: "linear-gradient(109deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }} />
                    <div className="absolute h-[4px] left-[17.2px] rounded-[4px] top-[14px] w-[3.4px]" style={{ backgroundImage: "linear-gradient(130deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }} />
                    <div className="absolute h-[6px] left-[23px] rounded-[4px] top-[13px] w-[3.4px]" style={{ backgroundImage: "linear-gradient(120deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }} />
                  </div>
                  <span className="font-['DM_Sans',sans-serif] font-normal text-[16px] text-[rgba(255,255,255,0.7)] tracking-[0.15px] leading-[24px]">
                    Voice
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AIChatView = ({ initialMessage }: { initialMessage: string | null }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [pendingTextMessage, setPendingTextMessage] = useState<string | null>(initialMessage);
  const [isKeypadActive, setIsKeypadActive] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(!initialMessage);
  const [finalizedTranscript, setFinalizedTranscript] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isSoundMuted, setIsSoundMuted] = useState(false);
  const isStartingRef = useRef(false);

  const {
    transcript,
    isListening,
    isFinal,
    error: speechError,
    startListening,
    stopListening,
    retryListening,
    isSupported,
  } = useSpeechRecognition();

  useEffect(() => {
    if (!isSupported) return;
    const shouldListen = isVoiceMode && !isSpeaking && !isThinking && !isMuted;
    if (shouldListen && !isListening && !isStartingRef.current) {
      isStartingRef.current = true;
      startListening();
      setTimeout(() => { isStartingRef.current = false; }, 100);
    } else if (!shouldListen && isListening) {
      stopListening();
    }
  }, [isVoiceMode, isSpeaking, isThinking, isListening, isSupported, isMuted, startListening, stopListening]);

  useEffect(() => {
    if (isFinal && transcript) {
      setFinalizedTranscript(transcript);
    }
  }, [isFinal, transcript]);

  const handleVoiceModeChange = (enabled: boolean) => {
    if (enabled && !isSupported) return;
    setIsVoiceMode(enabled);
    if (!enabled) setFinalizedTranscript(null);
  };

  useEffect(() => {
    if (isListening) setFinalizedTranscript(null);
  }, [isListening]);

  const displayTranscript = transcript || finalizedTranscript || undefined;

  return (
    <div
      className="flex flex-col flex-1 min-h-0 overflow-hidden"
      style={{
        backgroundImage: "linear-gradient(90deg, rgba(245, 235, 220, 0.2) 0%, rgba(245, 235, 220, 0.2) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)"
      }}
    >
      <ChatHeader />
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <ChatContent
          onSpeakingChange={setIsSpeaking}
          onThinkingChange={setIsThinking}
          liveTranscript={displayTranscript}
          isListening={isListening}
          isTranscriptFinal={isFinal}
          isVoiceMode={isVoiceMode}
          visitNumber={0}
          pendingTextMessage={pendingTextMessage}
          onTextMessageConsumed={() => setPendingTextMessage(null)}
          isKeypadActive={isKeypadActive}
          isSoundMuted={isSoundMuted}
        />
      </div>
      <ChatFooter
        isSpeaking={isSpeaking}
        isThinking={isThinking}
        initialMode={initialMessage ? "text" : "voice"}
        isListening={isListening}
        onVoiceModeChange={handleVoiceModeChange}
        onSendMessage={setPendingTextMessage}
        speechSupported={isSupported}
        speechError={speechError}
        onRetryListening={retryListening}
        isMuted={isMuted}
        onMuteChange={setIsMuted}
        visitNumber={0}
        onKeypadActiveChange={setIsKeypadActive}
        isSoundMuted={isSoundMuted}
        onSoundMuteChange={setIsSoundMuted}
      />
    </div>
  );
};

const TraditionalUIView = () => {
  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden bg-surfacesurfacelight">
      <div className="flex-1 overflow-y-auto">
        <DashboardContentSection visitIndex={3} />
      </div>
      <div className="shrink-0">
        <BottomNavigationSection />
      </div>
    </div>
  );
};

export const AIFirstFlow = (): JSX.Element => {
  const [viewMode, setViewMode] = useState<ViewMode>("ai");
  const [chatStarted, setChatStarted] = useState(false);
  const [initialMessage, setInitialMessage] = useState<string | null>(null);

  const handleStartChat = (message: string) => {
    setInitialMessage(message || null);
    setChatStarted(true);
  };

  const handleToggle = (mode: ViewMode) => {
    setViewMode(mode);
    if (mode === "ai") {
      setChatStarted(false);
      setInitialMessage(null);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="relative w-[375px] h-[812px] bg-white overflow-hidden rounded-[48px]">
        <div className="flex flex-col h-full overflow-hidden pt-[50px]">
          <ChatStatusBar />
          <AIToggle mode={viewMode} onToggle={handleToggle} />
          {viewMode === "ai" ? (
            chatStarted ? (
              <AIChatView initialMessage={initialMessage} />
            ) : (
              <AILandingPage onStartChat={handleStartChat} />
            )
          ) : (
            <TraditionalUIView />
          )}
        </div>
      </div>
    </div>
  );
};

export default AIFirstFlow;
