/**
 * Netlify Function: /api/analyze?url=https://...
 * Safely fetches public webpage HTML and extracts hero copy, CTAs,
 * trust signals, mobile readiness, and social preview metadata.
 */
import dns from 'node:dns/promises';
import net from 'node:net';

const PRIVATE_IP_REGEX = /^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[0-1])\.|::1$|fc00:|fd00:|fe80:)/i;

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function decodeHtml(str = '') {
  return str
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(str = '') {
  return decodeHtml(str.replace(/<[^>]+>/g, ' '));
}

function extractPageSignals(html, finalUrl, statusCode, loadMs) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch =
    html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["']/i) ||
    html.match(/<meta[^>]*content=["']([\s\S]*?)["'][^>]*name=["']description["']/i);
  const ogTitleMatch =
    html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([\s\S]*?)["']/i) ||
    html.match(/<meta[^>]*content=["']([\s\S]*?)["'][^>]*property=["']og:title["']/i);
  const ogImgMatch =
    html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([\s\S]*?)["']/i) ||
    html.match(/<meta[^>]*content=["']([\s\S]*?)["'][^>]*property=["']og:image["']/i);
  const viewportMatch = html.match(/<meta[^>]*name=["']viewport["'][^>]*>/i);

  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)]
    .map((m) => stripTags(m[1]))
    .filter(Boolean)
    .slice(0, 3);

  const h2s = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)]
    .map((m) => stripTags(m[1]))
    .filter(Boolean)
    .slice(0, 5);

  const ctas = [...html.matchAll(/<(?:a|button)[^>]*>([\s\S]*?)<\/(?:a|button)>/gi)]
    .map((m) => stripTags(m[1]))
    .filter((t) => t.length >= 2 && t.length <= 36)
    .slice(0, 18);

  const cleanBody = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');

  const visibleText = stripTags(cleanBody).slice(0, 14000);

  return {
    ok: true,
    finalUrl,
    statusCode,
    loadMs,
    htmlSizeKb: Math.round(Buffer.byteLength(html, 'utf8') / 1024),
    title: titleMatch ? stripTags(titleMatch[1]) : '',
    ogTitle: ogTitleMatch ? decodeHtml(ogTitleMatch[1]) : '',
    description: descMatch ? decodeHtml(descMatch[1]) : '',
    hasOgImage: Boolean(ogImgMatch && ogImgMatch[1].trim()),
    hasMobileViewport: Boolean(viewportMatch),
    h1s,
    h2s,
    ctas,
    visibleText,
  };
}

export default async (req) => {
  const reqUrl = new URL(req.url);
  const rawUrl = String(reqUrl.searchParams.get('url') || '').trim();
  if (!rawUrl) {
    return jsonResponse(400, { ok: false, error: 'Please enter a website URL.' });
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
  } catch {
    return jsonResponse(400, { ok: false, error: 'Invalid URL format. Example: https://yourbrand.com' });
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return jsonResponse(400, { ok: false, error: 'Only http:// and https:// URLs are supported.' });
  }

  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || (net.isIP(host) && PRIVATE_IP_REGEX.test(host))) {
    return jsonResponse(400, { ok: false, error: 'Private or local network URLs cannot be scanned.' });
  }

  try {
    const resolved = await dns.lookup(host);
    if (PRIVATE_IP_REGEX.test(resolved.address)) {
      return jsonResponse(400, { ok: false, error: 'Target resolves to a private network address.' });
    }
  } catch {
    return jsonResponse(400, { ok: false, error: `Could not resolve domain "${host}". Check the spelling.` });
  }

  const t0 = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);
    const upstream = await fetch(parsed.toString(), {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'JammieBrandAudit/1.0 (+https://jammie.ai)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    clearTimeout(timer);
    const loadMs = Date.now() - t0;

    const ctype = upstream.headers.get('content-type') || '';
    if (!ctype.includes('text/html') && !ctype.includes('application/xhtml')) {
      return jsonResponse(422, {
        ok: false,
        error: `URL returned "${ctype || 'non-HTML'}" instead of a webpage.`,
      });
    }

    const html = (await upstream.text()).slice(0, 600000);
    if (upstream.status >= 400) {
      return jsonResponse(200, {
        ok: false,
        blocked: true,
        statusCode: upstream.status,
        error: `Site returned HTTP ${upstream.status} (bot protection or access restriction). Paste your headline below to still run the full audit.`,
      });
    }

    return jsonResponse(200, extractPageSignals(html, upstream.url || parsed.toString(), upstream.status, loadMs));
  } catch (err) {
    return jsonResponse(200, {
      ok: false,
      blocked: true,
      error:
        err?.name === 'AbortError'
          ? 'Site took longer than 8.5s to respond (slow page = instant mobile bounce!).'
          : `Could not reach ${host} (${err?.message || 'network error'}).`,
    });
  }
};

export const config = {
  path: '/api/analyze',
};
