import { describe, it, expect } from 'vitest';
import { sha1Hex, splitHash, parseRangeResponse, findSuffix, isValidPrefix } from './hash.js';
import { analyzeStrength, finalScore, poolSize } from './strength.js';
import { randomInt, generatePassword, GROUPS } from './generator.js';
import { bucketCount, bucketStats, estimateTotal } from './prefixMath.js';
import { validatePassword } from '../components/PasswordForm.jsx';
import { detectInput, FULL_HASH, PREFIX, PASSWORD } from './detect.js';
import { dictionaryAttack, parseWordlist } from './dictionary.js';

describe('hash.js', () => {
  it('«password» сөзінің SHA-1 хеші дұрыс есептеледі', async () => {
    expect(await sha1Hex('password')).toBe('5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8');
  });

  it('хеш 5 + 35 таңбаға бөлінеді', () => {
    const { prefix, suffix } = splitHash('5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8');
    expect(prefix).toBe('5BAA6');
    expect(suffix).toHaveLength(35);
    expect(prefix + suffix).toHaveLength(40);
  });

  it('сервер жауабы талданады, padding жолдары белгіленеді', () => {
    const entries = parseRangeResponse('AAA:3\r\n1E4C9B93F3F0682250B6CF8331B7EE68FD8:42\r\nBBB:0\r\n');
    expect(entries).toHaveLength(3);
    expect(entries[2].padding).toBe(true);
    expect(findSuffix(entries, '1e4c9b93f3f0682250b6cf8331b7ee68fd8').count).toBe(42);
  });

  it('padding жолы «табылды» деп есептелмейді', () => {
    const entries = parseRangeResponse('ABC:0');
    expect(findSuffix(entries, 'ABC')).toBeNull();
  });

  it('префикс тексерісі', () => {
    expect(isValidPrefix('5baa6')).toBe(true);
    expect(isValidPrefix('5BAA')).toBe(false);
    expect(isValidPrefix('ZZZZZ')).toBe(false);
  });
});

describe('strength.js', () => {
  it('символдар жиыны дұрыс анықталады', () => {
    expect(poolSize('abc')).toBe(26);
    expect(poolSize('aB1!')).toBe(26 + 26 + 10 + 33);
  });

  it('«password» әлсіз деп бағаланады', () => {
    const a = analyzeStrength('password');
    expect(a.bits).toBeCloseTo(8 * Math.log2(26), 5);
    expect(finalScore(a).label).toBe('әлсіз');
  });

  it('ағып кеткен құпия сөздің баллы 10-нан аспайды', () => {
    const a = analyzeStrength('Very$trongButLeaked2024!xyz');
    expect(finalScore(a, { leaked: true }).score).toBeLessThanOrEqual(10);
  });

  it('қауіпті үлгілер анықталады', () => {
    expect(analyzeStrength('aaa123').patterns.length).toBeGreaterThanOrEqual(2);
  });
});

describe('generator.js', () => {
  it('randomInt диапазоннан шықпайды', () => {
    for (let i = 0; i < 1000; i += 1) {
      const n = randomInt(7);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(7);
    }
  });

  it('rejection sampling шекарадан асқан мәнді лақтырады', () => {
    const values = [0xffffffff, 5]; // бірінші мән лақтырылуы керек
    const fake = (arr) => { arr[0] = values.shift(); return arr; };
    expect(randomInt(10, fake)).toBe(5);
  });

  it('ұзындығы мен символ топтары сақталады', () => {
    const pw = generatePassword(20, ['lower', 'upper', 'digits', 'symbols']);
    expect(pw).toHaveLength(20);
    for (const g of Object.values(GROUPS)) {
      expect([...g].some((c) => pw.includes(c))).toBe(true);
    }
  });

  it('топ таңдалмаса қате шығады', () => {
    expect(() => generatePassword(12, [])).toThrow();
  });
});

describe('prefixMath.js', () => {
  it('5 таңба 16^5 = 1 048 576 қоржын береді', () => {
    expect(bucketCount(5)).toBe(1_048_576);
  });

  it('жалпы көлем бағаланады', () => {
    expect(estimateTotal(900)).toBe(900 * 1_048_576);
    expect(estimateTotal(0)).toBeNull();
  });

  it('8 таңбада құпиялылық жоғалады, 5 таңба — тепе-теңдік', () => {
    expect(bucketStats(8, 2_000_000_000).verdict.level).toBe('bad');
    expect(bucketStats(5, 2_000_000_000).verdict.level).toBe('good');
  });
});

describe('Форма валидациясы', () => {
  it('бос өріс — қате', () => {
    expect(validatePassword('').error).toBeTruthy();
  });
  it('тым ұзын — қате', () => {
    expect(validatePassword('a'.repeat(129)).error).toBeTruthy();
  });
  it('шетіндегі бос орын — ескерту ғана', () => {
    const r = validatePassword(' abc ');
    expect(r.error).toBeNull();
    expect(r.warning).toBeTruthy();
  });
});

describe('detect.js', () => {
  it('40 hex таңба → толық хеш', () => {
    expect(detectInput('5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8')).toBe(FULL_HASH);
  });
  it('5 hex таңба → префикс', () => {
    expect(detectInput('44566')).toBe(PREFIX);
    expect(detectInput('5baa6')).toBe(PREFIX);
  });
  it('қалғаны → құпиясөз', () => {
    expect(detectInput('ayagoz123*')).toBe(PASSWORD);
    expect(detectInput('zzzzz')).toBe(PASSWORD);
  });
});

describe('dictionary.js', () => {
  it('«password» хешін сөздіктен табады', async () => {
    const r = await dictionaryAttack('5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8', ['admin', 'password', 'qwerty']);
    expect(r.found).toBe('password');
    expect(r.tried).toBe(2);
  });
  it('сөздікте жоқ болса — null', async () => {
    const r = await dictionaryAttack('0000000000000000000000000000000000000000', ['admin', 'qwerty']);
    expect(r.found).toBeNull();
    expect(r.tried).toBe(2);
  });
  it('wordlist қайталанбайды', () => {
    expect(parseWordlist('a\nb\na\n\n  c  ').length).toBe(3);
  });
});
