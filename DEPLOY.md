# Deploying Cook to Vercel

This repository is configured as one Vercel project: Vite produces the static React frontend and `api/index.js` exposes the Express API as a Node.js Function.

## Required production environment

Set these in the Vercel project. Never add their values to Git:

| Key | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `AUTH_SECRET` | Random secret of at least 32 characters for signed sessions |
| `OPENROUTER_API_KEY` | Server-side AI nutrition access |
| `OPENROUTER_MODEL` | `meta-llama/llama-3.3-70b-instruct` unless intentionally changed |
| `SPOONACULAR_API_KEY` | Recipe search access |
| `APP_URL` | Final production URL |
| `PLANNER_PLUS_AVAILABLE` | Keep `false` until the paid features launch |

Stripe variables are optional while Planner Plus is unavailable. Before billing launches, add `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `STRIPE_PLUS_PRICE_ID`, then point the Stripe webhook to `https://YOUR-DOMAIN/api/subscriptions/webhook`.

## CLI release

```bash
vercel link
vercel env add MONGODB_URI production --sensitive
vercel env add AUTH_SECRET production --sensitive
vercel env add OPENROUTER_API_KEY production --sensitive
vercel env add OPENROUTER_MODEL production
vercel env add SPOONACULAR_API_KEY production --sensitive
vercel env add PLANNER_PLUS_AVAILABLE production
vercel pull --yes --environment=production
vercel build --prod
vercel deploy --prebuilt --prod
```

After the first production deployment, set `APP_URL` to the resulting HTTPS URL and redeploy. Connecting `rutiknarute/cook` in the Vercel project enables automatic deployments from GitHub.

## Production checks

- Open `/`, `/login`, and `/register` directly to confirm SPA rewrites.
- Confirm an unauthenticated protected `/api/*` request returns `401`.
- Create a test account, sign in, and load the weekly plan.
- Confirm Vercel runtime logs have no database or function errors.
- MongoDB Atlas must allow connections from Vercel's dynamic egress addresses.

Nutrition values are estimates for a typical serving. Keep the application notice visible and do not present them as medical advice.
