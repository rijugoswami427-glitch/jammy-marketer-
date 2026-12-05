/**
 * Hour-one real event telemetry & K-factor estimator.
 * Only records genuine browser interactions; never generates synthetic metrics.
 */
import { CONFIG } from './config.js';

const DEFAULT_STATE = {
  counts: {
    page_view: 0,
    vs_landing: 0,
    jar_mixed: 0,
    cyber_audit_run: 0,
    share_whatsapp: 0,
    share_linkedin: 0,
    share_native: 0,
    card_downloaded: 0,
    link_copied: 0,
    waitlist_clicked: 0,
  },
  recentEvents: [],
  teamTag: CONFIG.TEAM_TAG,
};

function readStore() {
  try {
    const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      counts: { ...DEFAULT_STATE.counts, ...(parsed.counts || {}) },
      recentEvents: Array.isArray(parsed.recentEvents) ? parsed.recentEvents : [],
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function writeStore(state) {
  try {
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function getSessionId() {
  try {
    let sid = sessionStorage.getItem('jamjar_sid');
    if (!sid) {
      sid = 's_' + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem('jamjar_sid', sid);
    }
    return sid;
  } catch {
    return 's_anon';
  }
}

export function trackEvent(eventName, meta = {}) {
  const params = new URLSearchParams(window.location.search);
  const tag = params.get('tag') || CONFIG.TEAM_TAG;
  const ref = params.get('ref') || '';

  const state = readStore();
  if (Object.prototype.hasOwnProperty.call(state.counts, eventName)) {
    state.counts[eventName] += 1;
  } else {
    state.counts[eventName] = 1;
  }
  state.teamTag = tag;
  state.recentEvents.unshift({
    event: eventName,
    ts: new Date().toISOString(),
    meta,
  });
  state.recentEvents = state.recentEvents.slice(0, 25);
  writeStore(state);

  // Send non-blocking beacon to /api/track when hosted on Vercel/Node
  const payload = JSON.stringify({
    event: eventName,
    teamTag: tag,
    ref,
    sid: getSessionId(),
    ts: Date.now(),
    meta,
  });
  if (navigator.sendBeacon) {
    try {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon(CONFIG.TELEMETRY_ENDPOINT, blob);
    } catch {
      // Safe fallback when served purely statically
    }
  }
}

export function getTelemetrySummary() {
  const state = readStore();
  const c = state.counts;
  const totalShares =
    (c.share_whatsapp || 0) +
    (c.share_linkedin || 0) +
    (c.share_native || 0) +
    (c.card_downloaded || 0) +
    (c.link_copied || 0);

  const plays = (c.jar_mixed || 0) + (c.cyber_audit_run || 0);
  const views = c.page_view || 0;
  const shareRate = plays > 0 ? totalShares / plays : 0;
  const vsConversion = views > 0 && c.vs_landing > 0 ? plays / views : 0;
  const waitlistRate = plays > 0 ? (c.waitlist_clicked || 0) / plays : 0;

  return {
    teamTag: state.teamTag,
    counts: c,
    totalShares,
    completionRatePct: views > 0 ? Math.min(100, Math.round((plays / views) * 100)) : 0,
    shareRatePct: Math.round(shareRate * 100),
    waitlistRatePct: Math.round(waitlistRate * 100),
    vsConversionPct: Math.round(vsConversion * 100),
    recentEvents: state.recentEvents,
  };
}
