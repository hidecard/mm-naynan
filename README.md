# 🔮 Mm NayNan — နေ့နံ ဟောစာတမ်း

Myanmar astrology web app: birth-weekday horoscope, Mahabote, numerology, compatibility,
zodiac, tarot, dream dictionary — with a paid **Pro** version and an **Admin dashboard**
for managing KPay payments.

**Live:** https://mm-naynan.vercel.app (v1.7)

**Stack:** React 19 + Vite + TypeScript • Turso (libSQL) via Vercel serverless API • Vercel hosting

## Features (59)

**ပင်မဟောစာတမ်း** — မွေးနေ့နံ ၈ နေ့ ရွေးချယ်ခြင်း၊ မွေးရက်မှ Auto တွက်ခြင်း (ဗုဒ္ဓဟူး နေ့လယ်ပိုင်း = ရာဟု)၊
နေ့စဉ်/လစဉ်/နှစ်စဉ် ဟောစာတမ်း၊ ချစ်ရေး၊ စီးပွား/ငွေရေး၊ အလုပ်အကိုင်၊ ပညာရေး၊ ကျန်းမာရေး၊ ခရီးသွားရေး၊
Do's & Don'ts၊ ကံ Score

**Lucky** — Lucky Number / Color / Direction / Gemstone / Flower / Day / Time

**မြန်မာရိုးရာ** — မဟာဘုတ် (မြန်မာသက္ကရာဇ် အတိအကျ တွက်ချက်၊ ၇ အိမ် chart)၊ ၈ ဘုတ်
(ဘူမိ၊ အဂ္ဂိ၊ ဝါရိ၊ ဝါယော၊ အာကာသ၊ ကာလ၊ ဗောဓိ၊ အသူရာ)၊ နဝင်းစီး၊ ဂြိုဟ်စရိုက်၊
အားသာချက်/အားနည်းချက်၊ ယတြာ၊ ကိုက်ညီအရောင်/အရပ်/ဂဏန်း

**နံပါတ်ဗေဒင်** — ဖုန်းနံပါတ် Score + ကောင်း/မကောင်း ဂဏန်း + အတွဲများ၊ အမည်နံပါတ်၊
Life Path Number၊ အိမ်နံပါတ်၊ ကားနံပါတ်၊ ဂဏန်း ၀–၉ အနက်ဖွင့်

**တိုက်ဆိုင်မှု** — ချစ်သူ/လက်ထပ်ဖော်/စီးပွားဖက်/မိတ်ဆွေ %၊ နေ့နံ ၈×၈ Matrix (Pro)

**အနောက်တိုင်း** — ရာသီခွင် ၁၂ ခု + နေ့စဉ်ဟောစာတမ်း + တိုက်ဆိုင်မှု၊ တရုတ် ၁၂ နှစ်

**တာရော့ (၇၈ ကတ်)** — တစ်ကတ်၊ သုံးကတ် (အတိတ်/ပစ္စုပ္ပန်/အနာဂတ်)၊ ငါးကတ် အပြည့် (Pro)၊
အချစ်ရေး/အလုပ်အကိုင်/ငွေရေး၊ Yes/No၊ နှစ်ခုထဲက တစ်ခုရွေး

**အခြား** — အိပ်မက်အနက်ဖွင့် Dictionary (၂၂၀ လုံး၊ ရှာလို့ရ)၊ ကလေးအမည်မှည့် (နေ့နံ + ကျား/မ)၊
မြန်မာပြက္ခဒိန် ပြောင်းခြင်း (Gregorian ↔ မြန်မာသက္ကရာဇ်)၊ မင်္ဂလာ/အိမ်ပြောင်း/ဆိုင်ဖွင့်/ခရီးရက်ကောင်း (Pro)၊
အသက်တွက်၊ Profile သိမ်းပြီး Auto ပြခြင်း

**Share** — ဟောစာတမ်းပုံ၊ ဖုန်းနံပါတ် Score ပုံ၊ စုံတွဲ % ပုံ Download/Share (canvas PNG)

## Changelog

- **v1.7** — declutter
- **v1.6** — phone reachable
- **v1.5** — UI polish
- **v1.4** — calendar, people, journal, wallpaper
- **v1.3** — deeper readings
- **v1.2** — competitor parity + PWA
- **v1.1** — icons, real tarot/astro, SEO

## Pro + Payment + Admin

- **Pro Lifetime: 19,000 MMK (proposed — not yet confirmed)** — KPay **09446941632** သို့ လွှဲပြီး Telegram
  [@hidecard1](https://t.me/hidecard1) သို့ screenshot + Device Code ပို့ပါ။
- App ထဲတွင် Payment Claim တင်လျှင် Turso `payments` table တွင် `pending` အဖြစ် သိမ်းသည်။
- **Admin dashboard:** `/admin` — payment စာရင်း၊ Approve → Pro ပွင့်၊ Reject၊
  ဝင်ငွေစာရင်း၊ Pro user စီမံခြင်း (grant/revoke)။

## Setup (Vercel + Turso)

1. [turso.tech](https://turso.tech) တွင် database ဆောက်ပြီး URL + auth token ယူပါ။
   (Schema: `db/schema.sql` — API က table များကို အလိုအလျောက် ဆောက်ပေးသည်။)
2. Vercel project → Settings → Environment Variables:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `ADMIN_PASSWORD` (admin dashboard အတွက်)
3. Deploy — env မရှိသေးလျှင်လည်း app က local mode ဖြင့် အလုပ်လုပ်ပြီး
   `/api/health` တွင် Turso အခြေအနေ စစ်နိုင်သည်။

## Develop

```bash
npm install
npm run dev     # local dev
npm test        # engine tests (Mahabote verified examples, calendar, numerology)
npm run build   # production build
```

## Accuracy notes

- မဟာဘုတ်: `(မြန်မာသက္ကရာဇ် − မွေးနေ့နံအမှတ်) mod 7` (စနေ=၀ … သောကြာ=၆) —
  ဥပမာ 15 Jun 1990 (သောကြာ) → သက္ကရာဇ် ၁၃၅၂ → ရာဇာအိမ်။ Tests ဖြင့် စစ်ထားသည်။
- မြန်မာပြက္ခဒိန်: Yan Naing Aye ၏ Myanmar Calendrical Calculations algorithm
  (`myanmar-calendar` package) — သင်္ကြန်အချိန်အတိအကျ ပါဝင်သည်။
- ဗုဒ္ဓဟူး နေ့လယ် ၁၂ နာရီနောက်ပိုင်း မွေးလျှင် ရာဟုနေ့နံ ဖြစ်သည်။
- ဟောစာတမ်းများသည် ယုံကြည်မှုနှင့် ဖျော်ဖြေမှုအတွက်သာ ဖြစ်သည်။
