import { describe, it, expect } from 'vitest';
import { daySignId, mahabote, myanmarYear, myanmarDate, lifePath, numberScore, compatibility, zodiacOf, chineseZodiac, reading } from './engine';
import { TAROT, DREAMS, DAY_SIGNS } from './data';

describe('day sign', () => {
  it('1990-06-15 was Friday', () => expect(daySignId('1990-06-15')).toBe(5));
  it('Wednesday afternoon is Rahu', () => {
    // 2026-12-23 is Wednesday
    expect(daySignId('2026-12-23', '09:00')).toBe(3);
    expect(daySignId('2026-12-23', '13:00')).toBe(7);
  });
  it('has 8 signs', () => expect(DAY_SIGNS).toHaveLength(8));
});
describe('mahabote (verified examples)', () => {
  it('Friday 15 Jun 1990 -> ME 1352, Yaza', () => {
    const m = mahabote('1990-06-15');
    expect(m.year).toBe(1352);
    expect(m.house.en).toBe('Yaza');
  });
  it('Saturday 14 Mar 1987 -> ME 1348, Marana', () => {
    const m = mahabote('1987-03-14');
    expect(m.year).toBe(1348);
    expect(m.house.en).toBe('Marana');
  });
  it('Monday 14 May 1990 -> ME 1352, Puti', () => {
    expect(mahabote('1990-05-14').house.en).toBe('Puti');
  });
});
describe('calendar', () => {
  it('converts to Myanmar date', () => expect(myanmarDate('1990-06-15')).toContain('၁၃၅၂'));
  it('myanmar year before Thingyan', () => expect(myanmarYear('2026-01-15')).toBe(1387));
});
describe('numerology', () => {
  it('life path reduces', () => expect(lifePath('1990-06-15')).toBe(4)); // 1+9+9+0+0+6+1+5=31->4
  it('phone score in range', () => {
    const r = numberScore('09446941632')!;
    expect(r.score).toBeGreaterThanOrEqual(30);
    expect(r.score).toBeLessThanOrEqual(99);
    expect(r.pairs).toHaveLength(10);
  });
});
describe('compatibility symmetric', () => {
  it('a-b equals b-a', () => expect(compatibility(0, 5).percent).toBe(compatibility(5, 0).percent));
});
describe('zodiac', () => {
  it('15 Jun is Gemini', () => expect(zodiacOf('1990-06-15').name).toContain('Gemini'));
  it('2024 is Dragon', () => expect(chineseZodiac(2024).name).toContain('Dragon'));
  it('2026 is Horse', () => expect(chineseZodiac(2026).name).toContain('Horse'));
});
describe('content counts', () => {
  it('tarot 78', () => expect(TAROT).toHaveLength(78));
  it('dreams 200+', () => expect(DREAMS.length).toBeGreaterThanOrEqual(200));
  it('reading deterministic', () => expect(reading(5, '2026-12-28', 'love')).toEqual(reading(5, '2026-12-28', 'love')));
});
