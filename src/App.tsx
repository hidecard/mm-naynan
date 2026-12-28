import { useEffect, useMemo, useState } from 'react';
import { DAY_SIGNS, signById, EIGHT_BOTE, NAWIN, DIGIT_MEANING, ZODIAC, TAROT, DREAMS, BABY_NAMES } from './data';
import {
  daySignId, myanmarDate, mahabote, eightBote, nawin, ageOf, lifePath, nameNumber, numberScore,
  compatibility, zodiacOf, chineseZodiac, reading, luckyOf, auspiciousDays, todayISO, toGregorian,
  CATEGORIES, hashCode, pick, type Category,
} from './engine';
import { KPAY_NUMBER, TELEGRAM, PRO_PRICE, deviceCode, apiSaveProfile, apiSubmitPayment, apiMyPayments, apiHealth } from './api';
import Admin from './Admin';
import { astroDays, nakhat, planetaryPeriods, moonPhase, myanmarParts, auspiciousReal } from './astro';
import { planetPositions, ascendant, sunTimes, rahuKalam, numerologyCycles, nameNumbers, biorhythm, luckyCalendar, upcomingFullMoons, PLANET_MANTRA, tatyout, tithiNakshatra, planetaryHour, loShu, kuaNumber, FORTUNE_STICKS, DHAMMA_QUOTES, MOLE_OMENS, TWITCH_OMENS, dreamNumbers, MYANMAR_HOLIDAYS } from './extra';
import { DO_LIST, DONT_LIST } from './readings';
import {
  Home, Sparkles, Clover, Flame, Hash, Heart, Star, Layers, MoonStar, Crown, Lock as LockIcon, Camera,
  Check, X, Palette, Compass, Gem, Flower2, Clock, Phone, Car, Building2, Baby, CalendarDays,
  Cake, Sun, Moon, Send, ShieldCheck, ChevronRight, Menu,
} from 'lucide-react';

export const IMG = {
  hero: '/hero.jpg',
  bagan: '/bagan.jpg',
  tarot: '/tarot/major-17.jpg',
  sun: '/tarot/major-19.jpg',
  moon: '/tarot/major-18.jpg',
};

const TABS = [
  ['home', 'ပင်မ', Home], ['horo', 'ဟောစာတမ်း', Sparkles], ['lucky', 'Lucky', Clover], ['trad', 'မြန်မာရိုးရာ', Flame],
  ['num', 'နံပါတ်ဗေဒင်', Hash], ['compat', 'တိုက်ဆိုင်မှု', Heart], ['zodiac', 'ရာသီခွင်', Star],
  ['tarot', 'တာရော့', Layers], ['more', 'အိပ်မက်/အခြား', MoonStar], ['pro', 'Pro', Crown],
] as const;

function shareImage(title: string, lines: string[]) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 1080, 1080);
  g.addColorStop(0, '#241b3a'); g.addColorStop(1, '#4c1d95');
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
  x.fillStyle = '#f2c14e'; x.font = 'bold 64px sans-serif'; x.textAlign = 'center';
  x.fillText('Mm NayNan', 540, 130);
  x.fillStyle = '#fff'; x.font = 'bold 52px sans-serif';
  wrap(x, title, 540, 250, 920, 68);
  x.font = '40px sans-serif'; x.fillStyle = '#e9e2ff';
  let y = 430;
  for (const line of lines) { y = wrap(x, line, 540, y, 920, 56) + 24; }
  x.fillStyle = '#f2c14e'; x.font = '36px sans-serif';
  x.fillText('နေ့နံ ဟောစာတမ်း • မဟာဘုတ် • တာရော့', 540, 1010);
  c.toBlob(async (blob) => {
    if (!blob) return;
    const file = new File([blob], 'mm-naynan.png', { type: 'image/png' });
    if ((navigator as any).canShare?.({ files: [file] })) {
      try { await (navigator as any).share({ files: [file], title: 'Mm NayNan' }); return; } catch { /* fall through */ }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'mm-naynan.png'; a.click();
  });
}
function wrap(x: CanvasRenderingContext2D, text: string, cx: number, y: number, maxW: number, lh: number) {
  const words = text.split(' '); let line = '';
  for (const w of words) {
    if (x.measureText(line + ' ' + w).width > maxW && line) { x.fillText(line, cx, y); y += lh; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) x.fillText(line, cx, y);
  return y;
}
const Score = ({ v }: { v: number }) => (
  <div><div className="big">{v} / 100</div><div className="scorebar"><i style={{ width: v + '%' }} /></div></div>
);

export default function App() {
  if (location.pathname.startsWith('/admin')) return <Admin />;
  const [tab, setTab] = useState<string>('home');
  const [name, setName] = useState(localStorage.getItem('nn-name') ?? '');
  const [birth, setBirth] = useState(localStorage.getItem('nn-birth') ?? '');
  const [btime, setBtime] = useState(localStorage.getItem('nn-btime') ?? '');
  const [manualSign, setManualSign] = useState<number | null>(null);
  const [isPro, setIsPro] = useState(localStorage.getItem('nn-pro') === '1');
  const [turso, setTurso] = useState<boolean | null>(null);
  const code = useMemo(deviceCode, []);
  const todaySignId = [0, 1, 2, 3, 5, 6, 7][new Date().getDay()];
  const signId = manualSign ?? (birth ? daySignId(birth, btime) : todaySignId);
  const sign = signById(signId);
  const today = todayISO();
  const daily = reading(signId, today, 'general');
  const lucky = luckyOf(signId, today);

  useEffect(() => { apiHealth().then((r) => setTurso(!!r.data.turso)); }, []);
  useEffect(() => {
    apiMyPayments(code).then((r) => {
      if (r.data?.pro) { setIsPro(true); localStorage.setItem('nn-pro', '1'); }
    });
  }, [code]);
  const saveProfile = () => {
    localStorage.setItem('nn-name', name); localStorage.setItem('nn-birth', birth); localStorage.setItem('nn-btime', btime);
    apiSaveProfile({ deviceCode: code, name, birthDate: birth, birthTime: btime, daySign: signId });
    alert('Profile သိမ်းပြီးပါပြီ။ နောက်တစ်ခါဝင်ရင် Auto ပြပေးပါမယ်။');
  };
  const goPro = () => setTab('pro');
  const Lock = ({ children, label }: { children: React.ReactNode; label: string }) =>
    isPro ? <>{children}</> : (
      <div className="lock"><p><LockIcon size={18} /> <b>{label}</b> သည် Pro feature ဖြစ်သည်။</p>
        <button className="btn gold" onClick={goPro}>Pro ဝယ်ရန် — {PRO_PRICE.toLocaleString()} ကျပ် (Lifetime)</button></div>
    );

  return (
    <div className="wrap">
      <nav className="topnav">
        <button className="brand" onClick={() => setTab('home')}><Sparkles size={22} /> Mm NayNan</button>
        <div className="navlinks">
          {TABS.map(([id, label, Icon]) => (
            <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Icon size={17} /> {label}</button>
          ))}
        </div>
        <button className="btn gold navpro" onClick={() => setTab('pro')}><Crown size={17} /> {isPro ? 'PRO' : 'Pro ဝယ်ရန်'}</button>
      </nav>

      {tab === 'home' && (
        <section className="hero">
          <img className="heroimg" src={IMG.hero} alt="Shwedagon Pagoda at night, Yangon" />
          <div className="herooverlay">
            <p className="herokicker"><Sparkles size={16} /> မြန်မာရိုးရာ ဗေဒင်</p>
            <h1>Mm NayNan</h1>
            <p className="herosub">နေ့နံ ဟောစာတမ်း • မဟာဘုတ် • နံပါတ်ဗေဒင် • တိုက်ဆိုင်မှု • ရာသီခွင် • တာရော့</p>
            <p className="herotoday">{sign.name} — ဒီနေ့ကံ Score <b>{daily.score}/100</b> • Lucky Number <b>{lucky.number}</b> • {lucky.color}</p>
            <div className="herocta">
              <button className="btn gold" onClick={() => setTab('horo')}>ဒီနေ့ဟောစာတမ်း ဖတ်ရန် <ChevronRight size={18} /></button>
              <button className="btn ghost" onClick={() => setTab('tarot')}><Layers size={18} /> တာရော့ဆွဲရန်</button>
            </div>
            <div className="herostats">
              <span><b>59</b> Feature</span><span><b>78</b> တာရော့ကတ်</span><span><b>220</b> အိပ်မက်စာလုံး</span><span><b>8</b> နေ့နံ</span>
            </div>
          </div>
        </section>
      )}

      {tab === 'home' && <>
        <div className="card">
          <h2>မွေးနေ့နံ ရွေးချယ်ခြင်း</h2>
          <div className="grid">
            {DAY_SIGNS.map((s) => (
              <button key={s.id} style={{ borderTop: `5px solid ${s.colorHex}` }} className={'signbtn' + (signId === s.id ? ' on' : '')} onClick={() => setManualSign(s.id)}>
                {s.name}<br /><span className="muted">{s.animal}</span>
              </button>
            ))}
          </div>
          <label>အမည်</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="သင့်အမည်" />
          <label>မွေးရက် (ထည့်လျှင် မွေးနေ့နံ Auto တွက်ပေးမည်)</label>
          <input type="date" value={birth} onChange={(e) => { setBirth(e.target.value); setManualSign(null); }} />
          <label>မွေးချိန် (ဗုဒ္ဓဟူးနေ့ နေ့လယ် ၁၂ နာရီနောက်ပိုင်းဆိုလျှင် ရာဟု)</label>
          <input type="time" value={btime} onChange={(e) => setBtime(e.target.value)} />
          {birth && <p>မြန်မာရက် — <b>{myanmarDate(birth)}</b> • မွေးနေ့နံ — <b>{signById(daySignId(birth, btime)).name}</b></p>}
          <button className="btn" onClick={saveProfile}>Profile သိမ်းရန်</button>
        </div>
        <div className="card">
          <h2>ဒီနေ့အတွက် ဟောစာတမ်း — {sign.name} (ဒီနေ့ {signById(todaySignId).name})</h2>
          <Score v={daily.score} />
          <p>{daily.text}</p>
          <div className="grid2">
            <div><h3 className="good"> ဒီနေ့ လုပ်သင့်တာ</h3><p>{pick(DO_LIST, signId + today + 'do')}</p></div>
            <div><h3 className="bad"> ဒီနေ့ မလုပ်သင့်တာ</h3><p>{pick(DONT_LIST, signId + today + 'dont')}</p></div>
          </div>
          <p> Lucky Number <b>{lucky.number}</b> • အရောင် <b>{lucky.color}</b> • အရပ် <b>{lucky.direction}</b></p>
          <button className="btn gold" onClick={() => shareImage(`${sign.name} — ဒီနေ့ဟောစာတမ်း`, [`ကံ Score: ${daily.score}/100`, daily.text, `Lucky Number: ${lucky.number} • ${lucky.color} • ${lucky.direction}`])}>
            ဟောစာတမ်းပုံ Download / Share
          </button>
        </div>

        <div className="card">
          <h2><CalendarDays size={20} /> ဒီနေ့ မြန်မာပြက္ခဒိန် အခါပေးရက်များ</h2>
          <p>{myanmarDate(today)} • {moonPhase().name} • လအလင်း {moonPhase().illum}%</p>
          {astroDays(today).map((a) => (
            <p key={a.name} className={a.kind === 'good' ? 'good' : a.kind === 'bad' ? 'bad' : ''}>
              <b>{a.name}</b> — {a.text}
            </p>
          ))}
        </div>
        <div className="card">
          <h2><Sun size={20} /> ဒီနေ့ အချိန်ဇယား (ရန်ကုန်)</h2>
          <p>နေထွက် <b>{sunTimes().sunrise}</b> • နေမွန်း <b>{sunTimes().noon}</b> • နေဝင် <b>{sunTimes().sunset}</b></p>
          <p className="bad">ရာဟုကာလ (ရှောင်ရန်) — <b>{rahuKalam().from} – {rahuKalam().to}</b></p>
          <p>တီထိ {tithiNakshatra().paksha} {tithiNakshatra().tithi} • နက္ခတ် <b>{tithiNakshatra().nakshatra}</b> ပါဒ {tithiNakshatra().pada} • လက်ရှိဂြိုဟ်အချိန် (Hora) <b>{planetaryHour().planet}</b></p>
          <p className="muted">ဓမ္မစာစု — {DHAMMA_QUOTES[Math.abs([...today].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 3)) % DHAMMA_QUOTES.length]}</p>
          <p>ယနေ့ ဂြိုဟ်တည်နေရာ — {planetPositions().map((x) => `${x.name.split(' ')[0]} ${x.sign}`).join(' • ')}</p>
        </div>
        {(() => { const c = TAROT[Math.abs([...today].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7)) % 78]; return (
          <div className="card" style={{ textAlign: 'center' }}>
            <h2><Layers size={20} /> ဒီနေ့ တာရော့ကတ်</h2>
            <img className="tarotimg" src={c.img} alt={c.name} loading="lazy" />
            <p><b>{c.mm}</b> — {c.name}</p><p>{c.text}</p>
            <button className="btn" onClick={() => setTab('tarot')}>တာရော့ ထပ်ဆွဲရန်</button>
          </div>); })()}
        <div className="featuregrid">
          {[
            ['trad', IMG.bagan, 'မဟာဘုတ် + ဂြိုဟ်စီး', 'မြန်မာသက္ကရာဇ် အတိအကျ တွက်ချက်မှု'],
            ['tarot', IMG.tarot, 'တာရော့ ၇၈ ကတ်', 'Rider-Waite ပုံအစစ်ဖြင့် ဆွဲရန်'],
            ['zodiac', IMG.sun, 'ရာသီခွင် ၁၂ ခု', 'နေ့စဉ်ဟောစာတမ်းနှင့် တိုက်ဆိုင်မှု'],
            ['more', IMG.moon, 'အိပ်မက်အနက်ဖွင့်', 'စာလုံး ၂၂၀ ရှာဖွေရန်'],
          ].map(([id, img, title, sub]) => (
            <button key={id} className="featurecard" onClick={() => setTab(id)}>
              <img src={img} alt={title} loading="lazy" />
              <span className="featuretext"><b>{title}</b><small>{sub}</small></span>
            </button>
          ))}
        </div>
      </>}

      {tab === 'home' && (
        <div className="card"><h2><Layers size={20} /> Feature အကုန်</h2>
          <div className="grid">{TABS.filter(([id]) => id !== 'home').map(([id, label, Icon]) => (
            <button key={id} className="signbtn" onClick={() => setTab(id)}><Icon size={22} /><br />{label}</button>))}
          </div>
          <p className="muted">အောက်ဘားကို ဘေးတိုက် ဆွဲရင်လည်း Feature အကုန် တွေ့မယ်။</p>
        </div>
      )}
      {tab === 'horo' && <Horo signId={signId} Lock={Lock} />}
      {tab === 'lucky' && (
        <div className="card"><h2> Lucky Features — {sign.name}</h2>
          <div className="grid2">
            <p> ဒီနေ့ကံကောင်းဂဏန်း<br /><span className="big">{lucky.number}</span><br /><span className="muted">နေ့နံဂဏန်းများ: {lucky.number2.join(', ')}</span></p>
            <p> ဒီနေ့ကံကောင်းအရောင်<br /><span className="big">{lucky.color}</span><br /><span className="muted">နေ့နံအရောင်: {sign.color}</span></p>
            <p> ဒီနေ့ကံကောင်းအရပ်<br /><span className="big">{lucky.direction}</span><br /><span className="muted">နေ့နံအရပ်: {sign.direction}</span></p>
            <p> ကံကောင်းကျောက်မျက်<br /><span className="big">{lucky.gem}</span><br /><span className="muted">နေ့နံကျောက်: {sign.gem}</span></p>
            <p> ကံကောင်းပန်း<br /><span className="big">{lucky.flower}</span><br /><span className="muted">နေ့နံပန်း: {sign.flower}</span></p>
            <p>ကံကောင်းနေ့ / အချိန်<br /><span className="big">{sign.name}</span><br />{lucky.time}</p>
          </div>
          <button className="btn gold" onClick={() => {
            const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
            const x = c.getContext('2d')!; const g = x.createLinearGradient(0, 0, 0, 1920);
            g.addColorStop(0, '#120e20'); g.addColorStop(1, sign.colorHex); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
            x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 90px sans-serif';
            x.fillText('Mm NayNan', 540, 500); x.font = 'bold 220px sans-serif'; x.fillText(String(lucky.number), 540, 900);
            x.font = '70px sans-serif'; x.fillText(sign.name + ' • ' + lucky.color, 540, 1150); x.fillText(lucky.direction, 540, 1280);
            const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'mm-naynan-wallpaper.png'; a.click();
          }}>Lucky Wallpaper Download</button>
        </div>
      )}
      {tab === 'trad' && <Trad signId={signId} birth={birth} />}
      {tab === 'num' && <Numbers birth={birth} name={name} />}
      {tab === 'compat' && <Compat Lock={Lock} />}
      {tab === 'zodiac' && <ZodiacTab birth={birth} />}
      {tab === 'tarot' && <TarotTab Lock={Lock} />}
      {tab === 'more' && <More signId={signId} birth={birth} Lock={Lock} />}
      {tab === 'pro' && <Pro code={code} isPro={isPro} turso={turso} name={name} />}

      <footer className="footer">
        <div className="footgrid">
          <div>
            <p className="footbrand"><Sparkles size={20} /> Mm NayNan</p>
            <p className="muted">မြန်မာရိုးရာ နေ့နံဟောစာတမ်း၊ မဟာဘုတ်၊ နံပါတ်ဗေဒင်၊ တာရော့နှင့် အိပ်မက်အနက်ဖွင့် တစ်နေရာတည်းတွင်။</p>
          </div>
          <div>
            <h4>Feature များ</h4>
            {TABS.slice(1, 6).map(([id, label]) => <button key={id} className="footlink" onClick={() => setTab(id)}>{label}</button>)}
          </div>
          <div>
            <h4>ထပ်မံ</h4>
            {TABS.slice(6).map(([id, label]) => <button key={id} className="footlink" onClick={() => setTab(id)}>{label}</button>)}
          </div>
          <div>
            <h4>ဆက်သွယ်ရန်</h4>
            <p><Send size={15} /> Telegram <a href="https://t.me/hidecard1" target="_blank" rel="noreferrer">@hidecard1</a></p>
            <p><Phone size={15} /> KPay {KPAY_NUMBER}</p>
            <p className="muted"><ShieldCheck size={15} /> Pro Lifetime {PRO_PRICE.toLocaleString()} ကျပ်</p>
          </div>
        </div>
        <p className="footnote">ဟောစာတမ်းများသည် ယုံကြည်မှုနှင့် ဖျော်ဖြေမှုအတွက်သာ ဖြစ်ပြီး ဆေးဘက်/ဥပဒေ/ငွေကြေး အကြံဉာဏ် မဟုတ်ပါ။
        မြန်မာပြက္ခဒိန် — Yan Naing Aye algorithm • တာရော့ပုံ — Rider-Waite-Smith 1909 (Public Domain, Wikimedia Commons) •
        ဓာတ်ပုံ — Wikimedia Commons</p>
        <p className="muted">© {new Date().getFullYear()} Mm NayNan</p>
      </footer>
      <nav className="bottomnav">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Icon size={21} /><span>{label}</span></button>
        ))}
      </nav>
    </div>
  );
}

function Horo({ signId, Lock }: any) {
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('day');
  const [cat, setCat] = useState<Category>('general');
  const now = new Date();
  const weekNo = Math.ceil((((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / 86400000) + 1) / 7);
  const key = period === 'day' ? todayISO() : period === 'week' ? `${now.getFullYear()}-W${weekNo}` : period === 'month' ? `${now.getFullYear()}-${now.getMonth() + 1}` : `${now.getFullYear()}`;
  const r = reading(signId, key, cat);
  const body = <div><Score v={r.score} /><p>{r.text}</p></div>;
  return <div className="card"><h2>ဟောစာတမ်း</h2>
    <div>{(['day', 'week', 'month', 'year'] as const).map((p) => (
      <button key={p} className={'btn ' + (period === p ? 'gold' : 'ghost')} onClick={() => setPeriod(p)}>
        {p === 'day' ? 'ဒီနေ့' : p === 'week' ? 'ဒီအပတ်' : p === 'month' ? 'ဒီလ / လစဉ်' : 'ဒီနှစ် / နှစ်စဉ်'}
      </button>))}</div>
    <div>{CATEGORIES.map((c) => (
      <button key={c.id} className={'btn ' + (cat === c.id ? '' : 'ghost')} onClick={() => setCat(c.id)}>{c.label}</button>))}</div>
    {period === 'year' && <div className="card"><h3>လအလိုက် ကံ Score ({now.getFullYear()})</h3>
      {Array.from({ length: 12 }, (_, i) => { const r = reading(signId, `${now.getFullYear()}-${i + 1}`, 'general'); return (
        <p key={i}>လ {i + 1} — <b>{r.score}</b></p>); })}
    </div>}
    {period === 'year' ? <Lock label="နှစ်စဉ်ဟောစာတမ်း အပြည့်အစုံ">{body}</Lock> : body}
  </div>;
}

function Trad({ signId, birth }: any) {
  const sign = signById(signId);
  const mb = birth ? mahabote(birth) : null;
  const bote = birth ? EIGHT_BOTE[eightBote(birth)] : null;
  return <>
    <div className="card"><h2>မဟာဘုတ် စစ်ဆေးခြင်း</h2>
      {!birth && <p className="muted">ပင်မစာမျက်နှာတွင် မွေးရက် ထည့်ပေးပါ — မြန်မာသက္ကရာဇ်ဖြင့် အတိအကျ တွက်ပေးမည်။</p>}
      {mb && <>
        <p>မြန်မာသက္ကရာဇ် <b>{mb.year}</b> ခုနှစ် • သင့်မဟာဘုတ်အိမ် — <span className="big">{mb.house.name}</span> ({mb.house.en})</p>
        <p><b>{mb.house.meaning}</b> — {mb.house.text}</p>
        <div className="matrix"><table><thead><tr><th>အိမ်</th><th>အဓိပ္ပာယ်</th><th>ဂြိုဟ်နေ့</th></tr></thead>
          <tbody>{mb.houses.map((h) => <tr key={h.en} style={h.mine ? { background: 'var(--card2)', fontWeight: 700 } : {}}>
            <td>{h.name}{h.mine ? ' ' : ''}</td><td>{h.meaning}</td><td>{h.weekday}</td></tr>)}</tbody></table></div>
        <p className="muted">တွက်နည်း: (မြန်မာသက္ကရာဇ် − မွေးနေ့နံအမှတ်) ÷ ၇ အကြွင်းဖြင့် အိမ်ခွဲသည်။ စနေ=၀ … သောကြာ=၆။</p>
      </>}
      {bote && <><h3>၈ ဘုတ် — {bote.name} ({bote.meaning})</h3><p>{bote.text}</p>
        <p className="muted">ဘူမိ • အဂ္ဂိ • ဝါရိ • ဝါယော • အာကာသ • ကာလ • ဗောဓိ • အသူရာ</p></>}
      {birth && <><h3>နဝင်းစီး</h3><p>{NAWIN[nawin(birth)]}</p></>}
      {mb && <><h3>နက္ခတ်</h3><p><b>{nakhat(mb.year).name}</b> — {nakhat(mb.year).text}</p></>}
      {birth && (() => { const pp = planetaryPeriods(signId, birth); return <>
        <h3>ဂြိုဟ်စီး သက်ပိုင်း (၁၀၈ နှစ် စက်ဝန်း)</h3>
        <p>လက်ရှိအသက် {pp.ageYears.toFixed(1)} နှစ် — <b>{pp.current.planet}</b> သက်ပိုင်း
          {pp.sub ? <>၊ အတွင်းပိုင်း <b>{pp.sub.planet}</b></> : null}</p>
        <div className="matrix"><table><thead><tr><th>ဂြိုဟ်</th><th>နှစ်</th><th>အသက်</th></tr></thead>
          <tbody>{pp.periods.map((x) => <tr key={x.signId} style={x.current ? { background: 'var(--card2)', fontWeight: 700 } : {}}>
            <td>{x.planet}{x.current ? ' (လက်ရှိ)' : ''}</td><td>{x.years}</td><td>{x.fromAge}–{x.toAge}</td></tr>)}</tbody></table></div>
      </>; })()}
      {birth && <><h3>မွေးနေ့ အခါပေးရက်များ</h3>
        {astroDays(birth).map((a) => <p key={a.name} className={a.kind === 'good' ? 'good' : a.kind === 'bad' ? 'bad' : ''}><b>{a.name}</b> — {a.text}</p>)}
      </>}
    </div>
    <div className="card"><h2>{sign.name} — ဂြိုဟ်စရိုက်</h2>
      <p>ဂြိုဟ်: <b>{sign.planet}</b> • တိရစ္ဆာန်: <b>{sign.animal}</b> • အရပ်: <b>{sign.direction}</b></p>
      <p>{sign.traits}</p>
      <p> အားသာချက် — {sign.strengths}</p>
      <p> အားနည်းချက် — {sign.weaknesses}</p>
      <p> ယတြာ / အဆောင်အကြံ — {sign.yadaya}</p>
      <p> ကိုက်ညီအရောင်: {sign.color} •  အရပ်: {sign.direction} •  ဂဏန်း: {sign.numbers.join(', ')} •  {sign.gem} •  {sign.flower}</p>
      <p> သင့်တော်အလုပ်များ — {sign.careers}</p>
    </div>
  </>;
}

function Numbers({ birth, name }: any) {
  const [phone, setPhone] = useState(''); const [nm, setNm] = useState(name ?? '');
  const [house, setHouse] = useState(''); const [car, setCar] = useState('');
  const p = phone ? numberScore(phone) : null;
  const h = house ? numberScore(house) : null;
  const c = car ? numberScore(car) : null;
  const NumResult = ({ r, label }: any) => r && <div>
    <h3>{label}</h3><Score v={r.score} />
    <p>အမြစ်ဂဏန်း: <b>{r.root}</b> — {DIGIT_MEANING[r.root].title}</p>
    <p> ကောင်းသောဂဏန်း: {r.goodDigits.join(', ') || '—'} •  သတိထားရသောဂဏန်း: {r.badDigits.join(', ') || '—'}</p>
    <div className="matrix"><table><thead><tr><th>အတွဲ</th><th>အဓိပ္ပာယ်</th></tr></thead>
      <tbody>{r.pairs.map((x: any, i: number) => <tr key={i}><td className={x.good ? 'good' : ''}>{x.pair}</td><td>{x.text}</td></tr>)}</tbody></table></div>
  </div>;
  return <>
    <div className="card"><h2> ဖုန်းနံပါတ် စစ်ဆေးခြင်း</h2>
      <input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09xxxxxxxxx" />
      <NumResult r={p} label="ဖုန်းနံပါတ် Score" />
      {p && <button className="btn gold" onClick={() => shareImage('ဖုန်းနံပါတ် Score', [`${phone}`, `Score: ${p.score}/100`, `အမြစ်ဂဏန်း ${p.root} — ${DIGIT_MEANING[p.root].title}`])}>Score ပုံ Share</button>}
    </div>
    <div className="card"><h2>အမည်နံပါတ် / Life Path</h2>
      <label>အမည်</label><input value={nm} onChange={(e) => setNm(e.target.value)} placeholder="အမည် ရိုက်ထည့်ပါ" />
      {nm && <p>အမည်နံပါတ် — <span className="big">{nameNumber(nm)}</span> {DIGIT_MEANING[nameNumber(nm)].title}။ {DIGIT_MEANING[nameNumber(nm)].text}</p>}
      {birth && <p>မွေးနေ့ဂဏန်း / Life Path Number — <span className="big">{lifePath(birth)}</span> {DIGIT_MEANING[lifePath(birth)].title}။ {DIGIT_MEANING[lifePath(birth)].text}</p>}
    </div>
    <div className="card"><h2> အိမ်နံပါတ် /  ကားနံပါတ်</h2>
      <label>အိမ်နံပါတ်</label><input value={house} onChange={(e) => setHouse(e.target.value)} placeholder="ဥပမာ 123" />
      <NumResult r={h} label="အိမ်နံပါတ် Score" />
      <label>ကားနံပါတ်</label><input value={car} onChange={(e) => setCar(e.target.value)} placeholder="ဥပမာ 7K-1234" />
      <NumResult r={c} label="ကားနံပါတ် Score" />
    </div>
    <div className="card"><h2>ဂဏန်း ၀–၉ အနက်ဖွင့်</h2>
      {Object.entries(DIGIT_MEANING).map(([d, m]) => <p key={d}><b>{d} — {m.title}</b> (Score {m.score})<br />{m.text}</p>)}
    </div>
  </>;
}

function Compat({ Lock }: any) {
  const [a, setA] = useState(0); const [b, setB] = useState(5); const [kind, setKind] = useState('love');
  const r = compatibility(a, b, kind);
  const Sel = ({ v, set }: any) => <select value={v} onChange={(e) => set(Number(e.target.value))}>
    {DAY_SIGNS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>;
  return <>
    <div className="card"><h2> တိုက်ဆိုင်မှု စစ်ဆေးခြင်း</h2>
      <div>{[['love', 'ချစ်သူ စုံတွဲ'], ['marriage', 'လက်ထပ်ဖော်'], ['business', 'စီးပွားဖက်'], ['family', 'မိတ်ဆွေ/မိသားစု']].map(([k, l]) => (
        <button key={k} className={'btn ' + (kind === k ? 'gold' : 'ghost')} onClick={() => setKind(k)}>{l}</button>))}</div>
      <label>ပထမလူ နေ့နံ</label><Sel v={a} set={setA} />
      <label>ဒုတိယလူ နေ့နံ</label><Sel v={b} set={setB} />
      <div className="big">{r.percent}%</div><div className="scorebar"><i style={{ width: r.percent + '%' }} /></div>
      <p>{r.text}</p>
      <h3>အားသာချက်</h3><p>{r.percent >= 85 ? 'နားလည်မှုနှင့် ယုံကြည်မှု အလွန်ခိုင်မာပြီး ရည်မှန်းချက်များ တူညီသည်။' : r.percent >= 72 ? 'အပြန်အလှန် ဖြည့်စွက်ပေးနိုင်ပြီး ဆက်ဆံရေး တည်ငြိမ်သည်။' : 'ကွဲပြားမှုများက သင်ယူစရာများစွာ ပေးနိုင်သည်။'}</p>
      <h3>သတိထားရမည်</h3><p>{r.percent >= 85 ? 'အလွန်ရင်းနှီးမှုကြောင့် ကိုယ်ပိုင်အချိန် မေ့တတ်သည်။' : r.percent >= 72 ? 'အမြင်ကွဲလွဲမှုများကို စောစော ညှိနှိုင်းပါ။' : 'စိတ်ခံစားချက် ပြင်းထန်ချိန်တွင် ဆုံးဖြတ်ချက် မချပါနှင့်။'}</p>
      <h3>အကြံပြုချက်</h3><p>ပွင့်လင်းစွာ ပြောဆိုပြီး တစ်ဦး၏ နေ့နံကံကောင်းအရောင် {signById(a).color} နှင့် {signById(b).color} ကို အတူသုံးပါက ကံပိုပွင့်မည်။</p>
      <button className="btn gold" onClick={() => shareImage('စုံတွဲ တိုက်ဆိုင်မှု', [`${signById(a).name}  ${signById(b).name}`, `${r.percent}%`, r.text])}>% ပုံ Share</button>
    </div>
    <div className="card"><h2>နေ့နံ ၈×၈ တိုက်ဆိုင်မှု Matrix </h2>
      <Lock label="၈×၈ Matrix အပြည့်အစုံ">
        <div className="matrix"><table><thead><tr><th></th>{DAY_SIGNS.map((s) => <th key={s.id}>{s.short}</th>)}</tr></thead>
          <tbody>{DAY_SIGNS.map((x) => <tr key={x.id}><th>{x.short}</th>
            {DAY_SIGNS.map((y) => <td key={y.id}>{compatibility(x.id, y.id, kind).percent}</td>)}</tr>)}</tbody></table></div>
      </Lock>
    </div>
  </>;
}

function ZodiacTab({ birth }: any) {
  const [sel, setSel] = useState(() => (birth ? ZODIAC.indexOf(zodiacOf(birth)) : 0));
  const [other, setOther] = useState(6);
  const z = ZODIAC[sel];
  const daily = reading(sel + 20, todayISO(), 'general');
  const sameElement = z.element === ZODIAC[other].element;
  const pct = sameElement ? 88 + (hashCode(sel + '-' + other) % 10) : 62 + (hashCode(sel + '-' + other) % 22);
  const year = birth ? Number(birth.slice(0, 4)) : new Date().getFullYear();
  const cz = chineseZodiac(year);
  return <>
    <div className="card"><h2> ရာသီခွင် ၁၂ ခု</h2>
      <div className="grid">{ZODIAC.map((x, i) => (
        <button key={x.name} className={'signbtn' + (sel === i ? ' on' : '')} onClick={() => setSel(i)}>{x.name}<br /><span className="muted">{x.dates}</span></button>))}</div>
      <h3>{z.name} — {z.element}ဓာတ်</h3><p>{z.text}</p>
      <h3>နေ့စဉ်ဟောစာတမ်း</h3><Score v={daily.score} /><p>{daily.text}</p>
    </div>
    <div className="card"><h2>ရာသီခွင် တိုက်ဆိုင်မှု</h2>
      <label>တစ်ဖက်လူ ရာသီခွင်</label>
      <select value={other} onChange={(e) => setOther(Number(e.target.value))}>
        {ZODIAC.map((x, i) => <option key={x.name} value={i}>{x.name}</option>)}</select>
      <div className="big">{pct}%</div>
      <p>{z.name} ({z.element}) နှင့် {ZODIAC[other].name} ({ZODIAC[other].element}) — {sameElement ? 'ဓာတ်တူသဖြင့် နားလည်မှု ကောင်းသည်။' : 'ဓာတ်မတူသော်လည်း ဖြည့်စွက်ပေးနိုင်သော ဆက်ဆံရေး ဖြစ်သည်။'}</p>
    </div>
    <div className="card"><h2> တရုတ် ၁၂ နှစ် (Chinese Zodiac)</h2>
      <p>{year} ခုနှစ်ဖွား — <span className="big">{cz.name}</span></p><p>{cz.text}</p>
      <div className="grid">{Array.from({ length: 12 }, (_, i) => {
        const y = year - ((year - 2024 + 4) % 12 + 12) % 12 + i;
        return <div key={i} className="signbtn">{chineseZodiac(y).name}<br /><span className="muted">{y}</span></div>;
      })}</div>
    </div>
  </>;
}

function TarotTab({ Lock }: any) {
  const [cards, setCards] = useState<{ idx: number; rev: boolean }[]>([]);
  const [label, setLabel] = useState('');
  const [question, setQuestion] = useState('');
  const draw = (n: number, lbl: string) => {
    const pool = TAROT.map((_, i) => i);
    const out: { idx: number; rev: boolean }[] = [];
    for (let i = 0; i < n; i++) {
      const j = Math.floor(Math.random() * pool.length);
      out.push({ idx: pool.splice(j, 1)[0], rev: Math.random() < 0.25 });
    }
    setCards(out); setLabel(lbl);
  };
  const positions = ['အတိတ်', 'ပစ္စုပ္ပန်', 'အနာဂတ်', 'အကြံပြုချက်', 'ရလဒ်'];
  const yesNo = cards.length === 1 && label === 'yesno';
  const yes = yesNo && !cards[0].rev && cards[0].idx % 3 !== 2;
  return <div className="card"><h2> တာရော့ (၇၈ ကတ်)</h2>
    <label>မေးခွန်း (Yes/No အတွက်)</label>
    <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="မေးခွန်း ရိုက်ထည့်ပါ" />
    <div>
      <button className="btn" onClick={() => draw(1, 'တစ်ကတ်')}>တစ်ကတ်ဆွဲ</button>
      <button className="btn" onClick={() => draw(3, 'သုံးကတ်')}>သုံးကတ် (အတိတ်/ပစ္စုပ္ပန်/အနာဂတ်)</button>
      <button className="btn" onClick={() => draw(3, 'အချစ်ရေး')}>အချစ်ရေး</button>
      <button className="btn" onClick={() => draw(3, 'အလုပ်အကိုင်')}>အလုပ်အကိုင်</button>
      <button className="btn" onClick={() => draw(3, 'ငွေရေး')}>ငွေရေး</button>
      <button className="btn gold" onClick={() => draw(1, 'yesno')}>ဟုတ် / မဟုတ်</button>
      <button className="btn gold" onClick={() => draw(2, 'choose')}>နှစ်ခုထဲက တစ်ခုရွေး</button>
    </div>
    <Lock label="ငါးကတ် / အပြည့်ဟောစာတမ်း">
      <button className="btn" onClick={() => draw(5, 'ငါးကတ် အပြည့်')}>ငါးကတ် အပြည့်ဆွဲ</button>
      <button className="btn gold" onClick={() => draw(10, 'Celtic Cross')}>Celtic Cross ၁၀ ကတ်</button>
      <TarotLibrary />
    </Lock>
    {cards.length > 0 && <>
      <h3>{label === 'yesno' ? `မေးခွန်း: ${question || '—'}` : label}</h3>
      {yesNo && <div className="big">{yes ? ' ဟုတ်တယ်' : ' မဟုတ်ဘူး'}</div>}
      {label === 'choose' && cards.length === 2 && (
        <div className="big">ရွေးသင့်တာ — {cards[0].rev === cards[1].rev ? 'ပထမရွေးချယ်မှု' : cards[0].rev ? 'ဒုတိယရွေးချယ်မှု' : 'ပထမရွေးချယ်မှု'}</div>)}
      <div className="tarot">{cards.map((c, i) => (
        <div key={i} className="tcard">
          <div className="muted">{label === 'choose' ? `ရွေးချယ်မှု ${i + 1}` : positions[i] ?? ''}</div>
          <img className="tarotimg" src={TAROT[c.idx].img} alt={TAROT[c.idx].name} loading="lazy"
            style={c.rev ? { transform: 'rotate(180deg)' } : {}} />
          <b>{TAROT[c.idx].mm}</b><br /><span className="muted">{TAROT[c.idx].name}{c.rev ? ' (ပြောင်းပြန်)' : ''}</span>
          <p>{c.rev ? TAROT[c.idx].reversed : TAROT[c.idx].text}</p>
        </div>))}</div>
      <button className="btn gold" onClick={() => {
        const j = JSON.parse(localStorage.getItem('mmn-tarot-journal') || '[]');
        j.unshift({ date: todayISO(), label, cards: cards.map((c) => TAROT[c.idx].mm + (c.rev ? ' (ပြောင်းပြန်)' : '')).join(', ') });
        localStorage.setItem('mmn-tarot-journal', JSON.stringify(j.slice(0, 30))); alert('Journal ထဲ သိမ်းပြီးပြီ');
      }}>Journal ထဲ သိမ်းရန်</button>
    </>}
    <TarotJournal />
  </div>;
}

function TarotJournal() {
  const [j] = useState<any[]>(() => JSON.parse(localStorage.getItem('mmn-tarot-journal') || '[]'));
  if (!j.length) return null;
  return <div><h3>တာရော့ Journal</h3>{j.map((x, i) => <p key={i}><b>{x.date}</b> {x.label} — {x.cards}</p>)}</div>;
}

function More({ signId, birth, Lock }: any) {
  const [q, setQ] = useState('');
  const [gender, setGender] = useState<'boy' | 'girl'>('boy');
  const [gDate, setGDate] = useState(todayISO());
  const [mmText, setMmText] = useState('');
  const [purpose, setPurpose] = useState('မင်္ဂလာ');
  const results = DREAMS.filter((d) => !q || d.word.includes(q)).slice(0, 30);
  const names = BABY_NAMES[signId][gender];
  return <>
    <div className="card"><h2> အိပ်မက်အနက်ဖွင့် Dictionary ({DREAMS.length} လုံး)</h2>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ရှာရန် — ဥပမာ မြွေ၊ ငါး၊ ရွှေ" />
      {results.map((d) => <p key={d.word}><b>{d.word}</b> — {d.meaning} <span className="badge">2D {dreamNumbers(d.word).two}</span> <span className="badge">3D {dreamNumbers(d.word).three}</span></p>)}
      {!results.length && <p className="muted">မတွေ့ပါ။ အခြားစာလုံးဖြင့် ရှာကြည့်ပါ။</p>}
    </div>
    <div className="card"><h2> ကလေးအမည် မှည့်ပေးခြင်း</h2>
      <p>{signById(signId).name} — အမည်အစ အက္ခရာ: <b>{signById(signId).letters}</b></p>
      <button className={'btn ' + (gender === 'boy' ? 'gold' : 'ghost')} onClick={() => setGender('boy')}>ကျား</button>
      <button className={'btn ' + (gender === 'girl' ? 'gold' : 'ghost')} onClick={() => setGender('girl')}>မ</button>
      <p>{names.slice(0, 3).join(' • ')}</p>
      <Lock label="အမည်အပြည့်အစုံ စာရင်း"><p>{names.join(' • ')}</p></Lock>
    </div>
    <div className="card"><h2> မြန်မာပြက္ခဒိန် ပြောင်းခြင်း</h2>
      <label>Gregorian ရက်</label>
      <input type="date" value={gDate} onChange={(e) => setGDate(e.target.value)} />
      <p>မြန်မာရက် — <b>{myanmarDate(gDate)}</b></p>
      <label>မြန်မာရက် (English ပုံစံ — ဥပမာ 10 Tagu, 1350)</label>
      <input value={mmText} onChange={(e) => setMmText(e.target.value)} placeholder="10 Tagu, 1350" />
      {mmText && <p>Gregorian — <b>{toGregorian(mmText) || 'ပုံစံမှားနေသည်'}</b></p>}
      {birth && <p> အသက် — <b>{ageOf(birth).years} နှစ် {ageOf(birth).months} လ {ageOf(birth).days} ရက်</b> (စုစုပေါင်း {ageOf(birth).totalDays.toLocaleString()} ရက်)</p>}
    </div>
    <div className="card"><h2> ရက်ကောင်း ရွေးပေးခြင်း </h2>
      <div>{['မင်္ဂလာ', 'အိမ်ပြောင်း', 'ဆိုင်ဖွင့်', 'ခရီးထွက်'].map((p) => (
        <button key={p} className={'btn ' + (purpose === p ? 'gold' : 'ghost')} onClick={() => setPurpose(p)}>{p}</button>))}</div>
      <Lock label="ရက်ကောင်း ရွေးပေးခြင်း အပြည့်အစုံ">
        {auspiciousReal(signId, purpose).map((d) => (
          <p key={d.date}> <b>{d.date}</b> ({d.weekday}) — {myanmarDate(d.date)} • Score <b>{d.score}</b>{d.marks.length ? ' • ' + d.marks.join(', ') : ''}</p>))}
      </Lock>
    </div>
    <FortuneExtras />
    <PeopleBox signId={signId} />
    <div className="card"><h2><CalendarDays size={20} /> ဒီလ ရက်ကောင်း ပြက္ခဒိန်</h2>
      <div className="matrix"><table><tbody>
        {Array.from({ length: Math.ceil(luckyCalendar(new Date().getFullYear(), new Date().getMonth()).length / 7) }, (_, w) => (
          <tr key={w}>{luckyCalendar(new Date().getFullYear(), new Date().getMonth()).slice(w * 7, w * 7 + 7).map((d) => (
            <td key={d.day} style={{ background: d.good ? 'rgba(46,204,113,.18)' : d.bad ? 'rgba(231,76,60,.15)' : 'transparent' }}>
              <b>{d.day}</b><br /><small>{d.mm}</small>{d.marks.length ? <><br /><small>{d.marks[0]}</small></> : null}
            </td>))}</tr>))}
      </tbody></table></div>
      <p className="muted">အစိမ်း = ရက်ကောင်း၊ အနီ = သတိထားရက်</p>
    </div>
    <div className="card"><h2><CalendarDays size={20} /> မြန်မာ ရုံးပိတ်ရက်များ</h2>
      {MYANMAR_HOLIDAYS.map(([d, n]) => <p key={d}><b>{d}</b> — {n}</p>)}
    </div>
    <div className="card"><h2><Moon size={20} /> လာမည့် လပြည့်နေ့များ</h2>
      {upcomingFullMoons(6).map((f) => <p key={f.iso}><b>{f.iso}</b> — {f.mm}</p>)}
      <button className="btn" onClick={() => {
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', ...upcomingFullMoons(12).flatMap((f) => ['BEGIN:VEVENT', `UID:${f.iso}@mm-naynan`, `DTSTART;VALUE=DATE:${f.iso.replace(/-/g, '')}`, `SUMMARY:လပြည့်နေ့ ${f.mm}`, 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'mm-naynan-fullmoons.ics'; a.click();
      }}>Calendar (.ics) Download</button>
      <button className="btn ghost" onClick={() => window.print()}>Print / PDF</button>
    </div>
  </>;
}

function PeopleBox({ signId }: any) {
  const [people, setPeople] = useState<any[]>(() => JSON.parse(localStorage.getItem('mmn-people') || '[]'));
  const [nm, setNm] = useState(''); const [bd, setBd] = useState('');
  const add = () => { if (!nm || !bd) return; const next = [...people, { nm, bd }]; setPeople(next); localStorage.setItem('mmn-people', JSON.stringify(next)); setNm(''); };
  return <div className="card"><h2><Heart size={20} /> မိသားစု / မိတ်ဆွေ Profile</h2>
    <input placeholder="အမည်" value={nm} onChange={(e) => setNm(e.target.value)} />
    <input type="date" value={bd} onChange={(e) => setBd(e.target.value)} />
    <button className="btn gold" onClick={add}>ထည့်ရန်</button>
    {people.map((x, i) => { const sid = daySignId(x.bd); return <p key={i}><b>{x.nm}</b> — {signById(sid).name} • သင်နှင့် တိုက်ဆိုင်မှု <b>{compatibility(signId, sid).percent}%</b></p>; })}
  </div>;
}

function Pro({ code, isPro, turso, name }: any) {
  const [form, setForm] = useState({ name: name ?? '', phone: '', txnRef: '' });
  const [msg, setMsg] = useState('');
  const submit = async () => {
    const r = await apiSubmitPayment({ deviceCode: code, ...form, plan: 'pro_lifetime', amount: PRO_PRICE, method: 'kpay' });
    if (r.ok) setMsg(' Payment claim တင်ပြီးပါပြီ။ Telegram @' + TELEGRAM + ' သို့ KPay screenshot နှင့် Device Code ပို့ပေးပါ။ Admin အတည်ပြုပြီးလျှင် Pro ပွင့်ပါမည်။');
    else {
      const local = JSON.parse(localStorage.getItem('nn-claims') ?? '[]');
      local.push({ deviceCode: code, ...form, amount: PRO_PRICE, at: new Date().toISOString() });
      localStorage.setItem('nn-claims', JSON.stringify(local));
      setMsg(' Server (Turso) မချိတ်ရသေးပါ — claim ကို ဒီ device တွင် သိမ်းထားပြီး Telegram @' + TELEGRAM + ' သို့ screenshot + Device Code ပို့ပေးပါ။');
    }
  };
  return <div className="card"><h2> Mm NayNan Pro — Lifetime {PRO_PRICE.toLocaleString()} ကျပ်</h2>
    {isPro ? <p className="good"><b> Pro ပွင့်ပြီးပါပြီ။</b> Feature အကုန် သုံးနိုင်ပါပြီ။</p> : <>
      <p>Pro တွင် ပါဝင်သည် — နှစ်စဉ်ဟောစာတမ်း အပြည့်၊ တာရော့ ငါးကတ်၊ ၈×၈ Matrix၊ ရက်ကောင်းရွေးခြင်း၊ ကလေးအမည် အပြည့်စာရင်း။</p>
      <h3>ငွေပေးချေရန်</h3>
      <p> <b>KPay: {KPAY_NUMBER}</b> သို့ {PRO_PRICE.toLocaleString()} ကျပ် လွှဲပါ။</p>
      <p> လွှဲပြီးလျှင် Telegram <a href={`https://t.me/${TELEGRAM}`} target="_blank" rel="noreferrer">@{TELEGRAM}</a> သို့ screenshot နှင့် အောက်ပါ Device Code ပို့ပေးပါ။ Admin အတည်ပြုပြီးလျှင် Pro ပွင့်ပါမည်။</p>
      <p>Device Code — <b>{code}</b></p>
      <label>အမည်</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <label>ဖုန်းနံပါတ်</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="09xxxxxxxxx" />
      <label>KPay Transaction နောက်ဆုံး ဂဏန်းများ</label><input value={form.txnRef} onChange={(e) => setForm({ ...form, txnRef: e.target.value })} placeholder="ဥပမာ 123456" />
      <button className="btn gold" onClick={submit}>Payment Claim တင်ရန်</button>
      <a className="btn ghost" style={{ display: 'inline-block', textDecoration: 'none' }}
        href={`https://t.me/${TELEGRAM}`} target="_blank" rel="noreferrer">Telegram @{TELEGRAM} ဆက်သွယ်ရန်</a>
      {msg && <p>{msg}</p>}
      {turso === false && <p className="muted">မှတ်ချက်: Turso database env မသတ်မှတ်ရသေးပါ (Vercel env: TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, ADMIN_PASSWORD)။</p>}
    </>}
  </div>;
}

function TarotLibrary() {
  const [q, setQ] = useState('');
  const list = TAROT.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()) || c.mm.includes(q));
  return <div>
    <h3>တာရော့ကတ် စာကြည့်တိုက် (၇၈ ကတ်)</h3>
    <input placeholder="ကတ်အမည် ရှာရန်" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="grid">{list.slice(0, 24).map((c) => (
      <div key={c.name} style={{ textAlign: 'center' }}>
        <img src={c.img} alt={c.name} loading="lazy" style={{ width: '100%', borderRadius: 8 }} />
        <small><b>{c.mm}</b><br />{c.name}</small>
      </div>))}
    </div>
    {list.length > 24 && <p className="muted">နောက်ထပ် {list.length - 24} ကတ် — ရှာဖွေပြီး ကြည့်ပါ။</p>}
  </div>;
}

function FortuneExtras() {
  const [stick, setStick] = useState<number | null>(null);
  const [beads, setBeads] = useState(() => Number(localStorage.getItem('mmn-beads') || 0));
  const [hex, setHex] = useState<string>('');
  const toss = () => {
    const lines = Array.from({ length: 6 }, () => {
      const coins = [0, 1, 2].map(() => (Math.random() < 0.5 ? 2 : 3)).reduce((a, b) => a + b, 0);
      return coins === 6 ? 'ပြောင်းလဲသော အနှုတ်' : coins === 7 ? 'အပေါင်း' : coins === 8 ? 'အနှုတ်' : 'ပြောင်းလဲသော အပေါင်း';
    });
    setHex(lines.map((l, i) => `လိုင်း ${i + 1}: ${l}`).join(' • '));
  };
  return <>
    <div className="card"><h2><Sparkles size={20} /> ကျမ်းစာတုတ် / Fortune Sticks</h2>
      <button className="btn gold" onClick={() => setStick(Math.floor(Math.random() * FORTUNE_STICKS.length))}>တုတ်ချောင်း ဆွဲရန်</button>
      {stick !== null && <p>တုတ်နံပါတ် <b>{stick + 1}</b> — {FORTUNE_STICKS[stick]}</p>}
      <h3>I Ching အကြွေစေ့ ပစ်ရန်</h3>
      <button className="btn" onClick={toss}>အကြွေစေ့ ၃ စေ့ × ၆ ကြိမ် ပစ်ရန်</button>
      {hex && <p>{hex}</p>}
    </div>
    <div className="card"><h2><Heart size={20} /> ပုတီး ၁၀၈ လုံး Counter</h2>
      <p className="big">{beads % 108} / 108</p>
      <p className="muted">ပြီးသောအပတ် {Math.floor(beads / 108)}</p>
      <button className="btn gold" onClick={() => { const n = beads + 1; setBeads(n); localStorage.setItem('mmn-beads', String(n)); }}>တစ်လုံး စိပ်ရန်</button>
      <button className="btn ghost" onClick={() => { setBeads(0); localStorage.setItem('mmn-beads', '0'); }}>Reset</button>
    </div>
    <div className="card"><h2><Star size={20} /> နိမိတ်များ</h2>
      <h3>မှဲ့နေရာ အဟော</h3>
      {MOLE_OMENS.map(([a, b]) => <p key={a}><b>{a}</b> — {b}</p>)}
      <h3>အသားလှုပ် နိမိတ်</h3>
      {TWITCH_OMENS.map(([a, b]) => <p key={a}><b>{a}</b> — {b}</p>)}
    </div>
  </>;
}
