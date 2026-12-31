import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
  length: number;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

export type VoiceErrorType = 'unsupported' | 'denied' | 'error' | null;

export function useSpeechToText(
  speechLang: string,
  onError?: (err: Exclude<VoiceErrorType, null>) => void
) {
  const [isListening, setIsListening] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    Boolean((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    setIsListening(false);
    setActiveKey(null);
  }, []);

  const start = useCallback(
    (key: string, onFinalText: (text: string) => void) => {
      if (!isSupported) {
        onError?.('unsupported');
        return;
      }

      // Toggle off if already listening on same field
      if (isListening && activeKey === key) {
        stop();
        return;
      }

      // Stop any previous session
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }

      const SpeechCtor =
        (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition;
      if (!SpeechCtor) {
        onError?.('unsupported');
        return;
      }

      const recognition = new SpeechCtor();
      recognition.lang = speechLang;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setActiveKey(key);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (result.isFinal && result[0]?.transcript) {
            finalTranscript += result[0].transcript;
          }
        }
        const cleaned = finalTranscript.trim();
        if (cleaned) {
          onFinalText(cleaned);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          onError?.('denied');
        } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
          onError?.('error');
        }
        setIsListening(false);
        setActiveKey(null);
      };

      recognition.onend = () => {
        setIsListening(false);
        setActiveKey(null);
      };

      recognitionRef.current = recognition;

      try {
        recognition.start();
      } catch {
        onError?.('error');
        setIsListening(false);
        setActiveKey(null);
      }
    },
    [activeKey, isListening, isSupported, onError, speechLang, stop]
  );

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    activeKey,
    start,
    stop,
  };
}
