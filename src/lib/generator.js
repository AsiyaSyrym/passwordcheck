export const GROUPS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/~',
};

/**
 * 0 ≤ n < max аралығындағы криптографиялық кездейсоқ сан.
 * Math.random() қолданылмайды: ол болжауға болатын генератор.
 * Rejection sampling арқылы «modulo bias» (кейбір символдардың жиірек түсуі) жойылады.
 */
export function randomInt(max, getRandomValues = (a) => globalThis.crypto.getRandomValues(a)) {
  if (!Number.isInteger(max) || max <= 0) throw new Error('max оң бүтін сан болуы керек');
  const range = 2 ** 32;
  const limit = range - (range % max);
  const buf = new Uint32Array(1);
  let value;
  do {
    getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

/**
 * Қауіпсіз құпия сөз жасайды. Таңдалған әр топтан кемінде бір символ болуы кепілдендіріледі.
 * @param {number} length — ұзындығы
 * @param {string[]} groups — 'lower' | 'upper' | 'digits' | 'symbols'
 */
export function generatePassword(length, groups, getRandomValues) {
  const selected = groups.filter((g) => GROUPS[g]);
  if (selected.length === 0) throw new Error('Кемінде бір символ тобын таңдаңыз');
  if (length < selected.length) throw new Error('Ұзындық тым қысқа');

  const pool = selected.map((g) => GROUPS[g]).join('');

  for (let attempt = 0; attempt < 100; attempt += 1) {
    let result = '';
    for (let i = 0; i < length; i += 1) {
      result += pool[randomInt(pool.length, getRandomValues)];
    }
    const allPresent = selected.every((g) => [...GROUPS[g]].some((c) => result.includes(c)));
    if (allPresent) return result;
  }
  throw new Error('Құпия сөз жасалмады, қайталап көріңіз');
}
