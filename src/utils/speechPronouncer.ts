// English vocabulary pronunciation helper with guaranteed single-shot speech-end callbacks
// so background agreeable music pauses cleanly on speech start and resumes reliably when done.

export interface SpeakCallbacks {
  onStart: () => void;
  onEnd: () => void;
}

let activeCancel: (() => void) | null = null;

function pickPreferredEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  return (
    voices.find((v) => v.lang === 'en-US' && v.localService) ??
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en-')) ??
    null
  );
}

export function stopActivePronunciation(): void {
  if (activeCancel) {
    activeCancel();
    activeCancel = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser speech cancellation failures
    }
  }
}

export function speakEnglishWithDucking(
  rawText: string,
  callbacks: SpeakCallbacks
): () => void {
  const text = rawText.trim();
  if (!text) return () => {};

  if (activeCancel) {
    activeCancel();
    activeCancel = null;
  }

  let settled = false;
  let safetyTimer: number | null = null;

  const finish = () => {
    if (settled) return;
    settled = true;
    if (safetyTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    if (activeCancel === cancel) {
      activeCancel = null;
    }
    callbacks.onEnd();
  };

  const cancel = () => {
    if (settled) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    finish();
  };

  activeCancel = cancel;
  callbacks.onStart();

  const hasSpeechApi =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  if (!hasSpeechApi) {
    safetyTimer =
      typeof window !== 'undefined'
        ? window.setTimeout(finish, 900)
        : null;
    return cancel;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = text.includes(' ') ? 0.94 : 0.88;
    utterance.pitch = 1.0;

    const voice = pickPreferredEnglishVoice();
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = finish;
    utterance.onerror = finish;

    // Fallback timeout guarantees background music always resumes even if an OS/headless engine omits onend
    const hasVoices = window.speechSynthesis.getVoices().length > 0;
    const estimatedMs = hasVoices
      ? Math.min(7500, Math.max(1600, text.length * 110))
      : Math.min(3000, Math.max(1100, text.length * 65));

    safetyTimer = window.setTimeout(finish, estimatedMs);
    window.speechSynthesis.speak(utterance);
  } catch {
    safetyTimer = window.setTimeout(finish, 900);
  }

  return cancel;
}
