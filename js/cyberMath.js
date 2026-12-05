/**
 * Website & Retention Diagnostic Engine
 * Analyzes real fetched webpage HTML, headline clarity, trust signals,
 * and retention setup in direct, plain-English business terms.
 */

const BUZZWORD_LIST = [
  'best', 'quality', 'premium', 'innovative', 'solution', 'solutions', 'leading',
  'amazing', 'awesome', 'great', 'trusted', 'modern', 'ultimate', 'perfect',
  'world-class', 'seamless', 'elevate', 'redefine', 'cutting-edge', 'revolutionize',
  'empower', 'next-gen', 'holistic', 'synergy', 'bespoke', 'curated',
];

const CURIOSITY_WORDS = [
  'why', 'how', 'stop', 'never', 'secret', 'mistake', 'without', 'before',
  'nobody', 'truth', 'cost', 'real', 'hours', 'seconds', 'minutes', 'days',
  'free', 'tested', 'proof', 'save', 'instant', 'skip', 'guarantee',
];

const WEAK_CTA_WORDS = new Set([
  'learn more', 'read more', 'submit', 'click here', 'explore', 'discover', 'more', 'continue',
]);

export const CYBER_PRESETS = [
  {
    label: 'jammie.ai',
    url: 'https://jammie.ai',
    brand: 'Jammie',
    cadence: 'high',
    offerModel: 'ritual',
    channel: 'reels',
  },
  {
    label: 'stripe.com',
    url: 'https://stripe.com',
    brand: 'Stripe',
    cadence: 'med',
    offerModel: 'ritual',
    channel: 'linkedin',
  },
  {
    label: 'gymshark.com',
    url: 'https://www.gymshark.com',
    brand: 'Gymshark',
    cadence: 'high',
    offerModel: 'community',
    channel: 'meta',
  },
];

export const CADENCE_OPTIONS = [
  { id: 'low', label: '1–2 posts/wk', freqScore: 0.35 },
  { id: 'med', label: '3–5 posts/wk', freqScore: 0.72 },
  { id: 'high', label: 'Daily / active ads', freqScore: 0.92 },
];

export const OFFER_MODELS = [
  { id: 'discount', label: 'Promotions / % Off Sales', baseChurn: 0.052, ltvPenalty: 0.28 },
  { id: 'oneoff', label: 'One-Time Purchases', baseChurn: 0.038, ltvPenalty: 0.14 },
  { id: 'ritual', label: 'Subscriptions / Bundles', baseChurn: 0.019, ltvPenalty: 0.0 },
  { id: 'community', label: 'Member Drops / Community', baseChurn: 0.015, ltvPenalty: -0.06 },
];

export const CHANNEL_MODES = [
  { id: 'reels', label: 'Short Video / Reels', halfLifeSec: 1.7, kBase: 0.78 },
  { id: 'meta', label: 'Paid Social Ads', halfLifeSec: 1.4, kBase: 0.52 },
  { id: 'linkedin', label: 'LinkedIn / Organic', halfLifeSec: 2.3, kBase: 0.89 },
  { id: 'whatsapp', label: 'Email / Direct Messaging', halfLifeSec: 3.1, kBase: 0.94 },
];

function computeDiversityScore(tokens) {
  if (tokens.length <= 1) return 0.18;
  const freq = new Map();
  tokens.forEach((t) => freq.set(t, (freq.get(t) || 0) + 1));
  let h = 0;
  const n = tokens.length;
  for (const count of freq.values()) {
    const p = count / n;
    h -= p * Math.log2(p);
  }
  const maxH = Math.log2(n);
  return maxH > 0 ? Math.min(1, h / maxH) : 0.2;
}

function deriveBrandFromUrl(urlStr, fallbackTitle = '') {
  if (urlStr) {
    try {
      const host = new URL(urlStr.startsWith('http') ? urlStr : `https://${urlStr}`).hostname;
      const root = host.replace(/^www\./, '').split('.')[0];
      if (root) return root.toUpperCase();
    } catch {
      // ignore
    }
  }
  if (fallbackTitle) {
    return fallbackTitle.split(/[·|\-–:]/)[0].trim().slice(0, 24).toUpperCase() || 'YOUR BRAND';
  }
  return 'YOUR BRAND';
}

export function runCyberBrandAudit({
  url = '',
  brandName = '',
  hookText = '',
  cadenceId = 'med',
  offerId = 'discount',
  channelId = 'reels',
  siteData = null,
}) {
  const isLiveScan = Boolean(siteData && siteData.ok);
  const extractedH1 = isLiveScan && siteData.h1s?.length ? siteData.h1s[0] : '';
  const extractedTitle = isLiveScan ? siteData.title || siteData.ogTitle || '' : '';
  const extractedDesc = isLiveScan ? siteData.description || '' : '';
  const pageText = isLiveScan ? `${extractedTitle} ${extractedH1} ${extractedDesc} ${siteData.visibleText || ''}` : '';

  const effectiveHook =
    (hookText || '').trim() ||
    extractedH1 ||
    extractedDesc ||
    extractedTitle ||
    'Quality products designed to improve your daily routine';

  const cleanBrand =
    (brandName || '').trim() ||
    deriveBrandFromUrl(isLiveScan ? siteData.finalUrl : url, extractedTitle);

  const tokens = effectiveHook
    .toLowerCase()
    .replace(/[^a-z0-9₹$%\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const pageLower = (pageText || effectiveHook).toLowerCase();

  const cadence = CADENCE_OPTIONS.find((c) => c.id === cadenceId) || CADENCE_OPTIONS[1];
  const offer = OFFER_MODELS.find((o) => o.id === offerId) || OFFER_MODELS[0];
  const channel = CHANNEL_MODES.find((c) => c.id === channelId) || CHANNEL_MODES[0];

  const foundBuzzwords = [...new Set(tokens.filter((t) => BUZZWORD_LIST.includes(t)))];
  const pageBuzzwords = [...new Set(BUZZWORD_LIST.filter((w) => new RegExp(`\\b${w}\\b`, 'i').test(pageLower)))];
  const triggerCount = tokens.filter((t) => CURIOSITY_WORDS.includes(t)).length;
  const proofNumbers = (pageLower.match(/\b\d[\d,.]*(?:%|\+|x|k|m|hr|hrs|days?|min|sec|₹|\$)?\b/g) || []).slice(0, 8);
  const hasNumber = /\d/.test(effectiveHook) || proofNumbers.length >= 2 ? 1 : 0;

  const hasReviews = /\b(review|reviews|testimonial|testimonials|rated|stars|★|customers love|trusted by|case study)\b/i.test(pageLower);
  const hasGuarantee = /\b(guarantee|money-back|refund|free returns|cancel anytime|free trial|no credit card|risk-free)\b/i.test(pageLower);
  const hasPricing = /(₹|\$|€|£|\bfree\b|\bpricing\b|\bplan\b|\/mo\b|\bper month\b)/i.test(pageLower);
  const hasRetentionLoop = /\b(subscribe|subscription|membership|club|rewards|weekly|daily|waitlist|community|newsletter|refill)\b/i.test(pageLower);
  const hasDiscountTrap = /\b(\d+%\s*off|flash sale|coupon|promo code|clearance|save \d+%)\b/i.test(pageLower);
  const ctas = isLiveScan ? siteData.ctas || [] : [];
  const weakCtas = ctas.filter((c) => WEAK_CTA_WORDS.has(c.toLowerCase()));
  const strongCtas = ctas.filter((c) => !WEAK_CTA_WORDS.has(c.toLowerCase()) && c.length >= 4);

  const diversityNorm = computeDiversityScore(tokens);
  const wordCount = tokens.length;
  const fillerRatio = wordCount > 0 ? foundBuzzwords.length / wordCount : 0.4;
  const lengthPenalty = wordCount > 16 ? Math.min(0.22, (wordCount - 16) * 0.014) : wordCount < 4 ? 0.16 : 0;
  const trustBonus = (hasReviews ? 0.08 : 0) + (hasGuarantee ? 0.06 : 0) + (hasPricing ? 0.05 : 0);
  const speedPenalty = isLiveScan && siteData.loadMs > 2500 ? 0.1 : 0;

  const rawStop =
    0.34 +
    0.24 * diversityNorm +
    0.14 * Math.min(1, triggerCount / 2) +
    0.1 * hasNumber +
    trustBonus -
    0.3 * fillerRatio -
    lengthPenalty -
    speedPenalty;

  const scrollStopPct = Math.round(Math.max(16, Math.min(95, rawStop * 100)));
  const scrollPastPct = 100 - scrollStopPct;

  const lambdaSec = Math.max(0.85, channel.halfLifeSec * (0.55 + (scrollStopPct / 100) * 1.15));
  const survivalAt = (t) => Math.round(Math.exp(-Math.pow(t / lambdaSec, 1.35)) * 100);
  const attentionCurve = [
    { t: '0.0s', sec: 0, pct: 100 },
    { t: '0.8s', sec: 0.8, pct: survivalAt(0.8) },
    { t: '1.7s', sec: 1.7, pct: survivalAt(1.7) },
    { t: '3.0s', sec: 3.0, pct: survivalAt(3.0) },
    { t: '6.0s', sec: 6.0, pct: survivalAt(6.0) },
    { t: '12s', sec: 12.0, pct: survivalAt(12.0) },
  ];

  const effectiveOffer = hasDiscountTrap && offerId !== 'community' ? OFFER_MODELS[0] : offer;
  const retentionBonus = (hasRetentionLoop ? 0.009 : 0) + (hasReviews ? 0.004 : 0) + cadence.freqScore * 0.01;
  const lambdaChurn = Math.max(0.008, effectiveOffer.baseChurn - retentionBonus + fillerRatio * 0.012);
  const cFloor = hasRetentionLoop || offer.id === 'community' ? 0.24 : offer.id === 'ritual' ? 0.2 : 0.11;

  const retentionAt = (day) =>
    Math.round(((1 - cFloor) * Math.exp(-lambdaChurn * day) + cFloor) * 100);

  const retentionCurve = [
    { label: 'Day 1', day: 1, pct: retentionAt(1) },
    { label: 'Day 7', day: 7, pct: retentionAt(7) },
    { label: 'Day 14', day: 14, pct: retentionAt(14) },
    { label: 'Day 30', day: 30, pct: retentionAt(30) },
    { label: 'Day 60', day: 60, pct: retentionAt(60) },
    { label: 'Day 90', day: 90, pct: retentionAt(90) },
  ];
  const r30 = retentionCurve[3].pct;

  const jammieLambdaChurn = Math.max(0.006, lambdaChurn * 0.55);
  const jammieFloor = Math.min(0.44, cFloor + 0.15);
  const jammieAt = (day) =>
    Math.round(((1 - jammieFloor) * Math.exp(-jammieLambdaChurn * day) + jammieFloor) * 100);

  const patchedR30 = jammieAt(30);
  const patchedCurve = [
    { label: 'Day 1', day: 1, pct: jammieAt(1) },
    { label: 'Day 7', day: 7, pct: jammieAt(7) },
    { label: 'Day 14', day: 14, pct: jammieAt(14) },
    { label: 'Day 30', day: 30, pct: patchedR30 },
    { label: 'Day 60', day: 60, pct: jammieAt(60) },
    { label: 'Day 90', day: 90, pct: jammieAt(90) },
  ];

  const kCurrent = Number(
    Math.max(
      0.26,
      Math.min(1.22, channel.kBase * (0.55 + (scrollStopPct / 100) * 0.6) - effectiveOffer.ltvPenalty * 0.35 + (isLiveScan && siteData.hasOgImage ? 0.06 : -0.05))
    ).toFixed(2)
  );
  const kTarget = Number(Math.max(1.08, Math.min(1.48, kCurrent + 0.36)).toFixed(2));
  const compoundReach = (k) => {
    let sum = 0;
    for (let n = 0; n <= 5; n++) sum += Math.pow(k, n);
    return Number(sum.toFixed(1));
  };

  const failureReasons = [];

  if (foundBuzzwords.length > 0 || (pageBuzzwords.length >= 2 && proofNumbers.length < 2)) {
    const sampleWords = (foundBuzzwords.length ? foundBuzzwords : pageBuzzwords).slice(0, 4).map((w) => `"${w}"`).join(', ');
    failureReasons.push({
      title: '1. Generic phrasing instead of concrete value',
      metric: `${sampleWords}`,
      detail: `Your ${isLiveScan ? 'page' : 'headline'} relies on broad claims such as ${sampleWords}. First-time visitors leave quickly when they cannot see a specific benefit within 3 seconds.`,
    });
  }

  if (wordCount > 14 || wordCount < 4 || (!extractedH1 && isLiveScan)) {
    failureReasons.push({
      title: '2. Unclear opening impression on mobile',
      metric: !extractedH1 && isLiveScan ? 'Missing main heading' : `${wordCount} words in opening line`,
      detail:
        !extractedH1 && isLiveScan
          ? `No clear main <h1> headline was detected on ${siteData.finalUrl}. Visitors need one direct statement at the top explaining what you offer.`
          : wordCount > 14
            ? `Your opening line is ${wordCount} words long. Mobile visitors scan 7–10 words before deciding whether to stay.`
            : `Your opening line is too brief to communicate who the product is for and what problem it solves.`,
    });
  }

  if (!hasReviews && !hasGuarantee) {
    failureReasons.push({
      title: '3. Insufficient social proof and risk reduction',
      metric: 'No reviews or guarantee detected',
      detail: `No visible customer ratings, testimonials, or return/trial guarantees appeared on the page. First-time buyers hesitate when proof is absent.`,
    });
  }

  if (hasDiscountTrap || offer.id === 'discount' || offer.id === 'oneoff') {
    failureReasons.push({
      title: '4. One-time buyer drop-off (weak retention loop)',
      metric: `${r30}% active at Day 30`,
      detail:
        hasDiscountTrap || offer.id === 'discount'
          ? `Frequent percentage discounts attract price-sensitive buyers who wait for sales rather than returning at full price.`
          : `Without a refill schedule, follow-up sequence, or member offer after checkout, most customers buy once and do not return.`,
    });
  }

  if (isLiveScan && !siteData.hasOgImage) {
    failureReasons.push({
      title: '5. Missing social share preview image',
      metric: 'No og:image tag',
      detail: `Your page lacks an OpenGraph preview image. Links shared in messaging apps or LinkedIn appear without visual context, lowering click-through rates.`,
    });
  }

  if (isLiveScan && (weakCtas.length > 0 || strongCtas.length === 0)) {
    failureReasons.push({
      title: '6. Passive call-to-action buttons',
      metric: weakCtas.length ? `Found "${weakCtas[0]}"` : 'Unclear primary CTA',
      detail: `Generic labels like "${weakCtas[0] || 'Learn More'}" lower intent. Specific outcome-focused buttons improve conversion.`,
    });
  }

  if (cadence.id === 'low') {
    failureReasons.push({
      title: '7. Low brand recall between buying cycles',
      metric: '1–2 posts/week',
      detail: `Publishing once or twice per week makes it difficult for prospective buyers to remember your brand when they are ready to purchase.`,
    });
  }

  if (failureReasons.length === 0) {
    failureReasons.push({
      title: 'Primary Risk: Creative fatigue over time',
      metric: `${survivalAt(3.0)}% stay past 3s`,
      detail: `Your opening clarity is solid. The main operational risk is running the same ad angle until performance declines and losing buyers after their first order.`,
    });
  }

  const retentionFixes = [
    {
      lift: `+${Math.min(34, Math.max(12, Math.round(scrollPastPct * 0.48)))}% Attention`,
      action: 'State the target buyer and core outcome in under 10 words',
      rewrite: `Suggested direction: "How ${cleanBrand} helps [target customer] achieve [specific result] in [timeframe]."`,
      jammieFix: 'Jammie drafts fresh, specific ad headlines and video scripts each morning based on your store and customer reviews.',
    },
    {
      lift: `+${Math.max(10, patchedR30 - r30)}% Day-30 Retention`,
      action:
        hasDiscountTrap || offer.id === 'discount'
          ? 'Replace recurring discounts with Day-3 onboarding and Day-14 follow-ups'
          : 'Add structured post-purchase check-ins on Day 3 and Day 14',
      rewrite: `Send a Day-3 product usage guide and a Day-14 tailored recommendation to lift 30-day retention from ${r30}% to ${patchedR30}%.`,
      jammieFix: 'Jammie connects with Shopify and Klaviyo to prepare welcome, cart-recovery, and win-back emails for your approval.',
    },
    {
      lift: !hasReviews ? '+Trust & Conversion' : `${kCurrent}x → ${kTarget}x Referral`,
      action: !hasReviews
        ? 'Place verified customer quotes and a guarantee near your main button'
        : 'Add a shareable customer milestone and ensure link previews are configured',
      rewrite: !hasReviews
        ? `Display concrete customer feedback ("4.9 rating across 1,200+ orders · 30-day returns") directly above the fold.`
        : `Higher referral sharing compounds organic reach from ${compoundReach(kCurrent)}x to ${compoundReach(kTarget)}x over 5 cycles.`,
      jammieFix: 'Jammie analyzes customer reviews to surface real buying triggers and recommends storefront and bundle improvements.',
    },
  ];

  const compositeScore = Math.round(scrollStopPct * 0.45 + r30 * 0.35 + Math.min(100, kCurrent * 75) * 0.2);
  const grade =
    compositeScore >= 76 ? 'STRONG FOUNDATION' : compositeScore >= 58 ? 'NEEDS ATTENTION' : 'HIGH DROP-OFF RISK';

  return {
    brandName: cleanBrand,
    rawBrandName: cleanBrand,
    rawHook: effectiveHook,
    urlScanned: isLiveScan ? siteData.finalUrl : url || '',
    isLiveScan,
    snapshot: isLiveScan
      ? {
          finalUrl: siteData.finalUrl,
          title: extractedTitle || '(no title tag)',
          h1: extractedH1 || '(no <h1> headline detected)',
          loadMs: siteData.loadMs,
          htmlSizeKb: siteData.htmlSizeKb,
          wordCount,
          hasReviews,
          hasGuarantee,
          hasPricing,
          hasRetentionLoop,
          hasOgImage: siteData.hasOgImage,
          hasMobileViewport: siteData.hasMobileViewport,
          topCtas: ctas.slice(0, 4),
          proofCount: proofNumbers.length,
        }
      : null,
    cadence,
    offer,
    channel,
    compositeScore,
    grade,
    math: {
      entropyPct: Math.round(diversityNorm * 100),
      fillerPct: Math.round(fillerRatio * 100),
      scrollStopPct,
      scrollPastPct,
      t17SurvivalPct: survivalAt(1.7),
      lambdaSec: Number(lambdaSec.toFixed(2)),
      r30,
      patchedR30,
      r30Lift: patchedR30 - r30,
      dailyChurnPct: Number((lambdaChurn * 100).toFixed(2)),
      kCurrent,
      kTarget,
      reachCurrent: compoundReach(kCurrent),
      reachTarget: compoundReach(kTarget),
    },
    attentionCurve,
    retentionCurve,
    patchedCurve,
    scrollPastReasons: failureReasons.slice(0, 4),
    retentionFixes,
  };
}
