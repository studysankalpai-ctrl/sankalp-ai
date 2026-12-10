/**
 * SANKALP AI Expressive Speech Engine
 * 1. Primary Engine: Microsoft Edge Neural Indian Voices via /api/ai/tts (0 Groq tokens, free)
 *    - Indian English & Romanized Hinglish: en-IN-NeerjaNeural (Female) / en-IN-PrabhatNeural (Male)
 *    - Hindi (Devanagari): hi-IN-SwaraNeural (Female) / hi-IN-MadhurNeural (Male)
 * 2. Automatic Seamless Fallback: Device Web Speech API (window.speechSynthesis)
 * - Includes synchronous iOS Safari / Android Chrome Audio-Element & AudioContext unlocking
 */

import { API_BASE } from './constants';

const VOICE_GENDER_STORAGE_KEY = 'sankalp_ai_voice_gender';
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let activeUtteranceQueue = [];
let currentChunkIndex = 0;
let isSpeakingActive = false;
let isPausedState = false;
let activeMessageId = null;
let currentRate = 1.0;
let onStateChangeCallback = null;
let cachedVoices = [];

// Neural HTMLAudioElement playback state
let sharedAudioEl = null;
let activeObjectUrl = null;
let activeAbortController = null;
let activePlaybackMode = 'none'; // 'neural' | 'browser' | 'none'
let neuralChunks = [];
let neuralChunkIdx = 0;
let currentPlaybackMeta = {
  lang: 'en-IN',
  gender: 'female',
  onFinish: null,
};

function getSharedAudioElement() {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.preload = 'auto';
  }
  return sharedAudioEl;
}

export function getStoredVoiceGender() {
  if (typeof window === 'undefined') return 'female';
  try {
    const val = localStorage.getItem(VOICE_GENDER_STORAGE_KEY);
    return val === 'male' ? 'male' : 'female';
  } catch {
    return 'female';
  }
}

export function setStoredVoiceGender(gender = 'female') {
  const safe = gender === 'male' ? 'male' : 'female';
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(VOICE_GENDER_STORAGE_KEY, safe);
    } catch {}
  }
  return safe;
}

// Pre-load and cache browser fallback voices
function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    cachedVoices = window.speechSynthesis.getVoices() || [];
  } catch (_) {}
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

/**
 * Mobile Audio Unlocker for iOS Safari and Android Chrome
 * Must be called inside a synchronous user interaction (tap / click event)
 */
export function unlockMobileAudio() {
  if (typeof window === 'undefined') return;
  try {
    // 1. Prime persistent HTMLAudioElement synchronously inside user gesture for async Neural MP3 playback
    const audioEl = getSharedAudioElement();
    if (audioEl && (!audioEl.src || audioEl.paused)) {
      audioEl.volume = 0.01;
      audioEl.src = SILENT_WAV_DATA_URI;
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise
          .then(() => {
            audioEl.pause();
            audioEl.volume = 1.0;
          })
          .catch(() => {
            audioEl.volume = 1.0;
          });
      }
    }

    // 2. Unlock Web Speech API fallback
    if (window.speechSynthesis) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      const silent = new SpeechSynthesisUtterance(' ');
      silent.volume = 0.01;
      silent.rate = 10;
      window.speechSynthesis.speak(silent);
    }

    // 3. Prime Web Audio Context if supported
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      if (!window._sankalpAudioCtx) {
        window._sankalpAudioCtx = new AudioCtx();
      }
      if (window._sankalpAudioCtx.state === 'suspended') {
        window._sankalpAudioCtx.resume();
      }
    }
  } catch (e) {
    console.warn('[Mobile Audio Unlock]:', e);
  }
}

export function registerSpeechListener(callback) {
  onStateChangeCallback = callback;
}

export function unregisterSpeechListener() {
  onStateChangeCallback = null;
}

function notifyStateChange() {
  if (typeof onStateChangeCallback === 'function') {
    onStateChangeCallback({
      isPlaying: isSpeakingActive && !isPausedState,
      isPaused: isPausedState,
      activeMessageId,
      rate: currentRate,
      mode: activePlaybackMode,
    });
  }
}

/**
 * Clean markdown and technical syntax so the voice reads like an expressive human
 */
export function cleanTextForSpeech(markdown) {
  if (!markdown || typeof markdown !== 'string') return '';
  let text = markdown;

  text = text.replace(/```[a-z]*\n([\s\S]*?)```/gi, (_, code) => {
    const lines = code.trim().split('\n');
    if (lines.length <= 2) {
      return ` Here is a code example: ${code.replace(/[{}();<>=]/g, ' ')}. `;
    }
    return ' Refer to the complete code implementation shown on your screen. ';
  });

  text = text.replace(/`([^`]+)`/g, '$1');
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, ' Formula. ');
  text = text.replace(/\\boxed\{([^}]+)\}/g, '$1');
  text = text.replace(/\$([^$]+)\$/g, '$1');
  text = text.replace(/^#{1,6}\s+(.+)$/gm, '$1. ');
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
  text = text.replace(/\*([^*]+)\*/g, '$1');
  text = text.replace(/__([^_]+)__/g, '$1');
  text = text.replace(/_([^_]+)_/g, '$1');
  text = text.replace(/\|[ \t]*\|/g, '');
  text = text.replace(/\|[-:]+\|/g, '');
  text = text.replace(/\|/g, ', ');
  text = text.replace(/^[-*•]\s+/gm, '');
  text = text.replace(/^\d+\.\s+/gm, '');
  text = text.replace(/^>+\s*/gm, '');
  text = text.replace(/^-{3,}$/gm, '');

  // Natural speech normalization (brackets, long/short pairs, abbreviations, slashes)
  text = text.replace(/\[[^\]]*\]/g, ' ');
  text = text.replace(
    /\(\s*(optional|required|brief|in brief|short|in hindi|in english|in hinglish|max\s*\d+\s*marks?|fresher|experienced|follow[- ]?up|cross[- ]?question|hint|example)\s*\)/gi,
    ' '
  );
  text = text.replace(/([A-Za-z][A-Za-z\s&-]{4,}?)\s*\(\s*[A-Z0-9&+/-]{2,12}\s*\)/g, '$1');
  text = text.replace(/\b([A-Z]{2,10})\s*\(\s*[A-Za-z][A-Za-z\s,'-]{4,}\s*\)/g, '$1');
  text = text.replace(/\(\s*[a-zA-Z0-9]{1,2}\s*\)/g, ' ');
  text = text.replace(/\s*\(\s*([^()]{2,80})\s*\)/g, (_, inner) => `, ${inner.trim()}, `);
  text = text.replace(/[()[\]"“”]/g, ' ');
  text = text.replace(/\bC\s*\/\s*C\+\+/gi, 'C or C plus plus');
  text = text.replace(/\bC\+\+/g, 'C plus plus');
  text = text.replace(/\bC#/g, 'C sharp');
  text = text.replace(/\be\.g\.?,?/gi, 'for example,');
  text = text.replace(/\bi\.e\.?,?/gi, 'meaning,');
  text = text.replace(/\betc\.?/gi, 'and so on');
  text = text.replace(/\bw\.r\.t\.?/gi, 'regarding');
  text = text.replace(/\bvs\.?/gi, 'versus');
  text = text.replace(/\band\s*\/\s*or\b/gi, 'or');
  text = text.replace(/\bUI\s*\/\s*UX\b/gi, 'UI and UX');
  text = text.replace(/\b([A-Za-z]{2,})\s*\/\s*([A-Za-z]{2,})\b/g, '$1 or $2');
  text = text.replace(/\b([A-Za-z]{2,})\s*\/\s*([A-Za-z]{2,})\b/g, '$1 or $2');
  text = text.replace(/\s*[—–]\s*/g, ', ');
  text = text.replace(/\s*--\s*/g, ', ');
  text = text.replace(/\s*;\s*/g, ', ');
  text = text.replace(/\s+,/g, ',');
  text = text.replace(/,\s*,+/g, ',');
  text = text.replace(/,\s*([.!?])/g, '$1');

  text = text.replace(/\n+/g, ' ');
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

/**
 * Pick best device fallback voice when browser speech synthesis is used
 */
export function getBestNaturalVoice(preferredLang = 'en-IN') {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const wantHindi = preferredLang === 'hi' || preferredLang === 'hi-IN' || preferredLang === 'hindi';

  if (wantHindi) {
    const hindiNatural = voices.find(
      (v) =>
        (v.lang === 'hi-IN' || v.lang === 'hi_IN' || v.lang.startsWith('hi')) &&
        /(natural|neural|online|enhanced|google|siri|swara|madhur)/i.test(v.name)
    );
    if (hindiNatural) return hindiNatural;

    const anyHindi = voices.find((v) => v.lang === 'hi-IN' || v.lang === 'hi_IN' || v.lang.startsWith('hi'));
    if (anyHindi) return anyHindi;

    const indianVoice = voices.find((v) => v.lang === 'en-IN' || v.lang === 'en_IN');
    if (indianVoice) return indianVoice;
  }

  const indianNatural = voices.find(
    (v) =>
      (v.lang === 'en-IN' || v.lang === 'en_IN') &&
      /(natural|neural|online|enhanced|siri)/i.test(v.name)
  );
  if (indianNatural) return indianNatural;

  const indianEng = voices.find((v) => v.lang === 'en-IN' || v.lang === 'en_IN');
  if (indianEng) return indianEng;

  const englishNatural = voices.find(
    (v) =>
      /(natural|neural|enhanced|google|siri|premium)/i.test(v.name) &&
      v.lang.startsWith('en')
  );
  if (englishNatural) return englishNatural;

  const defaultEnglish = voices.find((v) => v.lang.startsWith('en'));
  if (defaultEnglish) return defaultEnglish;

  return voices[0] || null;
}

function splitIntoChunks(text, maxLen = 180) {
  if (!text) return [];
  const rawParts = text.match(/[^.!?।]+[.!?।]+(\s+|$)|[^.!?।]+$/g) || [text];
  const chunks = [];
  let current = '';

  for (const part of rawParts) {
    if ((current + ' ' + part).length > maxLen && current.length > 0) {
      chunks.push(current.trim());
      current = part;
    } else {
      current = (current + ' ' + part).trim();
    }
  }
  if (current.length > 0) chunks.push(current.trim());
  return chunks;
}

function revokeActiveUrl() {
  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {}
    activeObjectUrl = null;
  }
}

/**
 * Fallback Web Speech API playback
 */
function playBrowserSpeechSynthesis({ cleaned, lang, onFinish }) {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    stopSpeech();
    if (typeof onFinish === 'function') onFinish();
    return false;
  }

  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }

  const chunks = splitIntoChunks(cleaned, 180);
  if (chunks.length === 0) {
    stopSpeech();
    if (typeof onFinish === 'function') onFinish();
    return false;
  }

  activePlaybackMode = 'browser';
  activeUtteranceQueue = chunks;
  currentChunkIndex = 0;

  function speakNextChunk() {
    if (!isSpeakingActive || currentChunkIndex >= activeUtteranceQueue.length) {
      const cb = onFinish;
      stopSpeech();
      if (typeof cb === 'function') cb();
      return;
    }

    const chunkText = activeUtteranceQueue[currentChunkIndex];
    const utterance = new SpeechSynthesisUtterance(chunkText);
    window._sankalpActiveUtterance = utterance;

    const wantHindi = lang === 'hi' || lang === 'hi-IN' || lang === 'hindi';
    const voice = getBestNaturalVoice(wantHindi ? 'hi-IN' : 'en-IN');
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else if (wantHindi) {
      utterance.lang = 'hi-IN';
    } else {
      const deviceLang =
        typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en-US';
      utterance.lang = deviceLang.startsWith('en') ? deviceLang : 'en-US';
    }

    utterance.rate = currentRate;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onend = () => {
      window._sankalpActiveUtterance = null;
      currentChunkIndex++;
      if (isSpeakingActive) {
        speakNextChunk();
      }
    };

    utterance.onerror = (e) => {
      window._sankalpActiveUtterance = null;
      if (e.error === 'canceled' || e.error === 'interrupted') return;
      currentChunkIndex++;
      if (isSpeakingActive) speakNextChunk();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('[SpeechSynthesis speak error]:', err);
    }
    notifyStateChange();
  }

  setTimeout(() => {
    if (isSpeakingActive && activePlaybackMode === 'browser') speakNextChunk();
  }, 35);

  return true;
}

/**
 * Primary Microsoft Edge Neural TTS playback (zero Groq tokens)
 */
async function playNextNeuralChunk(myMessageId) {
  if (!isSpeakingActive || activeMessageId !== myMessageId) return;

  if (neuralChunkIdx >= neuralChunks.length) {
    const finishCb = currentPlaybackMeta.onFinish;
    stopSpeech();
    if (typeof finishCb === 'function') finishCb();
    return;
  }

  const chunkText = neuralChunks[neuralChunkIdx];
  const { lang, gender, onFinish } = currentPlaybackMeta;

  try {
    if (activeAbortController) activeAbortController.abort();
    const controller = new AbortController();
    activeAbortController = controller;
    const timeoutId = setTimeout(() => controller.abort(), 8500);

    const response = await fetch(`${API_BASE}/ai/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        text: chunkText,
        lang,
        gender,
        rate: currentRate,
      }),
    });
    clearTimeout(timeoutId);

    if (!isSpeakingActive || activeMessageId !== myMessageId) return;

    if (!response.ok) {
      throw new Error(`Neural TTS returned ${response.status}`);
    }

    const audioBlob = await response.blob();
    if (!audioBlob || audioBlob.size < 100) {
      throw new Error('Empty neural TTS audio blob');
    }

    if (!isSpeakingActive || activeMessageId !== myMessageId) return;

    const audioEl = getSharedAudioElement();
    if (!audioEl) throw new Error('Audio element unsupported');

    revokeActiveUrl();
    const blobUrl = URL.createObjectURL(audioBlob);
    activeObjectUrl = blobUrl;

    audioEl.onended = () => {
      if (!isSpeakingActive || activeMessageId !== myMessageId) return;
      neuralChunkIdx++;
      playNextNeuralChunk(myMessageId);
    };

    audioEl.onerror = () => {
      if (!isSpeakingActive || activeMessageId !== myMessageId) return;
      const remainingText = neuralChunks.slice(neuralChunkIdx).join(' ');
      playBrowserSpeechSynthesis({ cleaned: remainingText, lang, onFinish });
    };

    audioEl.volume = 1.0;
    audioEl.src = blobUrl;
    audioEl.playbackRate = currentRate;
    activePlaybackMode = 'neural';
    notifyStateChange();

    await audioEl.play();
  } catch (err) {
    if (!isSpeakingActive || activeMessageId !== myMessageId) return;
    if (err?.name === 'AbortError' && !isSpeakingActive) return;

    // Graceful automatic fallback to browser SpeechSynthesis for unspoken text
    const remainingText = neuralChunks.slice(neuralChunkIdx).join(' ');
    playBrowserSpeechSynthesis({ cleaned: remainingText, lang, onFinish });
  }
}

/**
 * Play Speech for a given message
 * Uses Microsoft Edge Neural Voices first, automatically falling back to browser voice if needed.
 */
export function playSpeech({
  messageId,
  content,
  lang = 'en-IN',
  rate = currentRate,
  gender = getStoredVoiceGender(),
  useNeural = true,
  onFinish,
}) {
  if (typeof window === 'undefined') {
    return false;
  }

  // Resume if currently paused on the same message
  if (activeMessageId === messageId && isPausedState) {
    resumeSpeech();
    return true;
  }

  stopSpeech();

  const cleaned = cleanTextForSpeech(content);
  if (!cleaned) return false;

  const resolvedId = messageId || `speech_${Date.now()}`;
  isSpeakingActive = true;
  isPausedState = false;
  activeMessageId = resolvedId;
  currentRate = rate;
  currentPlaybackMeta = { lang, gender, onFinish };

  if (!useNeural) {
    return playBrowserSpeechSynthesis({ cleaned, lang, onFinish });
  }

  // Keep each neural turn smooth & continuous (split only for very long text > 900 chars)
  neuralChunks = splitIntoChunks(cleaned, 900);
  neuralChunkIdx = 0;
  activePlaybackMode = 'neural';
  notifyStateChange();

  playNextNeuralChunk(resolvedId);
  return true;
}

/**
 * Pause Speech
 */
export function pauseSpeech() {
  if (!isSpeakingActive || isPausedState) return;
  if (activePlaybackMode === 'neural') {
    const audioEl = getSharedAudioElement();
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
      isPausedState = true;
      notifyStateChange();
    }
    return;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.pause();
    isPausedState = true;
    notifyStateChange();
  }
}

/**
 * Resume Speech
 */
export function resumeSpeech() {
  if (!isSpeakingActive || !isPausedState) return;
  if (activePlaybackMode === 'neural') {
    const audioEl = getSharedAudioElement();
    if (audioEl && audioEl.paused) {
      audioEl.play().catch(() => {});
      isPausedState = false;
      notifyStateChange();
    }
    return;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.resume();
    isPausedState = false;
    notifyStateChange();
  }
}

/**
 * Stop Speech completely
 */
export function stopSpeech() {
  isSpeakingActive = false;
  isPausedState = false;
  activeMessageId = null;
  activePlaybackMode = 'none';

  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {}
    activeAbortController = null;
  }

  const audioEl = sharedAudioEl;
  if (audioEl) {
    try {
      audioEl.onended = null;
      audioEl.onerror = null;
      audioEl.pause();
      audioEl.removeAttribute('src');
      audioEl.load();
    } catch {}
  }
  revokeActiveUrl();

  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  window._sankalpActiveUtterance = null;
  activeUtteranceQueue = [];
  currentChunkIndex = 0;
  neuralChunks = [];
  neuralChunkIdx = 0;
  notifyStateChange();
}

/**
 * Change Playback Rate (e.g. 1.0, 1.25, 1.5)
 */
export function setSpeechRate(rate) {
  currentRate = rate;
  if (sharedAudioEl && activePlaybackMode === 'neural') {
    sharedAudioEl.playbackRate = rate;
  }
  notifyStateChange();
}

export function getSpeechStatus() {
  return {
    isPlaying: isSpeakingActive && !isPausedState,
    isPaused: isPausedState,
    activeMessageId,
    rate: currentRate,
    mode: activePlaybackMode,
  };
}
