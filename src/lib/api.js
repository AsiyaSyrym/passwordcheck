import { API_RANGE_URL } from '../config.js';
import { parseRangeResponse } from './hash.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const DEMO_FILE = `${BASE}demo-hashes.txt`;

let demoCache = null;

async function loadDemo(signal) {
  if (demoCache) return demoCache;
  const res = await fetch(DEMO_FILE, { signal });
  if (!res.ok) throw new Error(`Демо файл жүктелмеді (${res.status})`);
  demoCache = await res.text();
  return demoCache;
}

/**
 * Демо режимде padding-ті имитациялау. Нақты API сияқты кездейсоқ санды (~10–200)
 * жалған жол қосамыз, олардың санауы 0.
 */
function addFakePadding(lines, prefixLength) {
  const target = lines.length + 10 + Math.floor(Math.random() * 191);
  const out = [...lines];
  const bytes = new Uint8Array(20);
  while (out.length < target) {
    globalThis.crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    out.push(`${hex.slice(prefixLength)}:0`);
  }
  return out.sort();
}

/**
 * Префикс бойынша сұрау жібереді.
 * Серверге тек префикс кетеді. Құпия сөз де, толық хеш те жіберілмейді.
 * @returns {Promise<{entries, bytes, ms, url, headers, text}>}
 */
export async function fetchRange(prefix, { padding = true, offline = false, signal, allowFallback = true } = {}) {
  const started = performance.now();
  let headers = padding ? { 'Add-Padding': 'true' } : {};
  let paddingFallback = false;
  let text;
  let url;

  if (offline) {
    url = `${DEMO_FILE} (демо, префикс: ${prefix})`;
    const all = await loadDemo(signal);
    let lines = all
      .split(/\r?\n/)
      .filter((line) => line.startsWith(prefix))
      .map((line) => line.slice(prefix.length));
    if (padding) lines = addFakePadding(lines, prefix.length);
    text = lines.join('\r\n');
  } else {
    url = `${API_RANGE_URL}${prefix}`;
    let res;
    try {
      res = await fetch(url, { headers, signal, referrerPolicy: 'no-referrer' });
    } catch (err) {
      // Кейбір серверлер қосымша header-ді CORS бойынша қабылдамауы мүмкін.
      // Ондай жағдайда сұрауды header-сіз қайталаймыз және бұл туралы экранда хабарлаймыз.
      if (!(err instanceof TypeError) || !padding || !allowFallback) throw err;
      headers = {};
      paddingFallback = true;
      res = await fetch(url, { signal, referrerPolicy: 'no-referrer' });
    }
    if (!res.ok) throw new Error(`Сервер ${res.status} кодын қайтарды`);
    text = await res.text();
  }

  return {
    entries: parseRangeResponse(text),
    bytes: new TextEncoder().encode(text).length,
    ms: Math.round(performance.now() - started),
    url,
    headers,
    paddingFallback,
  };
}

/** Қатені пайдаланушыға түсінікті мәтінге айналдырады */
export function describeError(err) {
  if (err instanceof TypeError) {
    return 'Серверге қосылу мүмкін болмады (желі не CORS). «Демо режимді» қосып көріңіз.';
  }
  return err?.message || 'Белгісіз қате';
}
