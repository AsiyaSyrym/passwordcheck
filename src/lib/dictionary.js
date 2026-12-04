import { sha1Hex } from './hash.js';

// Кіріктірілген жиі кездесетін құпиясөздер сөздігі (сөздік шабуылы үшін).
// Бұл — шабуылдаушы бірінші тексеретін сөздер. Тек жергілікті тексеруге арналған.
export const BUILTIN_DICTIONARY = [
  'password', '123456', '123456789', '12345678', '12345', 'qwerty', 'abc123',
  '111111', '1234567', 'password1', 'admin', 'admin123', 'welcome', 'welcome123',
  'letmein', 'monkey', 'dragon', 'sunshine', 'master', 'shadow', 'football',
  'baseball', 'superman', 'batman', 'trustno1', 'iloveyou', 'princess', 'qwerty123',
  'qazwsx', '1q2w3e4r', 'zaq12wsx', 'passw0rd', 'p@ssword', 'p@ssw0rd', 'root',
  'toor', 'guest', 'user', 'test', 'test123', 'changeme', '000000', '654321',
  '123123', '121212', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'google', 'samsung',
];

/**
 * Сөздік шабуылы: сөздіктегі әр сөздің SHA-1 хешін есептеп,
 * берілген толық хешпен салыстырады. Тек жергілікті, желісіз.
 * @param {string} targetHash — ізделетін толық SHA-1 хеш (40 hex)
 * @param {string[]} words — тексерілетін құпиясөздер тізімі
 * @param {(done:number, total:number)=>void} [onProgress] — ілгерілеу хабарламасы
 * @returns {Promise<{found: string|null, tried: number, ms: number}>}
 */
export async function dictionaryAttack(targetHash, words, onProgress) {
  const target = targetHash.trim().toUpperCase();
  const started = performance.now();
  let tried = 0;

  for (const word of words) {
    const hash = await sha1Hex(word);
    tried += 1;
    if (onProgress && tried % 50 === 0) onProgress(tried, words.length);
    if (hash === target) {
      return { found: word, tried, ms: Math.round(performance.now() - started) };
    }
  }
  return { found: null, tried, ms: Math.round(performance.now() - started) };
}

/** Жүктелген файл мәтінінен құпиясөздер тізімін жасайды (әр жолда бір сөз) */
export function parseWordlist(text) {
  return [...new Set(
    text.split(/\r?\n/).map((w) => w.trim()).filter(Boolean)
  )];
}
