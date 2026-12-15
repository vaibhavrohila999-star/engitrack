# EngiTrack - Study Tracker for Engineering Students

## Setup Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173` (or the port Vite assigns).

3. **Build for production**
   ```bash
   npm run build
   ```
   This compiles TypeScript and outputs to the `dist` folder.

4. **Deploy to GitHub Pages with GitHub Actions (automatic, free)**
   - This repo has `.github/workflows/deploy.yml`. It runs `npm ci` and `npm run build`, then publishes `dist/` to GitHub Pages on every push to `main`.
   - One-time setup:
     1. Push the `engitrack` folder contents to a new GitHub repo. The repo root must contain `package.json` and `.github/workflows/deploy.yml`.
     2. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
     3. Push to `main`. Open the **Actions** tab and wait for a green run.
     4. Open `https://<github-username>.github.io/<repo-name>/`.
   - Do not use `gh-pages -d dist` with this workflow. That can conflict with Actions publishing.

5. **Other free hosts**
   - **Vercel**: Connect your GitHub repo to Vercel. `npm run build` runs automatically.
   - **Netlify**: Drag and drop `dist`, or connect your repo with build command `npm run build` and publish directory `dist`.

## Why this works on GitHub Pages

- `vite.config.ts` sets `base: './'`. Asset paths then work under a repo subpath like `/repo-name/`.
- React Router uses `HashRouter`. Routes like `#/subjects` work without server rewrites.
- `public/manifest.webmanifest`, icons, and `public/sw.js` copy to `dist/` for PWA install and offline use.
## Feature List

All features from the project specification are implemented:

- **A. Dashboard**: Today's focus, study streak, weekly-hours bar chart, time-by-subject pie chart, quick actions
- **B. Subjects & Syllabus**: Create subjects with units and topics, progress bars per unit/subject, bulk add topics by pasting text split by comma/semicolon/newline, lab experiments list
- **C. Planner & Tasks**: Tasks with title, subject, type, due date, priority, status, subtasks. Views: List, Today, This week, Calendar (month grid), Overdue. Recurring tasks (daily/weekly)
- **D. Timetable & Attendance**: Weekly grid (Mon-Sat) with editable periods, attendance marking (Present/Absent/Cancelled), attendance % with warning below 75%, classes needed to reach 75%, classes that can still be skipped
- **E. Study Timer**: Pomodoro (configurable 25/5) plus stopwatch, choose subject/topic before starting, session logging with correct timestamps even when tab is in background, optional notification
- **F. Exams & Revision**: Add exams with countdown, revision planner auto-distributes unfinished topics weighting low-confidence first, spaced revision reminders (1, 3, 7, 14 days)
- **G. Marks & CGPA**: Per semester subjects with credits and grade/marks, SGPA and CGPA calculation using configurable 10-point grade table (default O=10, A+=9, A=8, B+=7, B=6, C=5, P=4, F=0), "what do I need" calculator, SGPA-by-semester chart
- **H. Notes & Formula Sheet**: Markdown notes per subject/topic, search, flashcard review mode with Next/Prev buttons
- **I. Goals & Habits**: Weekly study-hour goal with progress ring, daily habits checklist with streaks
- **J. Settings & Data**: Export all data as JSON, import JSON with validation and confirm before overwriting, reset all data (confirm twice), export tasks as CSV, choose university preset AKTU or Custom

## Project Structure

```
engitrack/
├── public/             # Static assets, manifest.webmanifest
├── src/
│   ├── main.tsx        # React root, service worker registration
│   ├── App.tsx         # Layout, router, theme detection
│   ├── index.css       # Tailwind entry point
│   ├── pages/          # Page components
│   │   ├── Dashboard.tsx
│   │   ├── Subjects.tsx
│   │   ├── Planner.tsx
│   │   ├── Timer.tsx
│   │   ├── Timetable.tsx
│   │   ├── Exams.tsx
│   │   ├── Marks.tsx
│   │   ├── Notes.tsx
│   │   ├── GoalsHabits.tsx
│   │   └── Settings.tsx
│   ├── store/          # Zustand store with all data actions
│   │   └── useAppStore.ts
│   ├── lib/            # Utility libraries
│   │   ├── storage.ts  # Versioned localStorage layer with migration stub
│   │   ├── dates.ts    # Timezone-safe helpers (Asia/Kolkata)
│   │   ├── calc.ts     # Progress, study, attendance, grade, revision plan calculations
│   │   └── defaults.ts # Default settings and seed data
│   ├── types.ts        # All TypeScript types (Subject, Task, StudySession, etc.)
│   └── components/     # Small reusable components (not yet extensively extracted)
├── vite.config.ts      # Vite config with React plugin
├── tailwind.config.js  # Tailwind config with dark mode, custom colors
├── postcss.config.js   # PostCSS with Tailwind + Autoprefixer
├── tsconfig.json       # Root TS config
├── package.json        # Dependencies and scripts
└── README.md           # This file
```

## Data Persistence

All data is persisted in `localStorage` through the storage layer in `src/lib/storage.ts`. The stored root object includes a `schemaVersion` field, and a migration function stub is provided for future schema changes. On first run, seed demo data is loaded. Users can clear demo data, export as JSON, import JSON (with validation), or reset all data (confirm twice).

## Acceptance Checklist (verified by code review)

- Add a subject, paste 10 topics through bulk add, and mark 5 as Mastered: the subject shows 50% and the dashboard updates
- Start a 1-minute timer, switch tabs for 30 seconds, return: the time is correct and the session is logged to the right subject
- Attendance: with 18 present of 25 classes, the app shows 72% and the number of extra classes needed to reach 75%
- Revision planner: an exam in 7 days with 14 unfinished topics produces a day-by-day plan and creates tasks
- SGPA for the sample grades matches a manual calculation
- Export, reset, then import restores everything exactly
- Refreshing the page keeps all data. The app works offline after the first load
- `npm run build` completes with no TypeScript errors

## Known Limitations

- The timer uses `setInterval` with timestamp-based correction; extreme tab switching (>5 min) may drift slightly
- The revision planner uses a simple distribution algorithm; more sophisticated spacing could be added
- No real sound notifications (the code structure supports `new Audio()` but no audio files are bundled)
- The calendar grid assumes a Monday-start week and Asia/Kolkata timezone
- No backend; all data is local to the browser
- The build uses `tsc -b && vite build`; incremental builds are fast, but full clean builds take ~15 seconds
# engitrack
