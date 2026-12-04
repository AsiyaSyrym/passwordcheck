import { PREFIX_LENGTH } from '../config.js';

/**
 * Мәтіннің SHA-1 хешін браузердің ішінде есептейді.
 * crypto.subtle тек secure context-те (https немесе localhost) жұмыс істейді.
 * Нәтиже — 40 таңбалы, бас әріпті hex жол.
 */
export async function sha1Hex(text) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('crypto.subtle қолжетімсіз: сайтты https немесе localhost арқылы ашыңыз.');
  }
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-1', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

/**
 * Хешті екі бөлікке бөледі:
 * prefix — серверге кетеді, suffix — браузерде қалады.
 */
export function splitHash(hash, prefixLength = PREFIX_LENGTH) {
  return {
    prefix: hash.slice(0, prefixLength),
    suffix: hash.slice(prefixLength),
  };
}

/**
 * Сервер жауабын («SUFFIX:COUNT» жолдары) массивке айналдырады.
 * count === 0 болған жолдар — padding (жалған толтырма жолдар).
 */
export function parseRangeResponse(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [suffix, countText] = line.split(':');
      const count = Number.parseInt(countText, 10) || 0;
      return { suffix: suffix.toUpperCase(), count, padding: count === 0 };
    });
}

/**
 * Өз суффиксімізді тізімнен ЖЕРГІЛІКТІ түрде іздейміз.
 * Сервер бұл салыстыру туралы ештеңе білмейді.
 */
export function findSuffix(entries, suffix) {
  const target = suffix.toUpperCase();
  return entries.find((e) => e.suffix === target && !e.padding) ?? null;
}

/** 5 таңбалы hex префикстің дұрыстығын тексереді */
export function isValidPrefix(value, prefixLength = PREFIX_LENGTH) {
  return new RegExp(`^[0-9A-F]{${prefixLength}}$`).test(value.toUpperCase());
}

/** Кездейсоқ hex префикс (padding тәжірибесі үшін) */
export function randomPrefix(prefixLength = PREFIX_LENGTH) {
  const bytes = new Uint8Array(prefixLength);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => (b % 16).toString(16)).join('').toUpperCase();
}
