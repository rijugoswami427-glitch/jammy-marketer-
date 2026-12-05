/**
 * Real-URL Brand & Retention Diagnostic Engine
 * Analyzes actual fetched webpage HTML + headline + offer model to explain
 * in plain English why visitors scroll past, why customers don't stick around,
 * what the business is probably doing wrong, and how Jammie fixes it.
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
  { id: 'discount', label: '20% OFF / Flash Sales', baseChurn: 0.052, ltvPenalty: 0.28 },
  { id: 'oneoff', label: 'One-time Purchases', baseChurn: 0.038, ltvPenalty: 0.14 },
  { id: 'ritual', label: 'Subscriptions / Bundles', baseChurn: 0.019, ltvPenalty: 0.0 },
  { id: 'community', label: 'Drops / VIP Community', baseChurn: 0.015, ltvPenalty: -0.06 },
];

export const CHANNEL_MODES = [
  { id: 'reels', label: 'Reels / Shorts', halfLifeSec: 1.7, kBase: 0.78 },
  { id: 'meta', label: 'Meta / Paid Ads', halfLifeSec: 1.4, kBase: 0.52 },
  { id: 'linkedin', label: 'LinkedIn / Organic', halfLifeSec: 2.3, kBase: 0.89 },
  { id: 'whatsapp', label: 'WhatsApp / Email', halfLifeSec: 3.1, kBase: 0.94 },
];

function computeShannonEntropy(tokens) {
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

/**
 * Runs a complete business, scroll-past & retention audit using real fetched webpage signals
 * (when a URL was scanned) combined with hook + business model math.
 */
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
    'Premium quality products designed to elevate your everyday routine';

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

  // Inspect real signals from webpage or hook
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

  // Math scoring
  const entropyNorm = computeShannonEntropy(tokens);
  const wordCount = tokens.length;
  const fillerRatio = wordCount > 0 ? foundBuzzwords.length / wordCount : 0.4;
  const lengthPenalty = wordCount > 16 ? Math.min(0.22, (wordCount - 16) * 0.014) : wordCount < 4 ? 0.16 : 0;
  const trustBonus = (hasReviews ? 0.08 : 0) + (hasGuarantee ? 0.06 : 0) + (hasPricing ? 0.05 : 0);
  const speedPenalty = isLiveScan && siteData.loadMs > 2500 ? 0.1 : 0;

  const rawStop =
    0.34 +
    0.24 * entropyNorm +
    0.14 * Math.min(1, triggerCount / 2) +
    0.1 * hasNumber +
    trustBonus -
    0.3 * fillerRatio -
    lengthPenalty -
    speedPenalty;

  const scrollStopPct = Math.round(Math.max(16, Math.min(95, rawStop * 100)));
  const scrollPastPct = 100 - scrollStopPct;

  // Weibull attention survival S(t)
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

  // Retention math R(t)
  const effectiveOffer = hasDiscountTrap && offerId !== 'community' ? OFFER_MODELS[0] : offer;
  const retentionBonus = (hasRetentionLoop ? 0.009 : 0) + (hasReviews ? 0.004 : 0) + cadence.freqScore * 0.01;
  const lambdaChurn = Math.max(0.008, effectiveOffer.baseChurn - retentionBonus + fillerRatio * 0.012);
  const cFloor = hasRetentionLoop || offer.id === 'community' ? 0.24 : offer.id === 'ritual' ? 0.2 : 0.11;

  const retentionAt = (day) =>
    Math.round(((1 - cFloor) * Math.exp(-lambdaChurn * day) + cFloor) * 100);

  const retentionCurve = [
    { label: 'D1', day: 1, pct: retentionAt(1) },
    { label: 'D7', day: 7, pct: retentionAt(7) },
    { label: 'D14', day: 14, pct: retentionAt(14) },
    { label: 'D30', day: 30, pct: retentionAt(30) },
    { label: 'D60', day: 60, pct: retentionAt(60) },
    { label: 'D90', day: 90, pct: retentionAt(90) },
  ];
  const r30 = retentionCurve[3].pct;

  const jammieLambdaChurn = Math.max(0.006, lambdaChurn * 0.55);
  const jammieFloor = Math.min(0.44, cFloor + 0.15);
  const jammieAt = (day) =>
    Math.round(((1 - jammieFloor) * Math.exp(-jammieLambdaChurn * day) + jammieFloor) * 100);

  const patchedR30 = jammieAt(30);
  const patchedCurve = [
    { label: 'D1', day: 1, pct: jammieAt(1) },
    { label: 'D7', day: 7, pct: jammieAt(7) },
    { label: 'D14', day: 14, pct: jammieAt(14) },
    { label: 'D30', day: 30, pct: patchedR30 },
    { label: 'D60', day: 60, pct: jammieAt(60) },
    { label: 'D90', day: 90, pct: jammieAt(90) },
  ];

  // Viral K-Factor & 5-cycle compounding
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

  // =========================================================================
  // PLAIN-ENGLISH REASONING: WHY VISITORS LEAVE & WHY THE BUSINESS MAY FAIL
  // =========================================================================
  const failureReasons = [];

  if (foundBuzzwords.length > 0 || (pageBuzzwords.length >= 2 && proofNumbers.length < 2)) {
    const sampleWords = (foundBuzzwords.length ? foundBuzzwords : pageBuzzwords).slice(0, 4).map((w) => `"${w}"`).join(', ');
    failureReasons.push({
      title: '1. Generic buzzwords instead of clear value',
      metric: `${sampleWords}`,
      detail: `Your ${isLiveScan ? 'page' : 'headline'} leans on vague claims like ${sampleWords}. Strangers don't trust adjectives—if they can't tell what makes you better in 3 seconds, they hit Back.`,
    });
  }

  if (wordCount > 14 || wordCount < 4 || (!extractedH1 && isLiveScan)) {
    failureReasons.push({
      title: '2. Confusing first 3 seconds on mobile',
      metric: !extractedH1 && isLiveScan ? 'No clear H1 found' : `${wordCount} words in hero`,
      detail:
        !extractedH1 && isLiveScan
          ? `We didn't detect a clear <h1> main headline on ${siteData.finalUrl}. Without one bold promise at the top, visitors bounce before scrolling.`
          : wordCount > 14
            ? `Your opening line is ${wordCount} words long. Phone users read ~7–10 words before scrolling past—anything longer gets skipped.`
            : `Your opening line is too short to explain who it's for and what problem you solve.`,
    });
  }

  if (!hasReviews && !hasGuarantee) {
    failureReasons.push({
      title: '3. First-time buyers have no reason to trust you yet',
      metric: '0 reviews / guarantee found',
      detail: `No visible customer reviews, star ratings, or risk-reversal ("30-day guarantee / free returns") showed up on the page. Buying from a new brand feels risky without social proof.`,
    });
  }

  if (hasDiscountTrap || offer.id === 'discount' || offer.id === 'oneoff') {
    failureReasons.push({
      title: '4. Customers buy once and disappear (No retention habit)',
      metric: `${r30}% stay by Day 30`,
      detail:
        hasDiscountTrap || offer.id === 'discount'
          ? `Relying on "% OFF" promos attracts bargain hunters who buy once and ignore full-price launches. Without a Day-3 and Day-14 follow-up ritual, most buyers never return.`
          : `There's no visible subscription, refill nudge, or community hook keeping buyers engaged after checkout—so you have to pay Meta/Google again for every repeat sale.`,
    });
  }

  if (isLiveScan && !siteData.hasOgImage) {
    failureReasons.push({
      title: '5. Broken link previews kill word-of-mouth sharing',
      metric: 'Missing og:image',
      detail: `Your URL has no OpenGraph preview image. When a customer shares your link on WhatsApp or LinkedIn, it shows a plain blank link that nobody clicks.`,
    });
  }

  if (isLiveScan && (weakCtas.length > 0 || strongCtas.length === 0)) {
    failureReasons.push({
      title: '6. Weak or unclear "Next Step" buttons',
      metric: weakCtas.length ? `Found "${weakCtas[0]}"` : 'No strong CTA',
      detail: `Buttons like "${weakCtas[0] || 'Learn More'}" feel like homework. Buyers convert faster when the button states the exact outcome (e.g., "Get My 7-Day Kit" or "Try Free in 15s").`,
    });
  }

  if (cadence.id === 'low') {
    failureReasons.push({
      title: '7. People simply forget your brand exists',
      metric: '1–2 posts/wk',
      detail: `Posting only 1–2 times a week means 95% of your past visitors never see you again before buying from a louder competitor.`,
    });
  }

  if (failureReasons.length === 0) {
    failureReasons.push({
      title: 'Main Risk: Creative fatigue after the first click',
      metric: `S(3.0s) = ${survivalAt(3.0)}%`,
      detail: `Your initial hook is solid, so your biggest failure risk is showing the same ad angle too long until click costs rise—plus losing one-time buyers after Day 14.`,
    });
  }

  // =========================================================================
  // CONCRETE FIXES + HOW JAMMIE SOLVES EACH PROBLEM
  // =========================================================================
  const retentionFixes = [
    {
      lift: `+${Math.min(34, Math.max(12, Math.round(scrollPastPct * 0.48)))}% More Clicks`,
      action: 'Rewrite your opening line to name the exact buyer + payoff in <10 words',
      rewrite: `Instead of "${effectiveHook.slice(0, 68)}${effectiveHook.length > 68 ? '…' : ''}" → Try: "How ${cleanBrand} helps you skip [main headache] in 7 days — backed by real buyers"`,
      jammieFix: 'Jammie reads your store & reviews to draft fresh, non-generic ad hooks and reel scripts every single morning.',
    },
    {
      lift: `+${Math.max(10, patchedR30 - r30)}% Day-30 Retention`,
      action:
        hasDiscountTrap || offer.id === 'discount'
          ? 'Stop training buyers to wait for coupons—add a Day-3 & Day-14 post-purchase ritual'
          : 'Turn one-time buyers into repeat customers with automated Day-3 & Day-14 check-ins',
      rewrite: `Send a Day-3 "how to get the best results" guide + a Day-14 personalized bundle/refill nudge (lifts 30-day retention from ${r30}% to ${patchedR30}%).`,
      jammieFix: 'Jammie connects to Shopify & Klaviyo to write your welcome, abandoned-cart, and win-back email flows ready for 1-tap approval.',
    },
    {
      lift: !hasReviews ? '+Trust & Social Proof' : `${kCurrent} → ${kTarget} Viral K`,
      action: !hasReviews
        ? 'Put 2 real customer quotes + a clear guarantee directly under your main button'
        : 'Add a shareable buyer moment & clean link preview card (og:image)',
      rewrite: !hasReviews
        ? `Show specific buyer outcomes ("4.9★ from 1,200+ orders · 30-day easy returns") right above the fold.`
        : `Every buyer share compounds reach ${compoundReach(kTarget)}x over 5 cycles instead of ${compoundReach(kCurrent)}x.`,
      jammieFix: 'Jammie mines your Judge.me/customer reviews to surface why people actually buy—and fixes storefront copy & bundles to match.',
    },
  ];

  const compositeScore = Math.round(scrollStopPct * 0.45 + r30 * 0.35 + Math.min(100, kCurrent * 75) * 0.2);
  const grade =
    compositeScore >= 76 ? 'STRONG FOUNDATION' : compositeScore >= 58 ? 'LEAKING CUSTOMERS' : 'HIGH CHURN RISK';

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
      entropyPct: Math.round(entropyNorm * 100),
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
