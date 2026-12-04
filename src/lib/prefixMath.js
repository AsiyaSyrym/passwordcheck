// Префикс ұзындығы мен құпиялылық арасындағы байланыстың математикасы.

export const HEX_ALPHABET = 16;
export const SHA1_HEX_LENGTH = 40;

/** Базадағы хештердің жалпы санын бағалау шартты мән: нақты жауап жоқ кезде қолданылады */
export const DEFAULT_TOTAL_ESTIMATE = 2_000_000_000; // нақты API: бір префикске ~1950 хеш × 16⁵

/** k таңбалы префикс неше «қоржын» береді: 16^k */
export function bucketCount(k) {
  return HEX_ALPHABET ** k;
}

/**
 * Нақты жауаптан базаның жалпы көлемін бағалау:
 * бір қоржындағы көршілер × қоржындар саны.
 */
export function estimateTotal(realNeighbors, prefixLength = 5) {
  if (!realNeighbors) return null;
  return realNeighbors * bucketCount(prefixLength);
}

/**
 * k таңбалы префикс үшін статистика.
 * avgNeighbors — бір қоржындағы орташа хеш саны (сенің «тобыңның» мөлшері).
 * responseBytes — жауаптың шамамен өлшемі: әр жол ≈ (40 − k) + ':' + ~4 таңба сан + CRLF.
 */
export function bucketStats(k, total) {
  const buckets = bucketCount(k);
  const avgNeighbors = total / buckets;
  const bytesPerLine = SHA1_HEX_LENGTH - k + 1 + 4 + 2;
  const responseBytes = avgNeighbors * bytesPerLine;

  let verdict;
  if (avgNeighbors < 1) verdict = { level: 'bad', text: 'Сервер сіздің хешіңізді нақты анықтайды — құпиялылық жоғалады' };
  else if (avgNeighbors < 50) verdict = { level: 'warn', text: 'Топ тым кішкентай — болжау оңай' };
  else if (responseBytes > 5_000_000) verdict = { level: 'warn', text: 'Құпия, бірақ жауап тым үлкен — трафик пен уақыт ысырап' };
  else verdict = { level: 'good', text: 'Тепе-теңдік: топ үлкен, жауап шағын' };

  return { k, buckets, avgNeighbors, responseBytes, verdict };
}

/** Санды оқуға ыңғайлы түрге келтіреді: 1 200 000 → «1,2 млн» */
export function humanNumber(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  if (n >= 1e9) return `${(n / 1e9).toFixed(1).replace('.', ',')} млрд`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.', ',')} млн`;
  if (n >= 1e4) return `${Math.round(n / 1e3)} мың`;
  if (n >= 10) return Math.round(n).toLocaleString('ru-RU');
  if (n >= 1) return n.toFixed(1).replace('.', ',');
  return n.toFixed(3).replace('.', ',');
}

export function humanBytes(bytes) {
  if (!bytes) return '0 Б';
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1).replace('.', ',')} ГБ`;
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1).replace('.', ',')} МБ`;
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(1).replace('.', ',')} КБ`;
  return `${Math.max(1, Math.round(bytes))} Б`;
}
