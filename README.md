# Cook Meal Planner

[![CI](https://github.com/rutiknarute/cook/actions/workflows/ci.yml/badge.svg)](https://github.com/rutiknarute/cook/actions/workflows/ci.yml)

Cook is a simple meal planner for the whole week.

You can find recipes, save them for breakfast, lunch, or dinner, and keep every day organized in one place. The app can also give you an AI estimate for calories, protein, carbs, fat, and fiber.

**Live website:** [cook-meal-planner.vercel.app](https://cook-meal-planner.vercel.app)

## What you can do

- Create an account with a username and password
- Sign in and keep your own meal plan private
- Plan meals for all seven days of the week
- Keep breakfast, lunch, and dinner separate
- Search for recipes with Spoonacular
- Add a recipe to any day and meal section
- Remove a meal without changing the rest of the plan
- Choose dietary preferences
- View an AI nutrition estimate for a meal
- Use the weekly plan on desktop, tablet, or mobile

On a phone, each day can be opened and closed. This keeps the weekly plan short and easy to use without a lot of scrolling.

## Features that are still being built

The app has a Planner Plus page, but the paid plan is not open yet.

Planner Plus will later include:

- Custom meals made by the user
- An AI chat that helps build a weekly meal plan
- A review step before AI meals are saved
- Subscription billing

These parts stay turned off while they are being finished. The setting for this is `PLANNER_PLUS_AVAILABLE=false`.

## How the app works

The project has a frontend and a backend.

The frontend is the website people see and use. It is made with React and TypeScript.

The backend handles accounts, saved meals, recipe requests, and AI nutrition requests. It is made with Node.js and Express.

MongoDB stores users, meal plans, and saved nutrition estimates. Passwords are hashed before they are saved. Login sessions use signed JSON Web Tokens.

## Main tools used

| Part | Tool |
| --- | --- |
| Website | React 19 and TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS and Radix UI |
| Server | Node.js and Express |
| Database | MongoDB and Mongoose |
| Login security | bcrypt and JSON Web Tokens |
| Recipe search | Spoonacular |
| Nutrition AI | OpenRouter with Meta Llama 3.3 70B |
| Future payments | Stripe |
| Hosting | Vercel |

## Project folders

```text
cook/
├── api/                  Vercel API entry point
├── server/               Express routes, security, and outside services
├── db/                   MongoDB connection and data models
├── frontend/             React website
├── app.js                Main Express app and local server
├── vercel.json           Vercel build and routing settings
├── .env.example          List of environment variables
└── package.json          Project scripts and backend packages
```

## Run the project on your computer

You need Node.js `20.19` or newer and an npm installation.

### 1. Download the project

```bash
git clone https://github.com/rutiknarute/cook.git
cd cook
```

### 2. Install the packages

Install the backend packages:

```bash
npm ci
```

Install the frontend packages:

```bash
npm ci --prefix frontend
```

### 3. Create your environment file

```bash
cp .env.example .env
```

Open `.env` and replace the example values with your own values. Do not upload this file to GitHub.

### 4. Start the app

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

The React website runs on port `5173`. The Express server runs on port `3001`. Vite sends local `/api` requests to the Express server automatically.

## Environment variables

### Needed for the main app

| Name | What it is for |
| --- | --- |
| `MONGODB_URI` | Connection to your MongoDB database |
| `AUTH_SECRET` | Private secret used to sign login tokens |

Use a long random value for `AUTH_SECRET`. A production value should have at least 32 characters.

### Needed for recipe search

| Name | What it is for |
| --- | --- |
| `SPOONACULAR_API_KEY` | Searches for recipes through Spoonacular |

The rest of the app can run without this key, but recipe search will not work.

### Needed for AI nutrition

| Name | What it is for |
| --- | --- |
| `OPENROUTER_API_KEY` | Sends nutrition requests to OpenRouter |
| `OPENROUTER_MODEL` | Chooses the AI model |
| `APP_URL` | Tells OpenRouter which website sent the request |

The default model is:

```text
meta-llama/llama-3.3-70b-instruct
```

AI nutrition results are estimates for one typical serving. The app saves completed estimates in MongoDB so it does not need to request the same meal again every time.

### Optional settings

| Name | What it is for |
| --- | --- |
| `PORT` | Changes the backend port from `3001` |
| `PLANNER_PLUS_AVAILABLE` | Opens or closes Planner Plus |
| `STRIPE_SECRET_KEY` | Future Stripe billing |
| `STRIPE_WEBHOOK_SECRET` | Future Stripe webhook checks |
| `STRIPE_PLUS_PRICE_ID` | Future Planner Plus price |

Keep `PLANNER_PLUS_AVAILABLE=false` until the custom meal, AI planner, and billing work is ready.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the frontend and backend together |
| `npm run dev:frontend` | Starts only the React website |
| `npm run dev:backend` | Starts only the Express server |
| `npm run lint` | Checks the frontend code |
| `npm run check:backend` | Checks backend JavaScript files |
| `npm run check` | Checks the backend, lints the frontend, and builds the website |
| `npm run build` | Creates the production frontend build |
| `npm start` | Starts the production Express server locally |

## Deploying on Vercel

The live app uses one Vercel project.

Vercel serves the built React files and sends `/api/*` requests to the Express function. The required environment variables must be added in the Vercel project settings before deployment.

MongoDB Atlas must also allow connections from Vercel. Vercel uses changing outgoing IP addresses by default, so the Atlas Network Access settings must support that setup.

The full deployment steps are in [DEPLOY.md](./DEPLOY.md).

## Security

- Passwords are hashed with bcrypt
- Private routes require a valid login token
- Users can only read or change their own account and meal plan
- Login and registration requests are rate limited
- Request bodies have a size limit
- API keys stay on the server
- Local `.env` files are ignored by Git
- GitHub checks the project on new pushes and pull requests

If you find a security problem, please read [SECURITY.md](./SECURITY.md).

## Nutrition notice

Nutrition values from the AI are estimates. They are not medical advice.

Always check food labels and ingredients yourself, especially if you have allergies, health conditions, or strict dietary needs.

## Contributing

If you want to improve the project, read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

## License

This project uses the [ISC License](./LICENSE).
