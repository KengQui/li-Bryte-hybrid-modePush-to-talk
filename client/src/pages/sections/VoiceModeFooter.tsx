
export type VoiceModeStage =
  | "Bryte ready to listen"
  | "User ready to speak"
  | "User speaking"
  | "Transcript ready"
  | "Bryte thinking"
  | "Bryte speaking - Response generating"
  | "Bryte speaking - Response generated"
  | "Error";

interface VoiceModeFooterProps {
  stage: VoiceModeStage;
  transcript?: string;
  onMicTap: () => void;
  onSendTap: () => void;
  onKeyboardTap: () => void;
  errorMessage?: string;
}

const PURPLE = "#94259c";

const MicIcon = ({ disabled = false }: { disabled?: boolean }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 1C10.34 1 9 2.34 9 4V12C9 13.66 10.34 15 12 15C13.66 15 15 13.66 15 12V4C15 2.34 13.66 1 12 1Z"
      fill={disabled ? "rgba(0,0,0,0.2)" : PURPLE}
    />
    <path
      d="M17 12C17 14.76 14.76 17 12 17C9.24 17 7 14.76 7 12H5C5 15.53 7.61 18.43 11 18.92V22H13V18.92C16.39 18.43 19 15.53 19 12H17Z"
      fill={disabled ? "rgba(0,0,0,0.2)" : PURPLE}
    />
  </svg>
);

const SendIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3.4 20.4L20.85 12.92C21.66 12.57 21.66 11.43 20.85 11.08L3.4 3.6C2.74 3.31 2.01 3.8 2.01 4.51L2 9.12C2 9.62 2.37 10.05 2.87 10.11L17 12L2.87 13.88C2.37 13.95 2 14.38 2 14.88L2.01 19.49C2.01 20.2 2.74 20.69 3.4 20.4Z"
      fill={PURPLE}
    />
  </svg>
);

const KeyboardIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="4" width="20" height="15" rx="2" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" fill="none" />
    <rect x="5" y="7" width="2" height="2" rx="0.5" fill="rgba(0,0,0,0.6)" />
    <rect x="8.5" y="7" width="2" height="2" rx="0.5" fill="rgba(0,0,0,0.6)" />
    <rect x="12" y="7" width="2" height="2" rx="0.5" fill="rgba(0,0,0,0.6)" />
    <rect x="15.5" y="7" width="2" height="2" rx="0.5" fill="rgba(0,0,0,0.6)" />
    <rect x="5" y="11" width="2" height="2" rx="0.5" fill="rgba(0,0,0,0.6)" />
    <rect x="8.5" y="11" width="2" height="2" rx="0.5" fill="rgba(0,0,0,0.6)" />
    <rect x="12" y="11" width="2" height="2" rx="0.5" fill="rgba(0,0,0,0.6)" />
    <rect x="15.5" y="11" width="2" height="2" rx="0.5" fill="rgba(0,0,0,0.6)" />
    <rect x="7" y="15" width="10" height="2" rx="0.5" fill="rgba(0,0,0,0.6)" />
  </svg>
);

const ErrorIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M8 1C4.13 1 1 4.13 1 8C1 11.87 4.13 15 8 15C11.87 15 15 11.87 15 8C15 4.13 11.87 1 8 1ZM8.75 11.25H7.25V9.75H8.75V11.25ZM8.75 8.25H7.25V4.75H8.75V8.25Z"
      fill="#C10B1E"
    />
  </svg>
);

const PulsingDots = () => (
  <div className="flex items-center gap-[6px]" data-testid="voice-thinking-dots">
    <div className="w-[6px] h-[6px] rounded-full bg-[rgba(0,0,0,0.4)] animate-pulse" style={{ animationDelay: "0ms" }} />
    <div className="w-[6px] h-[6px] rounded-full bg-[rgba(0,0,0,0.4)] animate-pulse" style={{ animationDelay: "150ms" }} />
    <div className="w-[6px] h-[6px] rounded-full bg-[rgba(0,0,0,0.4)] animate-pulse" style={{ animationDelay: "300ms" }} />
  </div>
);

export const VoiceModeFooter = ({
  stage,
  transcript,
  onMicTap,
  onSendTap,
  onKeyboardTap,
  errorMessage = "Your voice wasn't detected. Please try again.",
}: VoiceModeFooterProps): JSX.Element => {
  const showMicButton = [
    "Bryte ready to listen",
    "Bryte thinking",
    "Bryte speaking - Response generating",
    "Bryte speaking - Response generated",
  ].includes(stage);

  const showSendButton = [
    "User ready to speak",
    "User speaking",
    "Transcript ready",
    "Error",
  ].includes(stage);

  const isMicDisabled = [
    "Bryte thinking",
    "Bryte speaking - Response generating",
  ].includes(stage);

  const getStatusText = (): string | null => {
    switch (stage) {
      case "Bryte ready to listen":
        return "Tap to speak";
      case "User ready to speak":
        return "Bryte is listening";
      case "Bryte thinking":
        return "Bryte is thinking";
      case "Bryte speaking - Response generating":
        return "Bryte is speaking";
      case "Bryte speaking - Response generated":
        return "Tap to speak";
      default:
        return null;
    }
  };

  const statusText = getStatusText();

  const showTranscriptAboveButton = (stage === "User speaking" || stage === "Transcript ready") && transcript;

  const isIdleBackground = [
    "User ready to speak",
    "Error",
    "Bryte thinking",
    "Bryte ready to listen",
    "Transcript ready",
  ].includes(stage);

  const isSpeakingBackground = [
    "User speaking",
    "Bryte speaking - Response generating",
    "Bryte speaking - Response generated",
  ].includes(stage);

  return (
    <div
      className={`flex flex-col items-center justify-end relative w-full ${stage === "Error" ? "" : "min-h-[171px]"}`}
      data-testid="voice-mode-footer"
    >
      {isIdleBackground && (
        <div className="absolute inset-0 overflow-clip" style={{
          background: "linear-gradient(to bottom, rgba(241,230,246,0) 75.157%, #f1e6f6 159.43%)"
        }}>
          <div className="absolute inset-0" style={{
            background: "linear-gradient(to bottom, rgba(253,251,248,0), rgba(253,251,248,0.9) 10.155%, #fdfbf8)"
          }} />
          <div className="absolute inset-0" style={{
            background: "linear-gradient(to bottom, rgba(253,251,248,0), rgba(253,251,248,0.3) 14.132%)"
          }} />
          <div className="absolute inset-0 backdrop-blur-[12px]" />
        </div>
      )}

      {isSpeakingBackground && (
        <div className="absolute inset-0 overflow-clip" style={{
          background: "linear-gradient(to bottom, rgba(241,230,246,0) 75.157%, #f1e6f6 159.43%)"
        }}>
          <div className="absolute inset-0" style={{
            background: "linear-gradient(to bottom, rgba(253,251,248,0), #fdfbf8)"
          }} />
          <div className="absolute inset-0" style={{
            background: "linear-gradient(to bottom, rgba(253,251,248,0), rgba(253,251,248,0.3) 14.132%)"
          }} />
          <div className="absolute inset-0 backdrop-blur-[12px]" />
        </div>
      )}

      <div className="flex flex-col gap-[16px] items-center justify-end px-[16px] py-[24px] relative shrink-0 w-full" data-testid="voice-footer-content">
        {stage === "Error" && (
          <div className="flex gap-[2px] items-start shrink-0" data-testid="voice-error-message">
            <div className="shrink-0">
              <ErrorIcon />
            </div>
            <p className="font-['DM_Sans',sans-serif] font-normal leading-[18px] text-[#c10b1e] text-[14px] tracking-[-0.3px] whitespace-nowrap">
              {errorMessage}
            </p>
          </div>
        )}

        {showTranscriptAboveButton && (
          <div className="flex flex-col items-center max-w-[600px] w-full px-[8px]">
            <p
              className="font-['DM_Sans',sans-serif] font-semibold leading-[20px] text-[14px] text-[rgba(0,0,0,0.95)] text-center tracking-[-0.3px] w-full"
              data-testid="voice-transcript"
              style={{ fontVariationSettings: "'opsz' 14" }}
            >
              {transcript}
            </p>
          </div>
        )}

        {statusText && !showTranscriptAboveButton && (
          <div className="flex flex-col items-center gap-[8px] max-w-[600px] w-full">
            <p
              className="font-['DM_Sans',sans-serif] font-semibold leading-[16px] text-[12px] text-[rgba(0,0,0,0.6)] text-center tracking-[-0.25px] w-full"
              data-testid="voice-status-text"
              style={{ fontVariationSettings: "'opsz' 14" }}
            >
              {statusText}
            </p>
            {stage === "Bryte thinking" && <PulsingDots />}
          </div>
        )}

        <div className="flex items-end justify-between w-full shrink-0" data-testid="voice-button-group">
          <div className="flex gap-[6px] items-center justify-center p-[8px] rounded-[50px] shrink-0 opacity-0">
            <div className="size-[24px]" />
          </div>

          {showMicButton && (
            <button
              className={`flex items-center justify-center size-[68px] rounded-full relative ${isMicDisabled ? "" : "cursor-pointer"}`}
              onClick={isMicDisabled ? undefined : onMicTap}
              data-testid="voice-mic-button"
              disabled={isMicDisabled}
            >
              <div
                className={`absolute inset-0 rounded-full ${isMicDisabled ? "bg-[rgba(0,0,0,0.03)]" : ""}`}
                style={!isMicDisabled ? {
                  background: "rgba(255,255,255,0.01)",
                  boxShadow: "0px -1px 3px 0px rgba(0,0,0,0.04), 0px 10px 80px 0px rgba(78,62,95,0.2), 0px 6px 30px 0px rgba(78,62,95,0.1)"
                } : undefined}
              />
              <div className="relative z-10">
                <MicIcon disabled={isMicDisabled} />
              </div>
            </button>
          )}

          {showSendButton && (
            <button
              className="flex items-center justify-center size-[68px] rounded-full relative cursor-pointer"
              onClick={onSendTap}
              data-testid="voice-send-button"
            >
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: "rgba(255,255,255,0.01)",
                  boxShadow: "0px -1px 3px 0px rgba(0,0,0,0.04), 0px 10px 80px 0px rgba(78,62,95,0.2), 0px 6px 30px 0px rgba(78,62,95,0.1)"
                }}
              />
              <div className="relative z-10">
                <SendIcon />
              </div>
            </button>
          )}

          <button
            className="flex gap-[6px] items-center justify-center p-[8px] rounded-[50px] shrink-0 cursor-pointer hover:bg-black/5 transition-colors"
            onClick={onKeyboardTap}
            data-testid="voice-keyboard-button"
          >
            <div className="size-[24px]">
              <KeyboardIcon />
            </div>
          </button>
        </div>
      </div>

      <div className="h-[21px] relative shrink-0 w-full">
        <div className="absolute bottom-[8px] left-1/2 -translate-x-1/2 flex items-center justify-center w-[139px] h-[5px]">
          <div className="bg-[rgba(0,0,0,0.95)] h-[5px] w-[139px] rounded-[100px]" />
        </div>
      </div>
    </div>
  );
};

export default VoiceModeFooter;
