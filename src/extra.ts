// Additional real calculations: approximate planetary positions, ascendant,
// Rahu Kalam, sunrise/sunset (Yangon), numerology cycles, biorhythm,
// lucky calendar, full moons. Planetary longitudes are low-precision
// astronomical approximations (mean elements + main corrections).
import { astroDays } from './astro';
import { myanmarDate } from './engine';

const D2R = Math.PI / 180;
const norm = (x: number) => ((x % 360) + 360) % 360;
export const ZODIAC_MM = ['မိဿ', 'ပြိဿ', 'မေထုန်', 'ကြကဋ်', 'သိဟ်', 'ကန်', 'တူ', 'ဗြိစ္ဆာ', 'ဓနု', 'မကာရ', 'ကုံ', 'မိန်'];
export const signOf = (lon: number) => Math.floor(norm(lon) / 30);

function julian(date: Date) { return date.getTime() / 86400000 + 2440587.5; }

export function planetPositions(date = new Date()) {
  const d = julian(date) - 2451545.0; // days since J2000
  // Sun (true longitude approx)
  const sunMean = norm(280.460 + 0.9856474 * d);
  const sunAnom = norm(357.528 + 0.9856003 * d) * D2R;
  const sun = norm(sunMean + 1.915 * Math.sin(sunAnom) + 0.020 * Math.sin(2 * sunAnom));
  // Moon (main terms)
  const moonMean = norm(218.316 + 13.176396 * d);
  const moonAnom = norm(134.963 + 13.064993 * d) * D2R;
  const moonElong = norm(297.850 + 12.190749 * d) * D2R;
  const moon = norm(moonMean + 6.289 * Math.sin(moonAnom) + 1.274 * Math.sin(2 * moonElong - moonAnom) + 0.658 * Math.sin(2 * moonElong));
  const mean = (l0: number, rate: number) => norm(l0 + rate * d);
  const list = [
    { name: 'နေ (Sun)', lon: sun },
    { name: 'လ (Moon)', lon: moon },
    { name: 'ဗုဒ္ဓဟူး (Mercury)', lon: mean(252.251, 4.092337) },
    { name: 'သောကြာ (Venus)', lon: mean(181.980, 1.602130) },
    { name: 'အင်္ဂါ (Mars)', lon: mean(355.453, 0.524033) },
    { name: 'ကြာသပတေး (Jupiter)', lon: mean(34.396, 0.083091) },
    { name: 'စနေ (Saturn)', lon: mean(49.954, 0.033371) },
    { name: 'ရာဟု (Rahu)', lon: mean(125.045, -0.052954) },
  ];
  return list.map((p) => ({ ...p, sign: ZODIAC_MM[signOf(p.lon)], deg: Math.round((norm(p.lon) % 30) * 10) / 10 }));
}

export function ascendant(date: Date, lat = 16.84, lon = 96.15) {
  const jd = julian(date);
  const t = (jd - 2451545.0) / 36525;
  let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * t * t;
  const lst = norm(gmst + lon) * D2R;
  const eps = 23.4393 * D2R;
  const latR = lat * D2R;
  const asc = Math.atan2(Math.cos(lst), -(Math.sin(lst) * Math.cos(eps) + Math.tan(latR) * Math.sin(eps)));
  const lonAsc = norm(asc / D2R);
  return { lon: lonAsc, sign: ZODIAC_MM[signOf(lonAsc)], deg: Math.round((lonAsc % 30) * 10) / 10 };
}

export function sunTimes(date = new Date(), lat = 16.84, lon = 96.15) {
  const start = new Date(date.getFullYear(), 0, 0);
  const doy = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const decl = -23.44 * Math.cos(((360 / 365) * (doy + 10)) * D2R) * D2R;
  const latR = lat * D2R;
  const cosH = (Math.cos(90.833 * D2R) - Math.sin(latR) * Math.sin(decl)) / (Math.cos(latR) * Math.cos(decl));
  const h = Math.acos(Math.max(-1, Math.min(1, cosH))) / D2R; // degrees
  const solarNoon = 12 + (82.5 - lon) * 4 / 60; // Myanmar standard meridian 82.5E? MMT = UTC+6:30 => 97.5E
  const noon = 12 + (97.5 - lon) * 4 / 60;
  void solarNoon;
  const fmt = (x: number) => `${String(Math.floor(x)).padStart(2, '0')}:${String(Math.round((x % 1) * 60)).padStart(2, '0')}`;
  return { sunrise: fmt(noon - h / 15), sunset: fmt(noon + h / 15), noon: fmt(noon) };
}

export function rahuKalam(date = new Date()) {
  // 8 parts of daytime; segment by weekday (Sun..Sat): 8,2,7,5,6,4,3 (1-indexed)
  const seg = [8, 2, 7, 5, 6, 4, 3][date.getDay()];
  const { sunrise, sunset } = sunTimes(date);
  const toMin = (s: string) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
  const part = (toMin(sunset) - toMin(sunrise)) / 8;
  const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
  return { from: fmt(toMin(sunrise) + part * (seg - 1)), to: fmt(toMin(sunrise) + part * seg) };
}

const reduce = (n: number, master = true) => {
  while (n > 9 && !(master && (n === 11 || n === 22 || n === 33))) n = String(n).split('').reduce((a, c) => a + Number(c), 0);
  return n;
};
export function numerologyCycles(birth: string, on = new Date()) {
  const [y, m, d] = birth.split('-').map(Number);
  const lifePath = reduce(String(y + m + d).split('').reduce((a, c) => a + Number(c), 0) + 0) || reduce(reduce(y) + reduce(m) + reduce(d));
  const personalYear = reduce(reduce(m) + reduce(d) + reduce(on.getFullYear()));
  const personalMonth = reduce(personalYear + reduce(on.getMonth() + 1));
  const personalDay = reduce(personalMonth + reduce(on.getDate()));
  const pinnacles = [
    reduce(reduce(m) + reduce(d)), reduce(reduce(d) + reduce(y)),
    0, reduce(reduce(m) + reduce(y)),
  ];
  pinnacles[2] = reduce(pinnacles[0] + pinnacles[1]);
  const challenges = [
    Math.abs(reduce(m) - reduce(d)), Math.abs(reduce(d) - reduce(y)), 0, Math.abs(reduce(m) - reduce(y)),
  ];
  challenges[2] = Math.abs(challenges[0] - challenges[1]);
  return { lifePath: reduce(reduce(y) + reduce(m) + reduce(d)), personalYear, personalMonth, personalDay, pinnacles, challenges, birthday: reduce(d), attitude: reduce(reduce(m) + reduce(d)) };
}

export function nameNumbers(name: string) {
  const table: Record<string, number> = {};
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((c, i) => { table[c] = (i % 9) + 1; });
  let soul = 0, personality = 0, total = 0;
  for (const c of name.toUpperCase()) {
    if (!table[c]) continue;
    total += table[c];
    if ('AEIOU'.includes(c)) soul += table[c]; else personality += table[c];
  }
  return { soul: reduce(soul), personality: reduce(personality), destiny: reduce(total) };
}

export function biorhythm(birth: string, on = new Date()) {
  const days = Math.floor((on.getTime() - new Date(birth + 'T12:00:00').getTime()) / 86400000);
  const cyc = (len: number) => Math.round(Math.sin((2 * Math.PI * days) / len) * 100);
  return { physical: cyc(23), emotional: cyc(28), intellectual: cyc(33), days };
}

export function luckyCalendar(year: number, month: number) {
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: days }, (_, i) => {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
    const marks = astroDays(iso);
    const good = marks.some((x) => x.kind === 'good');
    const bad = marks.some((x) => x.kind === 'bad');
    return { day: i + 1, iso, weekday: new Date(iso + 'T12:00:00').getDay(), good, bad, mm: myanmarDate(iso), marks: marks.map((x) => x.name) };
  });
}

export function upcomingFullMoons(count = 6) {
  const synodic = 29.530588853;
  const known = Date.UTC(2000, 0, 6, 18, 14);
  const now = Date.now();
  const age = (((now - known) / 86400000) % synodic + synodic) % synodic;
  let next = now + (synodic / 2 - age + (age > synodic / 2 ? synodic : 0)) * 86400000;
  return Array.from({ length: count }, () => {
    const d = new Date(next); next += synodic * 86400000;
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { iso, mm: myanmarDate(iso) };
  });
}

export const PLANET_MANTRA: Record<number, { mantra: string; gem: string; donate: string }> = {
  0: { mantra: 'ဥုံ ဟရင် အာဒိတျာယ နမော', gem: 'ပတ္တမြား (Ruby)', donate: 'အနီရောင်ပန်း၊ ဖယောင်းတိုင်' },
  1: { mantra: 'ဥုံ စန္ဒြာယ နမော', gem: 'ပုလဲ (Pearl)', donate: 'အဖြူရောင်ပန်း၊ နို့' },
  2: { mantra: 'ဥုံ အင်္ဂါရကာယ နမော', gem: 'သန္တာ (Coral)', donate: 'အနီရောင်အဝတ်၊ ပဲဟင်း' },
  3: { mantra: 'ဥုံ ဗုဒ္ဓါယ နမော', gem: 'မြ (Emerald)', donate: 'အစိမ်းရောင်ဟင်းသီးဟင်းရွက်' },
  4: { mantra: 'ဥုံ ဂုရုဝေ နမော', gem: 'ဥဿဖရား (Yellow Sapphire)', donate: 'အဝါရောင်ပန်း၊ သစ်သီး' },
  5: { mantra: 'ဥုံ သောကြာယ နမော', gem: 'စိန် (Diamond)', donate: 'အဖြူရောင်သကြား၊ ပန်း' },
  6: { mantra: 'ဥုံ ရှနိဿရာယ နမော', gem: 'နီလာ (Blue Sapphire)', donate: 'အနက်ရောင်နှမ်း၊ ဆီ' },
  7: { mantra: 'ဥုံ ရာဟုဝေ နမော', gem: 'ဂေါမုတ် (Hessonite)', donate: 'မီးခိုးရောင်အဝတ်' },
};

// ---- Competitor-parity additions ----
export function tatyout(birth: string, on = new Date()) {
  const age = on.getFullYear() - Number(birth.slice(0, 4));
  const r = ((age % 8) + 8) % 8;
  const names = ['တနင်္ဂနွေ သက်ရောက်', 'တနင်္လာ သက်ရောက်', 'အင်္ဂါ သက်ရောက်', 'ဗုဒ္ဓဟူး သက်ရောက်', 'ကြာသပတေး သက်ရောက်', 'သောကြာ သက်ရောက်', 'စနေ သက်ရောက်', 'ရာဟု သက်ရောက်'];
  const texts = [
    'ဂုဏ်သတင်းနှင့် ရာထူးတိုးရန် အခွင့်ကောင်းသောနှစ်။ လူကြီးများ၏ ထောက်ပံ့မှုရမည်။',
    'ငွေကြေးစီးဆင်းမှုကောင်းပြီး မိသားစုရေးရာ အေးချမ်းမည့်နှစ်။',
    'အားမာန်ပြည့်ပြီး စွန့်စားလုပ်ကိုင်ရန် သင့်သောနှစ်။ မတော်တဆမှု သတိထားပါ။',
    'ပညာနှင့် ကုန်သွယ်ရေးတွင် တိုးတက်မည့်နှစ်။ စာချုပ်များ သေချာဖတ်ပါ။',
    'ဆရာသမားကောင်း တွေ့ပြီး အကြီးအကဲဖြစ်ရန် လမ်းပွင့်မည့်နှစ်။',
    'အချစ်ရေးနှင့် အလှအပ၊ ဖျော်ဖြေရေးလုပ်ငန်း အောင်မြင်မည့်နှစ်။',
    'စိတ်ရှည်ရမည့်နှစ်။ အိမ်ခြံမြေနှင့် အမွေကိစ္စ အကျိုးပေးမည်။',
    'ပြောင်းလဲမှုကြီးများရှိမည့်နှစ်။ ခရီးနှင့် နည်းပညာလုပ်ငန်း အကျိုးပေးမည်။',
  ];
  return { age, r, name: names[r], text: texts[r] };
}

export function tithiNakshatra(date = new Date()) {
  const p = planetPositions(date);
  const sun = p[0].lon, moon = p[1].lon;
  const diff = norm(moon - sun);
  const tithi = Math.floor(diff / 12) + 1;
  const ayanamsa = 23.85 + (date.getFullYear() - 2000) * 0.01397;
  const moonSid = norm(moon - ayanamsa);
  const nakIdx = Math.floor(moonSid / (360 / 27));
  const NAK = ['အဿဝဏီ', 'ဘရဏီ', 'ကြတ္တိကာ', 'ရောဟိဏီ', 'မိဂသီ', 'အဒြ', 'ပုနဗ္ဗသု', 'ဖုဿ', 'အဿလိဿ', 'မာဃ', 'ပုဗ္ဗဖလဂုဏီ', 'ဥတ္တရဖလဂုဏီ', 'ဟဿတ', 'စိတြ', 'သွာတိ', 'ဝိသာခါ', 'အနုရာဓ', 'ဇေဋ္ဌ', 'မူလ', 'ပုဗ္ဗာသဠ်', 'ဥတ္တရာသဠ်', 'သရဝဏ်', 'ဓနိဋ္ဌ', 'သတဘိသျှ', 'ပုဗ္ဗဘဒြ', 'ဥတ္တရဘဒြ', 'ရေဝတီ'];
  return { tithi, paksha: tithi <= 15 ? 'လဆန်း' : 'လဆုတ်', nakshatra: NAK[nakIdx], pada: Math.floor((moonSid % (360 / 27)) / (360 / 108)) + 1 };
}

export function planetaryHour(date = new Date()) {
  const order = ['စနေ', 'ကြာသပတေး', 'အင်္ဂါ', 'နေ', 'သောကြာ', 'ဗုဒ္ဓဟူး', 'လ'];
  const dayRuler = ['နေ', 'လ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ'][date.getDay()];
  const { sunrise, sunset } = sunTimes(date);
  const toMin = (s: string) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
  const nowMin = date.getHours() * 60 + date.getMinutes();
  const sr = toMin(sunrise), ss = toMin(sunset);
  const isDay = nowMin >= sr && nowMin < ss;
  const part = isDay ? (ss - sr) / 12 : ((1440 - (ss - sr)) / 12);
  const idx = isDay ? Math.floor((nowMin - sr) / part) : Math.floor(((nowMin - ss + 1440) % 1440) / part);
  const start = order.indexOf(dayRuler);
  return { planet: order[(start + idx) % 7], isDay, hour: idx + 1 };
}

export function loShu(birth: string) {
  const digits = birth.replace(/-/g, '').split('').map(Number).filter((d) => d > 0);
  const count: Record<number, number> = {};
  digits.forEach((d) => { count[d] = (count[d] ?? 0) + 1; });
  return { count, missing: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !count[d]) };
}

export function kuaNumber(birthYear: number, male: boolean) {
  let y = String(birthYear).split('').reduce((a, c) => a + Number(c), 0);
  while (y > 9) y = String(y).split('').reduce((a, c) => a + Number(c), 0);
  let kua = male ? 11 - y : y + 4;
  while (kua > 9) kua -= 9;
  if (kua === 5) kua = male ? 2 : 8;
  const east = [1, 3, 4, 9].includes(kua);
  return { kua, group: east ? 'အရှေ့အုပ်စု (East Group)' : 'အနောက်အုပ်စု (West Group)', dirs: east ? 'တောင်၊ မြောက်၊ အရှေ့၊ အရှေ့တောင်' : 'အနောက်၊ အနောက်မြောက်၊ အနောက်တောင်၊ အရှေ့မြောက်' };
}

export const FORTUNE_STICKS = [
  'အထက်သို့ တက်လှမ်းရန် အချိန်ရောက်ပြီ၊ ရဲရဲလုပ်ပါ။', 'စောင့်ဆိုင်းခြင်းက အကျိုးပေးမည်၊ မလောပါနှင့်။',
  'မိတ်ဆွေကောင်း၏ အကူအညီဖြင့် အောင်မြင်မည်။', 'ငွေကြေးကိစ္စ သတိထားပါ၊ အသုံးစရိတ် လျှော့ပါ။',
  'ခရီးထွက်ရန် အခါကောင်းသည်။', 'ပျောက်ဆုံးနေသောအရာ ပြန်ရမည်။',
  'အချစ်ရေး ပွင့်လန်းမည်၊ စိတ်ရှည်ပါ။', 'ကျန်းမာရေး ဂရုစိုက်ပါ၊ အနားယူပါ။',
  'အလုပ်အကိုင် အပြောင်းအလဲ ကောင်းမည်။', 'စကားပြော ဆင်ခြင်ပါ၊ အငြင်းပွားမှု ရှောင်ပါ။',
  'ကုသိုလ်ပြုခြင်းဖြင့် ကံပွင့်မည်။', 'မျှော်လင့်ထားသောသတင်း ကောင်းမည်။',
  'အခက်အခဲ ကျော်လွှားနိုင်မည်၊ အားမလျှော့ပါနှင့်။', 'အိမ်ထောင်ရေး အေးချမ်းမည်။',
  'ပညာရေး တိုးတက်မည်၊ ကြိုးစားပါ။', 'ရင်းနှီးမြှုပ်နှံမှု အကျိုးပေးမည်။',
  'လူကြီးများ၏ စကား နားထောင်ပါ။', 'မမျှော်လင့်သော အကူအညီ ရမည်။',
  'အချိန်အခါ စောင့်ပါ၊ အလျင်စလို မလုပ်ပါနှင့်။', 'အောင်မြင်မှု နီးကပ်နေပြီ။',
  'မိသားစုနှင့် အချိန်ပေးပါ။', 'အကြွေးကိစ္စ ရှင်းလင်းမည်။',
  'အသစ်စတင်ရန် ကောင်းသောအချိန်။', 'စိတ်အေးအေးထားပါ၊ အဖြေတွေ့မည်။',
  'ဂုဏ်သတင်း ကျော်ကြားမည်။', 'သတိထားလုပ်ကိုင်ပါ၊ အမှားနည်းမည်။',
  'ကံကောင်းခြင်းများ ဆက်တိုက်လာမည်။', 'ပေးကမ်းခြင်းဖြင့် ပြန်ရမည်။',
];

export const DHAMMA_QUOTES = [
  'စိတ်သည် အရာရာကို ဦးဆောင်သည်။ စိတ်ကောင်းလျှင် အပြောအလုပ် ကောင်းမည်။',
  'ဒေါသကို မေတ္တာဖြင့် အောင်နိုင်ရာ၏။', 'မမေ့မလျော့ သတိရှိခြင်းသည် မသေခြင်းလမ်း ဖြစ်၏။',
  'ကိုယ့်ကိုယ်ကို အောင်နိုင်ခြင်းသည် အမြတ်ဆုံးအောင်ပွဲ ဖြစ်၏။',
  'အတိတ်ကို မတွယ်တာနှင့်၊ အနာဂတ်ကို မမျှော်လင့်နှင့်၊ ပစ္စုပ္ပန်မှာ နေပါ။',
  'သည်းခံခြင်းသည် အမြတ်ဆုံး အကျင့် ဖြစ်၏။', 'ပေးကမ်းခြင်းသည် ကြွယ်ဝခြင်း၏ အကြောင်း ဖြစ်၏။',
  'သစ္စာစကားသည် မသေသော စကား ဖြစ်၏။', 'ပညာသည် လောက၏ အလင်းရောင် ဖြစ်၏။',
  'မကောင်းမှုကို ရှောင်၊ ကောင်းမှုကို ဆောင်၊ စိတ်ကို ဖြူစင်အောင် ထား။',
];

export const MOLE_OMENS: [string, string][] = [
  ['နဖူး', 'ဉာဏ်ကောင်းပြီး ဂုဏ်သတင်းရမည်။'], ['မျက်ခုံးကြား', 'အကြီးအကဲဖြစ်ရန် ကံပါလာသူ။'],
  ['နှာခေါင်း', 'ငွေကြေးကံ ကောင်းမည်။'], ['ပါးဘယ်', 'အချစ်ရေး ကံကောင်းမည်။'],
  ['ပါးညာ', 'မိတ်ဆွေပေါများမည်။'], ['နှုတ်ခမ်းအနီး', 'အစားအသောက် ပေါများပြီး စကားပြောကောင်းမည်။'],
  ['မေးစေ့', 'အိမ်ခြံမြေ ကံကောင်းမည်။'], ['နားရွက်', 'အသက်ရှည်ပြီး ကျန်းမာမည်။'],
  ['လည်ပင်း', 'တာဝန်ကြီးများ ထမ်းဆောင်ရမည်။'], ['လက်ဖဝါး', 'ငွေဝင်လမ်း ကောင်းမည်။'],
];

export const TWITCH_OMENS: [string, string][] = [
  ['မျက်လုံးဘယ် လှုပ်', 'သတင်းကောင်း ကြားရမည်။'], ['မျက်လုံးညာ လှုပ်', 'သတိထားပါ၊ အနှောင့်အယှက် ရှိနိုင်သည်။'],
  ['နှုတ်ခမ်း လှုပ်', 'အစားကောင်း စားရမည်။'], ['လက်ဘယ် လှုပ်', 'ငွေဝင်မည်။'],
  ['လက်ညာ လှုပ်', 'ငွေထွက်မည်၊ သတိထားပါ။'], ['ခြေထောက် လှုပ်', 'ခရီးသွားရမည်။'],
  ['နား လှုပ်', 'ကိုယ့်အကြောင်း ပြောနေကြသည်။'], ['နဖူး လှုပ်', 'ဂုဏ်သတင်း ရမည်။'],
];

export function dreamNumbers(word: string) {
  let h = 0;
  for (const c of word) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { two: String(h % 100).padStart(2, '0'), three: String(h % 1000).padStart(3, '0') };
}

export const MYANMAR_HOLIDAYS: [string, string][] = [
  ['01-01', 'နှစ်သစ်ကူးနေ့'], ['01-04', 'လွတ်လပ်ရေးနေ့'], ['02-12', 'ပြည်ထောင်စုနေ့'],
  ['03-02', 'တောင်သူလယ်သမားနေ့'], ['03-27', 'တပ်မတော်နေ့'], ['04-13', 'သင်္ကြန် အကြို'],
  ['04-14', 'သင်္ကြန် အကျ'], ['04-15', 'သင်္ကြန် အကြတ်'], ['04-16', 'သင်္ကြန် အတက်'],
  ['04-17', 'နှစ်ဆန်းတစ်ရက်'], ['05-01', 'အလုပ်သမားနေ့'], ['07-19', 'အာဇာနည်နေ့'],
  ['12-25', 'ခရစ္စမတ်နေ့'],
];
