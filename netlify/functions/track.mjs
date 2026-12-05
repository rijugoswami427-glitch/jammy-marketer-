/**
 * Netlify Function: /api/track
 * Captures real toy & audit events in Netlify Function logs.
 */
export default async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  try {
    const body = await req.json();
    console.log(
      JSON.stringify({
        type: 'jammie_toy_event',
        event: String(body?.event || 'unknown').slice(0, 48),
        teamTag: String(body?.teamTag || '').slice(0, 64),
        ref: String(body?.ref || '').slice(0, 64),
        sid: String(body?.sid || '').slice(0, 24),
        ts: Date.now(),
      })
    );
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false }), {
      status: 400,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }
};

export const config = {
  path: '/api/track',
};
