import type { Lang } from '../components/i18n/LanguageProvider';

/**
 * Runtime translation of content written in the dashboard (titles, descriptions...).
 * Requests go through our own /api/translate route.
 */

// Bengali text grows about 9x when URL-encoded, so long texts are sent in small parts
const MAX_CHUNK_LENGTH = 1000;
const REQUEST_TIMEOUT_MS = 8000;

// Holds promises, so the same text on several cards is requested once
const cache = new Map<string, Promise<string>>();

const SCRIPT_PATTERNS: Record<Lang, RegExp> = {
  bn: /[\u0980-\u09FF]/g,
  ar: /[\u0600-\u06FF]/g,
  en: /[A-Za-z]/g,
};

/** The language a text is written in, judged by its letters. Null when it has none (numbers, symbols). */
export function detectScript(text: string): Lang | null {
  let best: Lang | null = null;
  let bestCount = 0;
  for (const lang of Object.keys(SCRIPT_PATTERNS) as Lang[]) {
    const count = text.match(SCRIPT_PATTERNS[lang])?.length ?? 0;
    if (count > bestCount) {
      best = lang;
      bestCount = count;
    }
  }
  return best;
}

export function needsTranslation(text: string | null | undefined, target: Lang, source?: Lang): boolean {
  if (!text?.trim() || source === target) return false;
  const script = detectScript(text);
  return script !== null && script !== target;
}

/** Split a long text at line ends or sentence ends. Joining the parts gives the original text back. */
export function splitText(text: string, maxLength = MAX_CHUNK_LENGTH): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > maxLength) {
    const head = rest.slice(0, maxLength);
    const breakAt = Math.max(
      head.lastIndexOf('\n'),
      head.lastIndexOf('।'),
      head.lastIndexOf('. '),
      head.lastIndexOf('? '),
      head.lastIndexOf('! ')
    );
    const cut = breakAt > 0 ? breakAt : head.lastIndexOf(' ');
    const end = cut > 0 ? cut + 1 : maxLength;
    parts.push(rest.slice(0, end));
    rest = rest.slice(end);
  }
  if (rest) parts.push(rest);
  return parts;
}

async function requestTranslation(text: string, target: Lang, source?: Lang): Promise<string> {
  const query = new URLSearchParams({ sl: source ?? 'auto', tl: target, q: text });
  const response = await fetch(`/api/translate?${query}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Translation failed: ${response.status}`);

  // Google answers [[["translated", "original", ...], ...], ...]
  const data: unknown = await response.json();
  const segments = Array.isArray(data) && Array.isArray(data[0]) ? (data[0] as unknown[]) : [];
  const translated = segments
    .map((segment) => (Array.isArray(segment) && typeof segment[0] === 'string' ? segment[0] : ''))
    .join('');
  if (!translated) throw new Error('Translation response was empty');
  return translated;
}

async function translateChunk(chunk: string, target: Lang, source?: Lang): Promise<string> {
  if (!needsTranslation(chunk, target, source)) return chunk;
  // The service trims its input, so keep the surrounding white space ourselves
  const [, before, body, after] = chunk.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
  return before + (await requestTranslation(body, target, source)) + after;
}

/** Translate a text. Returns the original when it is already in that language or the service fails. */
export async function translateText(text: string, targetLang: Lang, sourceLang?: Lang): Promise<string> {
  if (!needsTranslation(text, targetLang, sourceLang)) return text;

  const key = `${sourceLang ?? 'auto'}|${targetLang}|${text}`;
  let pending = cache.get(key);
  if (!pending) {
    pending = Promise.all(splitText(text).map((part) => translateChunk(part, targetLang, sourceLang))).then((parts) =>
      parts.join('')
    );
    cache.set(key, pending);
  }

  try {
    return await pending;
  } catch (error) {
    // Do not remember a failure: the next visit may succeed
    cache.delete(key);
    if (process.env.NODE_ENV === 'development') console.warn('Translation error (showing original text):', error);
    return text;
  }
}

/** Translate only the text inside HTML, so tags and links are never damaged (browser only) */
export async function translateHtml(html: string, targetLang: Lang, sourceLang?: Lang): Promise<string> {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  await Promise.all(
    nodes.map(async (node) => {
      node.data = await translateText(node.data, targetLang, sourceLang);
    })
  );
  return doc.body.innerHTML;
}
