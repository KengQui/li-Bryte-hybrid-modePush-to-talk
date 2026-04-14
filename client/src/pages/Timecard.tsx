import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { ChatStatusBar } from "./sections/ChatStatusBar";
import { BottomNavigationSection } from "./sections/BottomNavigationSection";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { ArrowLeft, ChevronDown, Info, MoreVertical, Calendar, AlertTriangle, Check } from "lucide-react";

const imgMicIcon = "/images/mic-icon-white.svg";
const imgCloseIcon = "/images/close-icon-white.svg";

const getVoice = () => {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return voices.find(v =>
    v.name.includes('Female') ||
    v.name.includes('Samantha') ||
    v.name.includes('Victoria') ||
    v.name.includes('Google US English')
  ) || null;
};

const speak = (text: string, onEnd?: () => void): void => {
  if (!('speechSynthesis' in window)) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.25;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;
  const voice = getVoice();
  if (voice) utterance.voice = voice;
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
    if (e.error === 'interrupted' || e.error === 'canceled') {
      clearInterval(keepAlive);
      return;
    }
    if (ended) return;
    ended = true;
    clearInterval(keepAlive);
    onEnd?.();
  };
  window.speechSynthesis.speak(utterance);
};

interface TimecardEntry {
  month: string;
  day: number;
  dayOfWeek: string;
  status: ('filled' | 'empty')[];
  firstShift: string;
  secondShift: string;
  dailyTotal: string;
  totalToDate: string;
  hasWarning?: boolean;
  hasEditIcon?: boolean;
  pendingApproval?: boolean;
}

const timecardData: TimecardEntry[] = [
  { month: "Mar", day: 3, dayOfWeek: "Mon", status: ['filled', 'empty', 'empty'], firstShift: "", secondShift: "", dailyTotal: "", totalToDate: "7:00" },
  { month: "Mar", day: 5, dayOfWeek: "Wed", status: ['filled', 'empty', 'empty'], firstShift: "9:00 AM - 12:00 PM", secondShift: "- 4:00 PM", dailyTotal: "7:00", totalToDate: "7:00", hasWarning: true, hasEditIcon: true },
  { month: "Mar", day: 6, dayOfWeek: "Thurs", status: ['filled', 'empty', 'empty'], firstShift: "", secondShift: "", dailyTotal: "", totalToDate: "7:00" },
  { month: "Mar", day: 7, dayOfWeek: "Fri", status: ['filled', 'empty', 'empty'], firstShift: "", secondShift: "", dailyTotal: "", totalToDate: "7:00" },
];

const correctedTimecardData: TimecardEntry[] = [
  { month: "Mar", day: 3, dayOfWeek: "Mon", status: ['filled', 'empty', 'empty'], firstShift: "", secondShift: "", dailyTotal: "", totalToDate: "7:00" },
  { month: "Mar", day: 5, dayOfWeek: "Wed", status: ['filled', 'empty', 'empty'], firstShift: "9:00 AM - 12:00 PM", secondShift: "1:00 PM -  4:00 PM", dailyTotal: "7:00", totalToDate: "7:00", pendingApproval: true },
  { month: "Mar", day: 6, dayOfWeek: "Thurs", status: ['filled', 'empty', 'empty'], firstShift: "", secondShift: "", dailyTotal: "", totalToDate: "7:00" },
  { month: "Mar", day: 7, dayOfWeek: "Fri", status: ['filled', 'empty', 'empty'], firstShift: "", secondShift: "", dailyTotal: "", totalToDate: "7:00" },
];

const StatusDot = ({ type }: { type: 'filled' | 'empty' }): JSX.Element => (
  <div
    className="shrink-0 size-[10px] rounded-full"
    style={{ backgroundColor: type === 'filled' ? '#757575' : '#D9D9D9' }}
    data-testid={`status-dot-${type}`}
  />
);

const WarningIcon = (): JSX.Element => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 2L1.5 17H18.5L10 2Z" fill="#FFEBEE" stroke="#D32F2F" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M10 8V12" stroke="#D32F2F" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="10" cy="14.5" r="0.8" fill="#D32F2F" />
  </svg>
);

const EditIcon = (): JSX.Element => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="12" height="12" rx="2" stroke="#9E9E9E" strokeWidth="1" />
    <rect x="4" y="4" width="6" height="6" rx="1" fill="#9E9E9E" />
  </svg>
);

const TimecardEntryCard = ({ entry, index }: { entry: TimecardEntry; index: number }): JSX.Element => (
  <div
    className="relative bg-white border border-[rgba(0,0,0,0.27)] rounded-[12px] px-4 h-[118px] flex items-center w-full"
    data-testid={`card-timecard-entry-${index}`}
  >
    <div className="flex flex-col gap-[3px] items-center justify-center pr-4 h-full shrink-0">
      {entry.status.map((s, i) => (
        <StatusDot key={i} type={s} />
      ))}
    </div>

    <div className="flex flex-col items-center pt-4 pb-2 shrink-0 w-[56px]">
      <p className="font-semibold text-[14px] leading-[16px] text-[rgba(0,0,0,0.87)] text-center w-full">
        {entry.month}
      </p>
      <div className="bg-[#f5f5f5] h-[48px] rounded-[12px] w-full mt-1 flex flex-col items-center justify-center relative">
        <p className="font-medium text-[14px] leading-[16px] text-[rgba(0,0,0,0.87)]">
          {entry.dayOfWeek}
        </p>
        <p className="font-medium text-[18px] leading-[22px] text-[rgba(0,0,0,0.87)]">
          {entry.day}
        </p>
      </div>
      {entry.hasWarning && (
        <div className="mt-1">
          <WarningIcon />
        </div>
      )}
    </div>

    <div className="flex gap-2 items-center px-4 flex-1 min-w-0">
      <div className="flex flex-col text-[14px] leading-[18px] text-[rgba(0,0,0,0.6)] shrink-0 whitespace-nowrap">
        <span>1st</span>
        <span>2nd</span>
        <span>Daily total</span>
        <span>Total to date</span>
      </div>
      <div className="flex flex-col font-medium text-[rgba(0,0,0,0.87)] min-w-0">
        <span className="text-[14px] leading-[18px] flex items-center gap-1 whitespace-nowrap">
          {entry.firstShift || <span className="text-transparent">-</span>}
        </span>
        <span className={`text-[14px] leading-[18px] flex items-center gap-1 whitespace-nowrap ${entry.pendingApproval ? 'text-[#C68A19]' : ''}`}>
          {entry.hasEditIcon && <EditIcon />}
          {entry.secondShift || <span className="text-transparent">-</span>}
        </span>
        {entry.pendingApproval && (
          <span className="text-[12px] leading-[16px] text-[#C68A19] font-medium">Pending approval</span>
        )}
        <span className="text-[14px] leading-[18px]">{entry.dailyTotal ? <span className="font-medium">{entry.dailyTotal}</span> : <span className="text-transparent">-</span>}</span>
        <span className="text-[14px] leading-[18px] font-medium">{entry.totalToDate}</span>
      </div>
    </div>
  </div>
);

interface VoiceButtonBarInlineProps {
  onClose: () => void;
  onExpand: () => void;
  onMicToggle: () => void;
  isMicOff: boolean;
  isSpeaking: boolean;
  isListening: boolean;
}

const VoiceButtonBarInline = ({ onClose, onExpand, onMicToggle, isMicOff, isSpeaking, isListening }: VoiceButtonBarInlineProps): JSX.Element => {
  const showAnimation = (!isMicOff && isListening) || isSpeaking;
  const [isExpanding, setIsExpanding] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  const handleExpand = () => {
    if (isSpeaking || isExpanding) return;
    setIsExpanding(true);
    setTimeout(() => {
      onExpand();
    }, 1800);
  };

  return (
    <div className="relative" style={{ zIndex: isExpanding ? 40 : 'auto' }}>
      <div
        ref={barRef}
        className="flex items-center justify-center pl-[16px] pr-[8px] rounded-[100px] h-[56px] shadow-[0px_13px_36px_0px_rgba(0,0,0,0.11),0px_0px_23px_0px_rgba(0,0,0,0.08)]"
        style={{
          backgroundImage: "linear-gradient(90deg, rgba(245, 235, 220, 0.55) 0%, rgba(245, 235, 220, 0.55) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)",
          visibility: isExpanding ? 'hidden' : 'visible',
        }}
        data-testid="bar-voice-button"
      >
      <div className="flex gap-[4px] items-center shrink-0">
        <button
          onClick={onMicToggle}
          className="flex items-center shrink-0 cursor-pointer relative p-[10px]"
          data-testid="button-mic-toggle"
        >
          <div className="relative shrink-0 size-[20px]">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 12.5C10.8841 12.5 11.7319 12.1488 12.357 11.5237C12.9821 10.8986 13.3333 10.0507 13.3333 9.16667V4.16667C13.3333 3.28261 12.9821 2.43477 12.357 1.80964C11.7319 1.18452 10.8841 0.833333 10 0.833333C9.11594 0.833333 8.2681 1.18452 7.64298 1.80964C7.01786 2.43477 6.66667 3.28261 6.66667 4.16667V9.16667C6.66667 10.0507 7.01786 10.8986 7.64298 11.5237C8.2681 12.1488 9.11594 12.5 10 12.5ZM16.6667 9.16667C16.6667 8.94565 16.5789 8.73369 16.4226 8.57741C16.2663 8.42113 16.0543 8.33333 15.8333 8.33333C15.6123 8.33333 15.4004 8.42113 15.2441 8.57741C15.0878 8.73369 15 8.94565 15 9.16667C15 10.4927 14.4732 11.7645 13.5355 12.7022C12.5979 13.6399 11.3261 14.1667 10 14.1667C8.67392 14.1667 7.40215 13.6399 6.46447 12.7022C5.52678 11.7645 5 10.4927 5 9.16667C5 8.94565 4.9122 8.73369 4.75592 8.57741C4.59964 8.42113 4.38768 8.33333 4.16667 8.33333C3.94565 8.33333 3.73369 8.42113 3.57741 8.57741C3.42113 8.73369 3.33333 8.94565 3.33333 9.16667C3.3348 10.7894 3.9281 12.3559 5.002 13.5725C6.07589 14.789 7.55665 15.5722 9.16667 15.775V17.5H7.5C7.27899 17.5 7.06702 17.5878 6.91074 17.7441C6.75446 17.9004 6.66667 18.1123 6.66667 18.3333C6.66667 18.5543 6.75446 18.7663 6.91074 18.9226C7.06702 19.0789 7.27899 19.1667 7.5 19.1667H12.5C12.721 19.1667 12.933 19.0789 13.0893 18.9226C13.2455 18.7663 13.3333 18.5543 13.3333 18.3333C13.3333 18.1123 13.2455 17.9004 13.0893 17.7441C12.933 17.5878 12.721 17.5 12.5 17.5H10.8333V15.775C12.4433 15.5722 13.9241 14.789 14.998 13.5725C16.0719 12.3559 16.6652 10.7894 16.6667 9.16667Z" fill="black" fillOpacity="0.75"/>
            </svg>
            {isMicOff && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div style={{ transform: 'rotate(-45deg)', width: '24px', height: '2px', backgroundColor: 'rgba(0,0,0,0.75)', borderRadius: '1px' }} />
              </div>
            )}
          </div>
        </button>
        <button
          onClick={handleExpand}
          disabled={isSpeaking || isExpanding}
          className={`rounded-[50px] shrink-0 size-[40px] flex items-center justify-center transition-opacity ${isSpeaking || isExpanding ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:opacity-80'}`}
          style={{ backgroundImage: "linear-gradient(90deg, rgba(245, 235, 220, 0.75) 0%, rgba(245, 235, 220, 0.75) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)" }}
          data-testid="button-voice-expand-fullscreen"
        >
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M2.5 0C1.1686 0 0.0802825 1.04077 0.00424385 2.35311L0 2.5V5C0 5.46024 0.373096 5.83333 0.833333 5.83333C1.2607 5.83333 1.61292 5.51163 1.66106 5.09718L1.66667 5V2.845L4.41074 5.58926C4.73618 5.91469 5.26382 5.91469 5.58926 5.58926C5.88966 5.28885 5.91277 4.81616 5.65858 4.48925L5.58926 4.41074L2.84667 1.66667H5C5.46024 1.66667 5.83333 1.29357 5.83333 0.833333C5.83333 0.40597 5.51163 0.053744 5.09718 0.00560641L5 0H2.5ZM12.5 15C13.8314 15 14.9197 13.9592 14.9958 12.6469L15 12.5V10C15 9.53976 14.6269 9.16667 14.1667 9.16667C13.7393 9.16667 13.3871 9.48837 13.3389 9.90282L13.3333 10V12.155L10.5893 9.41074C10.2638 9.08531 9.73618 9.08531 9.41074 9.41074C9.11034 9.71115 9.08723 10.1838 9.34142 10.5107L9.41074 10.5893L12.1533 13.3333H10C9.53976 13.3333 9.16667 13.7064 9.16667 14.1667C9.16667 14.594 9.48837 14.9463 9.90282 14.9944L10 15H12.5ZM12.5 0C13.8314 0 14.9197 1.04077 14.9958 2.35311L15 2.5V5C15 5.46024 14.6269 5.83333 14.1667 5.83333C13.7393 5.83333 13.3871 5.51163 13.3389 5.09718L13.3333 5V2.845L10.5893 5.58926C10.2638 5.91469 9.73618 5.91469 9.41074 5.58926C9.11034 5.28885 9.08723 4.81616 9.34142 4.48925L9.41074 4.41074L12.1533 1.66667H10C9.53976 1.66667 9.16667 1.29357 9.16667 0.833333C9.16667 0.40597 9.48837 0.053744 9.90282 0.00560641L10 0H12.5ZM2.5 15C1.1686 15 0.0802825 13.9592 0.00424385 12.6469L0 12.5V10C0 9.53976 0.373096 9.16667 0.833333 9.16667C1.2607 9.16667 1.61292 9.48837 1.66106 9.90282L1.66667 10V12.155L4.41074 9.41074C4.73618 9.08531 5.26382 9.08531 5.58926 9.41074C5.88966 9.71115 5.91277 10.1838 5.65858 10.5107L5.58926 10.5893L2.84667 13.3333H5C5.46024 13.3333 5.83333 13.7064 5.83333 14.1667C5.83333 14.594 5.51163 14.9463 5.09718 14.9944L5 15H2.5Z" fill="black" fillOpacity="0.65"/>
          </svg>
        </button>
        <button
          onClick={onClose}
          className="flex h-[40px] items-center justify-center pl-[8px] pr-[12px] rounded-[100px] shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
          style={{ backgroundImage: "linear-gradient(154deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }}
          data-testid="button-voice-close"
        >
          <div className="flex gap-[4px] items-center justify-center">
            <div className="overflow-clip relative shrink-0 size-[32px]">
              <div className={`absolute h-[6px] left-[5.6px] rounded-[4px] top-[13px] w-[3.4px] bg-white/80 ${showAnimation ? 'animate-soundwave' : ''}`} style={showAnimation ? { animationDelay: '0ms' } : undefined} />
              <div className={`absolute h-[10px] left-[11.4px] rounded-[4px] top-[11px] w-[3.4px] bg-white/80 ${showAnimation ? 'animate-soundwave' : ''}`} style={showAnimation ? { animationDelay: '100ms' } : undefined} />
              <div className={`absolute h-[4px] left-[17.2px] rounded-[4px] top-[14px] w-[3.4px] bg-white/80 ${showAnimation ? 'animate-soundwave' : ''}`} style={showAnimation ? { animationDelay: '200ms' } : undefined} />
              <div className={`absolute h-[6px] left-[23px] rounded-[4px] top-[13px] w-[3.4px] bg-white/80 ${showAnimation ? 'animate-soundwave' : ''}`} style={showAnimation ? { animationDelay: '300ms' } : undefined} />
            </div>
            <span className="font-['DM_Sans',sans-serif] font-semibold text-[14px] leading-[16px] text-white tracking-[-0.35px]">
              End
            </span>
          </div>
        </button>
      </div>
      </div>
      {isExpanding && (
        <div className="fixed inset-0 z-[100] pointer-events-none" style={{ width: '375px', height: '812px', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', borderRadius: '48px', overflow: 'hidden' }}>
          <div
            className="absolute"
            style={{
              backgroundImage: "linear-gradient(90deg, rgba(245, 235, 220, 0.2) 0%, rgba(245, 235, 220, 0.2) 100%), linear-gradient(90deg, rgb(255, 255, 255) 0%, rgb(255, 255, 255) 100%)",
              animation: 'pill-expand 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards',
              borderRadius: '100px',
            }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[24px]"
            style={{
              height: '80px',
              animation: 'input-slide-up 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.8s forwards',
              transform: 'translateY(100%)',
              boxShadow: '0px -4px 20px rgba(0,0,0,0.06)',
            }}
          >
            <div
              className="flex items-center gap-3 px-4 h-full"
              style={{
                animation: 'content-fade-in 0.4s ease-out 1.3s forwards',
                opacity: 0,
              }}
            >
              <div className="flex items-center justify-center size-[32px] rounded-full bg-black/5">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M8 1V15M1 8H15" stroke="black" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="flex-1 flex items-center h-[44px] px-4 rounded-full bg-[#F5F5F5]">
                <span className="text-[14px] text-black/40 font-['DM_Sans',sans-serif]">Search or ask Bryte</span>
              </div>
              <div className="flex items-center justify-center size-[40px] rounded-full" style={{ backgroundImage: "linear-gradient(154deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }}>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10 12.5C10.8841 12.5 11.7319 12.1488 12.357 11.5237C12.9821 10.8986 13.3333 10.0507 13.3333 9.16667V4.16667C13.3333 3.28261 12.9821 2.43477 12.357 1.80964C11.7319 1.18452 10.8841 0.833333 10 0.833333C9.11594 0.833333 8.2681 1.18452 7.64298 1.80964C7.01786 2.43477 6.66667 3.28261 6.66667 4.16667V9.16667C6.66667 10.0507 7.01786 10.8986 7.64298 11.5237C8.2681 12.1488 9.11594 12.5 10 12.5Z" fill="white"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SuccessBanner = (): JSX.Element => (
  <div
    className="bg-[#EDF6F4] flex gap-3 items-center px-4 py-[10px] w-full"
    data-testid="banner-success"
  >
    <div className="bg-[#DEEDE9] flex items-center justify-center p-2 rounded-[20px] shrink-0">
      <Check className="size-[20px] text-[#1B7F66]" strokeWidth={2.5} />
    </div>
    <p className="text-[14px] leading-[20px] text-[rgba(0,0,0,0.95)]">
      Your correction request has been submitted successfully
    </p>
  </div>
);

export const Timecard = (): JSX.Element => {
  const [, setLocation] = useLocation();
  const urlParams = new URLSearchParams(window.location.search);
  const correctionSubmitted = urlParams.get('correctionSubmitted') === 'true';
  const fromChat = urlParams.get('fromChat') === 'true';
  const fromHistory = urlParams.get('fromHistory') === 'true';
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(fromHistory);
  const [isVoiceBarCollapsed, setIsVoiceBarCollapsed] = useState(fromHistory);
  const isStartingRef = useRef(false);
  const welcomeSpokenRef = useRef(false);
  const processingRef = useRef(true);
  const speechEndedAtRef = useRef(0);

  const {
    transcript,
    isListening,
    isFinal,
    startListening,
    stopListening,
    retryListening,
    resetTranscript,
    isSupported,
  } = useSpeechRecognition();

  const scriptStepRef = useRef(0);
  const conversationRef = useRef<{ role: string; content: string }[]>([]);

  const scriptedResponses = [
    "On March 5, you clocked in at 9:00 AM and clocked out at 12:00 PM. However, after your break, there is no recorded clock-in time before your scheduled 4:00 PM end time. The system shows dash 4:00 PM, which indicates a missing clock-in after lunch. You'll need to submit a correction request for your manager to approve. Would you like me to help you with that?",
    "I'll take you to Bryte so I can better assist you with submitting the request. One moment.",
  ];

  const scriptedResponsesForChat = [
    "On March 5, you clocked in at 9:00 AM and clocked out at 12:00 PM. However, after your break, there is no recorded clock-in time before your scheduled 4:00 PM end time. The system shows \u201C\u2013 4:00 PM,\u201D which indicates a missing clock-in after lunch. You\u2019ll need to submit a correction request for your manager to approve. Would you like me to help you with that?",
    "I\u2019ll take you to Bryte so I can better assist you with submitting the request. One moment.",
  ];

  const saveConversationAndNavigate = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speechEndedAtRef.current = Date.now();
    const step = scriptStepRef.current;
    sessionStorage.setItem('bryteTimecardMessages', JSON.stringify(conversationRef.current));
    sessionStorage.setItem('bryteTimecardStep', String(step));
    const audio = new Audio('/sounds/transition.mp3');
    audio.play().catch(() => {});
    setLocation('/chat?mode=voice&fromTimecard=true');
  }, [setLocation]);

  const handleUserResponse = useCallback((message: string) => {
    if (processingRef.current) return;
    processingRef.current = true;
    stopListening();
    resetTranscript();
    conversationRef.current = [...conversationRef.current, { role: 'user', content: message }];
    const step = scriptStepRef.current;
    if (step < scriptedResponses.length) {
      const response = scriptedResponses[step];
      const chatResponse = scriptedResponsesForChat[step];
      scriptStepRef.current = step + 1;
      conversationRef.current = [...conversationRef.current, { role: 'assistant', content: chatResponse }];
      setIsSpeaking(true);
      speak(response, () => {
        speechEndedAtRef.current = Date.now();
        setIsSpeaking(false);
        processingRef.current = false;
        if (step === 1) {
          setTimeout(() => {
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            sessionStorage.setItem('bryteTimecardMessages', JSON.stringify(conversationRef.current));
            sessionStorage.setItem('bryteTimecardStep', '0');
            const audio = new Audio('/sounds/transition.mp3');
            audio.play().catch(() => {});
            setLocation('/chat?mode=voice&fromTimecard=true&autoTransition=true');
          }, 1500);
        }
      });
    } else {
      processingRef.current = false;
    }
  }, [setLocation, stopListening, resetTranscript]);

  useEffect(() => {
    if (fromChat) {
      welcomeSpokenRef.current = true;
      const savedMessages = sessionStorage.getItem('bryteChatMessages');
      if (savedMessages) {
        try {
          const msgs = JSON.parse(savedMessages) as { role: string; content: string }[];
          conversationRef.current = msgs;
          const lastAssistantMsg = [...msgs].reverse().find(m => m.role === 'assistant');
          if (lastAssistantMsg) {
            const timer = setTimeout(() => {
              setIsSpeaking(true);
              speak(lastAssistantMsg.content.replace(/[\u{1F44D}\u{2600}\u{FE0F}\u{1F4CB}]/gu, '').replace(/\s{2,}/g, ' ').trim(), () => {
                speechEndedAtRef.current = Date.now();
                setIsSpeaking(false);
                processingRef.current = false;
              });
            }, 500);
            return () => clearTimeout(timer);
          } else {
            processingRef.current = false;
          }
        } catch {
          processingRef.current = false;
        }
      } else {
        processingRef.current = false;
      }
    } else if (!welcomeSpokenRef.current && !correctionSubmitted) {
      welcomeSpokenRef.current = true;
      conversationRef.current = [{ role: 'assistant', content: "Hi Nina, here is your timecard. I noticed there's an issue with it. Would you like me to review it?" }];
      const timer = setTimeout(() => {
        setIsSpeaking(true);
        speak("Hi Nina, here is your timecard. I noticed there's an issue with it. Would you like me to review it?", () => {
          speechEndedAtRef.current = Date.now();
          setIsSpeaking(false);
          processingRef.current = false;
        });
      }, 500);
      return () => clearTimeout(timer);
    } else if (correctionSubmitted) {
      welcomeSpokenRef.current = true;
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (fromHistory) {
        processingRef.current = false;
      } else {
        const timer = setTimeout(() => {
          setIsSpeaking(true);
          speak("Your correction request has been submitted successfully. Please let me know if there's anything else I can help with.", () => {
            speechEndedAtRef.current = Date.now();
            setIsSpeaking(false);
            processingRef.current = false;
          });
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const listenDelayRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isSupported || isMuted) return;
    const canListen = !isSpeaking && !processingRef.current && !isMuted;
    if (canListen && !isListening && !isStartingRef.current) {
      if (listenDelayRef.current) clearTimeout(listenDelayRef.current);
      const delay = 400;
      listenDelayRef.current = setTimeout(() => {
        if (!isStartingRef.current && !processingRef.current && !isMuted) {
          isStartingRef.current = true;
          startListening();
          setTimeout(() => { isStartingRef.current = false; }, 500);
        }
      }, delay);
    } else if (!canListen && isListening) {
      if (listenDelayRef.current) clearTimeout(listenDelayRef.current);
      stopListening();
    }
    return () => {
      if (listenDelayRef.current) clearTimeout(listenDelayRef.current);
    };
  }, [isSpeaking, isListening, isSupported, isMuted, startListening, stopListening]);

  useEffect(() => {
    if (isFinal && transcript && !processingRef.current && !isSpeaking) {
      const msg = transcript;
      resetTranscript();
      stopListening();
      handleUserResponse(msg);
    }
  }, [isFinal, transcript, handleUserResponse, stopListening, resetTranscript, isSpeaking]);

  const handleMicToggle = () => {
    if (isSpeaking) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      speechEndedAtRef.current = Date.now();
      setIsSpeaking(false);
    }
    setIsMuted(prev => !prev);
    if (!isMuted && isListening) {
      stopListening();
    }
  };

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="relative w-[375px] h-[812px] bg-white overflow-hidden rounded-[48px]">
        <div className="flex flex-col h-full overflow-hidden pt-[50px]">
          <ChatStatusBar />

          <div className="flex items-center justify-between h-[56px] px-4 shrink-0">
            <button
              onClick={() => {
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                setLocation(correctionSubmitted ? '/chat' : '/chat?mode=voice');
              }}
              className="flex items-center justify-center size-[40px] cursor-pointer hover:bg-black/5 rounded-full transition-colors shrink-0"
              data-testid="button-back"
            >
              <ArrowLeft className="size-[24px] text-[rgba(0,0,0,0.87)]" />
            </button>

            {isVoiceBarCollapsed ? (
              <button
                onClick={() => {
                  setIsVoiceBarCollapsed(false);
                  setIsMuted(false);
                }}
                className="flex items-center justify-center pl-[8px] pr-[12px] rounded-[100px] h-[40px] cursor-pointer hover:opacity-90 transition-opacity shrink-0"
                style={{ backgroundImage: "linear-gradient(158deg, rgb(148, 37, 156) 0%, rgb(91, 25, 135) 74%)" }}
                data-testid="button-voice-expand"
              >
                <div className="flex gap-[4px] items-center justify-center">
                  <div className="overflow-clip relative shrink-0 size-[32px]">
                    <div className="absolute h-[6px] left-[5.6px] rounded-[4px] top-[13px] w-[3.4px] bg-white/80" />
                    <div className="absolute h-[10px] left-[11.4px] rounded-[4px] top-[11px] w-[3.4px] bg-white/80" />
                    <div className="absolute h-[4px] left-[17.2px] rounded-[4px] top-[14px] w-[3.4px] bg-white/80" />
                    <div className="absolute h-[6px] left-[23px] rounded-[4px] top-[13px] w-[3.4px] bg-white/80" />
                  </div>
                  <span className="font-normal text-[16px] leading-[24px] tracking-[0.15px] text-white/70">
                    Voice
                  </span>
                </div>
              </button>
            ) : (
              <VoiceButtonBarInline
                onClose={() => {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  if (isListening) stopListening();
                  setIsSpeaking(false);
                  setIsMuted(true);
                  setIsVoiceBarCollapsed(true);
                }}
                onExpand={() => {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  if (isListening) stopListening();
                  setIsSpeaking(false);
                  if (correctionSubmitted) {
                    setLocation('/chat?restoreHistory=true');
                  } else {
                    saveConversationAndNavigate();
                  }
                }}
                onMicToggle={handleMicToggle}
                isMicOff={isMuted}
                isSpeaking={isSpeaking}
                isListening={isListening}
              />
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-4">
            <div className="flex flex-col gap-4">
              <h1 className="font-semibold text-[20px] leading-[24px] text-black" data-testid="text-page-title">
                Timecard
              </h1>

              <div className="flex items-center justify-between">
                <button className="flex items-center gap-1 cursor-pointer" data-testid="button-pay-period">
                  <Calendar className="size-[20px] text-[rgba(0,0,0,0.6)]" />
                  <span className="text-[14px] leading-[16px] text-[rgba(0,0,0,0.95)]">
                    Current pay period
                  </span>
                  <ChevronDown className="size-[16px] text-[rgba(0,0,0,0.5)]" />
                </button>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-[4px]">
                    <div className="size-[8px] rounded-full bg-[rgba(0,0,0,0.6)]" />
                    <div className="size-[8px] rounded-full bg-[rgba(0,0,0,0.2)]" />
                    <div className="size-[8px] rounded-full bg-[rgba(0,0,0,0.2)]" />
                  </div>
                  <button className="flex items-center justify-center cursor-pointer" data-testid="button-info">
                    <Info className="size-[20px] text-[rgba(0,0,0,0.6)]" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {correctionSubmitted && (
                <div className="mx-[-16px]">
                  <SuccessBanner />
                </div>
              )}

              <div className="flex items-center justify-between">
                <button
                  className="flex items-center justify-center h-[44px] px-8 rounded-[100px] border border-[rgba(0,0,0,0.27)] bg-white cursor-pointer hover:bg-gray-50 transition-colors flex-1 mr-4"
                  data-testid="button-approve"
                >
                  <span className="font-medium text-[14px] leading-[20px] text-[rgba(0,0,0,0.87)]">
                    Approve
                  </span>
                </button>
                <div className="flex items-center gap-3">
                  {!correctionSubmitted && (
                    <div className="flex items-center gap-1">
                      <AlertTriangle className="size-[20px] text-[#D32F2F]" fill="#FFEBEE" strokeWidth={1.5} />
                      <span className="text-[14px] leading-[20px] text-[rgba(0,0,0,0.87)]">
                        1 Issue
                      </span>
                    </div>
                  )}
                  <button className="flex items-center justify-center cursor-pointer" data-testid="button-more-options">
                    <MoreVertical className="size-[20px] text-[rgba(0,0,0,0.6)]" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2 pb-4">
                {(correctionSubmitted ? correctedTimecardData : timecardData).map((entry, i) => (
                  <TimecardEntryCard key={i} entry={entry} index={i} />
                ))}
              </div>
            </div>
          </div>

          <BottomNavigationSection hidePrompt />
        </div>
      </div>
    </div>
  );
};

export default Timecard;
