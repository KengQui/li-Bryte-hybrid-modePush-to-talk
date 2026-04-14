import { useState, useEffect, useCallback, useRef } from "react";

interface SpeechRecognitionResult {
  transcript: string;
  isListening: boolean;
  isFinal: boolean;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  retryListening: () => void;
  resetTranscript: () => void;
  isSupported: boolean;
}

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResultItem;
  [index: number]: SpeechRecognitionResultItem;
}

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent {
  error: string;
  message: string;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export function useSpeechRecognition(): SpeechRecognitionResult {
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isFinal, setIsFinal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const hasErrorRef = useRef(false);
  const finalTranscriptRef = useRef("");
  const intentionalStopRef = useRef(false);
  const startCooldownRef = useRef(false);
  const isSupported = typeof window !== "undefined" && 
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  useEffect(() => {
    if (!isSupported) return;

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
      hasErrorRef.current = false;
      intentionalStopRef.current = false;
    };

    recognition.onend = () => {
      if (!intentionalStopRef.current && !hasErrorRef.current) {
        try {
          recognition.start();
          return;
        } catch {
        }
      }
      setIsListening(false);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === 'no-speech') {
        return;
      }
      if (event.error === 'aborted') {
        setIsListening(false);
        return;
      }
      setError(event.error);
      setIsListening(false);
      hasErrorRef.current = true;
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[event.resultIndex];
      const transcriptText = result[0].transcript;
      
      if (result.isFinal) {
        setTranscript(transcriptText);
        setIsFinal(true);
      } else {
        setTranscript(transcriptText);
        setIsFinal(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        intentionalStopRef.current = true;
        recognitionRef.current.abort();
      }
    };
  }, [isSupported]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening && !hasErrorRef.current && !startCooldownRef.current) {
      startCooldownRef.current = true;
      setTimeout(() => { startCooldownRef.current = false; }, 300);
      finalTranscriptRef.current = "";
      setTranscript("");
      setIsFinal(false);
      setError(null);
      intentionalStopRef.current = false;
      try {
        recognitionRef.current.start();
      } catch (err) {
        startCooldownRef.current = false;
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      intentionalStopRef.current = true;
      recognitionRef.current.stop();
    }
  }, [isListening]);

  const retryListening = useCallback(() => {
    hasErrorRef.current = false;
    setError(null);
    startListening();
  }, [startListening]);

  const resetTranscript = useCallback(() => {
    setTranscript("");
    setIsFinal(false);
    finalTranscriptRef.current = "";
  }, []);

  return {
    transcript,
    isListening,
    isFinal,
    error,
    startListening,
    stopListening,
    retryListening,
    resetTranscript,
    isSupported,
  };
}
