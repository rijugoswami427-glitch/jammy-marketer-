# Brand Jam Jar — Built with Jammie (`The Next Bet × Jammie.ai`)

A zero-signup, 15-second viral web toy + live URL brand & retention diagnostic built for **The Next Bet × Jammie.ai**.

## Features
- **Brand Jam Jar:** 3-tap zero-signup flow, 12 collectible flavors, Marketing Nutrition Facts, Creative Director Roast, `?vs=` friend duel mode, synthesized Web Audio, and `1080×1350` Canvas PNG share cards.
- **Live URL & Retention Audit (`?mode=cyber`):** Scans real webpage HTML via `/api/analyze`, diagnoses why visitors scroll past or leave in plain English, plots attention decay & 90-day retention curves, and shows how Jammie fixes each gap.
- **Hour-One Telemetry & Team-Tagged Waitlist:** Tracks real events via `/api/track` and links to `https://jammie.ai/waitlist` with UTM attribution (`js/config.js`).

## Deploy on Vercel (Permanent URL + Serverless `/api/analyze` & `/api/track`)
1. Import this repository on [vercel.com/new](https://vercel.com/new).
2. Leave Framework Preset as **Other** (zero build step needed) and click **Deploy**.
3. Ensure **Vercel Authentication / Deployment Protection** is disabled on Production so anyone can open the link with zero sign-up.

## Local Preview
```bash
python3 server.py
```
Open `http://localhost:4173` (or `http://localhost:4173/?mode=cyber`).
