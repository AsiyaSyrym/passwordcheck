// Енгізілген мәтіннің түрін автоматты түрде анықтау.
// Үш түр: толық SHA-1 хеш (40 hex), 5 таңбалы префикс (5 hex) немесе құпиясөз.

export const FULL_HASH = 'fullhash';
export const PREFIX = 'prefix';
export const PASSWORD = 'password';

/**
 * Енгізілген мәннің түрін анықтайды.
 * - Дәл 40 hex таңба → толық хеш
 * - Дәл 5 hex таңба → префикс
 * - Қалғаны → құпиясөз
 */
export function detectInput(value) {
  const v = value.trim();
  if (/^[0-9a-fA-F]{40}$/.test(v)) return FULL_HASH;
  if (/^[0-9a-fA-F]{5}$/.test(v)) return PREFIX;
  return PASSWORD;
}

export const TYPE_LABEL = {
  [FULL_HASH]: 'Толық SHA-1 хеш (40 таңба)',
  [PREFIX]: '5 таңбалы префикс',
  [PASSWORD]: 'Құпиясөз',
};
