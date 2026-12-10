import { useRef, useState } from 'react';
import { translate } from '../features/i18n/translations.js';
import { createSpeechRecognition } from '../services/speechService.js';

export function useSpeechRecognition({ language = 'vi', onResult } = {}) {
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState('');

  function t(key, params) {
    return translate(language, key, params);
  }

  function start() {
    const recognition = createSpeechRecognition();
    if (!recognition) {
      setSpeechError(t('speech.unsupported'));
      return;
    }

    recognitionRef.current = recognition;
    setSpeechError('');

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = (event) => {
      const message =
        event.error === 'not-allowed'
          ? t('speech.denied')
          : t('speech.failed', { error: event.error });
      setSpeechError(message);
      setListening(false);
    };
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim();
      if (transcript) {
        onResult?.(transcript);
      }
    };

    recognition.start();
  }

  function stop() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  function toggle() {
    if (listening) {
      stop();
    } else {
      start();
    }
  }

  return { listening, speechError, start, stop, toggle };
}
