import { DAY_SIGNS, DIGIT_MEANING, MAHABOTE, ZODIAC, CHINESE_ZODIAC } from './data';
import { EXTRA, SIGN_FLAVOR } from './readings';
// @ts-ignore - no types shipped
import mcal from 'myanmar-calendar';

export function hashCode(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}
export const pick = <T,>(arr: T[], seed: string) => arr[hashCode(seed) % arr.length];
export const scoreFrom = (seed: string, min = 45, max = 98) => min + (hashCode(seed) % (max - min + 1));

/** Birth weekday sign id. Wednesday 12:00+ = Rahu (7). birthTime "HH:MM" optional. */
export function daySignId(dateStr: string, birthTime?: string): number {
  const d = new Date(dateStr + 'T12:00:00');
  const wd = d.getDay();
  if (wd === 3 && birthTime && birthTime >= '12:00') return 7;
  return wd;
}
export function myanmarDate(dateStr: string): string {
  try { return mcal.toMyanmar(new Date(dateStr + 'T12:00:00')) as string; } catch { return ''; }
}
export function myanmarYear(dateStr: string): number {
  const en = (() => { try { return mcal.toMyanmar(new Date(dateStr + 'T12:00:00'), 'en') as string; } catch { return ''; } })();
  const m = en.match(/(\d{3,4})\s*$/);
  if (m) return parseInt(m[1], 10);
  const d = new Date(dateStr + 'T12:00:00');
  return d.getFullYear() - (d.getMonth() > 3 || (d.getMonth() === 3 && d.getDate() >= 17) ? 638 : 639);
}
export function toGregorian(mmText: string): string {
  try { const g = mcal.toGregorian(mmText); return g ? new Date(g).toISOString().slice(0, 10) : ''; } catch { return ''; }
}
/** Traditional Mahabote: index = (MyanmarYear - weekdayCode) mod 7, Saturday=0..Friday=6 */
export function mahabote(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00');
  const weekdayCode = (d.getDay() + 1) % 7; // Sat(6)->0, Sun(0)->1 ... Fri(5)->6
  const year = myanmarYear(dateStr);
  const index = (((year - weekdayCode) % 7) + 7) % 7;
  // planet in each house for this year
  const houses = MAHABOTE.map((h, i) => {
    const code = (((year - i) % 7) + 7) % 7; // weekday code sitting in house i
    const jsDay = (code + 6) % 7;
    return { ...h, weekday: DAY_SIGNS.find((s) => s.id === jsDay)?.name ?? '', mine: i === index };
  });
  return { year, index, house: MAHABOTE[index], houses };
}
export function eightBote(dateStr: string): number {
  return hashCode('bote' + dateStr) % 8;
}
export function nawin(dateStr: string): number {
  return (myanmarYear(dateStr) + new Date(dateStr + 'T12:00:00').getDay()) % 9;
}
export function ageOf(dateStr: string, on = new Date()) {
  const b = new Date(dateStr + 'T12:00:00');
  let years = on.getFullYear() - b.getFullYear();
  let months = on.getMonth() - b.getMonth();
  let days = on.getDate() - b.getDate();
  if (days < 0) { months--; days += 30; }
  if (months < 0) { years--; months += 12; }
  const totalDays = Math.floor((on.getTime() - b.getTime()) / 86400000);
  return { years, months, days, totalDays };
}
export function reduceDigit(n: number): number {
  let x = Math.abs(n);
  while (x > 9) x = String(x).split('').reduce((a, c) => a + Number(c), 0);
  return x;
}
export function lifePath(dateStr: string): number {
  return reduceDigit(dateStr.replace(/\D/g, '').split('').reduce((a, c) => a + Number(c), 0));
}
const MM_DIGITS = '၀၁၂၃၄၅၆၇၈၉';
export function nameNumber(name: string): number {
  // Burmese + Latin letter values (Pythagorean-style for Latin; stroke order group for Burmese)
  let sum = 0;
  for (const ch of name.replace(/\s+/g, '')) {
    const mm = MM_DIGITS.indexOf(ch);
    if (mm >= 0) { sum += mm; continue; }
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0x1000 && code <= 0x109f) sum += (code - 0x1000) % 9 + 1;
    else if (/[a-z]/i.test(ch)) sum += (ch.toLowerCase().charCodeAt(0) - 96 - 1) % 9 + 1;
  }
  return reduceDigit(sum);
}
export function numberScore(raw: string) {
  const digits = raw.replace(/\D/g, '').split('').map(Number);
  if (!digits.length) return null;
  const perDigit = digits.map((d) => ({ d, ...DIGIT_MEANING[d] }));
  const avg = perDigit.reduce((a, x) => a + x.score, 0) / digits.length;
  const pairs: { pair: string; good: boolean; text: string }[] = [];
  for (let i = 0; i + 1 < digits.length; i++) {
    const a = digits[i], b = digits[i + 1];
    const good = DIGIT_MEANING[a].score + DIGIT_MEANING[b].score >= 170;
    pairs.push({ pair: `${a}${b}`, good, text: good ? 'ကံကောင်းသောအတွဲ — စီးပွားနှင့် ဆက်ဆံရေး အကျိုးပေးသည်။' : 'သာမန်အတွဲ — သတိထားလုပ်ဆောင်ပါက အဆင်ပြေမည်။' });
  }
  const root = reduceDigit(digits.reduce((a, b) => a + b, 0));
  const bonus = (DIGIT_MEANING[root].score - 75) / 2;
  const score = Math.max(30, Math.min(99, Math.round(avg + bonus)));
  return { digits, perDigit, pairs, root, score, goodDigits: [...new Set(digits.filter((d) => DIGIT_MEANING[d].score >= 85))], badDigits: [...new Set(digits.filter((d) => DIGIT_MEANING[d].score < 70))] };
}
// Planet friendship for compatibility (traditional-ish symmetric table)
const FRIEND: Record<number, number[]> = {
  0: [1, 4, 5], 1: [0, 3, 4], 2: [4, 5, 6], 3: [1, 5, 7], 7: [3, 6, 5], 4: [0, 1, 2], 5: [0, 2, 3], 6: [2, 7, 5],
};
export function compatibility(a: number, b: number, kind = 'love'): { percent: number; text: string } {
  let base = 62;
  if (a === b) base = 78;
  else if (FRIEND[a]?.includes(b) && FRIEND[b]?.includes(a)) base = 90;
  else if (FRIEND[a]?.includes(b) || FRIEND[b]?.includes(a)) base = 80;
  const percent = Math.min(99, base + (hashCode(`compat${Math.min(a, b)}-${Math.max(a, b)}-${kind}`) % 9));
  const label = { love: 'ချစ်ရေး', marriage: 'လက်ထပ်ဖော်', business: 'စီးပွားဖက်', family: 'မိတ်ဆွေ/မိသားစု' }[kind] ?? 'တိုက်ဆိုင်မှု';
  const text = percent >= 88 ? `${label} တိုက်ဆိုင်မှု အလွန်ကောင်းသည်။ နားလည်မှုနှင့် ယုံကြည်မှု ခိုင်မာပြီး အတူတကွ တိုးတက်နိုင်သည်။`
    : percent >= 75 ? `${label} တိုက်ဆိုင်မှု ကောင်းသည်။ အနည်းငယ် ညှိနှိုင်းနားလည်မှုရှိလျှင် ရေရှည်အဆင်ပြေမည်။`
    : `${label} တိုက်ဆိုင်မှု အလယ်အလတ်ဖြစ်သည်။ စိတ်ရှည်မှုနှင့် ပွင့်လင်းစွာ ပြောဆိုမှုက ဆက်ဆံရေးကို ကောင်းမွန်စေမည်။`;
  return { percent, text };
}
export function zodiacOf(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00');
  const m = d.getMonth() + 1, day = d.getDate();
  const v = m * 100 + day;
  return ZODIAC.find((z) => {
    const f = z.from[0] * 100 + z.from[1], t = z.to[0] * 100 + z.to[1];
    return f <= t ? v >= f && v <= t : v >= f || v <= t;
  }) ?? ZODIAC[0];
}
export function chineseZodiac(year: number) {
  // 2024 = Dragon (index 4 in list starting Rat). Chinese new year approx Feb 4 boundary handled by caller year adjust if needed.
  const idx = (((year - 2024 + 4) % 12) + 12) % 12;
  return CHINESE_ZODIAC[idx];
}
export type Category = 'general' | 'love' | 'money' | 'work' | 'education' | 'health' | 'travel' | 'family' | 'spirit';
export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'general', label: 'ယေဘုယျ' }, { id: 'love', label: 'ချစ်ရေး' }, { id: 'money', label: 'စီးပွား/ငွေရေး' },
  { id: 'work', label: 'အလုပ်အကိုင်' }, { id: 'education', label: 'ပညာရေး' }, { id: 'health', label: 'ကျန်းမာရေး' },
  { id: 'travel', label: 'ခရီးသွားရေး' }, { id: 'family', label: 'မိသားစု' }, { id: 'spirit', label: 'ဘာသာရေး/စိတ်ချမ်းသာ' },
];
const BASE_BANKS: Partial<Record<Category, { open: string[]; mid: string[]; advice: string[] }>> = {
  general: {
    open: ['ဒီကာလတွင် ကံဇာတာ တက်နေပြီး လုပ်ဆောင်မှုတိုင်း အကျိုးရလဒ် ကောင်းမည်။', 'စိတ်တည်ငြိမ်ပြီး ဆုံးဖြတ်ချက်များ မှန်ကန်မည့် ကာလဖြစ်သည်။', 'မိတ်ဆွေကောင်းများ၏ အကူအညီ ရရှိမည့် ကာလဖြစ်သည်။', 'အပြောင်းအလဲကောင်းများ ရောက်လာမည့် ကာလဖြစ်သည်။'],
    mid: ['အလုပ်အကိုင်နှင့် ငွေကြေးဘက်တွင် တိုးတက်မှု မြင်ရမည်။', 'စောင့်ဆိုင်းနေသော ကိစ္စများ အဖြေရလာမည်။', 'အခွင့်အရေးသစ်များ ပေါ်လာသဖြင့် အဆင်သင့်ရှိပါ။', 'မိသားစုအတွင်း သာယာမှုရှိပြီး စိတ်ချမ်းသာရမည်။'],
    advice: ['မနက်ခင်း ကုသိုလ်ပြုပြီး မေတ္တာပို့ပါ။', 'အလျင်မလိုဘဲ သေချာစဉ်းစားပြီး လုပ်ဆောင်ပါ။', 'ကတိပေးထားသည်များကို အချိန်မီ ဖြည့်ဆည်းပါ။'],
  },
  love: {
    open: ['ချစ်ရေးကံ ကောင်းနေပြီး ချစ်သူနှင့် နားလည်မှု ပိုမိုခိုင်မာမည်။', 'တစ်ကိုယ်တည်းသမားများအတွက် တွေ့ဆုံမှုကောင်း ရှိလာနိုင်သည်။', 'ချစ်သူ၏ ဂရုစိုက်မှုကို ပိုမိုခံစားရမည့် ကာလဖြစ်သည်။'],
    mid: ['အသေးအဖွဲ စကားများမှုကို ရှောင်ပြီး ပွင့်လင်းစွာ ပြောဆိုပါ။', 'အတူတကွ အချိန်ပေးခြင်းက ဆက်ဆံရေးကို ပိုခိုင်မာစေမည်။', 'လက်ဆောင်အသေးလေးတစ်ခုက စိတ်ချမ်းသာမှု ပေးမည်။'],
    advice: ['ချစ်သူ၏ စကားကို သေချာနားထောင်ပါ။', 'သံသယစိတ်ကို လျှော့ပြီး ယုံကြည်မှု တည်ဆောက်ပါ။', 'ကျေးဇူးတင်စကား ပြောဖို့ မမေ့ပါနှင့်။'],
  },
  money: {
    open: ['ငွေဝင်ကံ ကောင်းနေပြီး မမျှော်လင့်သော ဝင်ငွေ ရနိုင်သည်။', 'စီးပွားရေးတွင် အမြတ်အစွန်း တိုးလာမည့် ကာလဖြစ်သည်။', 'စုဆောင်းမှုများ တိုးပွားလာမည့် ကာလဖြစ်သည်။'],
    mid: ['ရင်းနှီးမြှုပ်နှံမှုမလုပ်မီ သေချာလေ့လာပါ။', 'အသုံးစရိတ်ကို စာရင်းမှတ်ပြီး ထိန်းချုပ်ပါ။', 'အကြွေးပေးစရာရှိလျှင် အချိန်မီ ဆပ်ပါက ကံပွင့်မည်။'],
    advice: ['ဝင်ငွေ၏ တစ်စိတ်တစ်ပိုင်းကို မဖြစ်မနေ စုပါ။', 'လောင်းကစားနှင့် စွန့်စားမှုကြီးများကို ရှောင်ပါ။', 'ဒါနပြုခြင်းက ငွေကံကို ပိုပွင့်စေသည်။'],
  },
  work: {
    open: ['အလုပ်တွင် အသိအမှတ်ပြုမှု ရပြီး ရာထူးတိုးရန် အခွင့်အရေး ရှိသည်။', 'ပရောဂျက်သစ်များ အောင်မြင်မည့် ကာလဖြစ်သည်။', 'အထက်လူကြီး၏ ယုံကြည်မှု ရရှိမည်။'],
    mid: ['အဖွဲ့လိုက်လုပ်ဆောင်မှုတွင် ဦးဆောင်မှု ပြပါ။', 'အလုပ်ပြောင်းရန် စဉ်းစားနေလျှင် သေချာချိန်ဆပါ။', 'ကျွမ်းကျင်မှုသစ် သင်ယူခြင်းက အကျိုးများမည်။'],
    advice: ['အချိန်စီမံမှုကို တိတိကျကျ လုပ်ပါ။', 'လုပ်ဖော်ကိုင်ဖက်များနှင့် ဆက်ဆံရေး ကောင်းအောင်နေပါ။', 'အလုပ်ကို အရည်အသွေးမြင့်အောင် အာရုံစိုက်ပါ။'],
  },
  education: {
    open: ['ပညာရေးကံ ကောင်းပြီး သင်ယူသမျှ မှတ်မိလွယ်မည်။', 'စာမေးပွဲများတွင် ရလဒ်ကောင်း ရနိုင်သည်။', 'ဆရာသမားများ၏ လမ်းညွှန်မှု ကောင်းစွာ ရရှိမည်။'],
    mid: ['နေ့စဉ် အချိန်ဇယားဖြင့် စာကျက်ပါ။', 'နားမလည်သောအပိုင်းကို ချက်ချင်းမေးမြန်းပါ။', 'စာဖတ်ချိန်နှင့် အနားယူချိန် မျှတပါစေ။'],
    advice: ['ဖုန်းသုံးချိန်လျှော့ပြီး စာကို အာရုံစိုက်ပါ။', 'မှတ်စုရေးပြီး ပြန်လည်လေ့ကျင့်ပါ။', 'ယုံကြည်မှုအပြည့်ဖြင့် ဖြေဆိုပါ။'],
  },
  health: {
    open: ['ကျန်းမာရေး ယေဘုယျကောင်းမွန်ပြီး စွမ်းအင်ပြည့်ဝနေမည်။', 'စိတ်ဖိစီးမှု လျော့နည်းလာမည့် ကာလဖြစ်သည်။', 'အိပ်ရေးဝပြီး ကိုယ်လက်ပေါ့ပါးနေမည်။'],
    mid: ['အစားအသောက် ပုံမှန်စားပြီး ရေများများသောက်ပါ။', 'နေ့စဉ် လမ်းလျှောက်ခြင်း သို့မဟုတ် လေ့ကျင့်ခန်း လုပ်ပါ။', 'မျက်စိနှင့် ကျောရိုးကို ဂရုစိုက်ပါ။'],
    advice: ['ညဉ့်နက်အောင် မနေပါနှင့်။', 'မတည့်သော အစားအစာများကို ရှောင်ပါ။', 'တရားထိုင်ခြင်းက စိတ်ကို တည်ငြိမ်စေသည်။'],
  },
  travel: {
    open: ['ခရီးသွားကံ ကောင်းပြီး ခရီးစဉ်များ အဆင်ပြေချောမွေ့မည်။', 'ခရီးတွင် မိတ်ဆွေကောင်းများ တွေ့ဆုံရမည်။', 'ရည်ရွယ်ထားသော ခရီးအတွက် အချိန်ကောင်း ဖြစ်သည်။'],
    mid: ['ခရီးမထွက်မီ ပစ္စည်းစာရင်း သေချာစစ်ပါ။', 'ယာဉ်မောင်းလျှင် သတိထားပြီး အနားယူပါ။', 'ငွေနှင့် စာရွက်စာတမ်းများကို လုံခြုံအောင် သိမ်းပါ။'],
    advice: ['ထွက်ခွာမီ ကုသိုလ်ပြု၍ မေတ္တာပို့ပါ။', 'ကံကောင်းအရပ်ဘက်သို့ ဦးစွာ ခြေလှမ်းပါ။', 'အရေးပေါ်ဆက်သွယ်ရန် နံပါတ်များ မှတ်ထားပါ။'],
  },
};
export function reading(signId: number, period: string, cat: Category): { text: string; score: number } {
  const seed = `${signId}|${period}|${cat}`;
  const base = BASE_BANKS[cat] ?? { open: [], mid: [], advice: [] };
  const extra = EXTRA[cat] ?? { open: [], mid: [], advice: [] };
  const bank = { open: [...base.open, ...extra.open], mid: [...base.mid, ...extra.mid], advice: [...base.advice, ...extra.advice] };
  const score = scoreFrom(seed, 55, 98);
  const tier = score >= 85 ? 'ကံအလွန်ကောင်းသော ကာလဖြစ်သည်။' : score >= 70 ? 'ကံကောင်းသော ကာလဖြစ်သည်။' : 'သတိထားလုပ်ဆောင်ရမည့် ကာလဖြစ်သော်လည်း ကြိုးစားမှုက အကျိုးပေးမည်။';
  const text = `${tier} ${pick(bank.open, seed + 'o')} ${pick(bank.mid, seed + 'm')} ${SIGN_FLAVOR[signId] ?? ''} အကြံပြုချက် — ${pick(bank.advice, seed + 'a')}`;
  return { text, score };
}
export function luckyOf(signId: number, dateStr: string) {
  const sign = DAY_SIGNS.find((s) => s.id === signId) ?? DAY_SIGNS[0];
  const seed = `lucky${signId}|${dateStr}`;
  const colors = ['အနီ', 'အဝါ', 'အစိမ်း', 'အပြာ', 'ခရမ်း', 'ပန်းရောင်', 'လိမ္မော်', 'အဖြူ', 'ရွှေ', 'ငွေ'];
  const dirs = ['အရှေ့', 'အရှေ့တောင်', 'တောင်', 'အနောက်တောင်', 'အနောက်', 'အနောက်မြောက်', 'မြောက်', 'အရှေ့မြောက်'];
  const gems = ['ပတ္တမြား', 'မြ', 'နီလာ', 'စိန်', 'ပုလဲ', 'သန္တာ', 'ဥဿဖယား', 'ဂေါ်မုတ်', 'ကျောက်စိမ်း', 'ခရမ်းစွဲ'];
  const flowers = ['စံပယ်', 'နှင်းဆီ', 'ကြာ', 'သပြေ', 'မေမြို့', 'ကံ့ကော်', 'ရွက်လှ', 'အောင်မဲညို', 'နေကြာ', 'သစ်ခွ'];
  const times = ['မနက် ၆–၈ နာရီ', 'မနက် ၉–၁၁ နာရီ', 'နေ့လယ် ၁၂–၂ နာရီ', 'ညနေ ၃–၅ နာရီ', 'ညနေ ၅–၇ နာရီ'];
  return {
    number: pick(sign.numbers, seed + 'n') * 10 + (hashCode(seed) % 10),
    number2: sign.numbers,
    color: pick(colors, seed + 'c'), direction: pick(dirs, seed + 'd'),
    gem: pick(gems, seed + 'g'), flower: pick(flowers, seed + 'f'),
    day: sign.name, time: pick(times, seed + 't'),
  };
}
export function auspiciousDays(signId: number, purpose: string, count = 5) {
  const out: { date: string; score: number; weekday: string }[] = [];
  const today = new Date();
  for (let i = 1; i <= 90 && out.length < 30; i++) {
    const d = new Date(today.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const wd = d.getDay();
    let s = scoreFrom(`aus${signId}|${purpose}|${iso}`, 50, 99);
    if (FRIEND[signId]?.includes(wd)) s = Math.min(99, s + 8);
    if (wd === signId) s = Math.min(99, s + 5);
    out.push({ date: iso, score: s, weekday: DAY_SIGNS.find((x) => x.id === wd)?.name ?? '' });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, count).sort((a, b) => a.date.localeCompare(b.date));
}
export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
