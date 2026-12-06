# Test results (2026-12-06)

| Check | Result |
|---|---|
| `npm run lint` | 0 errors, 0 warnings |
| `npm run typecheck` | pass |
| `npm test` (Vitest) | 15 / 15 passed |
| `npm run build` | pass |
| `npm run test:db` (live Supabase) | 23 / 23 passed |

`npm test` caught a real bug during development: the 5 PM IST reset helper computed 4:30 PM because `Date.UTC` truncates fractional hours. Fixed in `src/lib/time.ts`.

`npm run test:db` covers: directory readable by students; six mandatory officials present exactly once; students/other officials/unassigned operators cannot change a status; direct table writes blocked; an official's change reaches a student over Realtime and is read identically by a second account; an assigned operator's change is visible to students; students and non-placement officials cannot read programs, rosters or contacts; placement staff see their 3 programs; session counts are consistent (expected = present + absent + unmarked); students cannot mark attendance or call admin functions.
