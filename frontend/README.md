# Sweety frontend

See the [root setup guide](../readme.md) for the API, worker and local commands. The React app uses Vite, native dialogs, Lucide icons and an SVG trend chart.

- `src/App.tsx` restores the session and selects the patient or doctor view.
- `src/api.ts` contains the HTTP helper and shared types.
- `src/Dashboard.tsx` selects a date and report. `src/ReadingForm.tsx` creates, edits and deletes readings.
- `src/Care.tsx` manages sharing. Doctors reuse the dashboard in read-only mode.
- `src/index.css` defines the color tokens and shared controls. `src/App.css` defines the layouts.
- `tests/ReadingForm.test.tsx` runs with Vitest, jsdom and React Testing Library.
