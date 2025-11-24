import React, { useState, useRef, useEffect } from 'react';
import { ICONS } from '../constants';

interface Props {
  onTextReceived: (text: string) => void;
}

export const VoiceInput: React.FC<Props> = ({ onTextReceived }) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Tu navegador no soporta reconocimiento de voz nativo. Por favor, usa el teclado.");
      return;
    }

    // Reuse instance if it exists, otherwise create new
    if (!recognitionRef.current) {
      const rec = new SpeechRecognition();
      rec.lang = 'es-ES';
      rec.continuous = false;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => setIsListening(true);
      
      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        console.log("🗣️ Voz detectada:", text);
        onTextReceived(text);
        setIsListening(false);
      };

      rec.onerror = (event: any) => {
        // 'aborted' is benign (user stopped it or component unmounted)
        if (event.error !== 'aborted') {
            console.error("❌ Error voz:", event.error);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }

    try {
        recognitionRef.current.start();
    } catch (e) {
        console.warn("Speech recognition already started");
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      // We don't nullify the ref here, so we can reuse the object if needed,
      // but usually the browser might invalidate it after session end.
      // For safety, let's keep it simple.
    }
  };

  const handleClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`relative w-12 h-12 flex items-center justify-center rounded-full transition-all shadow-md ${
        isListening 
          ? 'bg-red-500 text-white animate-pulse' 
          : 'bg-indigo-600 text-white hover:bg-indigo-700'
      }`}
      title="Grabar comando de voz"
    >
      <span dangerouslySetInnerHTML={{ __html: ICONS.MIC }} className="w-6 h-6" />
    </button>
  );
};