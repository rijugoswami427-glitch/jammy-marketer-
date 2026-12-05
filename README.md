# Brand Jam Jar — Built with Jammie (`The Next Bet × Jammie.ai`)

A zero-signup, 15-second viral web toy for brand founders and marketers.

## Viral Loop Architecture (`K > 1`)
1. **Land straight on the toy** (no homepage or email gate).
2. **3 tactile taps** (brand vibe, 11:47 PM marketing crime, what holds it together) + optional 1-word brand name.
3. **Instant bespoke result** (<1s after a tactile jar-pop animation): 1 of 12 collectible Jammie Jam Jars, FDA-style **Marketing Nutrition Facts**, **Creative Director Roast**, and **Chaos Score**.
4. **One-tap feed-ready sharing**: Exports a crisp `1080×1350` Canvas PNG card + deep `?vs=` duel links for **WhatsApp** and **LinkedIn**.
5. **Friend Duel Loop (`?vs=...`)**: Friends who tap a shared link see the sender's jar score right at the top, mix their own in 15s, and unlock a **Brand Collab Compatibility Verdict**.
6. **Jammie Waitlist Off-Ramp**: Team-tagged `https://jammie.ai/waitlist` CTA with full UTM + `ref` tracking.

## Quick Local Preview
```bash
python3 -m http.server 4173
```
Open `http://localhost:4173` on desktop or mobile viewport.

## Team Tag Configuration
Edit `TEAM_TAG` in `js/config.js` (or pass `?tag=your-team-tag` in the URL) to attribute all waitlist clicks and hour-one telemetry.

## Deploy Live in 30 Seconds
- **Vercel**: Run `npx vercel --prod` from this folder (automatically serves static files + `/api/track` telemetry).
- **Netlify Drop**: Drag this folder into `app.netlify.com/drop`.
