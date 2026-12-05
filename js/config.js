/**
 * Central configuration for Brand Jam Jar (The Next Bet x Jammie.ai).
 * Update TEAM_TAG before live launch so every waitlist click is attributed to your team.
 */
export const CONFIG = {
  TEAM_TAG: 'thenextbet-jamjar',
  WAITLIST_BASE_URL: 'https://jammie.ai/waitlist',
  BRAND_NAME: 'jammie',
  EDITION_LABEL: 'DEC 2026 EDITION',
  TELEMETRY_ENDPOINT: '/api/track',
  STORAGE_KEY: 'jammie_brand_jar_telemetry_v1',
  COLLECTION_KEY: 'jammie_brand_jar_shelf_v1',
};

/**
 * Returns the team-tagged Jammie waitlist URL with UTM & brand parameters.
 */
export function buildWaitlistUrl({ brandName = '', flavorId = '', refCode = '' } = {}) {
  const params = new URLSearchParams(window.location.search);
  const activeTag = params.get('tag') || CONFIG.TEAM_TAG;
  const url = new URL(CONFIG.WAITLIST_BASE_URL);
  if (brandName) {
    url.searchParams.set('store', brandName);
  }
  url.searchParams.set('utm_source', 'thenextbet');
  url.searchParams.set('utm_medium', 'webtoy_brandjar');
  url.searchParams.set('utm_campaign', activeTag);
  if (flavorId) url.searchParams.set('utm_content', flavorId);
  if (refCode) url.searchParams.set('ref', refCode);
  return url.toString();
}
