/**
 * Lightweight serverless telemetry endpoint (Vercel / Netlify compatible).
 * Logs real user loop events without storing any PII, uploads, or API keys.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const event = String(body.event || 'unknown').slice(0, 48);
    const teamTag = String(body.teamTag || '').slice(0, 64);
    const ref = String(body.ref || '').slice(0, 64);

    // Structured JSON log captured automatically by Vercel/Netlify Runtime Logs
    console.log(
      JSON.stringify({
        type: 'jammie_toy_event',
        event,
        teamTag,
        ref,
        sid: String(body.sid || '').slice(0, 24),
        ts: Date.now(),
      })
    );

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(400).json({ ok: false });
  }
}
