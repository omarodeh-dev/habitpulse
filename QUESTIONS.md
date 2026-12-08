# HabitPulse: open questions

Each question has some context, the **default I went with**, and what changes if you pick something else. None of them blocked the build. Reply with the numbers you want changed and I'll update the code.

## Project setup

### 1. Where should the code live? ✅ Answered

**Decision:** a new **public** GitHub repository named `habitpulse`, with no live deployment for now.
**Status:** waiting for the empty repository to be created on GitHub (this session can't create repositories). Once it exists, the existing history gets pushed to it.

### 2. Extra libraries beyond the listed stack

The spec doesn't cover routing, forms, charts or icons, so I added small, standard libraries for them: `react-router-dom` (routing), `react-hook-form` and `zod` (validation), `recharts` (charts), `lucide-react` (icons), `clsx` (class names). Dev tools are Vitest, ESLint and Prettier.
**Default:** keep them.
**To change:** tell me which ones to remove and I'll replace them with hand-written code.

### 3. How the line limits are counted

"Under 25 lines" is enforced by ESLint as at most 24 lines per function. The count includes the function's signature, blank lines and comments. React components and hooks count as functions. Files stay under 300 lines. Prettier uses a 120-character line width so JSX props don't push components over the limit.
**Default:** as described.
**To change:** tell me if you count lines differently (for example only the body, or excluding JSX), or if you want a narrower line width.

## Product behaviour

### 4. Streaks vs weekly target

The spec measures streaks in days, but each habit also has a weekly target of 1 to 7 days. A "3 days a week" habit will almost never get a streak above 1.
**Default:** streaks are daily, exactly as the spec says. The weekly target appears separately as "2/3 this week" on each habit card.
**Alternative:** count streaks in weeks where the target was met.

### 5. Which habits count for past days ✅ Answered

**Decision:** keep the default, plus an option to fill in earlier days by hand.
**Done:** the heatmap, the daily chart and "done today" count habits that existed and weren't archived on that day. The monthly completion rate uses the habits that are active now. On the weekly board, days before a habit was created are locked by default. A **Fill in earlier days** switch on the board unlocks them (they show with a dashed outline). Ticking one moves the habit's start date back to that day, so it counts in the history from then on. The switch is off again each time you open the page.

### 6. Archived habits

**Default:** archived habits can't be ticked, and their board cells are disabled. You can still edit, restore or delete them. They show in the "Archived" filter and not on the weekly board.

### 7. Onboarding gate

**Default:** the profile stepper is required after the first sign-in and can't be skipped. Later you can edit it from the Profile tab or the dashboard card.

### 8. What "Reset All Data" clears

**Default:** it deletes habits, completions and the profile and signs you out. The language choice is kept.

### 9. Load Sample Data when habits already exist

**Default:** it _replaces_ your current habits and history, after a confirmation. The sample habit names use whatever language is active when you load them.
**Alternative:** merge the sample habits with yours.

### 10. Heatmap range

**Default:** a toggle between 30 and 60 days, starting on 60. The rows line up with weekdays, Monday first.

### 11. Validation ranges

**Default:** name 2 to 60 characters, age 13 to 100 (whole number), height 100 to 250 cm, weight 30 to 300 kg. Habit names can be up to 80 characters and notes up to 500.

### 12. Gender options ✅ Answered

**Decision:** only Male and Female. This is how it's already built, so nothing changed.

### 13. Avatar handling

**Default:** images only, up to 5 MB, centre-cropped and resized to a 256×256 JPEG before saving to `localStorage`. This keeps storage small.

### 14. Primary goal options ✅ Answered

**Decision:** keep the list and add an option that opens a text field.
**Done:** the dropdown has Build a daily routine, Improve fitness, Lose weight, Reduce stress, Learn new skills, Sleep better, and **Other (write your own)**. Choosing Other shows a "Your goal" field, which is required and up to 60 characters. The typed goal is shown on the review step and the dashboard profile card.

## Language

### 15. Arabic numerals

**Default:** Western digits (0–9) in Arabic mode, through the `ar-u-nu-latn` locale. They're easier to read in charts and stats.
**Alternative:** Arabic-Indic digits (٠–٩).

### 16. Quote language

dummyjson only serves English quotes, so the quote stays in English (in a left-to-right block) even in Arabic mode.
**Alternative:** translate it with the AI API. That costs one AI call per quote and needs a key.

## AI coach

### 17. Provider and model

**Default:** Groq with `llama-3.3-70b-versatile`. Any OpenAI-compatible endpoint works by changing `.env`, including OpenRouter and Gemini. I couldn't test against a live key from here, so the coach was tested with a mocked API covering the success and rate-limit cases. Please check the model name is still listed at <https://console.groq.com/docs/models>.

### 18. AI key in the browser

`VITE_AI_API_KEY` is bundled into the client, so anyone using the app can read it.
**Default:** fine for a local demo. The README says this clearly.
**Alternative:** add a small server-side proxy (for example a serverless function) so the key never reaches the browser.

## Quality

### 19. Tests

**Default:** unit tests for the core logic (dates, streaks, monthly rate, heatmap levels). I also ran a browser smoke test locally through sign-in, onboarding, sample data, toggling, search, the habit form, Suggest, the AI coach errors and replies, the Arabic/RTL switch and reload. That script isn't in the repository.
**Alternative:** add component tests (React Testing Library) and/or Playwright end-to-end tests to the repository.

### 20. Bundle size

The main bundle is about 200 KB gzipped, and the charts load separately (about 118 KB gzipped).
**Alternative:** lazy-load each route if you want a smaller first load.
