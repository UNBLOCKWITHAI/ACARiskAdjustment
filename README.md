# File History

Use Node.js 26 with npm. From the repository root, install dependencies and start the app.

```sh
npm install
npm run dev
```

Open http://localhost:3000. The page should show only the **File History** heading.
Stop the server with Ctrl+C before running checks.

## Checks

Install Chromium once for Playwright, then run the checks.

```sh
npx playwright install chromium
npm run check
```

The checks run TypeScript, ESLint, Vitest and Playwright in order.
Playwright starts and stops its own development server on port 3000.
