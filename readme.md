# Sweety

A blood glucose log built with React, TypeScript, Express and PostgreSQL. Patients can enter up to four readings a day, compare reports, and share them with a doctor. Redis caches reports. A separate BullMQ worker logs reminders.

**[Open Sweety ↗](https://sweety-green-seven.vercel.app/)**

## Demo

<video controls playsinline width="100%" preload="metadata" src="docs/demo/sweety-demo.mp4">
  <a href="docs/demo/sweety-demo.mp4">
    <img src="docs/demo/sweety-demo.webp" alt="Sweety demo showing how to log a reading, review trends and share a report with a doctor">
  </a>
</video>


https://github.com/user-attachments/assets/3153f58b-57b1-45c9-a208-5da4b918b70c


## Website screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <a href="docs/screenshots/sign-in.png"><img src="docs/screenshots/sign-in.png" alt="Sweety sign-in page with email and password fields"></a>
      Sign in
    </td>
    <td width="50%" align="center">
      <a href="docs/screenshots/daily-summary.png"><img src="docs/screenshots/daily-summary.png" alt="All four daily readings logged with an average of 115 mg/dl"></a>
      Daily summary
    </td>
  </tr>
  <tr>
    <td align="center">
      <a href="docs/screenshots/monthly-trend.png"><img src="docs/screenshots/monthly-trend.png" alt="Glucose trend across 58 readings from December 1 to 16"></a>
      Month-to-date trend
    </td>
    <td align="center">
      <a href="docs/screenshots/doctor-view.png"><img src="docs/screenshots/doctor-view.png" alt="Doctor’s read-only view of the shared glucose report in dark mode"></a>
      Doctor’s view
    </td>
  </tr>
</table>

## Run locally

Use Node.js 22.13+ or 24, pnpm 10, PostgreSQL 14+ and Redis 7+. The default setup uses PostgreSQL on Windows and Redis in Ubuntu WSL. Docker is optional.

1. Keep your existing `backend/.env`. On a fresh checkout copy [backend/.env.example](backend/.env.example) to `backend/.env` and fill in your PostgreSQL settings. The database must exist. The configured role needs permission to create tables, functions and triggers. A `DATABASE_URL`, if set, takes precedence over individual PG settings.
2. In SQL Shell (psql), connect with those settings and run `SELECT 1;`. Sweety applies [schema.sql](backend/schema.sql) at startup. Use a database dedicated to Sweety.
3. In an Ubuntu terminal run `redis-cli ping`. If needed, start the existing service with `sudo service redis-server start`. Expect `PONG`. Leave the Ubuntu terminal open while using Sweety so WSL stays active. Windows connects to `127.0.0.1:6379`.
4. Install both packages from the repository root.

```sh
pnpm --dir backend install --frozen-lockfile
pnpm --dir frontend install --frozen-lockfile
```

Run these commands in separate terminals, starting the API first.

| Process | Command |
| --- | --- |
| API on port 4000 | `pnpm --dir backend dev` |
| Web app | `pnpm --dir frontend dev` |
| Daily reminder worker | `pnpm --dir backend worker` |

Open [localhost:5173](http://localhost:5173). Vite forwards `/api` to port 4000. To serve the compiled UI and API on one port, run `pnpm --dir frontend build` then `pnpm --dir backend start` and visit [localhost:4000](http://localhost:4000). Run only one API process at a time.

## Try it

- Choose **Create account** and keep **Patient** selected. Registration signs you in. Use the date picker, add a reading, and select its pencil to edit or delete it.
- Switch between **Daily**, **Month to date** and **Previous month**. For 15 October 2026 the ranges are 15 October, 1–15 October and 1–30 September. The chart places all readings in slot order. Missing slots contribute no value to the average.
- In a private window create a **Doctor** account and copy the code. In the patient window open **Share reports**, paste the code and confirm. Choose **Refresh list** in the doctor window. The patient can remove access at any time. The next report request checks access again.

## Rules and decisions

- All dates are calendar days in one configured time zone, default `Asia/Kolkata`. Change `APP_TIMEZONE` for both API and worker. The date picker uses the server date at sign-in or page reload.
- Slots are numbered 0 to 3 in order of morning fasting, after breakfast, after lunch and after dinner. Values are whole numbers from 40 through 600 mg/dl. PostgreSQL enforces the unique patient, day and slot combination, including concurrent requests. Four distinct slots enforce the daily maximum.
- Reports use a single bounded query for at most two months. Average values are rounded to one decimal. Empty reports have zero count and null statistics.
- Passwords use bcrypt with cost 12. Sessions use an HttpOnly, SameSite=Strict cookie and a hashed token in PostgreSQL, expiring after seven days. Set `COOKIE_SECURE=true` when serving over HTTPS.
- Redis holds one five-minute report bundle per patient. Writes delete the cached result. A database trigger changes the version on every write to prevent stale results after concurrent requests or a missed invalidation. The API falls back to PostgreSQL if Redis is unavailable.
- The worker checks at 21:00 local app time. It logs a shortened account identifier for each patient with fewer than four readings. It does not send email or SMS.
- This is an assessment app. Roles are self-selected and clinician identity is unverified. Use test data. Sharing grants read access to all dates for that patient. A doctor account alone grants no access.

## API

All paths use the `/api` prefix. Send JSON and retain the session cookie after login.

| Method and path | Purpose |
| --- | --- |
| `POST /register` | Name, email, password and optional role (`patient` or `doctor`) |
| `POST /login`, `GET /me`, `POST /logout` | Start, inspect or end a session |
| `GET /readings?page=1&limit=20` | Patient history by descending day and ascending slot, with `hasMore`. Limit is 1–100. |
| `POST /readings`, `PUT /readings/:id` | Create or replace a reading using `{"date":"2026-10-15","slot":1,"value":116}` |
| `DELETE /readings/:id` | Remove an owned reading |
| `GET /reports?date=2026-10-15` | Three reports. Doctors must also provide `patientId`. |
| `GET /care` | Connected doctors or assigned patients |
| `POST /care`, `DELETE /care/:id` | Patient grants access using `{"doctorId":"<code>"}` or removes a doctor by ID |

## Verification

Run from the root. The API tests use the local database connection and require permission to create a schema. Each run creates its own randomly named schema, checks the search path and drops only that test schema at teardown.

```sh
pnpm --dir backend typecheck
pnpm --dir backend test
pnpm --dir backend build
pnpm --dir frontend lint
pnpm --dir frontend test
pnpm --dir frontend build
```

[API tests](backend/tests/api.test.ts) exercise real HTTP requests, authentication, ownership, sharing, concurrent inserts, validation and report boundaries. [Form tests](frontend/tests/ReadingForm.test.tsx) cover invalid input and correcting a duplicate without losing the entered value.

## Optional Docker Compose

Stop the local API if it uses port 4000. Set a private `SWEETY_DB_PASSWORD` in your shell for the separate Compose database, then run `docker compose up --build`. The app runs at [localhost:4000](http://localhost:4000). Compose starts its own PostgreSQL volume, Redis service and worker. It does not use `backend/.env`. Stop with `docker compose down`. Keep the same password when reusing the volume.

## Reading the code

Start at [the schema](backend/schema.sql), [Express routes](backend/src/app.ts), [reading validation](backend/src/readings.ts) and [report math](backend/src/reports.ts). Follow one edit from [ReadingForm](frontend/src/ReadingForm.tsx) to [Dashboard](frontend/src/Dashboard.tsx). The visual reference is [design.md](design.md).
