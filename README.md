# HabitPulse

HabitPulse is a habit and routine tracker that runs entirely in the browser. You sign in with a demo account, set up a profile, track habits on a weekly board, see your streaks and an activity heatmap, and ask an AI coach about any habit. It works in English (left to right) and Arabic (right to left).

There is no backend. Everything you enter is stored in your browser's `localStorage`.

## Quick start

Requirements: Node.js 20.19 or newer and npm.

```bash
npm install
cp .env.example .env        # then fill in VITE_AI_API_KEY (see below)
npm run dev                 # http://localhost:5173
```

Demo sign-in (change it in `.env`):

| Email                 | Password     |
| --------------------- | ------------ |
| `demo@habitpulse.app` | `Habit@2026` |

### Scripts

| Command             | What it does                                        |
| ------------------- | --------------------------------------------------- |
| `npm run dev`       | Start the dev server                                |
| `npm run build`     | Type-check and build for production into `dist/`    |
| `npm run preview`   | Serve the production build                          |
| `npm test`          | Run the unit tests (Vitest)                         |
| `npm run lint`      | ESLint, including the function and file size limits |
| `npm run typecheck` | TypeScript in strict mode                           |
| `npm run format`    | Prettier                                            |

## Features

- **Sign in** with static demo credentials. Fields are validated, wrong credentials show a clear error, the session survives reloads, and Sign out is in the header.
- **Profile stepper** in three steps: basic details, body metrics and goal, then avatar upload with live preview and a review. Each step is validated before you can move on, and you can edit the profile later.
- **Dashboard** with active habits, today's completion count and percentage, best current streak and monthly completion rate. It also has a profile card, a 14-day completion chart and a category breakdown.
- **Daily quote** from dummyjson. It shows a loading skeleton, a Refresh button that is disabled while loading, and an inline error with Retry. The quote is cached in `sessionStorage`, so reloading the tab doesn't fetch a new one.
- **Habits**: create, edit, archive, restore and delete them, with a confirmation before deleting. Each habit has a name, category, color, weekly target of 1 to 7 days, and optional notes. **Suggest** fills in an idea from the Bored API, or from dummyjson todos when the Bored API is down.
- **Weekly board**, Monday to Sunday in local time. You can tick today and past days. Future days are disabled, today's column is highlighted, and each habit shows a streak badge.
- **Activity heatmap** for the last 30 or 60 days, with 5 intensity levels. Hovering over or focusing a day shows its date, completed out of total habits, and the percentage. Days with no habits are handled safely.
- **Filters**: live search by name, a category dropdown that includes All, and an Active/Archived toggle.
- **English and Arabic**. The header switcher sets `lang` and `dir` on `<html>` and is remembered between visits. Every piece of UI text is translated, dates come from `Intl.DateTimeFormat`, and layouts use logical Tailwind classes (`ms-`, `pe-`, `start-`) so they flip in RTL.
- **Sample data and reset**: Load Sample Data adds 6 habits with 30 days of history, and Reset All Data clears everything. Both ask for confirmation first.
- **AI habit coach**: each habit has an Ask AI button that opens a chat panel. The panel has Analyze this habit and some suggested prompts. Only that habit's summary and its last 30 days are sent, and the coach replies in the app's current language. Messages are kept in memory only. Missing or invalid keys, rate limits, network failures and malformed replies each show their own inline error.

## AI key setup

The coach works with any **OpenAI-compatible** chat completions API. Set these in `.env`:

| Variable           | Example                          |
| ------------------ | -------------------------------- |
| `VITE_AI_BASE_URL` | `https://api.groq.com/openai/v1` |
| `VITE_AI_MODEL`    | `llama-3.3-70b-versatile`        |
| `VITE_AI_API_KEY`  | your key                         |

Free options:

1. **Groq** (default). Create a key at <https://console.groq.com/keys> and pick a model from <https://console.groq.com/docs/models>.
2. **OpenRouter**. Set the base URL to `https://openrouter.ai/api/v1`, get a key at <https://openrouter.ai/keys>, and use a `:free` model.
3. **Google Gemini**. Set the base URL to `https://generativelanguage.googleapis.com/v1beta/openai`, get a key at <https://aistudio.google.com/apikey>, and use a model such as `gemini-2.5-flash`.

Restart `npm run dev` after you change `.env`.

> **Security note:** any `VITE_*` variable is bundled into the JavaScript sent to the browser, so anyone using the app can read the key. That's acceptable for a local demo. For a public deployment, put the AI call behind a small server-side proxy and remove the key from the client.

## Architecture

```
src/
  main.tsx      entry point
  config.ts     environment values and storage keys
  types.ts      domain types (habits, completions, profile)
  app/          store + persistence + typed hooks, providers, router, shared actions
  api/          public.ts (quotes, habit suggestions), ai.ts (AI client, errors, quote translation)
  components/   ui/ (Button, Card, Dialog, Feedback), form/, layout/ (header, nav, page shell)
  features/     one folder per feature: auth, profile, habits, board, heatmap,
                dashboard, quote, coach, filters, data, preferences, completions
  i18n/         i18next setup, languages and direction, en/ar resources
  lib/          pure TypeScript: dates (+ useToday), stats (streaks, heatmap), colors, utils
```

Each feature folder holds a few files grouped by kind: a `*Page.tsx` (or main component) file with that screen's components, a lower-case `.ts` file with its hooks and logic, and a `*Slice.ts` for its Redux state. Helpers used by only one file are not exported.

- **Redux Toolkit** holds the user's own data: auth, profile, habits, completions, language and filters. A store subscriber writes only the slices that changed to versioned `localStorage` keys (`habitpulse:v1:*`), and the store is loaded from those keys at startup.
- **React Query** holds network state: the quote (a query, seeded from `sessionStorage`), and the habit suggestion and AI messages (mutations).
- **Pure logic is in `lib/`** with no React (apart from the small `useToday` hook in `dates.ts`), so it can be unit-tested. Dates are local `YYYY-MM-DD` keys and are never built with `toISOString()`, which would shift late-evening ticks to the wrong day.
- **Completions** are stored as `Record<habitId, Record<dateKey, true>>`, so toggling a day is O(1) and every statistic is a pure function of that map.
- **Recharts is lazy-loaded** so the charting library isn't in the first bundle.

### Business rules

- **Current streak**: consecutive completed days counting back from today. If today isn't ticked yet, the streak still counts when yesterday was completed. Otherwise it is 0.
- **Longest streak**: the longest unbroken run of completed calendar days.
- **Monthly completion rate**: completions this month divided by (days elapsed this month × active habits).
- **Heatmap and daily totals** only count habits that existed and weren't archived on that day.

### Code rules

Every function does one job and is at most 24 lines long, and every file is under 300 lines. ESLint enforces both (`max-lines-per-function`, `max-lines`), and the limits include blank lines and comments. TypeScript runs in `strict` mode with `noUncheckedIndexedAccess`.

## Open questions

See [QUESTIONS.md](./QUESTIONS.md) for the choices made without input and the default picked for each.
