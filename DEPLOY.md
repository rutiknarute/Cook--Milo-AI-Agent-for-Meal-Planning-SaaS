# Deploying "cook" to Render

Everything is pushed to **github.com/monishpatalay/cook**. This last part happens in your browser — Render needs your account.

## 1. Create the Render service

1. Go to [dashboard.render.com](https://dashboard.render.com) and sign in (GitHub login is easiest since the repo is already there).
2. Click **New +** → **Blueprint**.
3. Connect the `monishpatalay/cook` repo. Render will detect `render.yaml` automatically and propose one web service: `cook-meal-planner`.
4. Click **Apply**.

## 2. Set the two secrets

`render.yaml` deliberately leaves these blank (`sync: false`) so no secret ever sits in the repo. Render will prompt for them during setup — or set them after, under the service's **Environment** tab:

| Key | Value |
|---|---|
| `MONGODB_URI` | Your Atlas connection string (the one already in your local `.env`) |
| `SPOONACULAR_API_KEY` | Your Spoonacular key (also already in your local `.env`) |

Copy them from your local `.env` file — don't retype from memory.

## 3. Deploy

Render runs `npm run build` (builds the React frontend into `frontend/dist`), then `npm start` (`node app.js`, which now also serves that build). First deploy takes a few minutes. When it's done, Render gives you a URL like `https://cook-meal-planner.onrender.com` — that's the live app, frontend and API on the same origin.

## Notes

- **Free tier spins down when idle** — the first request after a quiet period takes ~30-50s to wake up. Normal for Render's free plan, not a bug.
- **Atlas network access**: if the deploy connects but requests to `/api/*` time out, check Atlas → Network Access → make sure `0.0.0.0/0` (allow from anywhere) is added, since Render's IPs aren't static.
- **Redeploys**: every `git push` to `main` auto-redeploys (Render watches the repo). Data now persists in Atlas across every redeploy — that was the whole point of this migration.
