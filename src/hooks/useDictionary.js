import { useEffect, useState } from 'react';
import { sha1Hex } from '../lib/hash.js';

const BASE = import.meta.env?.BASE_URL ?? '/';

/**
 * Шабуылдаушының сөздігін (танымал құпия сөздер) жүктеп, әр сөздің SHA-1 хешін
 * браузерде есептейді. Бұл — «шабуылдаушы префиксті көргенде не біледі?» деген
 * сұраққа жауап беру үшін.
 */
export function useDictionary() {
  const [state, setState] = useState({ status: 'loading', items: [], error: null });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`${BASE}common-passwords.txt`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Сөздік жүктелмеді (${res.status})`);
        const words = (await res.text()).split(/\r?\n/).map((w) => w.trim()).filter(Boolean);
        const items = await Promise.all(words.map(async (word) => ({ word, hash: await sha1Hex(word) })));
        if (!cancelled) setState({ status: 'success', items, error: null });
      } catch (err) {
        if (err.name === 'AbortError' || cancelled) return;
        setState({ status: 'error', items: [], error: err.message });
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return state;
}
