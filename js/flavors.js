/**
 * Procedural Brand Jam Engine:
 * Maps 3 quick founder/marketer taps + optional brand name into a bespoke
 * collectible Jam Flavor, Nutrition Facts label, Creative Director roast,
 * rarity tier, and friend-vs-friend Collab Verdict.
 */

export const CATEGORIES = [
  { id: 'd2c', label: 'D2C & Physical', emoji: '📦', vibe: 'unboxing & ROAS' },
  { id: 'saas', label: 'SaaS / AI Tool', emoji: '⚡', vibe: 'waitlists & changelogs' },
  { id: 'creator', label: 'Creator / Merch', emoji: '🎬', vibe: 'hooks & drops' },
  { id: 'food', label: 'Food & Cafe', emoji: '🥐', vibe: 'packaging & cravings' },
  { id: 'agency', label: 'Agency / Studio', emoji: '🎨', vibe: 'decks & retainers' },
  { id: 'stealth', label: 'Stealth / Vibes', emoji: '👻', vibe: 'logo first, product later' },
];

export const CRIMES = [
  { id: 'boost', label: 'Boosting posts at ₹500', chaos: 18, metric: 'ROAS Anxiety', boost: 26 },
  { id: 'hero', label: 'Rewriting hero copy again', chaos: 14, metric: 'Overthinking', boost: 22 },
  { id: 'spy', label: 'Stalking Meta Ad Library', chaos: 16, metric: 'Rival Envy', boost: 24 },
  { id: 'hooks', label: 'Asking AI for "viral hooks"', chaos: 21, metric: 'Hook Recycling', boost: 28 },
  { id: 'meme', label: 'Posting a meme & praying', chaos: 24, metric: 'Feed Roulette', boost: 30 },
  { id: 'canva', label: 'Canva at 1.5x zoom at 2AM', chaos: 19, metric: 'Midnight Canva', boost: 25 },
];

export const FUELS = [
  { id: 'delulu', label: 'Founder-led delusion', chaos: 26, flavorBias: 0 },
  { id: 'packaging', label: 'Aesthetic packaging', chaos: 15, flavorBias: 2 },
  { id: 'discount', label: '20% OFF codes', chaos: 20, flavorBias: 4 },
  { id: 'intern', label: 'One overworked intern', chaos: 23, flavorBias: 6 },
  { id: 'wom', label: 'Pure word of mouth', chaos: 12, flavorBias: 8 },
  { id: 'caffeine', label: 'Espresso & denial', chaos: 22, flavorBias: 10 },
];

export const SAMPLE_BRANDS = [
  'Brew & Chaos',
  'PixelPantry',
  'ZeroROAS Club',
  'Mochi Labs',
  'Velvet Drop',
  'Toast & Co.',
  'ShipFast Studio',
  'Sunday Matcha',
];

export const FLAVORS = [
  {
    id: 'midnight-delulu-raspberry',
    name: 'MIDNIGHT DELULU RASPBERRY',
    tagline: 'Zero media plan. Maximum main-character energy.',
    color: '#D7192F',
    dark: '#8E0E20',
    lid: '#F5A54A',
    inkOnColor: '#FFF4E2',
    rarity: 'TOP 3.8% UNHINGED',
    badge: 'LIMITED BATCH',
    roast: 'You have 47 saved reels labeled "inspo" and zero scheduled posts for Monday.',
    pairing: 'One cold brew and a creative director who tells you "no".',
  },
  {
    id: 'bootstrap-chilli-fig',
    name: 'BOOTSTRAP CHILLI FIG',
    tagline: 'Built on ₹0 ad spend and pure stubbornness.',
    color: '#5A2A70',
    dark: '#2E1240',
    lid: '#FFB3C4',
    inkOnColor: '#FFF4E2',
    rarity: 'TOP 6.4% SCRAPPY',
    badge: 'FOUNDER RESERVE',
    roast: 'Your CAC is technically free because you DM every customer personally at midnight.',
    pairing: 'Three sticky notes and a suspiciously honest WhatsApp group.',
  },
  {
    id: 'canva-2am-apricot',
    name: 'CANVA-AT-2AM APRICOT',
    tagline: 'Kerning adjusted 14 times. Still forgot the CTA.',
    color: '#F28C1B',
    dark: '#9A5200',
    lid: '#1E1412',
    inkOnColor: '#1E1412',
    rarity: 'TOP 14.2% RELATABLE',
    badge: 'NIGHT SHIFT',
    roast: 'Your brand guidelines are literally a screenshot from a moodboard you made in 2024.',
    pairing: 'Auto-layout therapy and an AI teammate that drafts before midnight.',
  },
  {
    id: 'zero-roas-yuzu',
    name: 'ZERO-ROAS YUZU MARMALADE',
    tagline: 'Sharp aesthetic. Unclear checkout funnel.',
    color: '#C98A3D',
    dark: '#7A4F1C',
    lid: '#FFF4E2',
    inkOnColor: '#1E1412',
    rarity: 'TOP 2.1% ULTRA RARE',
    badge: 'BOLD CHOICE',
    roast: 'People compliment your packaging every day—right before abandoning their cart at shipping.',
    pairing: 'Fixing your landing page before boosting another reel.',
  },
  {
    id: 'intern-powered-strawberry',
    name: 'INTERN-POWERED STRAWBERRY',
    tagline: 'One hero running 6 channels and a Ring Light.',
    color: '#E1324B',
    dark: '#8E0E20',
    lid: '#1F7A3A',
    inkOnColor: '#FFF4E2',
    rarity: 'TOP 4.9% LEGENDARY',
    badge: 'HANDLE WITH CARE',
    roast: 'Your entire Q4 content calendar lives inside someone else’s Notes app.',
    pairing: 'A raise for the intern and automated daily ad drafts.',
  },
  {
    id: 'stealth-guava-glaze',
    name: 'STEALTH-MODE GUAVA GLAZE',
    tagline: 'Logo done. Merch printed. Product pending.',
    color: '#FFB3C4',
    dark: '#B8667F',
    lid: '#D7192F',
    inkOnColor: '#1E1412',
    rarity: 'TOP 2.7% MYTHIC',
    badge: 'COMING SOON™',
    roast: 'You changed your brand name twice this month and already bought three domains.',
    pairing: 'Shipping v1 before ordering another batch of holographic stickers.',
  },
  {
    id: 'algo-broke-blueberry',
    name: 'ALGO-BROKE BLUEBERRY',
    tagline: 'Blames shadowbans for a 3-second hook.',
    color: '#1D5FB0',
    dark: '#0E3566',
    lid: '#F5A54A',
    inkOnColor: '#FFF4E2',
    rarity: 'TOP 7.5% ICONIC',
    badge: 'FEED SURVIVOR',
    roast: 'Your reel starts with "Hey guys, quick update"—and 94% of humanity swiped away at 0:01.',
    pairing: 'A sharper first 2 seconds and a hook your rival wishes they wrote.',
  },
  {
    id: 'matcha-margin-lime',
    name: 'MATCHA-MARGIN PISTACHIO',
    tagline: 'Organic growth, suspiciously expensive fonts.',
    color: '#1F7A3A',
    dark: '#0E4420',
    lid: '#FFF4E2',
    inkOnColor: '#FFF4E2',
    rarity: 'TOP 5.3% CULT FAVORITE',
    badge: 'SMALL BATCH',
    roast: 'Your customers love the vibe so much they repost your tote bag more than your actual product.',
    pairing: 'Turning customer screenshots into high-converting ads automatically.',
  },
  {
    id: 'discount-code-cherry',
    name: '20%-OFF SOUR CHERRY',
    tagline: 'Every Tuesday is "Final Hours" again.',
    color: '#B3122A',
    dark: '#5C0714',
    lid: '#F28C1B',
    inkOnColor: '#FFF4E2',
    rarity: 'TOP 8.6% ADDICTIVE',
    badge: 'FLASH SALE',
    roast: 'Nobody has paid full price for your product since Q1, and your email list knows it.',
    pairing: 'Story-driven launches that sell out without a coupon.',
  },
  {
    id: 'espresso-denial-plum',
    name: 'ESPRESSO & DENIAL PLUM',
    tagline: 'High output, mild panic, immaculate grid.',
    color: '#2A1D1B',
    dark: '#0F0908',
    lid: '#D7192F',
    inkOnColor: '#FFF4E2',
    rarity: 'TOP 3.1% COLLECTOR',
    badge: 'PURE CONCENTRATE',
    roast: 'You call it "brand storytelling" when you rewrite the caption four times after posting.',
    pairing: 'Handing off the boring bits so you only bring the madness.',
  },
  {
    id: 'founder-ego-blackberry',
    name: 'FOUNDER-EGO BLACKBERRY',
    tagline: 'Every product feature is a LinkedIn essay.',
    color: '#3B234A',
    dark: '#1A0C24',
    lid: '#C98A3D',
    inkOnColor: '#FFF4E2',
    rarity: 'TOP 4.2% VIRAL',
    badge: 'THOUGHT LEADER',
    roast: 'Your post begins with "Unpopular opinion:" followed by the most popular opinion on LinkedIn.',
    pairing: 'Less "I’m humbled to announce", more things people actually screenshot.',
  },
  {
    id: 'vibe-check-cranberry',
    name: 'VIBE-CHECK CRANBERRY',
    tagline: 'Shipped fast. Figuring out positioning later.',
    color: '#C8254A',
    dark: '#751028',
    lid: '#5A2A70',
    inkOnColor: '#FFF4E2',
    rarity: 'TOP 6.0% FRESH',
    badge: 'HOT OFF PRESS',
    roast: 'Your homepage looks like a million bucks; your checkout button says "Submit Form".',
    pairing: 'Daily storefront & ad fixes ready before your morning coffee.',
  },
];

const SECRET_INGREDIENTS = [
  '37 tabs open in Chrome',
  '1 unapproved font license',
  '4 "final_v3_REAL.png" exports',
  '62% vibes, 38% panic',
  '1 viral comment from 2024',
  '2AM Slack messages to yourself',
  '100% pure founder stubbornness',
  '3 half-written newsletter drafts',
];

const DAILY_DARES = [
  'Post one raw behind-the-scenes mistake without polishing it first.',
  'Kill your weakest 3-line headline and replace it with what customers actually say.',
  'Turn your funniest customer DM into tomorrow’s opening ad hook.',
  'Delete 40% of the words on your hero section and ship it.',
  'Send a voice note to 3 buyers asking why they almost didn’t buy.',
];

/**
 * Simple deterministic string hash (FNV-1a 32-bit).
 */
export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Generates a complete bespoke Brand Jam result from inputs.
 */
export function generateBrandJam({ brandName, catId, crimeId, fuelId }) {
  const cleanBrand = (brandName || '').trim() || 'UNNAMED BRAND';
  const cat = CATEGORIES.find((c) => c.id === catId) || CATEGORIES[0];
  const crime = CRIMES.find((c) => c.id === crimeId) || CRIMES[0];
  const fuel = FUELS.find((f) => f.id === fuelId) || FUELS[0];

  const seedStr = `${cleanBrand.toLowerCase()}|${cat.id}|${crime.id}|${fuel.id}`;
  const h = hashString(seedStr);

  // Pick flavor deterministically from crime + fuel + brand hash
  const catIdx = CATEGORIES.indexOf(cat);
  const crimeIdx = CRIMES.indexOf(crime);
  const flavorIdx = (catIdx * 2 + crimeIdx + fuel.flavorBias + (h % 3)) % FLAVORS.length;
  const flavor = FLAVORS[flavorIdx];

  // Calculate Chaos Score (48 - 99)
  const rawChaos = 42 + crime.chaos + fuel.chaos + (h % 14);
  const chaosScore = Math.max(48, Math.min(99, rawChaos));

  // Nutrition Facts % Daily Values (funny & tailored to inputs)
  const delusion = Math.min(120, 58 + (fuel.id === 'delulu' ? 38 : fuel.chaos) + (h % 15));
  const hooks = Math.min(100, 40 + crime.boost + ((h >> 3) % 21));
  const anxiety = Math.min(100, 35 + crime.chaos * 2 + ((h >> 6) % 19));
  const actualStrategy = Math.max(4, Math.min(34, 36 - Math.floor((chaosScore - 50) * 0.55) + ((h >> 9) % 7)));

  const secretIngredient = SECRET_INGREDIENTS[h % SECRET_INGREDIENTS.length];
  const batchNumber = `#${String(2026)}${String((h % 89) + 10)}`;
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const dailyDare = DAILY_DARES[(dayOfYear + h) % DAILY_DARES.length];

  return {
    brandName: cleanBrand.toUpperCase(),
    rawBrandName: cleanBrand,
    cat,
    crime,
    fuel,
    flavor,
    chaosScore,
    batchNumber,
    nutrition: [
      { label: 'Founder Delusion', pct: `${delusion}%`, note: delusion >= 90 ? 'MAXIMUM' : 'HIGH' },
      { label: crime.metric, pct: `${hooks}%`, note: hooks >= 75 ? 'SPICY' : 'STEADY' },
      { label: 'ROAS / Growth Anxiety', pct: `${anxiety}%`, note: anxiety >= 70 ? 'ELEVATED' : 'CHILL' },
      { label: '2AM Canva Tweaks', pct: `${48 + (h % 45)}%`, note: 'DAILY' },
      { label: 'Actual Strategy', pct: `${actualStrategy}%`, note: actualStrategy <= 15 ? 'CRITICALLY LOW' : 'GROWING', highlight: true },
    ],
    secretIngredient,
    dailyDare,
    shareToken: encodeVsToken({
      b: cleanBrand.slice(0, 24),
      f: flavor.id,
      s: chaosScore,
      c: cat.id,
    }),
  };
}

/**
 * Compact URL-safe base64 token for ?vs= friend duel mode.
 */
export function encodeVsToken(obj) {
  try {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeVsToken(token) {
  if (!token) return null;
  try {
    const pad = token.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(pad);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    const flavor = FLAVORS.find((f) => f.id === data.f);
    if (!flavor || !data.b) return null;
    return {
      brandName: String(data.b).slice(0, 24).toUpperCase(),
      flavor,
      chaosScore: Number(data.s) || 75,
      catId: data.c || 'd2c',
    };
  } catch {
    return null;
  }
}

const COLLAB_VERDICTS = [
  { min: 88, title: 'CHAOTIC POWER COUPLE', pitch: 'Drop a co-branded mystery box tonight, sell out in 4 hours, and let Jammie write the chaos.' },
  { min: 74, title: 'DANGEROUSLY COMPATIBLE', pitch: 'Swap audiences via one shared meme reel—both feeds win before breakfast.' },
  { min: 60, title: 'SPICY FRENEMIES', pitch: 'Fake a playful brand beef in the comments, then launch a joint bundle on Friday.' },
  { min: 0, title: 'OPPOSITES ATTRACT', pitch: 'One brings the packaging, the other brings the delusion. Weirdly, it converts.' },
];

export function computeCollabVerdict(myResult, rival) {
  if (!rival) return null;
  const diff = Math.abs(myResult.chaosScore - rival.chaosScore);
  const seed = hashString(`${myResult.brandName}:${rival.brandName}`);
  const score = Math.max(52, Math.min(98, 96 - diff + (seed % 9) - 4));
  const tier = COLLAB_VERDICTS.find((v) => score >= v.min) || COLLAB_VERDICTS[COLLAB_VERDICTS.length - 1];
  return {
    score,
    title: tier.title,
    pitch: tier.pitch,
  };
}
