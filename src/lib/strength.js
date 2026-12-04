// Құпия сөздің күшін энтропия арқылы бағалау.
// Формула: H = L × log₂(N), мұндағы L — ұзындық, N — символдар жиынының өлшемі.

const SEQUENCES = [
  'abcdefghijklmnopqrstuvwxyz',
  '0123456789',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
];

function hasSequence(password, minLength = 3) {
  const lower = password.toLowerCase();
  for (const seq of SEQUENCES) {
    for (let i = 0; i + minLength <= seq.length; i += 1) {
      const part = seq.slice(i, i + minLength);
      const reversed = part.split('').reverse().join('');
      if (lower.includes(part) || lower.includes(reversed)) return true;
    }
  }
  return false;
}

/** Символдар жиынының өлшемін анықтайды */
export function poolSize(password) {
  let size = 0;
  if (/[a-z]/.test(password)) size += 26;
  if (/[A-Z]/.test(password)) size += 26;
  if (/[0-9]/.test(password)) size += 10;
  if (/[ -/:-@[-`{-~]/.test(password)) size += 33; // ASCII арнайы символдар мен бос орын
  if (/[^\x20-\x7E]/.test(password)) size += 64; // ASCII емес (қазақ, орыс әріптері т.б.)
  return size;
}

export function entropyBits(password) {
  const n = poolSize(password);
  if (!password.length || n === 0) return 0;
  return password.length * Math.log2(n);
}

export function strengthLabel(score) {
  if (score < 40) return 'әлсіз';
  if (score < 60) return 'орташа';
  if (score < 80) return 'жақсы';
  return 'мықты';
}

/**
 * Құпия сөзді талдайды. Нәтижеде құпия сөздің өзі сақталмайды —
 * тек ұзындық, энтропия, тексерулер тізімі және балл.
 */
export function analyzeStrength(password) {
  const length = [...password].length;
  const bits = entropyBits(password);

  const checks = [
    { id: 'length', ok: length >= 12, text: length >= 12 ? `${length} символ (12+)` : `${length} символ — 12-ден аз` },
    { id: 'upper', ok: /[A-Z]/.test(password), text: 'Бас әріп' },
    { id: 'lower', ok: /[a-z]/.test(password), text: 'Кіші әріп' },
    { id: 'digit', ok: /[0-9]/.test(password), text: 'Сан' },
    { id: 'symbol', ok: /[^A-Za-z0-9]/.test(password), text: 'Арнайы символ' },
  ];

  const patterns = [];
  if (/(.)\1{2,}/.test(password)) patterns.push('Қатар қайталанған символдар (aaa)');
  if (hasSequence(password)) patterns.push('Алфавит не пернетақта тізбегі (abc, 123, qwe)');
  if (/^\d+$/.test(password)) patterns.push('Тек сандардан тұрады');
  if (/(19|20)\d{2}/.test(password)) patterns.push('Жылға ұқсас сан (мысалы, 2007)');

  // 100 бит энтропия = 100 балл. Әр үлгі үшін −10 балл.
  const raw = Math.min(100, Math.round(bits)) - patterns.length * 10;
  const baseScore = Math.max(0, raw);

  return { length, pool: poolSize(password), bits, checks, patterns, baseScore };
}

/**
 * Ағып кеткен не сөздікте бар құпия сөздің энтропиясы маңызсыз:
 * шабуылдаушы оны бірінші тексереді. Сондықтан балл 10-нан аспайды.
 */
export function finalScore(analysis, { leaked = false, inDictionary = false } = {}) {
  if (!analysis) return null;
  const capped = leaked || inDictionary;
  const score = capped ? Math.min(analysis.baseScore, 10) : analysis.baseScore;
  return { score, capped, label: strengthLabel(score) };
}
