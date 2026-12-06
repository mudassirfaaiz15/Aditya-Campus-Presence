You are taking over an existing, working full-stack project. Read this whole brief before suggesting or changing anything. It describes what the project is, how it is built, what currently works, what is static or demo-only, and what is still to be done. Treat every fact below as the current state as of 6 December 2026.

=====================================================================
0. QUICK FACTS
=====================================================================
- Project name: Campus Presence — Real-Time Campus Presence Intelligence System
- Purpose: final-year B.Tech Information Technology project, Aditya University (Surampalem, Andhra Pradesh, India). Team: "Mudassir Faaiz & Team".
- It is an academic project, NOT an official Aditya University system. Never claim official adoption.
- Live site: https://aditya-campus-presence-v2.vercel.app
- GitHub repo: https://github.com/mudassirfaaiz15/Aditya-Campus-Presence (branch `main`; every push to main auto-deploys to production)
- Local folder: E:\Aditya Campus -  Presence  (note: TWO spaces before "Presence")
- Vercel project: `aditya-campus-presence-v2` (team "mohammed-mudassir-faaizs-projects"). A DIFFERENT, older Vercel project called `aditya-campus-presence` exists from a previous attempt — never deploy to it or modify it.
- Supabase project ref: `iziytpvthebolevlrkwo` (region ap-south-1, free tier). URL: https://iziytpvthebolevlrkwo.supabase.co. An older Supabase project `iotbmrtniviopekpzjmg` belongs to a previous attempt — never touch it.
- Git history: 5 commits on main (initial README commit, full app, deploy fixes + screenshots, Ask Campus fallback, docs). Never force-push.

=====================================================================
1. ABOUT THE PROJECT
=====================================================================
Problem: students walk to a faculty member's cabin and find them absent, in a meeting, or at lunch. There is no shared, trustworthy "who is available right now" view on campus. Separately, placement/training coordinators track attendance for company training programs (IBM, coding training, campus recruitment) in ad-hoc Excel sheets.

Solution: one web app (installable as a PWA) with three main parts:

A) Live faculty presence
   - Every faculty profile has exactly ONE canonical status row in the database. Statuses: Available, Unavailable, In a meeting, On leave, At lunch, Unconfirmed.
   - Colours: Available green, Unavailable red, In a meeting orange/amber, On leave purple, At lunch yellow/amber, Unconfirmed grey.
   - An official sets their own status (Microsoft Teams-style avatar menu, or the Update Availability page). An "operator" (assistant/staff) can set status only for the officials explicitly assigned to them. Admins can set any.
   - Changes are broadcast instantly to every signed-in user via Supabase Realtime. Everyone sees the same database value (no per-user "private preview").
   - Every status automatically expires: at 5:00 PM IST Monday–Saturday all statuses reset to Unconfirmed (server-side pg_cron job). After 5 PM or on Sunday a status lasts 120 minutes. Nothing stale is shown as current; "Unconfirmed / Not confirmed today" is shown instead.
   - Students can bookmark faculty, subscribe to "notify me when available" (in-app notification + optional browser notification), and see recently viewed profiles.

B) Placement programs & attendance (only for authorised placement staff)
   - Create a program (title, company, dates, departments, venue, coordinator).
   - Import the eligible-student roster from Excel (.xlsx) or CSV: automatic header detection (e.g. "Roll No", "Hall Ticket No", "Name of the Student", "Branch", "Proctor Mobile"), manual column mapping, validation (missing/invalid roll numbers, phones, emails), duplicate detection, preview, then a transactional import (new rows added, existing rows updated, nothing deleted). Leading zeros in roll numbers are preserved.
   - Create sessions (e.g. Morning / Evening). Each session snapshots the active roster at creation time, so later imports don't change past sessions. Every student starts "Unmarked".
   - Mark attendance individually (P/A buttons) or in bulk (select → Present/Absent/Clear, with a confirmation dialog). Every change is logged in attendance history. Multiple coordinators marking the same session see each other's marks in real time.
   - Absent student detail panel shows student and proctor phone/email with tap-to-call and copy (authorised staff only).
   - Analytics: distribution donut, attendance trend line, department-wise stacked bars, morning-vs-evening comparison, overview charts on the dashboard.
   - Exports: CSV and Excel per session, absent-only list, cross-program reports (attendance, absent students, department summary). Contact details are excluded unless the user ticks an explicit option. All exported cells are protected against spreadsheet formula injection (=, +, -, @ prefixes).

C) Ask Campus (AI assistant)
   - Chat widget + full page. Two layers:
     1. Deterministic lookups (no AI needed): "Is Dr. X available?", "Who is the Registrar?", "Which IT faculty are available?", "Where is X's cabin?", "Which senior officials are available?", help questions. Answered directly from the live database.
     2. Generative answers for anything else, using a tool-calling LLM through the Vercel AI Gateway. Tools: searchFaculty, departmentAvailability, seniorOfficials; and, only for placement staff, attendanceSummary, departmentAttendance, absentStudents.
   - Runs server-side with the USER's own login token, so the database's row-level security applies to every lookup. Read-only, rate-limited (20 requests/minute per user), untrusted text is sanitised before reaching the model (prompt-injection defence), response header X-Ask-Mode tells the UI whether the answer was "lookup", "generative" or "fallback".

Accounts / login (three public categories + internal admin):
   - Student: university roll number + password.
   - Operator: employee ID + password.
   - Official: employee ID + password.
   - Admin: an internal role granted by another admin (not a public sign-up option).
   - NO activation codes, NO approval screens, NO "request profile" buttons. Users register and land in the app immediately.
   - Officials/operators get linked to their faculty profile automatically if their employee ID is in the admin-maintained "employee registry" with auto-link on; otherwise an admin links them after verifying identity. Until linked, they can browse everything but cannot set a status.
   - Sessions persist (stay logged in across browser restarts).

Branding / UI rules (keep these):
   - Font Poppins. Colours: primary blue #03519B, navy #003366, deep navy #0B2343, orange #F47025, gold #D4AF37, light sky #EAF3FC.
   - Footer on EVERY page must read exactly: "Made by Mudassir Faaiz & Team" (no "MD", no other variation). README must also end with exactly that line.
   - Responsive (tested at 390 px phone width), keyboard accessible, respects reduced-motion, print-friendly attendance sheets.

=====================================================================
2. WHAT IS WORKING vs WHAT IS STATIC / DEMO / NOT DONE
=====================================================================
FULLY WORKING (verified on the live site and/or by automated tests):
- Registration and sign-in for Student / Operator / Official; persistent sessions; password change in Settings; admin password reset.
- Automatic profile linking via employee registry (verified with demo accounts).
- Faculty directory: 455 real profiles imported from the university's official public websites + 5 clearly-labelled fictional demo profiles = 460 total. Search (typo-tolerant, initials, designation aliases like "VC", "HOD"), status/department filters, sort by seniority, profile pages with photos (optimised through Vercel's image service).
- Canonical status publishing by self / assigned operator / admin; authorisation enforced in the database (students, other officials and unassigned operators are rejected; direct table writes are blocked).
- Realtime cross-account sync (verified: an official's change reaches a student's open session; a second account reads the same value).
- Status expiry and 5 PM IST reset jobs scheduled in pg_cron (`campus-presence-daily-reset` at 11:30 UTC Mon–Sat, `campus-presence-tick` every minute, which also applies/restores calendar-driven statuses). Note: the client also computes expiry locally, so the UI is correct even between sweeps.
- Status history, "my updates" history, operator page for assigned officials.
- Bookmarks, recently viewed, availability subscriptions and in-app notifications (notification rows are created inside publish_faculty_status when someone becomes Available), optional browser notifications.
- Placement: programs CRUD + archive/restore, Excel/CSV import wizard, roster removal/restore, sessions with roster snapshot, individual and bulk attendance, realtime marking, absent detail panel, analytics charts, CSV/Excel exports, reports page.
- Admin console: users & roles, placement permission toggle, link official to faculty profile, operator assignments, password reset, employee registry CRUD, faculty profile edits, audit log viewer.
- Ask Campus deterministic lookups on production (e.g. "Who is the registrar?" → Dr. G Suresh, Unconfirmed). Unauthenticated calls are rejected (401).
- Help center, landing page, PWA manifest + service worker (caches app shell only, never /api).
- Lint (0 errors), typecheck, 15/15 unit tests, production build, 23/23 live database tests.

PARTIALLY WORKING / BLOCKED:
- Ask Campus GENERATIVE answers: code is complete and reaches the Vercel AI Gateway, but the gateway refuses with `customer_verification_required` because the Vercel account must add a credit card before it can use the free AI credit. Until then the endpoint returns a polite fallback message. Fix = account owner adds a card at Vercel → AI Gateway (no code change needed), or sets AI_GATEWAY_API_KEY. Model id is configured by env AI_MODEL (default openai/gpt-5-mini).
- Playwright end-to-end tests (tests/e2e/public.spec.ts, 3 smoke tests, desktop + mobile) are written but have NOT been run and are NOT in CI.

STATIC / ILLUSTRATIVE / DEMO CONTENT:
- Landing page "Cabin Directory" preview card is a static illustration using fictional demo profiles (labelled as such).
- Help center content is static text.
- All STUDENT data is fictional (roll numbers like 99DEMO1001, names suffixed "(Demo)"). 3 demo placement programs: IBM Placement Preparation (60 students), Advanced Coding Training (45), Campus Recruitment Training (50), each with Morning/Evening sessions and sample attendance.
- 5 fictional demo faculty (Dr. Ananya Rao, Dr. Kiran Varma, Dr. Meera Iyer, Dr. Farhan Ali, Dr. Lakshmi Devi — designations marked "(Demo)") and demo employee IDs (DEMO-OFF-01, DEMO-OFF-02, DEMO-OFF-03, DEMO-PLC-01, DEMO-ADM-01, DEMO-OPR-01, DEMO-OPR-02) and demo students DEMO-STU-001/002. Their passwords are randomly generated and stored only in the gitignored local file `.demo-credentials.local.json` — never in the repo or README.
- Real faculty statuses all start as Unconfirmed; the system never invents a status for a real person.

NOT IMPLEMENTED (known gaps):
- No email-based "forgot password" (accounts are ID-based; admins reset passwords).
- No institutional SSO; real staff identity is verified manually by an admin before linking.
- No dark mode, no multi-language support.
- Supabase TypeScript types are not generated; queries are typed with hand-written interfaces/casts.
- PWA icon is a single SVG (no PNG icon set / maskable icons).
- No automated faculty re-sync schedule (the import script is run manually).
- No CI job for the database tests or e2e tests (they need credentials / a live URL).

=====================================================================
3. TECH STACK (everything)
=====================================================================
Frontend (single-page app, in /src):
- React 19 + TypeScript (~5.9, strict mode), built with Vite 8 (Rolldown). Path alias "@/" → src/.
- Routing: react-router 8 (lazy-loaded pages, RequireAuth / RequireRole / GuestOnly guards).
- Styling: Tailwind CSS 4 (@tailwindcss/vite, design tokens in src/styles/index.css via @theme), Poppins font.
- UI primitives: Radix UI (dialogs, tabs, dropdowns, popovers), lucide-react icons, sonner toasts, Motion (animations, reduced-motion aware).
- Data: @tanstack/react-query (caching, optimistic updates), @supabase/supabase-js v2 (auth, queries, RPC, realtime).
- Forms & validation: react-hook-form + zod 4 (@hookform/resolvers).
- Charts: Recharts. Spreadsheets: ExcelJS (read/write .xlsx), PapaParse (CSV). Both lazy-loaded.
- PWA: public/manifest.webmanifest, public/sw.js.

Backend:
- Supabase Postgres with Row-Level Security on every table, SECURITY DEFINER functions (RPCs) for all privileged writes, Supabase Auth (email/password under the hood with synthetic emails), Supabase Realtime (publication on faculty_current_status, notifications, session_roster), pg_cron (scheduled resets), pgcrypto (bcrypt), pg_trgm (search index).
- Vercel Functions (Node.js runtime, Fluid Compute) for /api/chat only.
- AI: Vercel AI SDK v7 (`ai`, `@ai-sdk/gateway`) — streamText with tools, stopWhen step limit, timeout; Vercel AI Gateway (auth via OIDC on Vercel or AI_GATEWAY_API_KEY).

Hosting & tooling:
- Vercel (framework preset vite, build `npm run build`, output `dist`, install `npm ci`, Node 26 runtime). vercel.json: SPA rewrite (excluding /api, /_vercel, /assets), image optimisation remote patterns for aec.edu.in and www.adityauniversity.in, security headers.
- GitHub Actions CI (.github/workflows/ci.yml): npm ci → lint → typecheck → unit tests → build (with placeholder VITE vars) on push/PR to main.
- Testing: Vitest + jsdom + Testing Library (unit), custom Node script for live DB tests, Playwright (e2e, not yet run), Playwright + Microsoft Edge for screenshots.
- ESLint 10 (typescript-eslint, react-hooks).
- Local dev on Windows: Node 26 / npm 11.

Environment variables:
- VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY → browser (both are public/safe; RLS protects data). Set in Vercel for production/preview/development.
- AI_MODEL (server only, default openai/gpt-5-mini), AI_GATEWAY_API_KEY (server only, optional on Vercel).
- CP_ADMIN_IDENTIFIER / CP_ADMIN_PASSWORD → only for local scripts, never deployed.
- Rules: never prefix secrets with VITE_; never put service-role keys, DB passwords or AI keys in the browser or the repo; .env.local and .demo-credentials.local.json are gitignored.

=====================================================================
4. REPOSITORY LAYOUT
=====================================================================
api/
  chat.ts                 Ask Campus endpoint (POST). Verifies Bearer JWT, rate-limits, deterministic lookup first, then generative with tools, streaming text response with fallback.
  _lib/intent.ts          Intent detection (regex), department aliases, name cleaning, sanitizeForModel.
src/
  main.tsx                QueryClient, MotionConfig, AuthProvider, Toaster, service worker registration, "missing config" screen.
  App.tsx                 All routes (see section 5).
  contexts/AuthContext.tsx  Session, sign-in helper (maps ID → synthetic email), get_my_context (roles, linked faculty, assigned faculty, placement permission), role flags isOfficial/isOperator/isAdmin.
  lib/supabase.ts         Supabase client (storageKey 'campus-presence-auth'), errorMessage helper.
  lib/status.ts           Status metadata/colours, effectiveStatus (expiry), attendance metadata.
  lib/time.ts             IST formatting, freshness labels, nextDailyReset (5 PM IST, skips Sunday), greeting.
  lib/utils.ts            cn, initials, optimizedPhoto (/_vercel/image), pct, search normalisation, edit distance, searchScore.
  lib/roster.ts           Header detection, row validation, spreadsheet parsing, safeCell (formula-injection), CSV/XLSX export, templates.
  features/faculty/api.ts useDirectory (faculty_directory view + local expiry tick), single shared realtime channel 'faculty-status' with version check, usePublishStatus, bookmarks, subscriptions, recently viewed.
  components/ui/index.tsx Button, StatusBadge/Dot, AttendanceBadge, Card, StatCard, EmptyState, ErrorState, Spinner, PageHeader, Modal, ConfirmDialog, Field.
  components/faculty/FacultyParts.tsx  Avatar with status dot, FacultyCard, status picker, FacultyDialog.
  components/layout/Layout.tsx  Public & app layouts, role-based sidebar, live connection indicator, notification bell (realtime), avatar menu with "Set availability", mobile drawer, footer, floating Ask Campus widget.
  components/ai/AskCampus.tsx  Streaming chat panel + widget.
  components/charts/AttendanceCharts.tsx  Donut, department bars, trend line, morning/evening, overview.
  pages/public/  Landing, Auth (login/register), Help.
  pages/  Dashboard, Directory (+FacultyPage), Availability (status card, update page, history, operator page), Personal (bookmarks, notifications, Ask Campus page, profile, settings).
  pages/placement/Placement.tsx  ProgramsList, ProgramForm, ProgramDetail (overview/roster/sessions/analytics tabs, import wizard, session form), Reports.
  pages/placement/Attendance.tsx  Session attendance page.
  pages/admin/Admin.tsx  Users & roles, employee registry, faculty data, audit log.
supabase/
  migrations/20261206000100_core_schema.sql        all tables, enums, indexes, updated_at triggers
  migrations/20261206000200_identity_and_rls.sql   identity helpers, role checks, new-user trigger, registry linking, all RLS policies
  migrations/20261206000300_functions_realtime_cron.sql  status functions, expiry, views, roster import, sessions, attendance, admin functions, audit triggers, realtime publication, cron jobs
  migrations/20261206000400_registration.sql       register_account (rate-limited), admin_reset_password, admin_link_official
  migrations/20261206000500_programs_creator_read.sql  lets the creator read a program immediately after insert
  migrations/20261206000600_rate_limit_fix.sql     check_rate_limit fix
  seed/demo_seed.sql      schools, departments, demo faculty, demo registry entries
scripts/
  import-faculty/import.mjs   fetches official sources, merges verified duplicates, upserts departments/profiles/sources
  provision-demo/provision.mjs  `accounts` (register demo users, write gitignored creds) and `data` (demo programs, rosters, sessions, attendance)
  verify-database/run.mjs     23 live authorisation/realtime/attendance checks (npm run test:db)
  screenshots/capture.mjs     README screenshots from a local build
  lib/env.mjs                 loads .env.local
tests/unit/ (roster.test.ts, logic.test.ts), tests/e2e/public.spec.ts, tests/setup.ts
docs/ FACULTY_DATA.md, SECURITY.md, TESTING.md, screenshots/ (10 PNGs), this file
README.md (live URL at top, screenshots, Mermaid diagrams, ends with "Made by Mudassir Faaiz & Team")

npm scripts: dev, build (tsc -b && vite build), preview, typecheck, lint, test, test:watch, test:db, test:e2e, import:faculty.

=====================================================================
5. ROUTES / SCREENS AND WHO CAN SEE THEM
=====================================================================
Public: / (landing), /login, /register, /help
Any signed-in user: /dashboard, /directory, /directory/:facultyId, /bookmarks, /notifications, /ask-campus, /profile, /settings
Officials & admins: /availability, /availability/history
Operators: /operator
Placement staff (can_manage_placements): /programs, /programs/new, /programs/:id, /programs/:id/edit, /programs/:id/:tab (overview|roster|sessions|analytics), /programs/:id/sessions/:sessionId, /reports
Admins: /admin/users, /admin/registry, /admin/faculty, /admin/audit
Dashboard adapts by role: everyone gets search, stat cards, Available now, Senior officials, bookmarks, recently viewed; officials get their status control card; operators get assigned officials; placement staff get the placement overview with charts.

=====================================================================
6. DATABASE MODEL (main tables)
=====================================================================
Directory: schools, departments, faculty_profiles (external_key unique e.g. "aec:514" / "leadership:..." / "demo:...", display_name, designation, secondary_designation, department, photo_url, cabin, public_email, seniority_rank, is_senior_official, is_hod, is_dean, is_demo, is_active, search_text), faculty_profile_sources (source URL + retrieval time).
Identity: profiles (one per auth user: account_type student|operator|official, identifier, full_name, dept/year/section), user_roles (student|operator|official|admin), employee_registry (verified employee IDs, eligible role, faculty_id, auto_link, can_manage_placements), registry_operator_assignments, employee_profile_links (user ↔ faculty, method registry|admin), operator_assignments, placement_staff_permissions.
Presence: faculty_current_status (ONE row per faculty: status, note, expected_return, expires_at, confirmed_at, set_by, set_via self|operator|admin, version), faculty_status_history, faculty_bookmarks, availability_subscriptions, recently_viewed_faculty, notifications (dedupe_key), user_preferences.
Placement: placement_programs, program_staff, program_roster_entries (unique program+normalised roll no; contacts and proctor details), roster_import_history, placement_sessions (unique program+date+label), session_roster (status null = unmarked), attendance_change_history.
System: audit_logs, application_settings, api_rate_limits, anon_rate_limits.
Views (security_invoker, so RLS applies): faculty_directory (profile + effective status), session_attendance_summary, session_department_summary, program_overview.
Key functions (RPC): register_account, get_my_context, publish_faculty_status, clear_faculty_status, effective_status, next_status_expiry, reset_expired_faculty_statuses, get_faculty_status_history, get_my_status_updates, record_faculty_view, import_program_roster, create_placement_session, mark_attendance, admin_list_users, admin_set_role, admin_reset_password, admin_link_official, check_rate_limit, handle_new_auth_user (trigger).

=====================================================================
7. HOW THE MODULES CONNECT — COMPLETE WORKFLOWS
=====================================================================
Architecture:
  Browser (React SPA on Vercel CDN)
    ├─ Supabase Auth (sign-in, session stored in localStorage under 'campus-presence-auth' — tokens only, never raw passwords)
    ├─ Supabase PostgREST: table/view reads + RPC calls with the user's JWT → Postgres RLS + security-definer functions
    ├─ Supabase Realtime websocket: one shared 'faculty-status' channel + notifications + per-session session_roster channels
    └─ /api/chat (Vercel Function) with Bearer JWT → Supabase as that user → Vercel AI Gateway → LLM
  pg_cron inside Postgres → reset/expiry jobs → row changes → Realtime → all browsers

Workflow 1 — Registration & login:
  User picks category (Student/Operator/Official) → enters roll no / employee ID, name, password → client calls RPC register_account (anon allowed, IP rate-limited) → function validates, creates auth.users row with bcrypt password and a synthetic email (<id>@students.campus-presence.app or <id>@staff.campus-presence.app) → trigger handle_new_auth_user creates profile, role, preferences and, if the employee ID is in employee_registry with auto_link, links the faculty profile and operator assignments → client immediately signs in with signInWithPassword(synthetic email, password) → AuthContext loads get_my_context → role-based dashboard. (Supabase's normal /signup endpoint rejects synthetic emails, which is why registration goes through the RPC.)

Workflow 2 — Status update and live sync:
  Official opens avatar menu → "Set availability" → picks status (+ optional note / expected return) → usePublishStatus calls RPC publish_faculty_status(faculty_id, status, note) → function decides role (self/operator/admin) or raises "not authorised" → updates the canonical faculty_current_status row (version+1, expires_at = 17:00 IST today on Mon–Sat before 5 PM, else now+120 min), writes history, and if newly Available inserts notifications for subscribers → success toast only after DB confirms → Postgres change goes to Realtime → every browser's shared channel receives it → applyStatusRow updates the React Query cache, ignoring older versions → directory cards, dashboards, faculty dialogs, avatar dots update instantly → subscribers' notification bells update (and browser notification if enabled).
  Expiry: client recomputes effective status on a timer; server sweep every 5 minutes and full reset at 17:00 IST Mon–Sat set rows back to Unconfirmed → broadcast the same way.

Workflow 3 — Operator:
  Admin assigns officials to an operator (Admin → Users → Manage, or via registry_operator_assignments for auto-linking) → operator's /operator page lists only those officials → same publish_faculty_status path with set_via='operator'.

Workflow 4 — Placement program lifecycle:
  Placement staff (permission from registry or admin) → /programs/new → insert placement_programs (owner trigger adds them to program_staff) → Roster tab → Import wizard: parse file in browser (ExcelJS/PapaParse) → detectColumns → user adjusts mapping → validateRows → preview counts (valid/invalid/duplicates/new vs update) → RPC import_program_roster (server re-validates, upserts in one transaction, logs roster_import_history) → New session → RPC create_placement_session (copies active roster into session_roster, all unmarked) → Session page: mark P/A per row or bulk → RPC mark_attendance (authorises via can_access_session, updates only changed rows, writes attendance_change_history, returns new counts) → optimistic UI + realtime to other coordinators → summaries via views → Analytics tab charts → exports built in the browser (CSV / XLSX with safeCell).

Workflow 5 — Ask Campus:
  User types question → ChatPanel POSTs /api/chat with Bearer access token → function creates a Supabase client AS THAT USER → check_rate_limit (20/min) → load role context → detectIntent → if deterministic intent, query faculty_directory etc. and return text (X-Ask-Mode: lookup) → otherwise, if AI Gateway available, streamText with a system prompt (date in IST, role, placement permission, rules) and role-appropriate tools; tool results come from RLS-protected queries; streamed back as plain text (X-Ask-Mode: generative); on any model error a friendly fallback message is streamed instead.

Workflow 6 — Admin:
  Admin console → admin_list_users / admin_set_role / admin_link_official / admin_reset_password RPCs, direct RLS-guarded edits to employee_registry, operator_assignments, placement_staff_permissions, faculty_profiles → audit_row_change triggers and explicit inserts fill audit_logs → Audit tab.

Workflow 7 — Faculty data import:
  scripts/import-faculty/import.mjs (run locally with an admin login) → fetch https://aec.edu.in/api/data/staff (434 records, 14 departments) and https://www.adityauniversity.in/about-us/leadership (28 records) → normalise names → merge only verified duplicates (M V Rajesh = aec:514, S Rama Sree = aec:212, M Sreenivasa Reddy = aec:1) → upsert departments, faculty_profiles, faculty_profile_sources → results: 455 real profiles, 28 senior officials.
  Six mandatory officials, each present exactly once and Unconfirmed: Dr. M Sreenivasa Reddy (Dy. Pro-Chancellor), Dr. M.B. Srinivas (Vice Chancellor), Dr. S Rama Sree (Pro Vice-Chancellor, Academics), Dr. A Ramesh (Pro Vice-Chancellor, Engg. & Sciences), Dr. G Suresh (Registrar), Dr. M V Rajesh (Associate Dean – School of Computing).
  Known source discrepancies (documented in docs/FACULTY_DATA.md): Rama Sree, Sreenivasa Reddy and M V Rajesh have different titles on the department vs leadership pages (leadership title shown as primary). Registrar G Suresh is kept separate from ECE "Dr. G. Suresh" because identity isn't confirmed from public data; several deans similarly not merged.

=====================================================================
8. SECURITY RULES (must be preserved)
=====================================================================
- Browser only ever gets the Supabase URL + publishable key. No service-role key, DB password or AI key anywhere in client code, repo, README or logs.
- RLS on every table; privileged writes only through audited security-definer functions; direct writes to faculty_current_status are denied.
- Students can never read placement programs, rosters, contacts or attendance. Non-placement officials can't either. Placement staff see only their own programs.
- Passwords: hashed in Postgres (bcrypt); never stored in localStorage/sessionStorage, profile tables, source, logs or GitHub. Demo passwords exist only in the gitignored local creds file. Never publish admin passwords in the README.
- Exports neutralise formula injection; contact details only on explicit opt-in.
- Ask Campus is read-only, rate-limited, runs as the user, sanitises untrusted text, never reveals hidden prompts or secrets.
- Do not add activation codes or approval queues (explicit product decision).
- Do not use real student personal data; use fictional data only.

=====================================================================
9. TEST STATUS (latest run, 6 Dec 2026)
=====================================================================
- npm run lint: 0 errors, 0 warnings. npm run typecheck: pass. npm run build: pass.
- npm test: 15/15 (roster header detection & validation incl. leading zeros/duplicates, formula-injection, CSV escaping, status expiry, 5 PM reset incl. Sunday skip, durations, search ranking/typos, percentages, password strength, intent detection, sanitising).
- npm run test:db: 23/23 against the live database (directory access, six mandatory officials exactly once, status authorisation for student/other official/unassigned operator, direct writes blocked, realtime cross-account delivery, second-account consistency, assigned operator works, placement data hidden from students and non-placement officials, placement staff see 3 programs, summary counts consistent, students can't mark attendance or call admin functions).
- Live production checks: site HTTP 200; /api/chat 401 without token; deterministic lookups correct; photos load; generative mode blocked by AI Gateway card requirement (fallback message shown).
- Bugs found and fixed by tests/screenshots: 5 PM reset was computed as 4:30 PM (Date.UTC truncated 11.5 hours); dashboard cards overflowed on 390 px phones; Ask Campus didn't detect OIDC on Vercel and returned empty replies on model errors.

=====================================================================
10. FUTURE WORK / UPGRADES (prioritised)
=====================================================================
High priority:
1. Enable generative Ask Campus: account owner adds a card in Vercel → AI Gateway (or sets AI_GATEWAY_API_KEY). Then test open-ended and placement-staff questions on production.
2. Run the Playwright e2e tests against the live URL and add them (plus an authenticated flow using a dedicated test account) to CI.
3. Password recovery: e.g. admin-issued one-time reset codes, or optional verified personal email per account.
4. Institutional SSO (Google Workspace / Microsoft Entra for university domain) to replace manual identity verification for real staff.
5. Generate Supabase TypeScript types (supabase gen types) and remove manual casts.

Medium priority:
6. Scheduled faculty re-sync (Vercel Schedule or pg_cron + edge function) with diff review for admins.
7. Faculty timetable / office hours integration so availability can be pre-filled.
8. QR-code or geofenced self check-in for placement attendance; student-facing view of their own attendance.
9. Push notifications (Web Push) for "notify when available" when the app is closed.
10. PNG/maskable PWA icons, offline read-only cache of the directory.
11. Dark mode; Telugu/Hindi localisation.
12. Analytics: per-student attendance history across programs, export to PDF, eligibility thresholds and alerts.

Low priority / polish:
13. Code-split the large Excel chunk further (ExcelJS ~930 KB, already lazy-loaded).
14. Admin bulk import for employee registry (CSV).
15. Monitoring: Vercel Custom Metrics / error tracking on /api/chat; database advisors review.

=====================================================================
11. HOW TO RUN / OPERATE
=====================================================================
- Local: npm install → copy .env.example to .env.local → fill VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY → npm run dev. (/api/chat only runs on Vercel or with `vercel dev`.)
- Fresh database: apply supabase/migrations in filename order, then supabase/seed/demo_seed.sql; register an account and grant it admin via SQL (user_roles) for the first admin; run npm run import:faculty; run node scripts/provision-demo/provision.mjs accounts then data.
- Deploy: push to main → Vercel auto-builds aditya-campus-presence-v2.
- Verify: npm run lint && npm run typecheck && npm test && npm run build; npm run test:db (needs local demo creds file).

=====================================================================
12. INSTRUCTIONS FOR YOU (THE NEXT AI)
=====================================================================
- Keep the existing architecture: canonical single status row, security-definer RPCs, RLS everywhere, single shared realtime channel, AI endpoint running as the user.
- Before changing the database, add a NEW migration file (timestamped after 20261206000600); never edit applied migrations.
- Never touch the old Vercel project `aditya-campus-presence` or the old Supabase project `iotbmrtniviopekpzjmg`.
- Never commit .env files, credentials, node_modules, or real student data. Never force-push.
- Keep the footer text exactly "Made by Mudassir Faaiz & Team" and the README ending line exactly the same.
- Don't invent test results, URLs or faculty statuses; report what you actually verified.
- Ask the project owner before anything that costs money (AI Gateway card, paid plans).
