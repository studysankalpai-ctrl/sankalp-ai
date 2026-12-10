/**
 * SANKALP AI • Microsoft Edge Neural Text-to-Speech Controller
 * Streams studio-grade Indian English & Hindi/Hinglish Neural voices (0 Groq tokens, free).
 * Falls back cleanly with 502 status if upstream fails so frontend auto-recovers with device speech.
 */

const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const { errorResponse } = require('../utils/apiResponse');

const ALLOWED_VOICES = new Set([
  'en-IN-NeerjaNeural',
  'en-IN-PrabhatNeural',
  'hi-IN-SwaraNeural',
  'hi-IN-MadhurNeural',
]);

const VOICE_CATALOG = {
  english: {
    female: 'en-IN-NeerjaNeural',
    male: 'en-IN-PrabhatNeural',
  },
  hindi: {
    female: 'hi-IN-SwaraNeural',
    male: 'hi-IN-MadhurNeural',
  },
};

/**
 * Resolve natural Indian Neural voice based on script (Devanagari vs Latin) and gender
 */
function resolveNeuralVoice({ text = '', lang = 'en-IN', gender = 'female', voice = '' }) {
  if (voice && ALLOWED_VOICES.has(voice)) {
    return voice;
  }
  const safeGender = gender === 'male' ? 'male' : 'female';
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  const wantsDevanagari = hasDevanagari || lang === 'hi' || lang === 'hi-IN' || lang === 'hindi';

  // For Romanized Hindi/Hinglish (no Devanagari script), Indian English Neural voices speak
  // both Hinglish words & English technical terms cleanly without robotic mispronunciation.
  if (wantsDevanagari && hasDevanagari) {
    return VOICE_CATALOG.hindi[safeGender];
  }
  if (lang === 'hi-IN' || lang === 'hindi' || lang === 'hi') {
    return hasDevanagari ? VOICE_CATALOG.hindi[safeGender] : VOICE_CATALOG.english[safeGender];
  }
  return VOICE_CATALOG.english[safeGender];
}

/**
 * Normalize written/AI text into how a human naturally speaks aloud:
 * - Drops stage brackets [...] and redundant parenthetical long/short form pairs like "SQL (Structured Query Language)" or "Engineer (SDE)"
 * - Expands written abbreviations ("e.g.", "i.e.", "etc.", "vs.") and slashes ("UI/UX", "Frontend/Backend")
 * - Converts dashes/semicolons into crisp conversational breath pauses
 */
function normalizeSpokenSpeech(rawText = '') {
  if (!rawText || typeof rawText !== 'string') return '';
  let text = rawText;

  // 1. Remove square-bracketed stage notes / meta tags: [laughs], [Candidate skipped], etc.
  text = text.replace(/\[[^\]]*\]/g, ' ');

  // 2. Remove redundant meta parentheticals like (optional), (brief), (follow-up), (in Hindi)
  text = text.replace(
    /\(\s*(optional|required|brief|in brief|short|in hindi|in english|in hinglish|max\s*\d+\s*marks?|fresher|experienced|follow[- ]?up|cross[- ]?question|hint|example)\s*\)/gi,
    ' '
  );

  // 3. Handle "Full Phrase (ACRONYM)" -> drop the redundant bracketed acronym so voice never reads both back-to-back
  //    e.g., "Software Development Engineer (SDE)" -> "Software Development Engineer"
  text = text.replace(/([A-Za-z][A-Za-z\s&-]{4,}?)\s*\(\s*[A-Z0-9&+/-]{2,12}\s*\)/g, '$1');

  // 4. Handle "ACRONYM (Long Expansion Words...)" -> keep concise spoken term when expansion has 2+ words
  //    e.g., "API (Application Programming Interface)" -> "API"
  text = text.replace(/\b([A-Z]{2,10})\s*\(\s*[A-Za-z][A-Za-z\s,'-]{4,}\s*\)/g, '$1');

  // 5. Convert any remaining informative parentheses "(like Node or Python)" into natural comma phrasing ", like Node or Python, "
  //    or drop single-letter quiz numbering like "(a)", "(b)"
  text = text.replace(/\(\s*[a-zA-Z0-9]{1,2}\s*\)/g, ' ');
  text = text.replace(/\s*\(\s*([^()]{2,80})\s*\)/g, (_, inner) => `, ${inner.trim()}, `);

  // 6. Clean lingering stray brackets & quotes
  text = text.replace(/[()[\]]/g, ' ');
  text = text.replace(/["“”]/g, '');

  // 7. Spoken programming language & technical symbol names
  text = text.replace(/\bC\s*\/\s*C\+\+/gi, 'C or C plus plus');
  text = text.replace(/\bC\+\+/g, 'C plus plus');
  text = text.replace(/\bC#/g, 'C sharp');
  text = text.replace(/\bF#/g, 'F sharp');
  text = text.replace(/\.js\b/gi, ' J S');

  // 8. Expand stiff written Latin/academic abbreviations into natural speech
  text = text.replace(/\be\.g\.?,?/gi, 'for example,');
  text = text.replace(/\bi\.e\.?,?/gi, 'meaning,');
  text = text.replace(/\betc\.?/gi, 'and so on');
  text = text.replace(/\bw\.r\.t\.?/gi, 'regarding');
  text = text.replace(/\bvs\.?/gi, 'versus');
  text = text.replace(/\bapprox\.?/gi, 'approximately');

  // 9. Convert word slashes ("UI/UX", "Node / Java / Python", "and/or") into natural "or"/"and" phrasing (skip numeric dates/ratios)
  text = text.replace(/\band\s*\/\s*or\b/gi, 'or');
  text = text.replace(/\bUI\s*\/\s*UX\b/gi, 'UI and UX');
  text = text.replace(/\b([A-Za-z]{2,})\s*\/\s*([A-Za-z]{2,})\b/g, '$1 or $2');
  text = text.replace(/\b([A-Za-z]{2,})\s*\/\s*([A-Za-z]{2,})\b/g, '$1 or $2');

  // 10. Convert awkward em-dashes / semicolons into natural comma / breath pauses
  text = text.replace(/\s*[—–]\s*/g, ', ');
  text = text.replace(/\s*--\s*/g, ', ');
  text = text.replace(/\s*;\s*/g, ', ');

  // 11. Collapse multiple commas/spaces cleanly
  text = text.replace(/\s+,/g, ',');
  text = text.replace(/,\s*,+/g, ',');
  text = text.replace(/\.\s*,/g, '.');
  text = text.replace(/,\s*([.!?])/g, '$1');
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

/**
 * Sanitize plain spoken text for safe SSML interpolation
 */
function escapeXmlForSsml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * POST /api/ai/tts
 * Body: { text, lang?, gender?, voice?, rate? }
 * Returns: binary audio/mpeg MP3 buffer
 */
const synthesizeSpeech = async (req, res) => {
  const { text = '', lang = 'en-IN', gender = 'female', voice = '', rate = 1.0 } = req.body || {};

  const trimmed = normalizeSpokenSpeech(String(text || ''));
  if (!trimmed) {
    return errorResponse(res, 'Text is required for speech synthesis', 400);
  }

  // Keep payload tight for low latency & fast first-byte playback
  const safeText = trimmed.slice(0, 1500);
  const selectedVoice = resolveNeuralVoice({ text: safeText, lang, gender, voice });
  const numericRate = Math.min(1.5, Math.max(0.7, Number(rate) || 0.97));
  const escapedInput = escapeXmlForSsml(safeText);

  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 7000,
    synthesisTimeoutMs: 18000,
  });

  try {
    await tts.setMetadata(selectedVoice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(escapedInput, {
      rate: numericRate,
      pitch: '+0Hz',
      volume: 100.0,
    });

    const chunks = [];
    await new Promise((resolve, reject) => {
      audioStream.on('data', (chunk) => chunks.push(chunk));
      audioStream.on('end', resolve);
      audioStream.on('error', reject);
    });

    const audioBuffer = Buffer.concat(chunks);
    if (!audioBuffer || audioBuffer.length < 100) {
      return errorResponse(res, 'Empty audio buffer from neural TTS upstream', 502);
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(audioBuffer.length));
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Sankalp-Voice', selectedVoice);
    return res.status(200).send(audioBuffer);
  } catch (err) {
    return errorResponse(res, err?.message || 'Microsoft Neural TTS synthesis unavailable', 502);
  } finally {
    try {
      tts.close();
    } catch (_) {}
  }
};

module.exports = { synthesizeSpeech, resolveNeuralVoice, normalizeSpokenSpeech, VOICE_CATALOG };
