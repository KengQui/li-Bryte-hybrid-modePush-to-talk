import { useState, useRef, useEffect } from "react";
import { Plus, Smile } from "lucide-react";

const imgVoiceMode = "/images/voice-mode.svg";
const imgMicOn = "/images/mic-on.svg";
const imgMicDark = "/images/mic-icon-dark.svg";
const imgSoundOn = "/images/sound-on.svg";
const imgSoundOff = "/images/sound-off.svg";
const imgAttachment = "/images/keyboard-icon.svg";
const imgCloseX = "/images/close-x-icon.svg";
const imgSendFilled = "/images/send-filled.svg";

const playClickSound = () => {
  const audio = new Audio('/sounds/click.mp3');
  audio.volume = 0.5;
  audio.play().catch(() => {});
};

const VoiceButtonIcon = ({ animate = false, size = 32 }: { animate?: boolean; size?: number }): JSX.Element => (
  <div className="overflow-clip relative shrink-0" style={{ width: size, height: size }}>
    <div className={`absolute h-[6px] left-[5.6px] rounded-[4px] top-[13px] w-[3.4px] bg-white/80 ${animate ? 'animate-soundwave' : ''}`} style={animate ? { animationDelay: '0ms' } : undefined} />
    <div className={`absolute h-[10px] left-[11.4px] rounded-[4px] top-[11px] w-[3.4px] bg-white/80 ${animate ? 'animate-soundwave' : ''}`} style={animate ? { animationDelay: '100ms' } : undefined} />
    <div className={`absolute h-[4px] left-[17.2px] rounded-[4px] top-[14px] w-[3.4px] bg-white/80 ${animate ? 'animate-soundwave' : ''}`} style={animate ? { animationDelay: '200ms' } : undefined} />
    <div className={`absolute h-[6px] left-[23px] rounded-[4px] top-[13px] w-[3.4px] bg-white/80 ${animate ? 'animate-soundwave' : ''}`} style={animate ? { animationDelay: '300ms' } : undefined} />
  </div>
);

const AttachButton = (): JSX.Element => (
  <button
    className="flex items-center p-[6px] rounded-[50px] shrink-0 cursor-pointer hover:bg-black/5 transition-colors"
    data-testid="button-attach"
  >
    <div className="relative shrink-0 size-[24px]">
      <div className="absolute bottom-[8.33%] left-[29.17%] right-1/4 top-[8.33%]">
        <img alt="Attach" className="absolute block max-w-none size-full" src={imgAttachment} />
      </div>
    </div>
  </button>
);

const KeyboardKey = ({ label, onClick }: { label: string; onClick?: () => void }): JSX.Element => (
  <button
    className="flex-1 h-[42px] relative rounded-[4.6px]"
    onClick={onClick}
  >
    <div className="absolute bg-white inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.35)]" />
    <div className="absolute inset-0 flex items-center justify-center font-['SF_Pro',sans-serif] text-[25px] text-black">
      {label}
    </div>
  </button>
);

const SpecialKey = ({ label, className, onClick }: { label: string; className?: string; onClick?: () => void }): JSX.Element => (
  <button
    className={`h-[42px] relative rounded-[4.6px] ${className || 'w-11'}`}
    onClick={onClick}
  >
    <div className="absolute bg-[#ababab] inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.35)]" />
    <div className="absolute inset-0 flex items-center justify-center font-['SF_Pro',sans-serif] text-[16px] text-black">
      {label}
    </div>
  </button>
);

interface KeypadPromptProps {
  onClose: () => void;
  onVoiceClick: () => void;
  inputValue: string;
  onInputChange: (value: string) => void;
  onSendMessage: (message: string) => void;
  isClosing: boolean;
  isThinking?: boolean;
  isSpeaking?: boolean;
}

const KeypadPrompt = ({ onClose, onVoiceClick, inputValue, onInputChange, onSendMessage, isClosing, isThinking = false, isSpeaking = false }: KeypadPromptProps): JSX.Element => {
  const keypadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const row1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
  const row2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
  const row3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];
  const [isShift, setIsShift] = useState(false);

  const handleKeyPress = (key: string) => {
    const char = isShift ? key.toUpperCase() : key;
    onInputChange(inputValue + char);
    setIsShift(false);
    inputRef.current?.focus();
  };

  const handleDelete = () => {
    onInputChange(inputValue.slice(0, -1));
    inputRef.current?.focus();
  };

  const handleSpace = () => {
    onInputChange(inputValue + ' ');
    inputRef.current?.focus();
  };

  const isBusy = isThinking || isSpeaking;

  const handleReturn = () => {
    if (isBusy) return;
    const trimmed = inputValue.trim();
    if (trimmed) {
      inputRef.current?.blur();
      onSendMessage(trimmed);
      onInputChange('');
    }
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (keypadRef.current && !keypadRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={keypadRef}
      className={`flex flex-col items-start w-full ${isClosing ? 'animate-slide-down' : 'animate-slide-up'}`}
    >
      <div className="flex flex-col gap-2 items-start justify-end max-w-[960px] pt-4 w-full">
        <div className="flex items-center justify-center px-4 w-full">
          <p className="flex-1 font-['DM_Sans',sans-serif] font-normal text-sm text-[rgba(0,0,0,0.6)]">
            Search or ask Bryte
          </p>
        </div>
        <div className="bg-white border-[#94259c] border-l-2 border-r-2 border-t-2 flex flex-col pl-[16px] pr-[8px] pb-[8px] pt-[8px] rounded-t-[12px] w-full">
          <div className="w-full py-[6px] pr-[4px]">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => {
                onInputChange(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!isBusy) handleReturn(); } }}
              placeholder="Type your message..."
              rows={1}
              className="w-full font-['DM_Sans',sans-serif] font-normal text-[16px] text-[rgba(0,0,0,0.95)] tracking-[0.15px] leading-[24px] border-0 outline-none bg-transparent placeholder:text-[rgba(0,0,0,0.4)] resize-none overflow-hidden min-h-[24px]"
              data-testid="input-keypad-message"
            />
          </div>
          <div className="flex items-center justify-end gap-[4px]">
            <AttachButton />
            {inputValue.trim() ? (
              <button
                className={`flex items-center justify-center rounded-[50px] p-[6px] shrink-0 ${isBusy ? 'cursor-not-allowed opacity-20' : 'cursor-pointer'}`}
                onClick={handleReturn}
                disabled={isBusy}
                data-testid="button-send-message"
              >
                <div className="relative shrink-0 size-[24px]">
                  <img alt="Send" className="absolute block max-w-none size-full" src={imgSendFilled} />
                </div>
              </button>
            ) : (
              <button
                className="flex items-center justify-center rounded-[100px] cursor-pointer shrink-0 size-[40px]"
                style={{ backgroundImage: "linear-gradient(135deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }}
                onClick={(e) => { e.stopPropagation(); playClickSound(); onVoiceClick(); }}
              >
                <div className="relative shrink-0 size-[24px]">
                  <div className="absolute inset-[16.67%_0]">
                    <img alt="Voice Mode" className="block max-w-none size-full" src={imgVoiceMode} />
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-end pt-[3px] w-full" style={{ backgroundColor: 'rgba(209, 212, 217, 0.95)' }}>
        <div className="flex items-start overflow-clip py-[3px] w-full">
          <div className="flex flex-1 gap-[2px] h-[38px] items-center px-px">
            <div className="flex-1 h-full bg-[#ebedf0] rounded-[4.6px] flex items-center justify-center">
              <span className="font-['SF_Pro',sans-serif] text-[17px] text-black">"The"</span>
            </div>
            <div className="w-px h-[25px] bg-black/10" />
            <div className="flex-1 h-full rounded-[4.6px] flex items-center justify-center">
              <span className="font-['SF_Pro',sans-serif] text-[17px] text-black">the</span>
            </div>
            <div className="w-px h-[25px] bg-black/10" />
            <div className="flex-1 h-full rounded-[4.6px] flex items-center justify-center">
              <span className="font-['SF_Pro',sans-serif] text-[17px] text-black">to</span>
            </div>
          </div>
        </div>

        <div className="h-[5px] w-full opacity-60" />

        <div className="h-[204px] relative w-full px-[3px]">
          <div className="flex gap-[6px] items-start mb-3">
            {row1.map(key => (
              <KeyboardKey key={key} label={isShift ? key.toUpperCase() : key} onClick={() => handleKeyPress(key)} />
            ))}
          </div>
          <div className="flex gap-[6px] items-start mb-3 px-[14px]">
            {row2.map(key => (
              <KeyboardKey key={key} label={isShift ? key.toUpperCase() : key} onClick={() => handleKeyPress(key)} />
            ))}
          </div>
          <div className="flex gap-[6px] items-center mb-3">
            <SpecialKey label={"\u21E7"} className={`w-11 ${isShift ? 'ring-2 ring-[#94259c]' : ''}`} onClick={() => setIsShift(!isShift)} />
            <div className="flex gap-[6px] flex-1 px-2">
              {row3.map(key => (
                <KeyboardKey key={key} label={isShift ? key.toUpperCase() : key} onClick={() => handleKeyPress(key)} />
              ))}
            </div>
            <SpecialKey label={"\u232B"} className="w-11" onClick={handleDelete} />
          </div>
          <div className="flex gap-[6px] items-center">
            <SpecialKey label="123" className="w-[88px]" />
            <button className="flex-1 h-[42px] relative rounded-[4.6px]" onClick={handleSpace}>
              <div className="absolute bg-white inset-0 rounded-[4.6px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.35)]" />
              <div className="absolute inset-0 flex items-center justify-center font-['SF_Pro',sans-serif] text-[16px] text-black">
                space
              </div>
            </button>
            <SpecialKey label="return" className="w-[88px]" onClick={handleReturn} />
          </div>
        </div>

        <div className="flex h-[58px] items-start justify-between pt-[25px] px-5 w-full">
          <Smile className="w-[26.92px] h-[26.92px] text-[rgba(27,31,38,0.72)]" />
          <span className="font-['SF_Pro',sans-serif] text-[27px] text-[rgba(27,31,38,0.72)]">{"\uD83C\uDFA4"}</span>
        </div>

        <div className="h-[21px] relative w-full">
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center w-[139px] h-[5px]">
            <div className="bg-black h-[5px] w-[139px] rounded-[100px]" />
          </div>
        </div>
      </div>
    </div>
  );
};

const TextFooter = ({ onVoiceClick, speechSupported = true, inputValue, onInputChange, onSendMessage, onInputFocus, isThinking = false, isSpeaking = false }: { onVoiceClick: () => void; speechSupported?: boolean; inputValue: string; onInputChange: (val: string) => void; onSendMessage: (msg: string) => void; onInputFocus?: () => void; isThinking?: boolean; isSpeaking?: boolean }): JSX.Element => {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hasText = inputValue.trim().length > 0;
  const isBusy = isThinking || isSpeaking;

  const handleSend = () => {
    if (isBusy) return;
    const trimmed = inputValue.trim();
    if (trimmed) {
      onSendMessage(trimmed);
      onInputChange('');
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
      }
    }
  };

  return (
    <div className="flex flex-col items-start w-full">
      <div className="flex flex-col gap-[12px] items-start px-[16px] pb-[4px] w-full">
        <div
          className="bg-white border border-[#ebdccd] border-solid flex gap-[8px] h-[48px] items-center pl-[20px] pr-[8px] py-[6px] rounded-[12px] w-full cursor-pointer"
          onClick={onInputFocus}
          data-testid="input-text-search"
        >
          <p
            className="flex flex-[1_0_0] flex-col font-['DM_Sans',sans-serif] font-normal h-[20px] justify-center text-[16px] text-[rgba(0,0,0,0.6)] tracking-[0.15px] leading-[24px]"
          >
            Search or ask Bryte
          </p>
          <div className="flex gap-[4px] items-center shrink-0">
            <AttachButton />
            <div className="flex items-start shrink-0">
              <button
                className={`flex items-center p-[6px] rounded-[50px] shrink-0 ${speechSupported ? 'cursor-pointer hover:opacity-90 transition-opacity' : 'cursor-not-allowed opacity-50'}`}
                style={{ backgroundImage: "linear-gradient(135deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }}
                onClick={(e) => { e.stopPropagation(); if (speechSupported) { playClickSound(); onVoiceClick(); } }}
                disabled={!speechSupported}
                data-testid="button-voice-mode"
              >
                <div className="relative shrink-0 size-[24px]">
                  <div className="absolute inset-[16.67%_0]">
                    <img alt="Voice Mode" className="block max-w-none size-full" src={imgVoiceMode} />
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
        <div className="flex h-[27px] items-center justify-center px-[16px] w-full">
          <p className="font-['DM_Sans',sans-serif] font-normal text-[14px] text-[rgba(0,0,0,0.6)] text-center leading-[18px]">
            {"Bryte uses AI. Always check for surprises and mistakes. "}
            <span className="decoration-solid font-['DM_Sans',sans-serif] font-normal text-[#13352c] underline">
              Learn more
            </span>
          </p>
        </div>
      </div>
      <div className="relative w-full h-[21px] shrink-0 bg-white">
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center w-[139px] h-[5px]">
          <div className="bg-[rgba(0,0,0,0.95)] h-[5px] w-[139px] rounded-[100px]" />
        </div>
      </div>
    </div>
  );
};

type VoiceCenterState = 'voice-on' | 'stop' | 'voice-button';

interface VoiceFooterProps {
  isListening: boolean;
  isThinking: boolean;
  isSpeaking: boolean;
  transcript?: string;
  onClose: () => void;
  onTapToSpeak: () => void;
  onCancel: () => void;
  isSoundMuted?: boolean;
  onSoundMuteChange?: (muted: boolean) => void;
  onStopListening?: () => void;
  onInputFocus?: () => void;
  pendingResponse?: boolean;
}

const VoiceFooter = ({
  isListening,
  isThinking,
  isSpeaking,
  transcript,
  onClose,
  onTapToSpeak,
  onCancel,
  isSoundMuted = false,
  onSoundMuteChange,
  onStopListening,
  onInputFocus,
  pendingResponse = false,
}: VoiceFooterProps): JSX.Element => {
  const wasBusyRef = useRef(false);
  const [showStop, setShowStop] = useState(false);

  useEffect(() => {
    const isBusy = isThinking || isSpeaking || pendingResponse;
    if (isBusy) {
      wasBusyRef.current = true;
      setShowStop(true);
    } else if (wasBusyRef.current) {
      wasBusyRef.current = false;
      const timer = setTimeout(() => setShowStop(false), 500);
      return () => clearTimeout(timer);
    }
  }, [isThinking, isSpeaking, pendingResponse]);

  const getCenterState = (): VoiceCenterState => {
    if (isThinking || isSpeaking || showStop || pendingResponse) return 'stop';
    if (isListening) return 'voice-on';
    return 'voice-button';
  };

  const centerState = getCenterState();

  const handleSoundToggle = () => {
    const newState = !isSoundMuted;
    onSoundMuteChange?.(newState);
    if ('speechSynthesis' in window && newState) {
      window.speechSynthesis.cancel();
    }
  };

  const handleTranscriptTap = () => {
    if (isListening) {
      onStopListening?.();
    }
    onInputFocus?.();
  };

  return (
    <div className="flex flex-col items-start w-full shrink-0">
      {isListening && (
        <div className="flex items-center justify-center px-[16px] w-full pt-[16px] pb-[8px]" data-testid="text-listening-label">
          <p className="flex-1 font-['DM_Sans',sans-serif] font-normal text-[14px] leading-[normal] text-[rgba(0,0,0,0.6)]">
            {transcript ? "Transcribing ..." : "Listening ..."}
          </p>
        </div>
      )}
      <div className="bg-white border-[#ebdccd] border-l border-r border-solid border-t flex flex-col items-start justify-center pb-[12px] pt-[16px] px-[16px] rounded-tl-[12px] rounded-tr-[12px] w-full">
        <div className="w-full mb-[16px]" onClick={handleTranscriptTap} data-testid="text-voice-transcript">
          <p className="font-['DM_Sans',sans-serif] font-normal text-[16px] tracking-[0.15px] leading-[24px] cursor-pointer text-[rgba(0,0,0,0.6)]">
            Search or ask Bryte
          </p>
        </div>
        <div className="flex gap-[4px] items-center justify-end pl-[8px] w-full">
            <AttachButton />
            <button
              className="flex items-center p-[6px] rounded-[50px] shrink-0 cursor-pointer hover:bg-black/5 transition-colors outline-none"
              onClick={handleSoundToggle}
              data-testid="button-sound-toggle"
            >
              <div className="relative shrink-0 size-[24px]">
                <div className={isSoundMuted ? "absolute inset-[11.28%_4.17%]" : "absolute bottom-[11.28%] left-[4.17%] right-1/4 top-[11.28%]"}>
                  <img alt={isSoundMuted ? "Sound off" : "Sound on"} className="absolute block max-w-none size-full" src={isSoundMuted ? imgSoundOff : imgSoundOn} />
                </div>
              </div>
            </button>

            {centerState === 'voice-on' ? (
              <button
                className="border border-[#ebdccd] border-solid flex items-center justify-center rounded-[50px] shrink-0 size-[36px] p-[6px] cursor-pointer hover:border-black/30 active:border-black/30 transition-colors animate-breathing outline-none"
                style={{ background: "radial-gradient(circle, #FFFFFF 0%, #F5EBDC 100%)" }}
                onClick={onStopListening}
                data-testid="button-voice-on-toggle"
              >
                <div className="relative shrink-0 size-[24px] animate-breathing-counter">
                  <img alt="Microphone on" className="absolute block max-w-none size-full" src={imgMicOn} />
                </div>
              </button>
            ) : centerState === 'stop' ? (
              <button
                className="bg-[rgba(0,0,0,0.08)] flex items-center p-[6px] rounded-[50px] shrink-0 cursor-pointer hover:opacity-80 transition-opacity outline-none"
                onClick={onCancel}
                data-testid="button-voice-stop"
              >
                <div className="relative shrink-0 size-[24px]">
                  <div className="absolute inset-[18.75%]">
                    <img alt="Stop" className="absolute block max-w-none size-full" src="/images/stop-icon.svg" />
                  </div>
                </div>
              </button>
            ) : (
              <button
                className="bg-[rgba(0,0,0,0.08)] flex items-center p-[6px] rounded-[50px] shrink-0 cursor-pointer hover:opacity-80 transition-opacity outline-none"
                onClick={onTapToSpeak}
                data-testid="button-voice-restart"
              >
                <div className="relative shrink-0 size-[24px]">
                  <img alt="Microphone" className="absolute block max-w-none size-full" src={imgMicDark} />
                </div>
              </button>
            )}

            <button
              className="flex items-center p-[6px] rounded-[50px] shrink-0 cursor-pointer hover:bg-black/5 transition-colors"
              onClick={onClose}
              data-testid="button-voice-close"
            >
              <div className="relative shrink-0 size-[24px]">
                <div className="absolute inset-[22.53%]">
                  <img alt="Close" className="absolute block max-w-none size-full" src={imgCloseX} />
                </div>
              </div>
            </button>
          </div>
      </div>
      <div className="relative w-full h-[21px] shrink-0 bg-white">
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center w-[139px] h-[5px]">
          <div className="bg-[rgba(0,0,0,0.95)] h-[5px] w-[139px] rounded-[100px]" />
        </div>
      </div>
    </div>
  );
};

interface ChatFooterProps {
  isSpeaking?: boolean;
  isThinking?: boolean;
  initialMode?: 'text' | 'voice' | 'keypad';
  isListening?: boolean;
  onVoiceModeChange?: (enabled: boolean) => void;
  onSendMessage?: (message: string) => void;
  speechSupported?: boolean;
  speechError?: string | null;
  onRetryListening?: () => void;
  isMuted?: boolean;
  onMuteChange?: (muted: boolean) => void;
  visitNumber?: number;
  onKeypadActiveChange?: (active: boolean) => void;
  isSoundMuted?: boolean;
  onSoundMuteChange?: (muted: boolean) => void;
  onCancelResponse?: () => void;
  onTapToSpeak?: () => void;
  onStopListening?: () => void;
  voiceSessionActive?: boolean;
  transcript?: string;
  pendingResponse?: boolean;
}

export const ChatFooter = ({ isSpeaking = false, isThinking = false, initialMode = 'text', isListening = false, onVoiceModeChange, onSendMessage, speechSupported = true, speechError, onRetryListening, isMuted = false, onMuteChange, visitNumber = 0, onKeypadActiveChange, isSoundMuted = false, onSoundMuteChange, onCancelResponse, onTapToSpeak, onStopListening, voiceSessionActive = false, transcript, pendingResponse: externalPendingResponse = false }: ChatFooterProps): JSX.Element => {
  const getInitialFooterMode = (): 'text' | 'voice' | 'keypad' => {
    if (initialMode === 'voice') return 'voice';
    if (visitNumber >= 4) return 'text';
    if (initialMode === 'keypad') return 'text';
    return initialMode;
  };
  const [footerMode, setFooterMode] = useState<'text' | 'voice' | 'keypad'>(getInitialFooterMode());
  const [isClosing, setIsClosing] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const enteredKeypadFromVoice = useRef(false);
  const [pendingResponse, setPendingResponse] = useState(false);

  useEffect(() => {
    if (isThinking || isSpeaking) {
      setPendingResponse(false);
    }
  }, [isThinking, isSpeaking]);

  useEffect(() => {
    if (footerMode === 'keypad') {
      onKeypadActiveChange?.(true);
    }
  }, []);

  const handleInputFocus = () => {
    setFooterMode('keypad');
    setIsClosing(false);
    enteredKeypadFromVoice.current = false;
    onVoiceModeChange?.(false);
    onKeypadActiveChange?.(true);
  };

  const handleKeypadClose = () => {
    const returnToVoice = enteredKeypadFromVoice.current;
    enteredKeypadFromVoice.current = false;
    setIsClosing(true);
    onKeypadActiveChange?.(false);
    setTimeout(() => {
      setFooterMode(returnToVoice ? 'voice' : 'text');
      setIsClosing(false);
    }, 300);
    if (!returnToVoice) {
      onVoiceModeChange?.(false);
    }
  };

  const handleVoiceClick = () => {
    if (!speechSupported) return;
    setFooterMode('voice');
    onVoiceModeChange?.(true);
  };

  const handleCloseVoice = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    enteredKeypadFromVoice.current = false;
    onMuteChange?.(false);
    onSoundMuteChange?.(false);
    setFooterMode('text');
    onVoiceModeChange?.(false);
  };

  const handleVoiceClickFromKeypad = () => {
    if (!speechSupported) return;
    setIsClosing(true);
    onKeypadActiveChange?.(false);
    setTimeout(() => {
      setFooterMode('voice');
      onVoiceModeChange?.(true);
    }, 300);
  };

  return (
    <div className="flex flex-col w-full shrink-0">
      <style>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        @keyframes slide-down {
          from {
            transform: translateY(0);
            opacity: 1;
          }
          to {
            transform: translateY(100%);
            opacity: 0;
          }
        }
        @keyframes soundwave {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(2.5); }
        }
        @keyframes breathing {
          0% { transform: scale(1); border-width: 1px; }
          100% { transform: scale(1.22); border-width: 3px; }
        }
        @keyframes breathing-counter {
          0% { transform: scale(1); }
          100% { transform: scale(0.82); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out forwards;
        }
        .animate-slide-down {
          animation: slide-down 0.3s ease-out forwards;
        }
        .animate-soundwave {
          animation: soundwave 0.5s ease-in-out infinite;
        }
        .animate-breathing {
          animation: breathing 1.2s linear infinite alternate;
        }
        .animate-breathing-counter {
          animation: breathing-counter 1.2s linear infinite alternate;
        }
      `}</style>

      {footerMode === 'keypad' ? (
        <KeypadPrompt
          onClose={handleKeypadClose}
          onVoiceClick={handleVoiceClickFromKeypad}
          inputValue={inputValue}
          onInputChange={setInputValue}
          isThinking={isThinking}
          isSpeaking={isSpeaking}
          onSendMessage={(msg) => {
            const returnToVoice = enteredKeypadFromVoice.current;
            enteredKeypadFromVoice.current = false;
            if (returnToVoice) setPendingResponse(true);
            onSendMessage?.(msg);
            setIsClosing(true);
            onKeypadActiveChange?.(false);
            setTimeout(() => {
              setFooterMode(returnToVoice ? 'voice' : 'text');
              setIsClosing(false);
            }, 300);
          }}
          isClosing={isClosing}
        />
      ) : footerMode === 'voice' ? (
        <VoiceFooter
          isListening={isListening}
          isThinking={isThinking}
          isSpeaking={isSpeaking}
          transcript={transcript}
          onClose={handleCloseVoice}
          onTapToSpeak={() => onTapToSpeak?.()}
          onCancel={() => onCancelResponse?.()}
          isSoundMuted={isSoundMuted}
          onSoundMuteChange={onSoundMuteChange}
          onStopListening={onStopListening}
          onInputFocus={() => {
            enteredKeypadFromVoice.current = true;
            setFooterMode('keypad');
            setIsClosing(false);
            onKeypadActiveChange?.(true);
          }}
          pendingResponse={pendingResponse || externalPendingResponse}
        />
      ) : (
        <TextFooter
          onVoiceClick={handleVoiceClick}
          speechSupported={speechSupported}
          inputValue={inputValue}
          onInputChange={setInputValue}
          onSendMessage={(msg) => {
            onSendMessage?.(msg);
          }}
          onInputFocus={handleInputFocus}
          isThinking={isThinking}
          isSpeaking={isSpeaking}
        />
      )}
    </div>
  );
};
