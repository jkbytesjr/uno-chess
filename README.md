# UNO Chess — Check & Draw

Chess with optional UNO cards. Play the AI, or a friend online (peer-to-peer, no sign-in), with a global Elo leaderboard.

- `index.html` — the whole game (single file, no build step)
- `api/` — Vercel serverless functions for the global leaderboard (`/api/leaderboard`, `/api/report`)

## Deploy on Vercel (global leaderboard)

1. Push this repo to GitHub (see below), then on vercel.com choose **Add New → Project** and import it. No build settings needed.
2. In the project: **Storage → Create / Connect → Upstash Redis** (Marketplace, free tier). This injects
   `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_*`) automatically.
3. Redeploy. Open the site → 🏆 Ranks → **Global**.

A result only counts when both players report the same outcome for the same game id.

## GitHub Pages (optional second host)

Settings → Pages → deploy from `main` / root. Then set `API_BASE` near the top of the script in `index.html`
to your Vercel URL (e.g. `https://uno-chess.vercel.app`) so the Pages copy shares the same leaderboard.

## Local

Open `index.html` directly (AI + peer-to-peer online work; global board needs the Vercel API).
