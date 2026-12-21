import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { TRANSLATIONS } from '../src/i18n.js';

describe('PulmoWarn v1 Hindi (i18n) Coverage', () => {
  it('every data-i18n key in legacy.html has a non-empty English and Hindi translation', () => {
    const html = readFileSync(resolve('legacy.html'), 'utf8');
    const re = /data-i18n="([^"]+)"/g;
    const keys = new Set();
    let m;
    while ((m = re.exec(html)) !== null) {
      keys.add(m[1]);
    }

    expect(keys.size).toBeGreaterThan(10);

    const missingEn = [];
    const missingHi = [];
    for (const key of keys) {
      if (!TRANSLATIONS.en[key] || !TRANSLATIONS.en[key].trim()) missingEn.push(key);
      if (!TRANSLATIONS.hi[key] || !TRANSLATIONS.hi[key].trim()) missingHi.push(key);
    }

    expect(missingEn, `Missing EN keys: ${missingEn.join(', ')}`).toEqual([]);
    expect(missingHi, `Missing HI keys: ${missingHi.join(', ')}`).toEqual([]);
  });
});
