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

## Live deployment checks (https://aditya-campus-presence-v2.vercel.app)

| Check | Result |
|---|---|
| Landing page served publicly (HTTP 200) | pass |
| `/api/chat` without a token | 401 (rejected) |
| `/api/chat` "Who is the registrar?" as a student | deterministic lookup → Dr. G Suresh, Unconfirmed |
| `/api/chat` "Is Dr. Ananya Rao available?" | deterministic lookup → Available, with confirmation time |
| Faculty photos via `/_vercel/image` | load (optimised from aec.edu.in) |

Screenshots exposed one layout bug, now fixed: dashboard cards overflowed horizontally on 390 px phones (grid items lacked `min-width: 0`).
| `/api/chat` open-ended question | **generative mode reaches the AI Gateway, which currently refuses with `customer_verification_required`** (the Vercel account must add a card to use free AI credit). The endpoint now returns a helpful fallback message instead of an empty reply. |
