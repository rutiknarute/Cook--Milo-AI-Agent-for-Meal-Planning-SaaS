# Cook Meal Planner

[![CI](https://github.com/rutiknarute/cook/actions/workflows/ci.yml/badge.svg)](https://github.com/rutiknarute/cook/actions/workflows/ci.yml)

Cook is a responsive full-stack meal-planning application for organizing breakfast, lunch, and dinner across the week. Users can create a username-based account, discover recipes, save meals into specific daily slots, manage dietary preferences, and request AI-generated nutrition estimates.

**Live app:** [cook-meal-planner.vercel.app](https://cook-meal-planner.vercel.app)

## Features

- Username and password authentication with signed JWT sessions
- Seven-day meal planning with separate breakfast, lunch, and dinner slots
- Compact mobile day accordions for easier weekly navigation
- Recipe discovery powered by Spoonacular
- AI nutrition estimates powered by OpenRouter and Meta Llama 3.3 70B
- Cached nutrition results and per-user request limiting
- Dietary preference profiles
- Responsive white-and-green interface with accessible controls
- Planner Plus preview for future custom meals and AI-generated weekly plans

Planner Plus billing, custom meals, and AI weekly planning are currently closed behind `PLANNER_PLUS_AVAILABLE=false` while the features are being prepared for launch.

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Radix UI |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Authentication | bcrypt password hashing and JSON Web Tokens |
| Recipe search | Spoonacular API |
| AI | OpenRouter using Meta Llama 3.3 70B |
| Billing foundation | Stripe |
| Deployment | Vercel static frontend and Node.js Function |

## Project structure

```text
.
├── api/                  # Vercel Function entry point
├── server/               # Express middleware, routes, and service integrations
├── db/                   # MongoDB connection and Mongoose models
├── frontend/             # React and TypeScript client
├── app.js                # Reusable Express application and local server
├── vercel.json           # Vercel build, routing, and security configuration
└── .env.example          # Environment variable template
```

## Requirements

- Node.js `20.19+` or `22.12+`
- npm
- A MongoDB database
- Spoonacular and OpenRouter API keys for recipe search and AI nutrition features

## Local setup

1. Clone the repository and enter the project:

   ```bash
   git clone https://github.com/rutiknarute/cook.git
   cd cook
   ```

2. Install backend and frontend dependencies:

   ```bash
   npm ci
   npm ci --prefix frontend
   ```

3. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

4. Replace the placeholders in `.env`. Never commit this file.

5. Start both development servers:

   ```bash
   npm run dev
   ```

The frontend runs at `http://localhost:5173` and proxies `/api` requests to the backend at `http://localhost:3001`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `AUTH_SECRET` | Production | Secret used to sign login tokens |
| `SPOONACULAR_API_KEY` | For search | Recipe discovery API key |
| `OPENROUTER_API_KEY` | For AI nutrition | Server-side OpenRouter key |
| `OPENROUTER_MODEL` | No | Defaults to `meta-llama/llama-3.3-70b-instruct` |
| `APP_URL` | No | Public application URL used in API metadata and redirects |
| `PORT` | No | Backend port; defaults to `3001` |
| `PLANNER_PLUS_AVAILABLE` | No | Keep `false` until Planner Plus launches |
| `STRIPE_SECRET_KEY` | Future billing | Server-side Stripe key |
| `STRIPE_WEBHOOK_SECRET` | Future billing | Stripe webhook signature secret |
| `STRIPE_PLUS_PRICE_ID` | Future billing | Recurring Planner Plus price ID |

All third-party keys stay on the Express server and are never exposed through Vite client variables.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the backend and frontend together |
| `npm run dev:backend` | Start only Express with nodemon |
| `npm run dev:frontend` | Start only the Vite client |
| `npm run lint` | Lint the frontend |
| `npm run check` | Check backend syntax, lint, and build the frontend |
| `npm run build` | Install frontend dependencies and create the production build |
| `npm start` | Start the production Express server |

## Deployment

Vercel builds the React client as static assets and runs Express through one Node.js Function at `/api/*`. Follow [DEPLOY.md](./DEPLOY.md) for the environment and release workflow.

## Security and nutrition notice

- Passwords are hashed before storage, and protected API routes verify signed sessions and account ownership.
- Nutrition values are estimates for a typical serving, not medical advice. People managing allergies or medical dietary requirements should verify ingredients and nutrition independently.
- Report security concerns using the process in [SECURITY.md](./SECURITY.md).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the local workflow and pull-request checklist.

## License

This project is available under the [ISC License](./LICENSE).
