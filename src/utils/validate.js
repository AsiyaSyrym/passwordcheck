export const MAX_LENGTH = 128
export const MAX_CANDIDATES = 1000
export const DEFAULT_PREFIX = '44566'

// Проверка пароля. Возвращает текст ошибки или пустую строку, если всё в порядке.
export function validatePassword(value) {
  if (value.length === 0) return 'Введите пароль'
  if (value.trim().length === 0) return 'Пароль не может состоять только из пробелов'
  if (value !== value.trim()) {
    return 'В начале или в конце есть пробел — скорее всего, он попал случайно'
  }
  if (value.length > MAX_LENGTH) return `Слишком длинный: максимум ${MAX_LENGTH} символов`
  return ''
}

// Приводит ввод хеша к единому виду: убирает пробелы, верхний регистр.
// Если вставили строку прямо со страницы API ("0D73...098A:5"), отрезаем ":5".
export function normalizeHash(value) {
  return value.trim().replace(/:\d*$/, '').toUpperCase()
}

const HEX = /^[0-9A-F]+$/

// Автоопределение: что ввёл пользователь.
//   5 hex-символов   -> 'prefix' (запросить весь ящик из API);
//   40 hex-символов  -> 'hash'   (подобрать пароль по словарю);
//   всё остальное    -> 'password' (посчитать SHA-1 и проверить в базе утечек).
export function detectInput(value) {
  const hex = normalizeHash(value)
  if (HEX.test(hex) && hex.length === 5) return 'prefix'
  if (HEX.test(hex) && hex.length === 40) return 'hash'
  return 'password'
}

function validatePrefix(prefix) {
  const p = prefix.trim().toUpperCase()
  return p.length === 5 && HEX.test(p) ? '' : 'Префикс (ящик) — ровно 5 символов 0–9 и A–F'
}

// Режим «Хеш / префикс». Допустимо:
//   5 символов  — только префикс: показать весь ящик из API;
//   35 символов — хвост хеша, тогда нужен префикс (отдельное поле);
//   40 символов — полный SHA-1.
export function validateHashInput(value, prefix) {
  const hash = normalizeHash(value)
  if (hash.length === 0) return 'Введите хеш или его первые 5 символов'
  if (!HEX.test(hash)) return 'Хеш состоит только из цифр 0–9 и букв A–F'
  if (hash.length === 5 || hash.length === 40) return ''
  if (hash.length === 35) return validatePrefix(prefix)
  return `Нужно 5 символов (префикс), 35 (хвост + префикс) или 40 (полный хеш), сейчас ${hash.length}`
}

// Собирает итоговую строку: префикс (5) или полный хеш (40).
export function buildHash(value, prefix) {
  const hash = normalizeHash(value)
  return hash.length === 35 ? prefix.trim().toUpperCase() + hash : hash
}

// Режим «Расшифровка»: полный хеш + хотя бы один вариант пароля.
export function validateFullHash(value) {
  const hash = normalizeHash(value)
  if (hash.length === 0) return 'Введите полный SHA-1 хеш'
  if (!HEX.test(hash)) return 'Хеш состоит только из цифр 0–9 и букв A–F'
  if (hash.length !== 40) return `Для расшифровки нужен полный хеш — 40 символов, сейчас ${hash.length}`
  return ''
}

// Варианты паролей: по одному на строку, пустые строки пропускаем.
export function parseCandidates(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\r$/, ''))
    .filter((line) => line.length > 0)
}

export function validateCandidates(text) {
  const list = parseCandidates(text)
  if (list.length === 0) return 'Введите известный пароль (или несколько — по одному на строку)'
  if (list.length > MAX_CANDIDATES) return `Слишком много вариантов: максимум ${MAX_CANDIDATES}`
  if (list.some((p) => p.length > MAX_LENGTH)) return `Каждый вариант — не длиннее ${MAX_LENGTH} символов`
  return ''
}
