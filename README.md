# Scheduled To-Do List

A small Next.js to-do app built for Vercel with:

- task creation and editing
- task scheduling with date/time selection
- task filtering by status and search
- local persistence with `localStorage`

## Run locally

1. Install Node.js 18.18+ or 20+.
2. Install dependencies:

```bash
npm install
```

3. Start the dev server:

```bash
npm run dev
```

## Notes

- The app uses the Next.js App Router in `app/`.
- Task data is stored in the browser, so it will persist locally on a single device/browser.
- This workspace did not have `node` or `npm` available at build time, so dependencies were not installed here.
