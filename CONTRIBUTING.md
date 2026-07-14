# Contributing

Thanks for helping improve Cook Meal Planner.

## Development workflow

1. Create a focused branch from `main`.
2. Install dependencies with `npm ci` and `npm ci --prefix frontend`.
3. Copy `.env.example` to `.env` and use your own development credentials.
4. Run the application with `npm run dev`.
5. Run `npm run check` before opening a pull request.

Keep pull requests small enough to review comfortably. Describe the user-facing outcome, important implementation decisions, and how the change was verified.

## Project conventions

- Keep secrets and local environment files out of Git.
- Validate and normalize untrusted API input on the server.
- Enforce ownership on user-specific database operations.
- Keep third-party API keys in backend environment variables only.
- Preserve the responsive, accessible white-and-green design language.
- Include helpful empty, loading, error, and disabled states for new UI.
- Treat AI nutrition output as an estimate and retain the user-facing disclaimer.

## Pull-request checklist

- [ ] The change has a clear scope and description.
- [ ] No credentials or personal data are included.
- [ ] `npm run check` passes locally.
- [ ] New UI works on both mobile and desktop layouts.
- [ ] API changes validate input and enforce authentication where needed.
- [ ] Documentation and `.env.example` are updated when configuration changes.

Please use GitHub Issues for reproducible bugs and feature proposals. Do not post security vulnerabilities publicly; follow [SECURITY.md](./SECURITY.md) instead.
