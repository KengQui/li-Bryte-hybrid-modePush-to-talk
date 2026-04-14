import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";

const defaultSuggestionButtons = [
  "Find a page",
  "View my last pay",
  "Estimate my pay",
  "Request time off"
];

interface OnboardingGreeting {
  content: string;
  suggestions: string[];
  boldPhrases: string[];
  showPrivacyNotice?: boolean;
}

const onboardingGreetings: Record<number, OnboardingGreeting> = {
  1: {
    content: "Hi Nina \u{1F44B}\n\nLet\u2019s make this easy. Simply ask me about your pay, shifts, time off or a topic you\u2019re looking for.\n\nFor example \u2014 you\u2019ve taken 4 days off so far this year. Want to see how much you have left?",
    suggestions: ["Check my time-off balance"],
    boldPhrases: ["pay", "shifts", "time off", "4 days off"],
  },
  2: {
    content: "Welcome back, Nina \u{1F60A}\n\nIf you\u2019re not sure where something lives, just describe what you need \u2014 I\u2019ll help you get there faster.\n\nYou can type or tap the purple button to ask out loud. Let\u2019s try something like, \u201CTake me to my timecard\u201D to get started.",
    suggestions: [],
    boldPhrases: ["type", "tap the purple button to ask out loud", "Take me to my timecard"],
  },
  3: {
    content: "Good morning, Nina \u{1F31E}\n\nLooks like you got paid on Friday, February 20th. Want to take a look at your pay statement?",
    suggestions: ["View my last pay"],
    boldPhrases: ["Friday, February 20th"],
    showPrivacyNotice: true,
  },
};

const playPopSound = () => {
  const audio = new Audio('/sounds/pop.mp3');
  audio.volume = 0.5;
  audio.play().catch(() => {});
};

const playClickSound = () => {
  const audio = new Audio('/sounds/click.mp3');
  audio.volume = 0.5;
  audio.play().catch(() => {});
};

const completedAnimations = new Set<string>();

const useTypewriterWithVoice = (
  text: string, 
  speed: number = 35, 
  delay: number = 500,
  onSpeakingChange?: (speaking: boolean) => void,
  enableVoice: boolean = true,
  skipAnimation: boolean = false
) => {
  const shouldSkipRef = useRef(skipAnimation || completedAnimations.has(text));
  const shouldSkip = shouldSkipRef.current;
  const [displayedText, setDisplayedText] = useState(shouldSkip ? text : "");
  const [isComplete, setIsComplete] = useState(shouldSkip);
  const [hasStarted, setHasStarted] = useState(shouldSkip);
  const [spokenCharIndex, setSpokenCharIndex] = useState(shouldSkip ? text.length : 0);
  const [speechDone, setSpeechDone] = useState(shouldSkip || !enableVoice);
  const hasSpoken = useRef(false);
  const startTimeRef = useRef<number>(0);
  const onSpeakingChangeRef = useRef(onSpeakingChange);
  onSpeakingChangeRef.current = onSpeakingChange;

  useEffect(() => {
    if (shouldSkipRef.current) {
      setDisplayedText(text);
      setIsComplete(true);
      setHasStarted(true);
      setSpokenCharIndex(text.length);
      setSpeechDone(true);
      return;
    }
    setDisplayedText("");
    setIsComplete(false);
    setHasStarted(false);
    setSpokenCharIndex(0);
    hasSpoken.current = false;

    const delayTimer = setTimeout(() => {
      setHasStarted(true);
      startTimeRef.current = Date.now();
      let index = 0;

      if (enableVoice && 'speechSynthesis' in window && !hasSpoken.current) {
        hasSpoken.current = true;
        const spokenText = text.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '').replace(/\s{2,}/g, ' ').trim();
        const utterance = new SpeechSynthesisUtterance(spokenText);
        utterance.rate = 1.25;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        const voices = window.speechSynthesis.getVoices();
        const femaleVoice = voices.find(voice => 
          voice.name.includes('Female') || 
          voice.name.includes('Samantha') || 
          voice.name.includes('Victoria') ||
          voice.name.includes('Google US English')
        );
        if (femaleVoice) {
          utterance.voice = femaleVoice;
        }
        
        onSpeakingChangeRef.current?.(true);

        const keepAlive = setInterval(() => {
          if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
            window.speechSynthesis.resume();
          }
        }, 5000);

        utterance.onboundary = (event) => {
          if (event.name === 'word') {
            setSpokenCharIndex(event.charIndex + (event.charLength || 0));
          }
        };
        
        utterance.onend = () => {
          clearInterval(keepAlive);
          onSpeakingChangeRef.current?.(false);
          setSpokenCharIndex(text.length);
          setSpeechDone(true);
        };

        utterance.onerror = () => {
          clearInterval(keepAlive);
          onSpeakingChangeRef.current?.(false);
          setSpokenCharIndex(text.length);
          setSpeechDone(true);
        };
        
        window.speechSynthesis.speak(utterance);
      }
      
      if (!enableVoice) {
        setSpokenCharIndex(text.length);
        setSpeechDone(true);
      }
      
      const timer = setInterval(() => {
        if (index < text.length) {
          setDisplayedText(text.slice(0, index + 1));
          index++;
        } else {
          setIsComplete(true);
          completedAnimations.add(text);
          clearInterval(timer);
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(delayTimer);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [text, speed, delay]);

  return { displayedText, isComplete, hasStarted, spokenCharIndex, speechDone };
};

let thinkingAudio: HTMLAudioElement | null = null;
let thinkingInterval: ReturnType<typeof setInterval> | null = null;
const startThinkingSound = () => {
  if (!thinkingAudio) {
    thinkingAudio = new Audio('/sounds/thinking.mp3');
    thinkingAudio.volume = 0.3;
  }
  thinkingAudio.currentTime = 0;
  thinkingAudio.play().catch(() => {});
  if (thinkingInterval) clearInterval(thinkingInterval);
  thinkingInterval = setInterval(() => {
    if (thinkingAudio) {
      thinkingAudio.currentTime = 0;
      thinkingAudio.play().catch(() => {});
    }
  }, 4000);
};

const stopThinkingSound = () => {
  if (thinkingInterval) {
    clearInterval(thinkingInterval);
    thinkingInterval = null;
  }
  if (thinkingAudio) {
    thinkingAudio.pause();
    thinkingAudio.currentTime = 0;
  }
};

const ThinkingDots = ({ enableSound = true }: { enableSound?: boolean }): JSX.Element => {
  const [step, setStep] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % 4);
    }, 400);
    
    return () => {
      clearInterval(interval);
      stopThinkingSound();
    };
  }, [enableSound]);

  const getScale = (dotIndex: number) => {
    if (step === 1 && dotIndex === 0) return 1.6;
    if (step === 2 && dotIndex === 2) return 1.6;
    return 1;
  };
  
  return (
    <div className="flex flex-col items-start pt-4 w-full">
      <div className="flex items-center gap-[6px] h-[24px]">
        {[0, 1, 2].map((dotIndex) => (
          <div
            key={dotIndex}
            className="rounded-full"
            style={{
              width: '10px',
              height: '10px',
              backgroundColor: '#94259c',
              transform: `scale(${getScale(dotIndex)})`,
              transition: 'transform 300ms ease-in-out'
            }}
          />
        ))}
      </div>
    </div>
  );
};

interface UserMessageBubbleProps {
  content: string;
  isLive?: boolean;
  canceled?: boolean;
}

const UserMessageBubble = ({ content, isLive, canceled }: UserMessageBubbleProps): JSX.Element => {
  return (
    <div className="flex flex-col items-end pt-8 w-full">
      <div 
        className="flex items-center justify-center px-5 py-3 rounded-bl-[16px] rounded-br-[16px] rounded-tl-[16px] rounded-tr-[4px]"
        style={{ backgroundImage: "linear-gradient(90deg, rgba(245, 235, 220, 0.55) 0%, rgba(245, 235, 220, 0.55) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)" }}
      >
        <p className="font-['DM_Sans',sans-serif] font-normal text-base leading-6 text-[rgba(0,0,0,0.87)] tracking-[0.15px]">
          {content}
          {isLive && <span className="animate-pulse ml-1">|</span>}
        </p>
      </div>
      {canceled && (
        <div className="flex gap-[4px] items-center mt-[6px]" data-testid="text-request-canceled">
          <div className="relative shrink-0 size-[18px]">
            <div className="absolute" style={{ inset: '15.49% 13.43% 13.12% 10.24%' }}>
              <img alt="warning" className="absolute block max-w-none size-full" src="/images/warning-amber.svg" />
            </div>
          </div>
          <p className="font-['DM_Sans',sans-serif] font-normal text-[12px] leading-normal text-[#a35c00]" style={{ fontFeatureSettings: "'liga' 0" }}>
            Request canceled
          </p>
        </div>
      )}
    </div>
  );
};

const TimeOffBalanceCard = (): JSX.Element => {
  return (
    <div className="w-full mt-3 mb-1" data-testid="card-timeoff-balance">
      <div className="bg-white rounded-[15px] shadow-[0px_4px_16px_0px_rgba(124,105,87,0.06)] px-4 py-4 w-full">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-[52px] rounded-[8px] shrink-0" style={{ backgroundColor: '#e9fbf6' }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="6" width="18" height="16" rx="2" stroke="rgba(0,0,0,0.8)" strokeWidth="1.5" fill="none"/>
              <line x1="3" y1="10" x2="21" y2="10" stroke="rgba(0,0,0,0.8)" strokeWidth="1.5"/>
              <line x1="8" y1="4" x2="8" y2="8" stroke="rgba(0,0,0,0.8)" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="16" y1="4" x2="16" y2="8" stroke="rgba(0,0,0,0.8)" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="20" cy="20" r="6" fill="white" stroke="rgba(0,0,0,0.8)" strokeWidth="1.5"/>
              <path d="M20 17V20.5L22 22" stroke="rgba(0,0,0,0.8)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="font-['DM_Sans',sans-serif] font-semibold text-[18px] leading-[22px] text-[rgba(0,0,0,0.95)] tracking-[-0.6px]">
            Time off balance
          </p>
        </div>
        <div className="flex items-start mt-3 pl-[4px]" style={{ gap: '0' }}>
          <div className="flex flex-col items-start justify-center py-[2px] flex-1">
            <p className="font-['DM_Sans',sans-serif] font-normal text-[12px] leading-[16px] text-[rgba(0,0,0,0.6)] tracking-[-0.3px]">
              Total left
            </p>
            <p className="font-['DM_Sans',sans-serif] font-semibold text-[14px] leading-[18px] text-[rgba(0,0,0,0.95)] tracking-[-0.55px]" data-testid="text-total-hours">
              48 hours
            </p>
          </div>
          <div className="flex flex-col items-start justify-center py-[2px] flex-1">
            <p className="font-['DM_Sans',sans-serif] font-normal text-[12px] leading-[16px] text-[rgba(0,0,0,0.6)] tracking-[-0.3px]">
              Vacation
            </p>
            <p className="font-['DM_Sans',sans-serif] font-semibold text-[14px] leading-[18px] text-[rgba(0,0,0,0.95)] tracking-[-0.55px]" data-testid="text-vacation-hours">
              32 hours
            </p>
          </div>
          <div className="flex flex-col items-start justify-center py-[2px] flex-1">
            <p className="font-['DM_Sans',sans-serif] font-normal text-[12px] leading-[16px] text-[rgba(0,0,0,0.6)] tracking-[-0.3px]">
              Sick
            </p>
            <p className="font-['DM_Sans',sans-serif] font-semibold text-[14px] leading-[18px] text-[rgba(0,0,0,0.95)] tracking-[-0.55px]" data-testid="text-sick-hours">
              16 hours
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const LastPayCard = ({ externalRevealed }: { externalRevealed?: boolean }): JSX.Element => {
  const [manualRevealed, setManualRevealed] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const isRevealed = externalRevealed || manualRevealed;

  return (
    <div className="w-full mt-3 mb-1" data-testid="card-last-pay">
      <div className="bg-white rounded-[15px] shadow-[0px_4px_16px_0px_rgba(124,105,87,0.06)] px-4 py-4 w-full">
        <div className="flex items-center justify-between">
          <p className="font-['DM_Sans',sans-serif] font-normal text-[16px] leading-[24px] text-[rgba(0,0,0,0.8)] tracking-[0.15px]">
            Latest pay • Jan 16
          </p>
          <button
            onClick={() => setManualRevealed(prev => !prev)}
            className="cursor-pointer p-1 rounded-full hover:bg-black/5 transition-colors"
            data-testid="button-pay-visibility"
          >
            {isRevealed ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="3" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="1" y1="1" x2="23" y2="23" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>
        </div>

        <p className="font-['DM_Sans',sans-serif] font-bold text-[16px] leading-[24px] text-[rgba(0,0,0,0.95)] tracking-[0.2px] mt-2">
          You made
        </p>

        <div className={`transition-all duration-300 ${isRevealed ? '' : 'blur-[8px] select-none'}`}>
          <p className="font-['DM_Sans',sans-serif] font-medium text-[47px] leading-[1.23] text-[rgba(0,0,0,0.95)] tracking-tight mt-1" data-testid="text-pay-amount">
            $1,889.30
          </p>

          <div className="flex h-[12px] w-full mt-4 rounded-sm overflow-hidden">
            <div className="h-full" style={{ backgroundColor: '#f0f2bd', width: '66.8%' }} />
            <div className="h-full" style={{ backgroundColor: '#9fd7ab', width: '23.0%' }} />
            <div className="h-full" style={{ backgroundColor: '#37b9b2', width: '10.2%' }} />
          </div>

          <div className="flex items-start mt-2">
            <div className="flex flex-col items-start flex-1">
              <p className="font-['DM_Sans',sans-serif] font-medium text-[14px] leading-normal text-[rgba(0,0,0,0.95)]" data-testid="text-takehome">
                $1,262.89
              </p>
              <p className="font-['DM_Sans',sans-serif] font-normal text-[12px] leading-[1.375] text-[rgba(0,0,0,0.6)] tracking-[-0.12px]">
                Take-home
              </p>
            </div>
            <div className="flex flex-col items-start flex-1">
              <p className="font-['DM_Sans',sans-serif] font-medium text-[14px] leading-normal text-[rgba(0,0,0,0.95)]" data-testid="text-taxes">
                $434.27
              </p>
              <p className="font-['DM_Sans',sans-serif] font-normal text-[12px] leading-[1.375] text-[rgba(0,0,0,0.6)] tracking-[-0.12px]">
                Taxes
              </p>
            </div>
            <div className="flex flex-col items-start flex-1">
              <p className="font-['DM_Sans',sans-serif] font-medium text-[14px] leading-normal text-[rgba(0,0,0,0.95)]" data-testid="text-deductions">
                $192.14
              </p>
              <p className="font-['DM_Sans',sans-serif] font-normal text-[12px] leading-[1.375] text-[rgba(0,0,0,0.6)] tracking-[-0.12px]">
                Deduc...
              </p>
            </div>
          </div>
        </div>
      </div>

      {!hintDismissed && (
        <div className="bg-[#f5f5f5] flex items-center justify-between p-[9px] rounded-[8px] mt-3 animate-fade-in" data-testid="hint-pay-visibility">
          <div className="flex gap-[10px] items-start shrink-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="12" cy="12" r="3" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <p className="font-['DM_Sans',sans-serif] font-normal text-[14px] leading-[18px] text-[rgba(0,0,0,0.6)] tracking-[-0.3px] w-[249px]">
              You can use the "eye" icon to show or hide the dollar amounts
            </p>
          </div>
          <button
            onClick={() => setHintDismissed(true)}
            className="cursor-pointer shrink-0 size-[24px] flex items-center justify-center rounded-full hover:bg-black/5 transition-colors"
            data-testid="button-dismiss-hint"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18M6 6l12 12" stroke="rgba(0,0,0,0.5)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

const PageLinkCard = ({ title, route }: { title: string; route?: string }): JSX.Element => {
  const [, setLocation] = useLocation();

  const handleClick = () => {
    setLocation(route || `/${title.toLowerCase()}`);
  };

  return (
    <div className="w-full mt-3 mb-1" data-testid="card-page-link">
      <button
        className="flex items-center gap-3 bg-white rounded-[16px] shadow-[0px_4px_16px_0px_rgba(124,105,87,0.06)] px-4 py-3 w-auto cursor-pointer hover:shadow-[0px_4px_16px_0px_rgba(124,105,87,0.12)] transition-shadow"
        data-testid={`button-page-link-${title.toLowerCase()}`}
        onClick={handleClick}
      >
        <div className="flex items-center justify-center size-[44px] rounded-full shrink-0" style={{ backgroundColor: 'rgba(120, 207, 184, 0.2)' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="14" height="18" rx="2" stroke="rgba(0,0,0,0.7)" strokeWidth="1.5" fill="none"/>
            <line x1="7" y1="8" x2="13" y2="8" stroke="rgba(0,0,0,0.7)" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="7" y1="12" x2="13" y2="12" stroke="rgba(0,0,0,0.7)" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="7" y1="16" x2="11" y2="16" stroke="rgba(0,0,0,0.7)" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="18" cy="6" r="3.5" fill="white" stroke="rgba(0,0,0,0.7)" strokeWidth="1.5"/>
            <path d="M17 6H19M18 5V7" stroke="rgba(0,0,0,0.7)" strokeWidth="1" strokeLinecap="round"/>
          </svg>
        </div>
        <span className="font-['DM_Sans',sans-serif] font-semibold text-base leading-5 text-[rgba(0,0,0,0.95)] tracking-[-0.3px] flex-1 text-left">
          {title}
        </span>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
          <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
};

const CorrectionCard = ({ note }: { note?: string }): JSX.Element => {
  return (
    <div className="w-full mt-3 mb-1" data-testid="card-correction-review">
      <div className="bg-white rounded-[15px] shadow-[0px_0px_23px_0px_rgba(0,0,0,0.08)] overflow-clip w-full">
        <div className="px-6 pt-5 pb-4">
          <p className="font-['DM_Sans',sans-serif] font-semibold text-[20px] leading-[24px] text-[rgba(0,0,0,0.95)] tracking-[-0.7px]">
            Timecard correction
          </p>
          <p className="font-['DM_Sans',sans-serif] font-bold text-[16px] leading-[24px] text-[rgba(0,0,0,0.95)] tracking-[0.2px] mt-3">
            Wednesday, March 5
          </p>
          <div className="flex items-center gap-2 mt-2">
            <div className="shrink-0 size-[24px] flex items-center justify-center">
              <svg width="20" height="18" viewBox="0 0 19.2409 17.8496" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.86849 1.03615C8.62835 -0.345379 10.6135 -0.34539 11.3734 1.03615L18.9906 14.8858C19.7237 16.2187 18.7588 17.8496 17.2376 17.8496H2.00326C0.482068 17.8496 -0.482729 16.2187 0.25033 14.8858L7.86849 1.03615ZM9.62045 12.3496C8.93023 12.3497 8.37053 12.9094 8.37045 13.5996C8.37045 14.2899 8.93018 14.8495 9.62045 14.8496C10.3108 14.8496 10.8704 14.29 10.8704 13.5996C10.8704 12.9093 10.3108 12.3496 9.62045 12.3496ZM9.62045 4.84963C9.0683 4.84973 8.62053 5.29748 8.62045 5.84963V9.84963C8.62045 10.4019 9.06825 10.8495 9.62045 10.8496C10.1727 10.8496 10.6204 10.4019 10.6204 9.84963V5.84963C10.6204 5.29741 10.1727 4.84963 9.62045 4.84963Z" fill="#D17600"/>
              </svg>
            </div>
            <p className="font-['DM_Sans',sans-serif] font-normal text-[16px] leading-[24px] text-[rgba(0,0,0,0.95)] tracking-[0.15px]">
              Missing clock-in
            </p>
          </div>
          <div className="w-full h-px bg-[rgba(0,0,0,0.12)] my-4" />
          <div className="flex items-center gap-2">
            <div className="shrink-0 size-[24px] flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M0 10C0 4.48 4.48 0 10 0C15.52 0 20 4.48 20 10C20 15.52 15.52 20 10 20C4.48 20 0 15.52 0 10ZM8 12.17L13.88 6.29C14.27 5.9 14.91 5.9 15.3 6.29C15.69 6.68 15.69 7.31 15.3 7.7L8.71 14.29C8.32 14.68 7.69 14.68 7.3 14.29L4.71 11.7C4.32 11.31 4.32 10.68 4.71 10.29C5.1 9.9 5.73 9.9 6.12 10.29L8 12.17Z" fill="#1B7F66"/>
              </svg>
            </div>
            <p className="font-['DM_Sans',sans-serif] font-bold text-[16px] leading-[24px] text-[rgba(0,0,0,0.95)] tracking-[0.2px]">
              New clock-in time:
            </p>
            <p className="font-['DM_Sans',sans-serif] font-semibold text-[20px] leading-[24px] text-[#006B50] tracking-[-0.7px] ml-auto">
              1:00 PM
            </p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="shrink-0 size-[24px] flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M0 10C0 4.48 4.48 0 10 0C15.52 0 20 4.48 20 10C20 15.52 15.52 20 10 20C4.48 20 0 15.52 0 10ZM8 12.17L13.88 6.29C14.27 5.9 14.91 5.9 15.3 6.29C15.69 6.68 15.69 7.31 15.3 7.7L8.71 14.29C8.32 14.68 7.69 14.68 7.3 14.29L4.71 11.7C4.32 11.31 4.32 10.68 4.71 10.29C5.1 9.9 5.73 9.9 6.12 10.29L8 12.17Z" fill="#1B7F66"/>
              </svg>
            </div>
            <p className="font-['DM_Sans',sans-serif] font-bold text-[16px] leading-[24px] text-[rgba(0,0,0,0.95)] tracking-[0.2px]">
              Daily total (updated):
            </p>
            <p className="font-['DM_Sans',sans-serif] font-semibold text-[20px] leading-[24px] text-[#006B50] tracking-[-0.7px] ml-auto">
              7h 05m
            </p>
          </div>
          {note && (
            <>
              <div className="w-full h-px bg-[rgba(0,0,0,0.12)] my-4" />
              <div className="flex items-start gap-2">
                <div className="shrink-0 size-[24px] flex items-center justify-center mt-[2px]">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M0 10C0 4.48 4.48 0 10 0C15.52 0 20 4.48 20 10C20 15.52 15.52 20 10 20C4.48 20 0 15.52 0 10ZM8 12.17L13.88 6.29C14.27 5.9 14.91 5.9 15.3 6.29C15.69 6.68 15.69 7.31 15.3 7.7L8.71 14.29C8.32 14.68 7.69 14.68 7.3 14.29L4.71 11.7C4.32 11.31 4.32 10.68 4.71 10.29C5.1 9.9 5.73 9.9 6.12 10.29L8 12.17Z" fill="#1B7F66"/>
                  </svg>
                </div>
                <div>
                  <p className="font-['DM_Sans',sans-serif] font-bold text-[16px] leading-[24px] text-[rgba(0,0,0,0.95)] tracking-[0.2px]">
                    Note:
                  </p>
                  <p className="font-['DM_Sans',sans-serif] font-normal text-[14px] leading-[20px] text-[rgba(0,0,0,0.7)] tracking-[0.15px] mt-1" data-testid="text-correction-note">
                    {note}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const SourceFeedback = (): JSX.Element => {
  const [thumbsUpActive, setThumbsUpActive] = useState(false);
  const [thumbsDownActive, setThumbsDownActive] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-x-2 pt-2 w-full">
      <button data-testid="button-sources" className="flex items-center gap-1 px-2 py-[6px] rounded-full cursor-pointer hover:bg-black/5 transition-colors">
        <span className="font-['DM_Sans',sans-serif] font-semibold text-sm leading-4 text-[rgba(0,0,0,0.95)] tracking-[-0.35px]">
          Sources
        </span>
        <svg width="6" height="4" viewBox="0 0 5.98374 3.82708" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0.247064 1.425L2.4054 3.58333C2.7304 3.90833 3.2554 3.90833 3.5804 3.58333L5.73873 1.425C6.26373 0.9 5.88873 0 5.14706 0H0.830398C0.088731 0 -0.277936 0.9 0.247064 1.425Z" fill="black" fillOpacity="0.65"/>
        </svg>
      </button>
      <div className="w-px h-6 bg-[rgba(0,0,0,0.12)] mx-1" />
      <div className="flex items-center gap-2">
        <button 
          data-testid="button-thumbs-up"
          className={`p-[6px] rounded-full cursor-pointer transition-colors ${thumbsUpActive ? 'bg-black/10' : 'hover:bg-black/5'}`}
          onClick={() => { setThumbsUpActive(!thumbsUpActive); setThumbsDownActive(false); }}
        >
          <svg width="20" height="20" viewBox="0 0 19.9983 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19.3 8.08004C19.019 7.74269 18.6674 7.47113 18.27 7.28452C17.8726 7.0979 17.439 7.0008 17 7.00004H12.44L13 5.57004C13.2329 4.94393 13.3105 4.27065 13.2261 3.60797C13.1416 2.94528 12.8977 2.31297 12.5152 1.76527C12.1327 1.21758 11.623 0.770841 11.0299 0.463388C10.4369 0.155934 9.77803 -0.00305943 9.11 4.45912e-05C8.91764 0.000445953 8.72948 0.0563198 8.56807 0.160967C8.40666 0.265615 8.27887 0.414594 8.2 0.590044L5.35 7.00004H3C2.20435 7.00004 1.44129 7.31611 0.87868 7.87872C0.316071 8.44133 0 9.2044 0 10V17C0 17.7957 0.316071 18.5588 0.87868 19.1214C1.44129 19.684 2.20435 20 3 20H15.73C16.4318 19.9998 17.1113 19.7535 17.6503 19.3041C18.1893 18.8546 18.5537 18.2304 18.68 17.54L19.95 10.54C20.0286 10.1074 20.011 9.66283 19.8987 9.23772C19.7864 8.81262 19.582 8.4174 19.3 8.08004ZM5 18H3C2.73478 18 2.48043 17.8947 2.29289 17.7072C2.10536 17.5196 2 17.2653 2 17V10C2 9.73483 2.10536 9.48047 2.29289 9.29294C2.48043 9.1054 2.73478 9.00004 3 9.00004H5V18ZM18 10.18L16.73 17.18C16.6874 17.413 16.5635 17.6233 16.3804 17.7734C16.1973 17.9236 15.9668 18.0039 15.73 18H7V8.21004L9.72 2.09004C9.99998 2.17167 10.26 2.31045 10.4837 2.49763C10.7073 2.6848 10.8897 2.91631 11.0194 3.17754C11.1491 3.43876 11.2232 3.72403 11.2371 4.01535C11.2509 4.30666 11.2043 4.59768 11.1 4.87004L10.57 6.30005C10.4571 6.6023 10.4189 6.92739 10.4589 7.24758C10.4988 7.56776 10.6156 7.87353 10.7993 8.13878C10.983 8.40404 11.2282 8.62091 11.5139 8.77088C11.7996 8.92086 12.1173 8.99948 12.44 9.00004H17C17.1469 8.99981 17.2921 9.03194 17.4252 9.09416C17.5582 9.15638 17.676 9.24716 17.77 9.36004C17.8663 9.47137 17.9369 9.60259 17.9767 9.74434C18.0164 9.88608 18.0244 10.0349 18 10.18Z" fill="black" fillOpacity={thumbsUpActive ? "0.95" : "0.65"}/>
          </svg>
        </button>
        <button 
          data-testid="button-thumbs-down"
          className={`p-[6px] rounded-full cursor-pointer transition-colors ${thumbsDownActive ? 'bg-black/10' : 'hover:bg-black/5'}`}
          onClick={() => { setThumbsDownActive(!thumbsDownActive); setThumbsUpActive(false); }}
        >
          <svg width="20" height="20" viewBox="0 0 19.9983 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19.3 11.92C19.019 12.2574 18.6674 12.5289 18.27 12.7155C17.8726 12.9021 17.439 12.9992 17 13H12.44L13 14.43C13.2329 15.0561 13.3105 15.7294 13.2261 16.3921C13.1416 17.0548 12.8977 17.6871 12.5152 18.2348C12.1327 18.7825 11.623 19.2292 11.0299 19.5367C10.4369 19.8441 9.77803 20.0031 9.11 20C8.91764 19.9996 8.72948 19.9437 8.56807 19.8391C8.40666 19.7344 8.27887 19.5854 8.2 19.41L5.35 13H3C2.20435 13 1.44129 12.6839 0.87868 12.1213C0.316071 11.5587 0 10.7956 0 10V3C0 2.20435 0.316071 1.44129 0.87868 0.878679C1.44129 0.31607 2.20435 0 3 0H15.73C16.4318 0.000233904 17.1113 0.246509 17.6503 0.695976C18.1893 1.14544 18.5537 1.76965 18.68 2.46L19.95 9.46C20.0286 9.89262 20.011 10.3372 19.8987 10.7623C19.7864 11.1874 19.582 11.5826 19.3 11.92ZM5 2H3C2.73478 2 2.48043 2.10536 2.29289 2.29289C2.10536 2.48043 2 2.73478 2 3V10C2 10.2652 2.10536 10.5196 2.29289 10.7071C2.48043 10.8946 2.73478 11 3 11H5V2ZM18 9.82L16.73 2.82C16.6874 2.58704 16.5635 2.37676 16.3804 2.2266C16.1973 2.07644 15.9668 1.99614 15.73 2H7V11.79L9.72 17.91C9.99998 17.8284 10.26 17.6896 10.4837 17.5024C10.7073 17.3152 10.8897 17.0837 11.0194 16.8225C11.1491 16.5613 11.2232 16.276 11.2371 15.9847C11.2509 15.6934 11.2043 15.4024 11.1 15.13L10.57 13.7C10.4571 13.3977 10.4189 13.0727 10.4589 12.7525C10.4988 12.4323 10.6156 12.1265 10.7993 11.8613C10.983 11.596 11.2282 11.3791 11.5139 11.2292C11.7996 11.0792 12.1173 11.0006 12.44 11H17C17.1469 11.0002 17.2921 10.9681 17.4252 10.9059C17.5582 10.8437 17.676 10.7529 17.77 10.64C17.8663 10.5287 17.9369 10.3975 17.9767 10.2557C18.0164 10.114 18.0244 9.96518 18 9.82Z" fill="black" fillOpacity={thumbsDownActive ? "0.95" : "0.65"}/>
          </svg>
        </button>
      </div>
    </div>
  );
};


interface SuggestionButtonProps {
  label: string;
  index: number;
  show: boolean;
  onClick?: () => void;
  enableSound?: boolean;
}

const SuggestionButton = ({ label, index, show, onClick, enableSound = true }: SuggestionButtonProps) => {
  const [visible, setVisible] = useState(false);
  const hasPlayed = useRef(false);

  useEffect(() => {
    if (show && !visible) {
      const timer = setTimeout(() => {
        setVisible(true);
        if (!hasPlayed.current && enableSound) {
          hasPlayed.current = true;
          playPopSound();
        }
      }, index * 200);
      return () => clearTimeout(timer);
    }
  }, [show, index, visible, enableSound]);

  return (
    <button
      className={`flex items-center justify-center min-w-[100px] h-[36px] px-4 rounded-full cursor-pointer hover:opacity-80 transition-all duration-200 ${
        visible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
      }`}
      style={{ backgroundColor: "rgba(120, 207, 184, 0.2)" }}
      onClick={onClick}
      data-testid={`button-suggestion-${label.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`}
    >
      <span className="font-['DM_Sans',sans-serif] font-semibold text-sm text-[#0b1e19] tracking-[-0.35px] leading-4">
        {label}
      </span>
    </button>
  );
};

const PrivacyNoticeCard = (): JSX.Element => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return <></>;

  return (
    <div className="w-full mt-3 mb-1 animate-fade-in" data-testid="card-privacy-notice">
      <div className="flex items-start gap-3 bg-[#f5f5f5] rounded-[12px] px-4 py-3 w-full">
        <div className="shrink-0 mt-[2px]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L3 7V12C3 17.55 6.84 22.74 12 24C17.16 22.74 21 17.55 21 12V7L12 2Z" stroke="rgba(0,0,0,0.7)" strokeWidth="1.5" fill="none"/>
            <path d="M9 12L11 14L15 10" stroke="rgba(0,0,0,0.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <p className="flex-1 font-['DM_Sans',sans-serif] font-normal text-[14px] leading-[20px] text-[rgba(0,0,0,0.7)] tracking-[0.1px]">
          To protect your privacy, dollar amounts are hidden and you control showing or hiding them
        </p>
        <button
          onClick={() => setDismissed(true)}
          className="shrink-0 mt-[2px] cursor-pointer hover:bg-black/5 rounded-full p-1 transition-colors"
          data-testid="button-dismiss-privacy"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4L12 12M12 4L4 12" stroke="rgba(0,0,0,0.5)" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

interface AIMessageBubbleProps {
  content: string;
  onSpeakingChange?: (speaking: boolean) => void;
  onSuggestionClick?: (label: string) => void;
  showSuggestions?: boolean;
  boldNumbers?: boolean;
  isVoiceMode?: boolean;
  customSuggestions?: string[];
  boldPhrases?: string[];
  widget?: 'timeoff' | 'pagelink' | 'lastpay' | 'correction';
  pageLinkTitle?: string;
  pageLinkRoute?: string;
  followUp?: string;
  widgetSuggestions?: string[];
  showPrivacyNotice?: boolean;
  payRevealed?: boolean;
  onPayPrivacyPromptDone?: () => void;
  correctionNote?: string;
  skipAnimation?: boolean;
}

const formatTextWithHighlight = (
  text: string, 
  spokenCharIndex: number, 
  boldNumbers: boolean,
  boldPhrases: string[] = []
): JSX.Element[] => {
  const result: JSX.Element[] = [];
  
  const escapedPhrases = boldPhrases
    .filter(p => p.length > 0)
    .map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  
  const dollarPattern = '\\$[\\d,]+';
  const patterns = boldNumbers ? [dollarPattern, ...escapedPhrases] : escapedPhrases;
  
  if (patterns.length === 0) {
    const chars = text.split('').map((char, charIndex) => {
      const isSpoken = charIndex < spokenCharIndex;
      return (
        <span
          key={charIndex}
          style={{
            color: isSpoken ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0.43)',
            transition: 'color 0.15s ease-out'
          }}
        >
          {char}
        </span>
      );
    });
    result.push(<span key="all">{chars}</span>);
    return result;
  }
  
  const regex = new RegExp(`(${patterns.join('|')})`, 'gi');
  const parts = text.split(regex);
  
  let currentIndex = 0;
  parts.forEach((part, partIndex) => {
    if (!part) return;
    
    const partStart = currentIndex;
    const isBold = patterns.some(p => new RegExp(`^${p}$`, 'i').test(part));
    
    const chars = part.split('').map((char, charIndex) => {
      const globalCharIndex = partStart + charIndex;
      const isSpoken = globalCharIndex < spokenCharIndex;
      
      return (
        <span
          key={`${partIndex}-${charIndex}`}
          style={{
            color: isSpoken ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0.43)',
            transition: 'color 0.15s ease-out'
          }}
        >
          {char}
        </span>
      );
    });
    
    if (isBold) {
      result.push(
        <strong key={partIndex} className="font-bold">
          {chars}
        </strong>
      );
    } else {
      result.push(<span key={partIndex}>{chars}</span>);
    }
    
    currentIndex += part.length;
  });
  
  return result;
};

const speakText = (text: string, onEnd?: () => void): void => {
  if (!('speechSynthesis' in window)) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.25;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;
  const voices = window.speechSynthesis.getVoices();
  const femaleVoice = voices.find(v =>
    v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Victoria') || v.name.includes('Google US English')
  );
  if (femaleVoice) utterance.voice = femaleVoice;
  let ended = false;
  const keepAlive = setInterval(() => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }
  }, 5000);
  utterance.onend = () => {
    if (ended) return;
    ended = true;
    clearInterval(keepAlive);
    onEnd?.();
  };
  utterance.onerror = (e) => {
    if (ended) return;
    ended = true;
    clearInterval(keepAlive);
    onEnd?.();
  };
  window.speechSynthesis.speak(utterance);
};

const PAY_PRIVACY_PROMPT = "There is sensitive private information related to your pay. Would you like me to read it?";
const TIME_OFF_CARD_READOUT = "Your total time off left is 48 hours. That breaks down to 32 hours of vacation and 16 hours of sick time. Would you like to request time off or see what else I can do?";
const CORRECTION_CARD_READOUT = "The correction is for Wednesday, March 5. The issue is a missing clock-in. The new clock-in time would be 1:00 PM, and the updated daily total would be 7 hours and 5 minutes. Would you like me to submit this request?";

const AIMessageBubble = ({ content, onSpeakingChange, onSuggestionClick, showSuggestions = true, boldNumbers = false, isVoiceMode = false, customSuggestions, boldPhrases = [], widget, pageLinkTitle, pageLinkRoute, followUp, widgetSuggestions, showPrivacyNotice = false, payRevealed, onPayPrivacyPromptDone, correctionNote, skipAnimation = false }: AIMessageBubbleProps): JSX.Element => {
  const { displayedText, isComplete, spokenCharIndex, speechDone } = useTypewriterWithVoice(content, 15, 500, onSpeakingChange, isVoiceMode, skipAnimation);
  const buttons = customSuggestions || defaultSuggestionButtons;
  const hasWidget = !!widget;
  const privacyPromptFiredRef = useRef<string | null>(null);

  useEffect(() => {
    if (speechDone && isComplete && widget === 'lastpay' && isVoiceMode && privacyPromptFiredRef.current !== content) {
      privacyPromptFiredRef.current = content;
      const delay = setTimeout(() => {
        onSpeakingChange?.(true);
        speakText(PAY_PRIVACY_PROMPT, () => {
          onSpeakingChange?.(false);
          onPayPrivacyPromptDone?.();
        });
      }, 400);
      return () => clearTimeout(delay);
    }
    if (speechDone && isComplete && widget === 'timeoff' && isVoiceMode && privacyPromptFiredRef.current !== content) {
      privacyPromptFiredRef.current = content;
      const delay = setTimeout(() => {
        onSpeakingChange?.(true);
        speakText(TIME_OFF_CARD_READOUT, () => {
          onSpeakingChange?.(false);
        });
      }, 400);
      return () => clearTimeout(delay);
    }
    if (speechDone && isComplete && widget === 'correction' && isVoiceMode && privacyPromptFiredRef.current !== content) {
      privacyPromptFiredRef.current = content;
      const delay = setTimeout(() => {
        onSpeakingChange?.(true);
        speakText(CORRECTION_CARD_READOUT, () => {
          onSpeakingChange?.(false);
        });
      }, 400);
      return () => clearTimeout(delay);
    }
  }, [speechDone, isComplete, widget, isVoiceMode]);

  const isProcessingStopped = content === "Processing stopped";

  if (isProcessingStopped) {
    return (
      <div className="flex flex-col items-start pt-8 w-full">
        <div className="flex flex-col items-start overflow-clip rounded-[5px] w-full">
          <div className="flex items-center w-full">
            <p className="font-['DM_Sans',sans-serif] font-normal text-[16px] leading-[22px] tracking-[-0.35px] text-[rgba(0,0,0,0.65)] whitespace-nowrap">
              Processing stopped
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start pt-8 w-full">
      <div className="flex flex-col items-start overflow-hidden rounded-[5px] w-full">
        <div className="flex flex-col items-start w-full">
          <div className="flex items-start pb-4 w-full">
            <p className="flex-1 font-['DM_Sans',sans-serif] font-normal text-base leading-6 tracking-[0.15px] whitespace-pre-wrap">
              {formatTextWithHighlight(displayedText, spokenCharIndex, boldNumbers, boldPhrases)}
              {!isComplete && <span className="animate-pulse" style={{ color: 'rgba(0,0,0,0.43)' }}>|</span>}
            </p>
          </div>

          {hasWidget && isComplete && widget === 'timeoff' && (
            <div className="w-full animate-fade-in">
              <TimeOffBalanceCard />
              {followUp && (
                <p className="font-['DM_Sans',sans-serif] font-normal text-base leading-6 tracking-[0.15px] whitespace-pre-wrap mt-3" style={{ color: 'rgba(0,0,0,0.87)' }}>
                  {followUp}
                </p>
              )}
              {widgetSuggestions && widgetSuggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 items-start pt-4 w-full">
                  {widgetSuggestions.map((label, index) => (
                    <SuggestionButton 
                      key={index} 
                      label={label} 
                      index={index} 
                      show={true}
                      onClick={() => onSuggestionClick?.(label)}
                      enableSound={isVoiceMode}
                    />
                  ))}
                </div>
              )}
              <SourceFeedback />
            </div>
          )}

          {hasWidget && isComplete && widget === 'pagelink' && pageLinkTitle && (
            <div className="w-full animate-fade-in">
              <PageLinkCard title={pageLinkTitle} route={pageLinkRoute} />
              {widgetSuggestions && widgetSuggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 items-start pt-4 w-full">
                  {widgetSuggestions.map((label, index) => (
                    <SuggestionButton 
                      key={index} 
                      label={label} 
                      index={index} 
                      show={true}
                      onClick={() => onSuggestionClick?.(label)}
                      enableSound={isVoiceMode}
                    />
                  ))}
                </div>
              )}
              <SourceFeedback />
            </div>
          )}

          {hasWidget && isComplete && widget === 'lastpay' && (
            <div className="w-full animate-fade-in">
              <LastPayCard externalRevealed={payRevealed} />
              {followUp && (
                <p className="font-['DM_Sans',sans-serif] font-normal text-base leading-6 tracking-[0.15px] whitespace-pre-wrap mt-3" style={{ color: 'rgba(0,0,0,0.87)' }}>
                  {followUp}
                </p>
              )}
              {widgetSuggestions && widgetSuggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 items-start pt-4 w-full">
                  {widgetSuggestions.map((label, index) => (
                    <SuggestionButton 
                      key={index} 
                      label={label} 
                      index={index} 
                      show={true}
                      onClick={() => onSuggestionClick?.(label)}
                      enableSound={isVoiceMode}
                    />
                  ))}
                </div>
              )}
              <SourceFeedback />
            </div>
          )}
          
          {hasWidget && isComplete && widget === 'correction' && (
            <div className="w-full animate-fade-in">
              <CorrectionCard note={correctionNote} />
              {followUp && (
                <p className="font-['DM_Sans',sans-serif] font-normal text-base leading-6 tracking-[0.15px] whitespace-pre-wrap mt-3" style={{ color: 'rgba(0,0,0,0.87)' }}>
                  {followUp}
                </p>
              )}
              {widgetSuggestions && widgetSuggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 items-start pt-4 w-full">
                  {widgetSuggestions.map((label, index) => (
                    <SuggestionButton 
                      key={index} 
                      label={label} 
                      index={index} 
                      show={true}
                      onClick={() => onSuggestionClick?.(label)}
                      enableSound={isVoiceMode}
                    />
                  ))}
                </div>
              )}
              <SourceFeedback />
            </div>
          )}

          {!hasWidget && isComplete && followUp && (
            <div className="w-full animate-fade-in">
              <p className="font-['DM_Sans',sans-serif] font-normal text-base leading-6 tracking-[0.15px] whitespace-pre-wrap" style={{ color: 'rgba(0,0,0,0.87)' }}>
                {followUp}
              </p>
              {widgetSuggestions && widgetSuggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 items-start pt-4 w-full">
                  {widgetSuggestions.map((label, index) => (
                    <SuggestionButton 
                      key={index} 
                      label={label} 
                      index={index} 
                      show={true}
                      onClick={() => onSuggestionClick?.(label)}
                      enableSound={isVoiceMode}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {showPrivacyNotice && isComplete && (
            <PrivacyNoticeCard />
          )}

          {showSuggestions && !hasWidget && !followUp && buttons.length > 0 && (
            <div className="flex flex-wrap gap-2 items-start pt-4 w-full">
              {buttons.map((label, index) => (
                <SuggestionButton 
                  key={index} 
                  label={label} 
                  index={index} 
                  show={isComplete}
                  onClick={() => onSuggestionClick?.(label)}
                  enableSound={isVoiceMode}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ChatContentProps {
  onSpeakingChange?: (speaking: boolean) => void;
  onThinkingChange?: (thinking: boolean) => void;
  liveTranscript?: string;
  isListening?: boolean;
  isTranscriptFinal?: boolean;
  isVoiceMode?: boolean;
  visitNumber?: number;
  pendingTextMessage?: string | null;
  onTextMessageConsumed?: () => void;
  isKeypadActive?: boolean;
  isSoundMuted?: boolean;
  fromTimecard?: boolean;
  autoTransition?: boolean;
  restoreHistory?: boolean;
  isTwoModes?: boolean;
  cancelRef?: React.MutableRefObject<(() => void) | null>;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  shouldVoice?: boolean;
  widget?: 'timeoff' | 'pagelink' | 'lastpay' | 'correction';
  pageLinkTitle?: string;
  pageLinkRoute?: string;
  followUp?: string;
  widgetSuggestions?: string[];
  boldPhrases?: string[];
  correctionNote?: string;
  canceled?: boolean;
}

const twoModesGreeting: OnboardingGreeting = {
  content: "Good morning, Mark \u2600\uFE0F\nHow can I help you today?",
  suggestions: [],
  boldPhrases: [],
};

const getInitialGreeting = (visitNumber: number, isTwoModes?: boolean): { content: string; suggestions: string[]; boldPhrases: string[]; showPrivacyNotice?: boolean } => {
  if (isTwoModes) return twoModesGreeting;
  const greeting = onboardingGreetings[visitNumber];
  if (greeting) return greeting;
  return {
    content: "Good morning, Nina \u2600\uFE0F\nHow can I help you today?",
    suggestions: [],
    boldPhrases: [],
  };
};

const getTimecardInitialMessages = (isVoiceMode: boolean, autoTransition: boolean): { messages: Message[]; correctionStep: number } => {
  const savedMessages = sessionStorage.getItem('bryteTimecardMessages');
  const savedStep = sessionStorage.getItem('bryteTimecardStep');
  if (savedMessages) {
    try {
      const parsed = JSON.parse(savedMessages) as { role: string; content: string }[];
      const timecardScriptStep = savedStep ? parseInt(savedStep, 10) : 0;
      const historyMessages: Message[] = parsed.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
        shouldVoice: false,
      }));
      if (autoTransition) {
        historyMessages.push(
          { role: 'user', content: "Submit a correction request on a missing clock-in on Wednesday, March 5." },
          { role: 'assistant', content: "What time did you clock in on March 5?", shouldVoice: !!isVoiceMode },
        );
        return { messages: historyMessages, correctionStep: 0 };
      }
      let correctionStep: number;
      if (timecardScriptStep === 0) {
        correctionStep = -2;
      } else if (timecardScriptStep === 1) {
        correctionStep = -1;
      } else {
        correctionStep = 0;
      }
      return { messages: historyMessages, correctionStep };
    } catch {
      // fall through
    }
  }
  return {
    messages: [
      { role: 'assistant', content: "Hi Nina, here is your timecard. I noticed there's an issue with it. Would you like me to review it?", shouldVoice: false },
      { role: 'user', content: "Yes" },
      { role: 'assistant', content: "On March 5, you clocked in at 9:00 AM and clocked out at 12:00 PM. However, after your break, there is no recorded clock-in time before your scheduled 4:00 PM end time. The system shows \u201C\u2013 4:00 PM,\u201D which indicates a missing clock-in after lunch. You\u2019ll need to submit a correction request for your manager to approve. Would you like me to help you with that?", shouldVoice: false },
      { role: 'user', content: "Yes" },
      { role: 'assistant', content: "I\u2019ll take you to Bryte so I can better assist you with submitting the request. One moment.", shouldVoice: false },
      { role: 'user', content: "Submit a correction request on a missing clock-in on Wednesday, March 5." },
      { role: 'assistant', content: "What time did you clock in on March 5?", shouldVoice: !!isVoiceMode },
    ],
    correctionStep: 0,
  };
};

const getRestoredChatState = (): { messages: Message[]; correctionStep: number } | null => {
  const saved = sessionStorage.getItem('bryteActiveChatState');
  if (!saved) return null;
  try {
    const parsed = JSON.parse(saved) as { messages: { role: string; content: string; widget?: string; pageLinkTitle?: string; pageLinkRoute?: string; followUp?: string; widgetSuggestions?: string[]; correctionNote?: string }[]; correctionStep: number };
    const msgs: Message[] = parsed.messages.map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
      shouldVoice: false,
      widget: m.widget as Message['widget'],
      pageLinkTitle: m.pageLinkTitle,
      pageLinkRoute: m.pageLinkRoute,
      followUp: m.followUp,
      widgetSuggestions: m.widgetSuggestions,
      correctionNote: m.correctionNote,
    }));
    return { messages: msgs, correctionStep: parsed.correctionStep };
  } catch {
    return null;
  }
};

export const ChatContent = ({ onSpeakingChange, onThinkingChange, liveTranscript, isListening, isTranscriptFinal, isVoiceMode, visitNumber = 0, pendingTextMessage, onTextMessageConsumed, isKeypadActive, isSoundMuted = false, fromTimecard = false, autoTransition = false, restoreHistory = false, isTwoModes = false, cancelRef }: ChatContentProps): JSX.Element => {
  const [, setLocation] = useLocation();
  const initialGreeting = getInitialGreeting(visitNumber, isTwoModes);
  const restoredChat = getRestoredChatState();
  const activeRestoredChat = restoredChat && restoredChat.messages.length > 0 && (restoredChat.correctionStep !== -99 || restoreHistory) ? restoredChat : null;
  const timecardInit = fromTimecard && !activeRestoredChat ? getTimecardInitialMessages(!!isVoiceMode, autoTransition) : null;
  const timecardCorrectionStepRef = useRef(
    activeRestoredChat ? activeRestoredChat.correctionStep
    : fromTimecard ? (timecardInit?.correctionStep ?? 0)
    : -99
  );
  const correctionNoteRef = useRef<string | null>(null);
  const initialMessagesList = activeRestoredChat
    ? activeRestoredChat.messages
    : fromTimecard && timecardInit
      ? timecardInit.messages
      : [
          { role: 'assistant', content: initialGreeting.content, shouldVoice: !!isVoiceMode },
        ];
  const [messages, setMessages] = useState<Message[]>(initialMessagesList);
  const restoredMessageCount = useRef(activeRestoredChat ? initialMessagesList.length : 0);
  const [isThinking, setIsThinking] = useState(false);
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (cancelRef) {
      cancelRef.current = () => {
        cancelledRef.current = true;
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        stopThinkingSound();
        setIsThinking(false);
        onThinkingChange?.(false);
        onSpeakingChange?.(false);
        const cancelMsg = "Processing stopped";
        setMessages(prev => [
          ...prev,
          { role: 'assistant' as const, content: cancelMsg, shouldVoice: isVoiceModeRef.current && !isSoundMuted }
        ]);
      };
    }
  }, [cancelRef, onThinkingChange, onSpeakingChange]);

  const contentRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const latestExchangeRef = useRef<HTMLDivElement>(null);
  const scrollTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [scrollContainerHeight, setScrollContainerHeight] = useState(500);
  const prevMessageCountRef = useRef(1);
  const [currentMessage, setCurrentMessage] = useState<string>("");
  const pauseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const shouldStartNewMessageRef = useRef(true);
  const currentMessageRef = useRef<string>("");
  const [pendingUserMessage, setPendingUserMessage] = useState<string | null>(null);
  const isVoiceModeRef = useRef(isVoiceMode);
  isVoiceModeRef.current = isVoiceMode;
  const sendMessageRef = useRef<(msg: string) => void>(() => {});

  useEffect(() => {
    if (fromTimecard) {
      const serializable = messages.map(m => ({ role: m.role, content: m.content }));
      sessionStorage.setItem('bryteChatMessages', JSON.stringify(serializable));
    }
    const stateToSave = {
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
        widget: m.widget,
        pageLinkTitle: m.pageLinkTitle,
        pageLinkRoute: m.pageLinkRoute,
        followUp: m.followUp,
        widgetSuggestions: m.widgetSuggestions,
        correctionNote: m.correctionNote,
      })),
      correctionStep: timecardCorrectionStepRef.current,
    };
    sessionStorage.setItem('bryteActiveChatState', JSON.stringify(stateToSave));
  }, [messages, fromTimecard]);

  const sendMessageToGemini = async (userMessage: string) => {
    cancelledRef.current = false;
    const randomThinkingDelay = () => {
      const ms = Math.floor(Math.random() * 9000) + 1000;
      return new Promise(resolve => setTimeout(resolve, ms));
    };
    const startThinking = () => {
      if (!isSoundMuted) startThinkingSound();
      setIsThinking(true);
      onThinkingChange?.(true);
    };
    const stopThinking = () => {
      setIsThinking(false);
      onThinkingChange?.(false);
      stopThinkingSound();
    };
    const addUserMessage = (msg: string) => {
      setMessages(prev => {
        const isInitialGreeting = prev.length === 1 && prev[0].role === 'assistant' && prev[0].content === initialGreeting.content;
        if (isInitialGreeting) {
          return [{ role: 'user', content: msg }];
        }
        return [...prev, { role: 'user', content: msg }];
      });
    };
    if (isTwoModes) {
      addUserMessage(userMessage);
      startThinking();

      try {
        const [, data] = await Promise.all([
          randomThinkingDelay(),
          apiRequest('POST', '/api/chat', { 
            message: userMessage,
            conversationHistory: messages.map(m => ({ role: m.role, content: m.content })),
            persona: 'mark'
          }).then(r => r.json())
        ]);
        if (cancelledRef.current) return;
        setMessages(prev => [...prev, { role: 'assistant', content: data.response, shouldVoice: isVoiceModeRef.current }]);
      } catch (error) {
        if (cancelledRef.current) return;
        console.error('Failed to get AI response:', error);
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', shouldVoice: false }]);
      } finally {
        stopThinking();
      }
      return;
    }

    if (timecardCorrectionStepRef.current >= -2) {
      const step = timecardCorrectionStepRef.current;
      addUserMessage(userMessage);
      startThinking();
      await randomThinkingDelay();
      if (cancelledRef.current) { stopThinking(); return; }

      if (step === -2) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: "On March 5, you clocked in at 9:00 AM and clocked out at 12:00 PM. However, after your break, there is no recorded clock-in time before your scheduled 4:00 PM end time. The system shows \u201C\u2013 4:00 PM,\u201D which indicates a missing clock-in after lunch. You\u2019ll need to submit a correction request for your manager to approve. Would you like me to help you with that?",
          shouldVoice: isVoiceModeRef.current,
        }]);
        timecardCorrectionStepRef.current = -1;
      } else if (step === -1) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: "What time did you clock in on March 5?",
          shouldVoice: isVoiceModeRef.current,
        }]);
        timecardCorrectionStepRef.current = 0;
      } else if (step === 0) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: "Got it \u{1F44D} You're requesting to add a clock-in time of 1:00 PM on Wednesday, March 5. Before I submit this, would you like to add a note for your manager?",
          shouldVoice: isVoiceModeRef.current,
        }]);
        timecardCorrectionStepRef.current = 1;
      } else if (step === 1) {
        const lowerInput = userMessage.toLowerCase().trim();
        const isYes = lowerInput.includes('yes') || lowerInput.includes('yeah') || lowerInput.includes('sure') || lowerInput.includes('yep') || lowerInput.includes('ok') || lowerInput === 'y';
        if (isYes) {
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: "Sure! What would you like the note to say?",
            shouldVoice: isVoiceModeRef.current,
          }]);
          timecardCorrectionStepRef.current = 10;
        } else {
          correctionNoteRef.current = null;
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: "No problem! Here's a summary of your request:",
            shouldVoice: isVoiceModeRef.current,
            widget: 'correction',
            followUp: "Would you like me to submit this request?",
          }]);
          timecardCorrectionStepRef.current = 2;
        }
      } else if (step === 10) {
        correctionNoteRef.current = userMessage;
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: "Got it, I\u2019ve added your note. Here's a summary of your request:",
          shouldVoice: isVoiceModeRef.current,
          widget: 'correction',
          correctionNote: userMessage,
          followUp: "Would you like me to submit this request?",
        }]);
        timecardCorrectionStepRef.current = 2;
      } else if (step === 2) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: "Your correction request has been submitted to your manager for approval. You'll be notified once it's reviewed.\n\nWould you like to return to your Timecard page or view your timecard summary?",
          shouldVoice: isVoiceModeRef.current,
          widget: 'pagelink',
          pageLinkTitle: 'Timecard',
          pageLinkRoute: '/timecard?correctionSubmitted=true',
          widgetSuggestions: ["View my timecard summary"],
        }]);
        timecardCorrectionStepRef.current = -99;
      }

      stopThinking();
      return;
    }

    addUserMessage(userMessage);
    startThinking();

    try {
      const [, data] = await Promise.all([
        randomThinkingDelay(),
        apiRequest('POST', '/api/chat', { 
          message: userMessage,
          conversationHistory: messages.map(m => ({ role: m.role, content: m.content })),
          ...(isTwoModes && { persona: 'mark' })
        }).then(r => r.json())
      ]);
      if (cancelledRef.current) return;
      setMessages(prev => [...prev, { role: 'assistant', content: data.response, shouldVoice: isVoiceModeRef.current }]);
    } catch (error) {
      if (cancelledRef.current) return;
      console.error('Failed to get AI response:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', shouldVoice: false }]);
    } finally {
      stopThinking();
    }
  };

  sendMessageRef.current = sendMessageToGemini;

  useEffect(() => {
    if (isTranscriptFinal && liveTranscript) {
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }

      let newMessage: string;
      if (shouldStartNewMessageRef.current) {
        newMessage = liveTranscript;
      } else {
        newMessage = currentMessageRef.current ? currentMessageRef.current + " " + liveTranscript : liveTranscript;
      }
      
      currentMessageRef.current = newMessage;
      setCurrentMessage(newMessage);
      shouldStartNewMessageRef.current = false;
      
      pauseTimerRef.current = setTimeout(() => {
        const messageToSave = currentMessageRef.current;
        if (messageToSave) {
          sendMessageRef.current(messageToSave);
        }
        currentMessageRef.current = "";
        setCurrentMessage("");
        shouldStartNewMessageRef.current = true;
      }, 2000);
    }
  }, [isTranscriptFinal, liveTranscript]);

  useEffect(() => {
    if (pendingTextMessage) {
      sendMessageToGemini(pendingTextMessage);
      onTextMessageConsumed?.();
    }
  }, [pendingTextMessage]);

  const scrollToLatestExchange = (delay = 0) => {
    if (scrollTimerRef.current) {
      clearTimeout(scrollTimerRef.current);
    }
    const doScroll = () => {
      if (latestExchangeRef.current) {
        latestExchangeRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    if (delay > 0) {
      scrollTimerRef.current = setTimeout(doScroll, delay);
    } else {
      requestAnimationFrame(doScroll);
    }
  };

  useEffect(() => {
    if (messages.length > prevMessageCountRef.current) {
      scrollToLatestExchange();
    }
    prevMessageCountRef.current = messages.length;
  }, [messages]);

  useEffect(() => {
    scrollToLatestExchange();
  }, [isThinking]);

  useEffect(() => {
    if (isKeypadActive) {
      scrollToLatestExchange(350);
    }
    return () => {
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
    };
  }, [isKeypadActive]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      setScrollContainerHeight(scrollContainerRef.current.clientHeight);
    }
  }, []);

  const handleSuggestionClick = (label: string) => {
    if (isVoiceMode) playClickSound();
    sendMessageToGemini(label);
  };

  return (
    <div 
      ref={scrollContainerRef}
      className="flex flex-1 flex-col gap-2 items-center max-w-[960px] overflow-x-hidden overflow-y-auto px-4 w-full min-h-0"
    >
      <div ref={contentRef} className="flex flex-col items-start w-full">
        {(() => {
          const exchanges: { user?: Message; assistant?: Message; userIndex?: number; assistantIndex?: number }[] = [];
          let i = 0;
          if (messages.length > 0 && messages[0].role === 'assistant') {
            exchanges.push({ assistant: messages[0], assistantIndex: 0 });
            i = 1;
          }
          while (i < messages.length) {
            const exchange: { user?: Message; assistant?: Message; userIndex?: number; assistantIndex?: number } = {};
            if (messages[i].role === 'user') {
              exchange.user = messages[i];
              exchange.userIndex = i;
              i++;
              if (i < messages.length && messages[i].role === 'assistant') {
                exchange.assistant = messages[i];
                exchange.assistantIndex = i;
                i++;
              }
            } else {
              exchange.assistant = messages[i];
              exchange.assistantIndex = i;
              i++;
            }
            exchanges.push(exchange);
          }

          const lastExchangeIdx = exchanges.length - 1;
          const isInitialGreetingOnly = exchanges.length === 1 && !exchanges[0].user && !(fromTimecard && !autoTransition);

          return exchanges.map((exchange, exIdx) => {
            const isLastExchange = exIdx === lastExchangeIdx;
            const attachRef = isLastExchange && !!exchange.user;
            const isLastExchangeIncomplete = isLastExchange && !!exchange.user && !exchange.assistant;
            return (
              <div key={exIdx} ref={attachRef ? latestExchangeRef : undefined} className="w-full">
                {exchange.user && (
                  <div className="w-full animate-fade-in">
                    <UserMessageBubble content={exchange.user.content} canceled={exchange.user.canceled} />
                  </div>
                )}
                {exchange.assistant && (
                  <div className="w-full animate-fade-in">
                    <AIMessageBubble 
                      content={exchange.assistant.content} 
                      onSpeakingChange={(exchange.assistantIndex !== undefined && exchange.assistantIndex === messages.length - 1) ? onSpeakingChange : undefined}
                      onSuggestionClick={handleSuggestionClick}
                      showSuggestions={isInitialGreetingOnly}
                      boldNumbers={true}
                      isVoiceMode={!!exchange.assistant.shouldVoice && !isSoundMuted}
                      customSuggestions={isInitialGreetingOnly ? initialGreeting.suggestions : undefined}
                      boldPhrases={isInitialGreetingOnly ? initialGreeting.boldPhrases : (exchange.assistant.boldPhrases || [])}
                      widget={exchange.assistant.widget}
                      pageLinkTitle={exchange.assistant.pageLinkTitle}
                      pageLinkRoute={exchange.assistant.pageLinkRoute}
                      followUp={exchange.assistant.followUp}
                      widgetSuggestions={exchange.assistant.widgetSuggestions}
                      showPrivacyNotice={isInitialGreetingOnly && !!initialGreeting.showPrivacyNotice}
                      payRevealed={false}
                      onPayPrivacyPromptDone={() => {}}
                      correctionNote={exchange.assistant.correctionNote}
                      skipAnimation={exchange.assistantIndex !== undefined && exchange.assistantIndex < restoredMessageCount.current}
                    />
                  </div>
                )}
                {isLastExchangeIncomplete && isThinking && (
                  <div className="animate-fade-in">
                    <ThinkingDots enableSound={!isSoundMuted} />
                  </div>
                )}
              </div>
            );
          });
        })()}
        
        {isVoiceMode && (currentMessage || (liveTranscript && !isTranscriptFinal)) && (
          <div className="w-full animate-fade-in">
            <UserMessageBubble 
              content={isTranscriptFinal ? currentMessage : (currentMessage ? currentMessage + " " + liveTranscript : liveTranscript) || ""} 
              isLive={isListening && !isTranscriptFinal} 
            />
          </div>
        )}
        {messages.some(m => m.role === 'user') && (
          <div className="w-full" style={{ minHeight: `${scrollContainerHeight - 80}px` }} />
        )}
        <div ref={bottomRef} />
      </div>
      
      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
