// Real Myanmar astrological calculations.
// Astrological-day formulas: Yan Naing Aye, "Algorithm, Program and Calculation
// of Myanmar Calendar" (Cool Emerald). Weekday code wd: 0=Sat,1=Sun,...,6=Fri.
// Month mm: 1=Tagu ... 12=Tabaung (first Waso counted as Waso=4).
// @ts-ignore - no types shipped
import mcal from 'myanmar-calendar';
import { DAY_SIGNS } from './data';

const MONTHS_EN = ['Tagu', 'Kason', 'Nayon', 'Waso', 'Wagaung', 'Tawthalin', 'Thadingyut', 'Tazaungmon', 'Nadaw', 'Pyatho', 'Tabodwe', 'Tabaung'];
const MONTHS_MM = ['တန်ခူး', 'ကဆုန်', 'နယုန်', 'ဝါဆို', 'ဝါခေါင်', 'တော်သလင်း', 'သီတင်းကျွတ်', 'တန်ဆောင်မုန်း', 'နတ်တော်', 'ပြာသို', 'တပို့တွဲ', 'တပေါင်း'];
const MONTH_LEN = [29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30];

export interface MyanmarParts { year: number; month: number; monthName: string; day: number; phase: string; fortnightDay: number }
export function myanmarParts(dateStr: string): MyanmarParts | null {
  let en = '';
  try { en = mcal.toMyanmar(new Date(dateStr + 'T12:00:00'), 'en') as string; } catch { return null; }
  // e.g. "23 Nayon, 1352" ; leap month may appear as "Second Waso" style names
  const m = en.match(/(\d+)\s+(.+?),\s*(\d+)/);
  if (!m) return null;
  const day = parseInt(m[1], 10);
  const year = parseInt(m[3], 10);
  let month = MONTHS_EN.findIndex((x) => m[2].includes(x)) + 1;
  if (month === 0) month = 4;
  const phase = day <= 15 ? (day === 15 ? 'လပြည့်' : 'လဆန်း') : 'လဆုတ်';
  const fortnightDay = day - 15 * Math.floor(day / 16);
  return { year, month, monthName: MONTHS_MM[month - 1], day, phase, fortnightDay };
}

export interface AstroDay { name: string; kind: 'good' | 'bad' | 'neutral'; text: string }
export function astroDays(dateStr: string): AstroDay[] {
  const p = myanmarParts(dateStr);
  if (!p) return [];
  const jsDay = new Date(dateStr + 'T12:00:00').getDay();
  const wd = (jsDay + 1) % 7; // Sat=0..Fri=6
  const mm = p.month, md = p.day;
  const mml = Math.max(MONTH_LEN[mm - 1], md);
  const d = md - 15 * Math.floor(md / 16);
  const out: AstroDay[] = [];
  const add = (cond: boolean, name: string, kind: AstroDay['kind'], text: string) => { if (cond) out.push({ name, kind, text }); };

  add(md === 8 || md === 15 || md === 23 || md === mml, 'ဥပုသ်နေ့', 'good', 'လပြည့်/လကွယ်/လဆန်း-လဆုတ် ၈ ရက် — ကုသိုလ်ပြုရန် အကောင်းဆုံးနေ့။');
  add(md === 7 || md === 14 || md === 22 || md === mml - 1, 'အဖိတ်နေ့', 'neutral', 'ဥပုသ်နေ့၏ အကြိုနေ့။');
  // Yatyaza
  const m1 = mm % 4;
  const wd1 = Math.floor(m1 / 2) + 4;
  const wd2 = ((1 - Math.floor(m1 / 2)) + (m1 % 2)) * (1 + 2 * (m1 % 2));
  add(wd === wd1 || wd === wd2, 'ရက်ရာဇာ', 'good', 'မင်္ဂလာကိစ္စများ ဆောင်ရွက်ရန် အကောင်းဆုံးရက်။');
  // Pyathada
  const pyWda = [1, 3, 3, 0, 2, 1, 2];
  add(m1 === pyWda[wd], 'ပြဿဒါး', 'bad', 'ပျက်စီးတတ်သည်ဟု ဆိုသော ရက် — အရေးကြီးကိစ္စ ရှောင်ပါ။');
  add(m1 === 0 && wd === 4, 'မွန်းလွဲပြဿဒါး', 'bad', 'နေ့လယ်ပိုင်းတွင် ပြဿဒါး ကျသည်။');
  // Thamanyo
  const tm1 = mm - 1 - Math.floor(mm / 9);
  const twd1 = (tm1 * 2 - Math.floor(tm1 / 8)) % 7;
  add(((wd + 7 - twd1) % 7) <= 1, 'သမားညို', 'bad', 'ဆုံးရှုံးတတ်သည်ဟု ဆိုသော ရက်။');
  add(d === [5, 8, 3, 7, 2, 4, 1][wd], 'အမြိတ္တစုတ်', 'good', 'အဆိုးအားလုံး ကြေပျက်စေသော အကောင်းဆုံးရက်။');
  add(d === [7, 1, 4, 8, 9, 6, 3][wd], 'ဝါရမိတ္တုကြီး', 'bad', 'နှောင့်နှေးပျက်စီးတတ်သော ရက်။');
  add(12 - d === (wd + 6) % 7, 'ဝါရမိတ္တုငယ်', 'bad', 'နှောင့်နှေးတတ်သော ရက်။');
  add(d === [8, 1, 4, 6, 9, 8, 7][wd], 'ရက်ပုပ်', 'bad', 'ညစ်နွမ်းတတ်သည်ဟု ဆိုသော ရက်။');
  add(d === [1, 2, 6, 6, 5, 6, 7][wd] || d === [0, 1, 0, 0, 0, 3, 3][wd] || (d === 4 && wd === 5), 'သမားဖြူ', 'bad', 'ဆုံးရှုံးတတ်သည်ဟု ဆိုသော ရက်။');
  add(md === [26, 21, 2, 10, 18, 2, 21][wd] || md === [17, 19, 1, 0, 9, 0, 0][wd] ||
    (md === 2 && wd === 1) || ((md === 12 || md === 4 || md === 18) && wd === 2), 'နဂါးပေါ်', 'neutral', 'တပိုင်းတစ ဖြစ်တတ်သော ရက်။');
  const ym1 = (mm % 2 ? mm : (mm + 9) % 12);
  add(d === ((ym1 + 4) % 12) + 1, 'ရက်ယုတ်မာ', 'bad', 'ရှောင်သင့်သော ရက်။');
  add(d === ((Math.floor((mm % 12) / 2) + 4) % 6) + 1, 'မဟာရက်ကြမ်း', 'bad', 'ရှောင်ရမည်ဟု ဆိုသော ရက်ကြမ်း။');
  add(d === [8, 8, 2, 2, 9, 3, 3, 5, 1, 4, 7, 4][mm - 1], 'ရှမ်းရက်', 'bad', 'ရှောင်သင့်သော ရက်။');
  const naga = ['အနောက်', 'မြောက်', 'အရှေ့', 'တောင်'][Math.floor((mm % 12) / 3)];
  out.push({ name: `နဂါးခေါင်းလှည့် — ${naga}`, kind: 'neutral', text: `ဒီလတွင် နဂါးခေါင်းသည် ${naga}အရပ်သို့ လှည့်သည်။ ခရီးထွက်လျှင် ထိုအရပ်ကို သတိထားပါ။` });
  return out;
}

export function nakhat(myanmarYear: number) {
  const r = ((myanmarYear % 3) + 3) % 3;
  return [
    { name: 'ဘီလူး နက္ခတ်', text: 'ရဲရင့်အားမာန်ရှိပြီး ခက်ခဲသောအလုပ်များကို လုပ်နိုင်သူ။ ဒေါသကို ထိန်းနိုင်လျှင် ကြီးပွားမည်။' },
    { name: 'နတ် နက္ခတ်', text: 'ကံကောင်းပြီး လူအများ၏ စောင့်ရှောက်မှုကို ရတတ်သူ။ ကုသိုလ်ကံ အကျိုးပေးသည်။' },
    { name: 'လူ နက္ခတ်', text: 'လူမှုဆက်ဆံရေးကောင်းပြီး ကြိုးစားမှုဖြင့် အောင်မြင်သူ။' },
  ][r];
}

// Mahabote planetary periods (108-year cycle), starting from birth planet.
// Sequence Sun6 Moon15 Mars8 Mercury17 Saturn10 Jupiter19 Rahu12 Venus21.
const PERIOD_ORDER = [0, 1, 2, 3, 6, 4, 7, 5]; // sign ids
const PERIOD_YEARS: Record<number, number> = { 0: 6, 1: 15, 2: 8, 3: 17, 6: 10, 4: 19, 7: 12, 5: 21 };
export interface Period { signId: number; planet: string; years: number; fromAge: number; toAge: number; current: boolean }
export function planetaryPeriods(birthSignId: number, birthDate: string, on = new Date()) {
  const start = PERIOD_ORDER.indexOf(birthSignId);
  const ageYears = (on.getTime() - new Date(birthDate + 'T12:00:00').getTime()) / (365.2425 * 86400000);
  const periods: Period[] = [];
  let acc = 0;
  for (let i = 0; i < 8; i++) {
    const sid = PERIOD_ORDER[(start + i) % 8];
    const yrs = PERIOD_YEARS[sid];
    periods.push({
      signId: sid, planet: DAY_SIGNS.find((s) => s.id === sid)?.planet ?? '', years: yrs,
      fromAge: acc, toAge: acc + yrs, current: ageYears >= acc && ageYears < acc + yrs,
    });
    acc += yrs;
  }
  const current = periods.find((p) => p.current) ?? periods[periods.length - 1];
  // sub-period inside current major period, proportional (major*sub/108)
  let sub: { planet: string; signId: number } | null = null;
  if (current) {
    const into = ageYears - current.fromAge;
    const sStart = PERIOD_ORDER.indexOf(current.signId);
    let sAcc = 0;
    for (let i = 0; i < 8; i++) {
      const sid = PERIOD_ORDER[(sStart + i) % 8];
      const len = (current.years * PERIOD_YEARS[sid]) / 108;
      if (into >= sAcc && into < sAcc + len) { sub = { signId: sid, planet: DAY_SIGNS.find((s) => s.id === sid)?.planet ?? '' }; break; }
      sAcc += len;
    }
  }
  return { periods, current, sub, ageYears };
}

export function moonPhase(date = new Date()) {
  const synodic = 29.530588853;
  const known = Date.UTC(2000, 0, 6, 18, 14); // known new moon
  const age = (((date.getTime() - known) / 86400000) % synodic + synodic) % synodic;
  const illum = Math.round((1 - Math.cos((2 * Math.PI * age) / synodic)) / 2 * 100);
  const names = ['လကွယ် (New Moon)', 'လဆန်းစ (Waxing Crescent)', 'လဆန်း ၈ ရက် (First Quarter)', 'လပြည့်ခါနီး (Waxing Gibbous)',
    'လပြည့် (Full Moon)', 'လဆုတ်စ (Waning Gibbous)', 'လဆုတ် ၈ ရက် (Last Quarter)', 'လကွယ်ခါနီး (Waning Crescent)'];
  const idx = Math.floor(((age / synodic) * 8) + 0.5) % 8;
  return { age: Math.round(age * 10) / 10, illum, name: names[idx] };
}

/** Real auspicious-day scoring using traditional astro days. */
export function auspiciousReal(signId: number, purpose: string, count = 5) {
  const out: { date: string; score: number; weekday: string; marks: string[] }[] = [];
  const today = new Date();
  for (let i = 1; i <= 90; i++) {
    const d = new Date(today.getTime() + i * 86400000);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const marks = astroDays(iso);
    let score = 60;
    for (const m of marks) score += m.kind === 'good' ? 14 : m.kind === 'bad' ? -12 : 0;
    if (d.getDay() === signId) score += 6;
    out.push({
      date: iso, score: Math.max(5, Math.min(99, score)),
      weekday: DAY_SIGNS.find((x) => x.id === d.getDay())?.name ?? '',
      marks: marks.filter((m) => m.kind !== 'neutral').map((m) => m.name),
    });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, count).sort((a, b) => a.date.localeCompare(b.date));
}
