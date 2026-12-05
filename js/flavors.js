/**
 * Brand Profile & Marketing Breakdown Engine
 * Maps real business inputs into a focused Brand Profile, Marketing Breakdown,
 * key bottleneck diagnosis, and actionable next steps.
 */

export const CATEGORIES = [
  { id: 'd2c', label: 'D2C & E-commerce', emoji: '📦', vibe: 'product & repeat orders' },
  { id: 'saas', label: 'SaaS / Software', emoji: '⚡', vibe: 'trials & retention' },
  { id: 'creator', label: 'Creator & Media', emoji: '🎬', vibe: 'audience & conversion' },
  { id: 'food', label: 'Food & Hospitality', emoji: '🥐', vibe: 'local & repeat visits' },
  { id: 'agency', label: 'Agency & Services', emoji: '💼', vibe: 'leads & retainers' },
  { id: 'early', label: 'Early-Stage Launch', emoji: '🚀', vibe: 'positioning & validation' },
];

export const CRIMES = [
  { id: 'ctr', label: 'Low ad click-through rate', chaos: 18, metric: 'Hook Strength', boost: 22 },
  { id: 'bounce', label: 'High homepage bounce rate', chaos: 22, metric: 'Page Clarity', boost: 18 },
  { id: 'retention', label: 'Low repeat-purchase rate', chaos: 20, metric: 'Retention Loop', boost: 16 },
  { id: 'cadence', label: 'Inconsistent weekly publishing', chaos: 15, metric: 'Consistency', boost: 20 },
  { id: 'discounts', label: 'Heavy reliance on discounts', chaos: 24, metric: 'Margin Health', boost: 14 },
  { id: 'unclear', label: 'Unclear value proposition', chaos: 21, metric: 'Message Focus', boost: 17 },
];

export const FUELS = [
  { id: 'founder', label: 'Founder-led content', chaos: 14, flavorBias: 0 },
  { id: 'paid', label: 'Paid social ads', chaos: 22, flavorBias: 2 },
  { id: 'email', label: 'Email & retention flows', chaos: 10, flavorBias: 4 },
  { id: 'wom', label: 'Word-of-mouth referrals', chaos: 12, flavorBias: 6 },
  { id: 'community', label: 'Community & product drops', chaos: 15, flavorBias: 8 },
  { id: 'product', label: 'Product & packaging quality', chaos: 16, flavorBias: 10 },
];

export const SAMPLE_BRANDS = [
  'Northstar Goods',
  'Kanso Skincare',
  'MetricFlow',
  'Harvest Roasters',
  'Fieldnote Studio',
  'Clearpath Labs',
  'Loom & Linen',
  'Signal Coffee',
];

export const FLAVORS = [
  {
    id: 'conversion-first-berry',
    name: 'CONVERSION-FIRST BERRY',
    tagline: 'Strong product appeal held back by unclear landing copy.',
    color: '#059669',
    dark: '#065F46',
    lid: '#F5A54A',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 12% PROFILE',
    badge: 'GROWTH READY',
    roast: 'Visitors understand your category, but your opening headline does not state the specific outcome fast enough.',
    pairing: 'Pair a clear 8-word value proposition with customer proof directly above the fold.',
  },
  {
    id: 'retention-reserve-fig',
    name: 'RETENTION RESERVE FIG',
    tagline: 'Healthy first orders, untapped repeat-customer revenue.',
    color: '#5A2A70',
    dark: '#2E1240',
    lid: '#CBD5E1',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 8% PROFILE',
    badge: 'REPEAT FOCUS',
    roast: 'You acquire new buyers well, but post-purchase silence causes too many customers to buy only once.',
    pairing: 'Add automated Day-3 usage guidance and Day-14 replenishment reminders.',
  },
  {
    id: 'organic-growth-citrus',
    name: 'ORGANIC GROWTH CITRUS',
    tagline: 'High customer trust, limited daily distribution.',
    color: '#D97706',
    dark: '#92400E',
    lid: '#1E293B',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 15% PROFILE',
    badge: 'TRUST LED',
    roast: 'Buyers who try your product love it, yet too few new prospects see your brand consistently each week.',
    pairing: 'Turn existing customer reviews into structured weekly ad hooks and short videos.',
  },
  {
    id: 'high-clarity-yuzu',
    name: 'HIGH-CLARITY YUZU',
    tagline: 'Balanced acquisition with room to sharpen ad creative.',
    color: '#0284C7',
    dark: '#075985',
    lid: '#F8FAFC',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 6% PROFILE',
    badge: 'CREATIVE EDGE',
    roast: 'Ad performance drops when the same creative angle runs too long without fresh hooks.',
    pairing: 'Rotate 2–3 new customer-problem angles every week before click costs rise.',
  },
  {
    id: 'founder-voice-roast',
    name: 'FOUNDER-VOICE ROAST',
    tagline: 'Authentic founder story that needs repeatable systems.',
    color: '#1E293B',
    dark: '#0F172A',
    lid: '#10B981',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 9% PROFILE',
    badge: 'AUTHORITY',
    roast: 'Growth depends heavily on manual founder posts, creating bottlenecks during busy weeks.',
    pairing: 'Use daily pre-drafted scripts and ad briefs so publishing stays consistent.',
  },
  {
    id: 'direct-response-cherry',
    name: 'DIRECT-RESPONSE CHERRY',
    tagline: 'Fast campaign execution, sensitive to discount fatigue.',
    color: '#B45309',
    dark: '#78350F',
    lid: '#E2E8F0',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 11% PROFILE',
    badge: 'MARGIN WATCH',
    roast: 'Frequent promotional codes lift short-term orders but train shoppers to wait for sales.',
    pairing: 'Shift from flat percentage discounts to curated starter bundles and guarantees.',
  },
  {
    id: 'repeat-habit-matcha',
    name: 'REPEAT-HABIT MATCHA',
    tagline: 'Strong product stickiness with scalable referral potential.',
    color: '#047857',
    dark: '#064E3B',
    lid: '#F8FAFC',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 5% PROFILE',
    badge: 'HIGH LTV',
    roast: 'Satisfied customers rarely have a structured, zero-friction prompt to refer peers.',
    pairing: 'Introduce a simple post-delivery share prompt or buyer comparison tool.',
  },
  {
    id: 'product-led-apricot',
    name: 'PRODUCT-LED APRICOT',
    tagline: 'Great product experience, under-communicated proof.',
    color: '#EA580C',
    dark: '#9A3412',
    lid: '#0F172A',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 10% PROFILE',
    badge: 'PROOF GAP',
    roast: 'Your site relies on broad product descriptions rather than measurable customer outcomes.',
    pairing: 'Place verified ratings, concrete numbers, and return guarantees near the main button.',
  },
  {
    id: 'community-spice-plum',
    name: 'COMMUNITY SPICE PLUM',
    tagline: 'Engaged niche following ready for structured launches.',
    color: '#4338CA',
    dark: '#312E81',
    lid: '#F59E0B',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 7% PROFILE',
    badge: 'COMMUNITY LED',
    roast: 'Audience engagement is strong on social channels, but storefront pages convert below potential.',
    pairing: 'Align landing-page headlines and offers directly with each campaign hook.',
  },
  {
    id: 'performance-blackberry',
    name: 'PERFORMANCE BLACKBERRY',
    tagline: 'Data-minded operation seeking faster creative testing.',
    color: '#334155',
    dark: '#1E293B',
    lid: '#34D399',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 9% PROFILE',
    badge: 'SCALE READY',
    roast: 'Testing new ad concepts takes too long, slowing down creative iteration.',
    pairing: 'Automate first-draft ad angles and email variations for quick team approval.',
  },
  {
    id: 'brand-story-cranberry',
    name: 'BRAND-STORY CRANBERRY',
    tagline: 'Clear brand identity needing sharper call-to-action clarity.',
    color: '#0F766E',
    dark: '#115E59',
    lid: '#E2E8F0',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 14% PROFILE',
    badge: 'POSITIONING',
    roast: 'Aesthetic presentation is strong, while next-step buttons feel passive or generic.',
    pairing: 'Update primary buttons to clearly state what the customer gets next.',
  },
  {
    id: 'momentum-mint-reserve',
    name: 'MOMENTUM MINT RESERVE',
    tagline: 'Solid fundamentals ready for daily marketing automation.',
    color: '#10B981',
    dark: '#047857',
    lid: '#0F172A',
    inkOnColor: '#FFFFFF',
    rarity: 'TOP 4% PROFILE',
    badge: 'BALANCED',
    roast: 'Core messaging works well; the highest leverage now comes from daily execution speed.',
    pairing: 'Connect store data to an AI marketing teammate for daily drafts and audits.',
  },
];

const KEY_ASSETS = [
  'Homepage hero clarity',
  'Verified customer reviews',
  'Post-purchase email sequence',
  'Specific problem-led ad hooks',
  'Clear risk-reversal guarantee',
  'Bundle & subscription options',
];

const DAILY_ACTIONS = [
  'Rewrite your homepage headline to name the target buyer and main outcome in under 10 words.',
  'Replace any generic "Learn More" button with a clear action describing the next step.',
  'Turn your strongest 5-star customer review into tomorrow’s opening ad line.',
  'Add a Day-3 check-in email helping new buyers get full value from their first order.',
  'Place shipping clarity and return guarantees directly below your primary buy button.',
];

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function generateBrandJam({ brandName, catId, crimeId, fuelId }) {
  const cleanBrand = (brandName || '').trim() || 'YOUR BRAND';
  const cat = CATEGORIES.find((c) => c.id === catId) || CATEGORIES[0];
  const crime = CRIMES.find((c) => c.id === crimeId) || CRIMES[0];
  const fuel = FUELS.find((f) => f.id === fuelId) || FUELS[0];

  const seedStr = `${cleanBrand.toLowerCase()}|${cat.id}|${crime.id}|${fuel.id}`;
  const h = hashString(seedStr);

  const catIdx = CATEGORIES.indexOf(cat);
  const crimeIdx = CRIMES.indexOf(crime);
  const flavorIdx = (catIdx * 2 + crimeIdx + fuel.flavorBias + (h % 3)) % FLAVORS.length;
  const flavor = FLAVORS[flavorIdx];

  // Overall Readiness / Opportunity Score (48 - 94)
  const rawScore = 52 + Math.round((40 - crime.chaos) * 0.8) + (fuel.id === 'email' || fuel.id === 'wom' ? 10 : 4) + (h % 14);
  const chaosScore = Math.max(48, Math.min(94, rawScore));

  // All breakdown percentages strictly bounded 1% - 99%
  const clarity = Math.max(28, Math.min(96, 56 + (crime.id === 'unclear' || crime.id === 'bounce' ? -18 : 14) + (h % 15)));
  const hookStrength = Math.max(30, Math.min(96, 52 + crime.boost + ((h >> 3) % 16)));
  const consistency = Math.max(24, Math.min(95, 48 + (crime.id === 'cadence' ? -16 : 18) + ((h >> 6) % 16)));
  const trustProof = Math.max(32, Math.min(94, 54 + (fuel.id === 'wom' || fuel.id === 'product' ? 18 : 4) + ((h >> 9) % 14)));
  const retentionReadiness = Math.max(18, Math.min(92, 42 + (fuel.id === 'email' || fuel.id === 'community' ? 28 : 0) - (crime.id === 'retention' || crime.id === 'discounts' ? 16 : 0) + ((h >> 12) % 12)));

  const secretIngredient = KEY_ASSETS[h % KEY_ASSETS.length];
  const batchNumber = `#${String(2026)}${String((h % 89) + 10)}`;
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const dailyDare = DAILY_ACTIONS[(dayOfYear + h) % DAILY_ACTIONS.length];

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
      { label: 'Message Clarity', pct: `${clarity}%`, note: clarity >= 72 ? 'SOLID' : 'NEEDS FOCUS' },
      { label: 'Hook Strength', pct: `${hookStrength}%`, note: hookStrength >= 72 ? 'STRONG' : 'AVERAGE' },
      { label: 'Trust & Social Proof', pct: `${trustProof}%`, note: trustProof >= 70 ? 'CREDIBLE' : 'ADD PROOF' },
      { label: 'Publishing Consistency', pct: `${consistency}%`, note: consistency >= 70 ? 'STEADY' : 'GAPS' },
      {
        label: 'Retention Readiness',
        pct: `${retentionReadiness}%`,
        note: retentionReadiness <= 45 ? 'HIGH OPPORTUNITY' : 'HEALTHY',
        highlight: true,
      },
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
      chaosScore: Number(data.s) || 70,
      catId: data.c || 'd2c',
    };
  } catch {
    return null;
  }
}

const COLLAB_VERDICTS = [
  { min: 88, title: 'STRONG PARTNERSHIP FIT', pitch: 'Complementary audience strengths—ideal for a joint bundle, newsletter swap, or co-branded launch.' },
  { min: 74, title: 'HIGH SYNERGY', pitch: 'Sharing audience insights and cross-promoting one clear offer can lower acquisition costs for both brands.' },
  { min: 60, title: 'COMPLEMENTARY STRENGTHS', pitch: 'One brand brings top-of-funnel reach while the other brings stronger retention habits.' },
  { min: 0, title: 'DISTINCT PROFILES', pitch: 'Different growth bottlenecks—useful benchmark for comparing conversion and retention metrics.' },
];

export function computeCollabVerdict(myResult, rival) {
  if (!rival) return null;
  const diff = Math.abs(myResult.chaosScore - rival.chaosScore);
  const seed = hashString(`${myResult.brandName}:${rival.brandName}`);
  const score = Math.max(54, Math.min(96, 94 - diff + (seed % 8) - 3));
  const tier = COLLAB_VERDICTS.find((v) => score >= v.min) || COLLAB_VERDICTS[COLLAB_VERDICTS.length - 1];
  return {
    score,
    title: tier.title,
    pitch: tier.pitch,
  };
}
