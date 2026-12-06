You are taking over an existing, working full-stack web project called **Campus Presence**. Read this whole brief before suggesting or changing anything. It explains what the project is, how it is built, how every module connects, what really works today, what is static or demo-only, what is blocked, and what should be done next. Every fact below describes the state on **6 December 2026** (latest commit `222f393` on `main`). Where something was not verified, this brief says so.

=====================================================================
0. QUICK FACTS
=====================================================================
- Name: Campus Presence — Real-Time Campus Presence Intelligence System.
- What it is: a final-year B.Tech (Information Technology) project at Aditya University, Surampalem, Andhra Pradesh, India. Credited team: "Mudassir Faaiz & Team".
- It is an academic project, NOT an official Aditya University service. Never claim the university adopted it.
- Live site: https://aditya-campus-presence-v2.vercel.app
- GitHub: https://github.com/mudassirfaaiz15/Aditya-Campus-Presence (branch `main`, 13 commits; every push to `main` auto-deploys to production on Vercel).
- Local folder (Windows): `E:\Aditya Campus -  Presence` (note: TWO spaces before "Presence").
- Vercel project: `aditya-campus-presence-v2` (team "mohammed-mudassir-faaizs-projects").
- Supabase project ref: `iziytpvthebolevlrkwo` (region ap-south-1, free tier), URL https://iziytpvthebolevlrkwo.supabase.co.
- DO NOT TOUCH (from an earlier attempt): Vercel project `aditya-campus-presence` and Supabase project `iotbmrtniviopekpzjmg`. Never deploy to, read from or modify them.
- Never force-push. Never commit `.env*`, `.demo-credentials.local.json`, `node_modules`, secrets or real student data.

=====================================================================
1. ABOUT THE PROJECT
=====================================================================
PROBLEM
- Students walk to a faculty member's cabin and find them absent, in a meeting or at lunch. There is no shared, trustworthy "who is available right now" view on campus.
- Placement / training coordinators track attendance for company training programmes (IBM, coding training, campus recruitment) in scattered Excel sheets.

SOLUTION — one web app (installable as a PWA) with five parts:

A) Live faculty presence ("Cabin Directory")
   - 460 faculty profiles: 455 real ones imported from the university's official public websites + 5 clearly labelled fictional demo profiles. 28 are senior officials (VC, Pro-VCs, Registrar, Deans…), 16 departments.
   - Each faculty member has exactly ONE canonical status row. Statuses and colours: Available (green #16A34A), Unavailable (red #DC2626), In a meeting (amber #D97706), At lunch (orange #EA580C), On leave (slate #64748B), Unconfirmed (grey #94A3B8).
   - Statuses always expire: by default at 5:00 PM IST Mon–Sat (a server job resets everyone to Unconfirmed). After 5 PM or on Sunday the default is 120 minutes. An official can instead choose a duration (30 min, 1 h, 2 h, today, this week = Saturday 5 PM, or a custom time up to 14 days). Nothing stale is ever shown as current.
   - Officials can add a short status message ("Back at 3", "In room 204") that everyone sees.
   - Changes reach every signed-in user instantly over Supabase Realtime.
   - Students (and everyone) can search (typo-tolerant, initials, aliases like "VC", "HOD"), filter by department/status, bookmark faculty, ask to be notified when someone becomes Available, and see recently viewed profiles.

B) Microsoft Teams-style presence menu + official calendar (officials only)
   - Avatar menu: pick a status, "Duration…", "Reset status", "Set status message", "My calendar", "My Profile", "Settings", "Sign out".
   - Calendar page with Day / Work week / Week / Month views, mini month, "Next 14 days" list and a current-time line. Officials add meetings, classes, events, deadlines, leave and personal items. Each event is Private (only the owner) or Public (shown on the faculty profile and in the faculty dialog as "Upcoming").
   - An event can set the official's live status while it runs (e.g. "In a meeting"); a one-minute server job applies it at the start and restores the previous status and message at the end (only if nobody changed the status in between).

C) Identity, self-service linking and operators (no administrator approval)
   - Sign-up categories: Student (university roll number + password), Operator (employee ID + password), Official (employee ID + password). Admin is an internal role, not a sign-up option.
   - No activation codes, no approval queues. Sessions persist across browser restarts.
   - Officials: right after they register or sign in, if their account is not linked they are sent to "Find yourself in the Cabin Directory" (/claim-profile). They search their name, pick their profile, confirm "Is this you?" and the profile (photo, designation, cabin) becomes theirs, tied to the employee ID they registered with. First claim wins; a profile already linked to someone else is shown as "Already linked" and cannot be taken (an admin must fix a wrong claim). They can later "Change linked profile" or "Unlink". (Automatic linking through an admin-maintained employee registry also still works.)
   - Operators (faculty assistants): choose the officials they assist from the directory on "My Assigned Officials" (/operator) — max 25 — and can immediately update those officials' status. Officials see "Operators who can update my status" on My Profile and can remove any operator.
   - Every user can permanently delete their own account from My Profile after an "Are you sure you want to delete your account?" pop-up. Personal data is removed, a linked directory profile is released (the public profile stays), the last remaining administrator cannot delete themselves.
   - Every claim, unlink, operator change and deletion is written to the audit log.

D) Placement programmes & attendance (every official + any staff the admin grants)
   - Any official can open Placement Programs and Reports. Each official only sees programmes they own or were added to as staff; students never see placement data.
   - Create a programme (title, company, dates, departments, venue, coordinator); archive/restore.
   - Import the eligible-student roster from Excel (.xlsx) or CSV: automatic header detection ("Roll No", "Hall Ticket No", "Name of the Student", "Branch", "Proctor Mobile"…), manual column mapping, validation, duplicate detection, preview, then one transactional import (adds new, updates existing, never deletes). Leading zeros in roll numbers are kept.
   - Sessions (e.g. Morning/Evening) snapshot the active roster at creation; everyone starts "Unmarked".
   - Mark attendance per student (P/A) or in bulk with confirmation; every change is logged; several coordinators marking the same session see each other's marks live.
   - Absent-student panel with student and proctor phone/email, tap-to-call and copy (authorised staff only).
   - Analytics: distribution donut, attendance trend line, department-wise stacked bars, morning-vs-evening comparison, dashboard overview cards.
   - Exports: CSV/Excel per session, absent-only list, print view, cross-programme reports. Contact details only with an explicit tick-box. All cells protected against spreadsheet formula injection.

E) Ask Campus (assistant)
   - Floating chat widget + full page. Layer 1: deterministic answers straight from the live database ("Is Dr. X available?", "Who is the Registrar?", "Which IT faculty are available?", "Where is X's cabin?", help questions). Layer 2: a tool-calling LLM via the Vercel AI Gateway for everything else (tools: searchFaculty, departmentAvailability, seniorOfficials; placement staff also get attendanceSummary, departmentAttendance, absentStudents).
   - Runs on the server AS THE SIGNED-IN USER (their JWT), so database row-level security applies; read-only, rate-limited 20 requests/min/user, untrusted text sanitised before the model.

=====================================================================
2. WHAT WORKS vs WHAT IS STATIC / DEMO / BLOCKED / NOT DONE
=====================================================================
FULLY WORKING (verified by automated tests against the live database and/or in a real browser):
- Registration and sign-in for all three categories; persistent sessions; password change in Settings; admin password reset.
- Post-login onboarding: unlinked official → /claim-profile; operator with no officials → /operator.
- Self-service profile claim / change / unlink; operator add/remove officials; official removes operators; audit entries.
- Directory (460 profiles) with search, filters, seniority sort, profile pages, photos optimised through Vercel's image service.
- Status publishing by self / operator / admin with database-enforced authorisation (students, other officials, unassigned operators are refused; direct table writes are blocked).
- Realtime cross-account sync (an official's change reaches a student's open session).
- Presence menu: durations (incl. custom, rejected if in the past or > 14 days), status message (students cannot set one), reset.
- 5 PM IST daily reset and the 1-minute presence tick (expiry + calendar statuses) — both pg_cron jobs exist and run in production.
- Calendar: create/edit/delete events, private/public visibility, auto-status applied at start and restored at end (proven end-to-end through the real cron tick).
- Bookmarks, recently viewed, "notify when available" (in-app notification + optional browser notification).
- Placement: programmes CRUD, archive, Excel/CSV import wizard, sessions, individual/bulk/realtime attendance, absent panel, charts, exports, reports; every official can create their own programme and sees only their own.
- Delete my account (browser-tested: pop-up, cancel, delete, sign-in afterwards refused).
- Admin console: users & roles, placement permission toggle, link official ↔ profile, operator assignments, password reset, employee registry, faculty profile edits, audit log.
- Ask Campus deterministic lookups in production (re-checked 6 Dec 2026: "Who is the registrar?" → Dr. G Suresh, Unconfirmed). Calls without a token get 401.
- Landing, sign-in/registration, help centre, PWA manifest + service worker (app shell only, never caches /api).
- Liquid-glass UI and animations (see section 3.4) — checked visually in Microsoft Edge at 1440×900.
- Quality gates: lint 0 errors, typecheck pass, 15/15 unit tests, production build, 61/61 live database tests.

BLOCKED / PARTIAL:
- Ask Campus GENERATIVE answers: code is complete, but the Vercel AI Gateway refuses with `customer_verification_required` — the Vercel account owner must add a credit card to unlock the free AI credit (or set AI_GATEWAY_API_KEY). Until then open-ended questions get a polite fallback message ("I couldn't reach the AI service just now…"). Re-checked on 6 Dec 2026: still blocked. Minor bug: the fallback reply still carries response header `X-Ask-Mode: generative` because headers are sent before the stream fails.
- Playwright end-to-end tests (tests/e2e/public.spec.ts: 3 public smoke tests) exist but are not run in CI and were not run recently.
- Deleting a placement programme: allowed for its owner; verified only for an empty programme. A programme with recorded attendance may be refused by a foreign key (session_roster → roster entry is RESTRICT) — Archive is the intended path for real programmes.
- Mobile layouts were verified at 390 px earlier; the newest glass/animation pass was only checked on desktop.

STATIC / ILLUSTRATIVE / DEMO CONTENT:
- Help Center is static text and is OUT OF DATE: it still says operators use officials "assigned to them" and does not mention profile claiming, the calendar, the presence menu or account deletion.
- README screenshots (docs/screenshots/01…12.png) were captured before the latest glass/animation pass.
- All student data is fictional (roll numbers like 99DEMO1001, names with "(Demo)"). Three demo programmes: IBM Placement Preparation (60 students), Advanced Coding Training (45), Campus Recruitment Training (50), each with sessions and sample attendance, owned by demo placement account Dr. Meera Iyer.
- 5 fictional demo faculty (Dr. Ananya Rao, Dr. Kiran Varma, Dr. Meera Iyer, Dr. Farhan Ali, Dr. Lakshmi Devi — designations end with "(Demo)"), 8 demo calendar events titled "(Demo)".
- Demo accounts (10 in total right now: 5 official, 1 operator, 4 student): DEMO-STU-001/002, DEMO-OFF-01 (linked to Ananya Rao), DEMO-OFF-02 (linked to Kiran Varma), DEMO-PLC-01 (Meera Iyer, placement), DEMO-OPR-01 (operator for Ananya), DEMO-ADM-01 (admin). Their passwords are random and live ONLY in the gitignored local file `.demo-credentials.local.json` — never in the repo, README or chat.
- Real faculty statuses all start Unconfirmed; the system never invents a status for a real person.

NOT IMPLEMENTED (known gaps):
- No self-service "forgot password" (accounts are ID-based; an admin resets passwords).
- No institutional SSO / verified identity: anyone who registers as an Official can claim an unclaimed profile (first claim wins; audit log + admin unlink are the safeguard). Fine for an academic demo, not for production.
- No dark mode, no localisation (Telugu/Hindi).
- No generated Supabase TypeScript types (hand-written interfaces and casts).
- PWA icon is SVG only (no PNG/maskable set); no offline data cache.
- No scheduled faculty re-sync (import script is run manually).
- No CI for database or e2e tests (they need credentials / a live URL).
- No Web Push (notifications only while the app is open).

=====================================================================
3. TECH STACK (everything)
=====================================================================
3.1 Frontend (single-page app in /src)
- React 19.3 + TypeScript ~5.9 (strict), Vite 8 (Rolldown). Path alias "@/" → src/.
- Routing: react-router 8 — lazy-loaded pages; guards RequireAuth, RequireRole, GuestOnly.
- Styling: Tailwind CSS 4 (@tailwindcss/vite) with design tokens in src/styles/index.css (@theme).
- UI: Radix UI (Dialog, DropdownMenu, Popover, Tabs), lucide-react icons, sonner toasts, Motion 15 (animations; MotionConfig reducedMotion="user").
- Data: @tanstack/react-query 5 (cache, optimistic updates), @supabase/supabase-js 2 (auth, PostgREST, RPC, Realtime).
- Forms/validation: react-hook-form + zod 4.
- Charts: Recharts 3. Spreadsheets: ExcelJS (xlsx read/write) and PapaParse (CSV), both lazy-loaded.
- PWA: public/manifest.webmanifest, public/sw.js (registered in production only).

3.2 Backend
- Supabase Postgres: Row-Level Security on every table; SECURITY DEFINER functions (with `set search_path = ''`) for all privileged writes; Supabase Auth (email/password using synthetic emails `<id>@students.campus-presence.app` / `<id>@staff.campus-presence.app`); Supabase Realtime (publication: faculty_current_status, notifications, session_roster); pg_cron; pgcrypto (bcrypt); pg_trgm (search).
- Vercel Functions (Node.js, Fluid Compute) — only /api/chat.
- AI: Vercel AI SDK 7 (`ai`, `@ai-sdk/gateway`) — streamText with tools, step limit, timeout; Vercel AI Gateway (OIDC on Vercel or AI_GATEWAY_API_KEY). Model from env AI_MODEL (default `openai/gpt-5-mini`).

3.3 Hosting, tooling, testing
- Vercel: framework vite, build `npm run build`, output `dist`. vercel.json: SPA rewrite (excludes /api, /_vercel, /assets, /images…), image optimisation for aec.edu.in and www.adityauniversity.in, security headers (nosniff, DENY framing, referrer policy, permissions policy), long cache for /assets and 7-day cache for /images, logo, favicon.
- GitHub Actions CI (.github/workflows/ci.yml): Node 24, npm ci → lint → typecheck → unit tests → build (placeholder VITE vars).
- Tests: Vitest + jsdom + Testing Library (unit), Node script for live DB tests, Playwright (e2e, Microsoft Edge channel locally), Playwright screenshot script.
- ESLint 10 (typescript-eslint, react-hooks). Local dev: Windows, Node 26, npm 11.

3.4 Design system (keep consistent)
- Fonts: Plus Jakarta Sans (UI) and Fraunces (display headings), loaded in index.html.
- Colours: brand #12579E, brand-deep #0A3A6E, navy #0B2343, orange #EE6A43, coral #FF7148, teal #14857F, gold #BE9337, gold-soft #F6EFE0, sky #ECF3FA, canvas #F7F6F2, line #E6E3DC, ink #13213A.
- Logo: location pin + graduation cap (public/logo.svg, favicon.svg, inline BrandMark component). Hero photo: public/images/campus-gate.webp.
- Liquid glass (CSS classes in index.css): .glass, .glass-clear, .glass-navy, .glass-panel, .glass-card — frosted fill with backdrop blur/saturation, a specular gradient rim (::before mask) and a highlight that follows the cursor (CSS vars --mx/--my registered with @property, driven by src/lib/liquidPointer.ts). .glass-sheen = light band sweeping across on hover. Primary buttons, menus, dialogs, Ask Campus panel, dashboard search and the public header use glass.
- Public header: white bar at the top; after scrolling it becomes a floating glass pill (src/lib/useScrolled.ts). App header frosts on scroll.
- Animations: Ken Burns drift on campus photos, floating light orbs, staggered blur-in hero text, scroll cue, sliding sidebar highlight and sign-in category highlight (Motion layoutId), count-up stat cards, spring dialogs, hover lifts, pulsing "Live" dot. All disabled by prefers-reduced-motion.
- Footer on EVERY page must read exactly "Made by Mudassir Faaiz & Team"; README must end with exactly that line.

3.5 Environment variables
- Browser (public, safe): VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY (set in Vercel).
- Server only: AI_MODEL, AI_GATEWAY_API_KEY (optional on Vercel thanks to OIDC).
- Local scripts only, never deployed: CP_ADMIN_IDENTIFIER, CP_ADMIN_PASSWORD.
- Never prefix secrets with VITE_. Never put a service-role key, DB password or AI key in the browser, repo, README or logs.

=====================================================================
4. REPOSITORY LAYOUT
=====================================================================
api/chat.ts                Ask Campus endpoint (POST, Bearer JWT, rate limit, deterministic lookup, then generative with tools, streamed text, fallback).
api/_lib/intent.ts         Intent regexes, department aliases, name cleaning, sanitizeForModel.
src/main.tsx               QueryClient, MotionConfig, AuthProvider, glass-styled Toaster, starts liquid pointer, registers service worker.
src/App.tsx                All routes and guards (section 5).
src/contexts/AuthContext.tsx  Session, ID → synthetic email sign-in, get_my_context (roles, linked faculty, assigned faculty, can_manage_placements, registry_status), role flags.
src/lib/                   supabase.ts (client, storageKey 'campus-presence-auth', errorMessage) · status.ts (status meta, effective status) · time.ts (IST helpers, 5 PM reset, DURATION_PRESETS, statusUntil) · calendar.ts (date math, overlap layout, month grid) · roster.ts (Excel/CSV parsing, validation, safeCell, exports) · utils.ts (cn, initials, optimizedPhoto, search scoring) · useScrolled.ts · liquidPointer.ts
src/features/faculty/api.ts   useDirectory, shared realtime channel 'faculty-status' (version check), usePublishStatus (with until), useSetStatusNote, bookmarks, subscriptions, recently viewed.
src/features/calendar/api.ts  useMyEvents, usePublicEvents, useSaveEvent, useDeleteEvent, CATEGORY_META.
src/features/identity/api.ts  useClaimedIds, useClaimProfile, useReleaseProfile, useOperatorAssignment, useMyOperators, useRemoveOperator.
src/components/ui/index.tsx   Button (glass primary), StatusBadge/Dot, AttendanceBadge, Card, StatCard + CountUp, EmptyState, ErrorState, Spinner, PageHeader, Modal (glass, spring), ConfirmDialog, Field.
src/components/layout/        Layout.tsx (PublicLayout with scroll-glass header, AppLayout, role-based sidebar, LiveIndicator, NotificationBell, Teams-style AvatarMenu, mobile drawer, Footer) · BrandMark.tsx
src/components/faculty/FacultyParts.tsx  Avatar, FacultyCard, StatusPickerPanel ("Keep for" duration), FacultyDialog (with upcoming public events).
src/components/presence/PresenceDialogs.tsx  DurationDialog, StatusMessageDialog.
src/components/calendar/PublicEventList.tsx  useNow, TodayAgenda, PublicEventList.
src/components/identity/ProfileSearch.tsx    Directory search picker used for claiming and operator assignment.
src/components/ai/AskCampus.tsx              Chat panel + floating widget.
src/components/charts/AttendanceCharts.tsx   Donut, trend, department bars, morning/evening, overview.
src/pages/public/          Landing, Auth (login/register, onboarding redirect), Help.
src/pages/                 Dashboard · Directory (+FacultyPage) · Availability (status card, update page, history, OperatorPage + OperatorPicker) · Calendar · ClaimProfile (+ClaimProfilePanel) · Personal (Bookmarks, Notifications, AskCampusPage, ProfilePage with LinkedProfileCard + DeleteAccountCard, SettingsPage)
src/pages/placement/       Placement.tsx (ProgramsList, ProgramForm, ProgramDetail tabs, import wizard, sessions, Reports) · Attendance.tsx (session marking).
src/pages/admin/Admin.tsx  Users & roles, employee registry, faculty data, audit log.
supabase/migrations/ (apply in filename order):
  20261206000100_core_schema.sql                tables, enums, indexes, triggers
  20261206000200_identity_and_rls.sql           identity helpers, roles, new-user trigger, registry linking, RLS policies
  20261206000300_functions_realtime_cron.sql    status functions, expiry, views, roster import, sessions, attendance, admin functions, audit triggers, realtime, cron
  20261206000400_registration.sql               register_account, admin_reset_password, admin_link_official
  20261206000500_programs_creator_read.sql      creator can read a new programme immediately
  20261206000600_rate_limit_fix.sql             check_rate_limit fix
  20261206000700_calendar_and_presence.sql      durations (p_until), status note, official_events + guard trigger + view, apply_calendar_statuses, presence_tick (1-minute cron)
  20261206000800_self_service_linking.sql       claim/release profile, operator add/remove, get_my_operators, official_remove_operator, get_my_context update
  20261206000900_delete_my_account.sql          delete_my_account (audited, last-admin guard)
  20261206001000_officials_run_placements.sql   every official can manage placements; owner can delete programme
supabase/seed/demo_seed.sql  schools, departments, demo faculty, demo registry entries.
scripts/  import-faculty/import.mjs · provision-demo/provision.mjs (accounts | data) · provision-demo/calendar.mjs (8 demo events) · verify-database/run.mjs (61 live checks) · screenshots/capture.mjs · lib/env.mjs
tests/    unit/roster.test.ts, unit/logic.test.ts, e2e/public.spec.ts, setup.ts
docs/     AI_HANDOFF_PROMPT.md (this file), FACULTY_DATA.md, SECURITY.md, TESTING.md, screenshots/ (12 PNGs)
npm scripts: dev, build, preview, typecheck, lint, test, test:watch, test:db, test:e2e, import:faculty.

=====================================================================
5. ROUTES AND WHO CAN SEE THEM
=====================================================================
Public: / · /login · /register · /help
Any signed-in user: /dashboard · /directory · /directory/:facultyId · /bookmarks · /notifications · /ask-campus · /profile · /settings · /claim-profile (useful only to officials)
Officials (+ admins for availability): /availability · /availability/history · /calendar
Operators: /operator
Placement (every official, admins, and staff with an admin-granted permission): /programs · /programs/new · /programs/:id · /programs/:id/edit · /programs/:id/:tab (overview|roster|sessions|analytics) · /programs/:id/sessions/:sessionId · /reports
Admins: /admin/users · /admin/registry · /admin/faculty · /admin/audit
The dashboard adapts by role: photo banner with greeting + glass search; officials get their status card, presence summary and today's schedule (or a "Find my profile" card if unlinked); operators get their officials; placement users get the placement overview; everyone gets stat cards, Available now, Senior officials.

=====================================================================
6. DATABASE MODEL
=====================================================================
Tables (30): schools, departments, faculty_profiles, faculty_profile_sources, profiles, user_roles, employee_registry, registry_operator_assignments, employee_profile_links (method registry|admin|self), operator_assignments, placement_staff_permissions, faculty_current_status, faculty_status_history, faculty_bookmarks, availability_subscriptions, recently_viewed_faculty, notifications, user_preferences, official_events, placement_programs, program_staff, program_roster_entries, roster_import_history, placement_sessions, session_roster, attendance_change_history, audit_logs, application_settings, api_rate_limits, anon_rate_limits.
Views (security_invoker): faculty_directory, faculty_public_events, program_overview, session_attendance_summary, session_department_summary.
Key functions: register_account, get_my_context, publish_faculty_status(faculty, status, note, expected_return, until), set_faculty_status_note, clear_faculty_status, faculty_update_role / can_update_faculty, effective_status, next_status_expiry, reset_expired_faculty_statuses, presence_tick, apply_calendar_statuses, claim_faculty_profile, release_my_faculty_profile, claimed_faculty_ids, operator_add_official, operator_remove_official, get_my_operators, official_remove_operator, delete_my_account, can_manage_placements, can_access_program, can_access_session, is_program_owner, import_program_roster, create_placement_session, mark_attendance, get_faculty_status_history, get_my_status_updates, record_faculty_view, admin_list_users, admin_set_role, admin_reset_password, admin_link_official, link_account_from_registry, check_rate_limit, check_anon_rate_limit, handle_new_auth_user (trigger), audit_row_change (trigger), official_events_guard (trigger), add_program_owner (trigger).
Cron jobs: `campus-presence-daily-reset` at `30 11 * * 1-6` (11:30 UTC = 5:00 PM IST, Mon–Sat) → reset_expired_faculty_statuses(); `campus-presence-tick` every minute → presence_tick() (expiry + calendar statuses).
Live counts (6 Dec 2026): 460 active faculty (5 demo), 28 senior officials, 16 departments, 10 accounts, 3 programmes, 8 calendar events, 3 profile links, 2 operator assignments.

=====================================================================
7. HOW THE MODULES CONNECT — ARCHITECTURE AND WORKFLOWS
=====================================================================
Architecture
  Browser (React SPA served from the Vercel CDN)
    ├─ Supabase Auth — sign-in; session tokens in localStorage under 'campus-presence-auth' (never raw passwords)
    ├─ Supabase PostgREST — reads of tables/views and RPC calls with the user's JWT → RLS + security-definer functions
    ├─ Supabase Realtime websocket — shared 'faculty-status' channel, notifications, per-session session_roster channels
    └─ /api/chat (Vercel Function) with Bearer JWT → Supabase as that user → Vercel AI Gateway → LLM
  pg_cron inside Postgres → reset / tick jobs → row changes → Realtime → every open browser

W1 Registration & onboarding
  Pick Student/Operator/Official → ID, name, password → RPC register_account (anon, IP rate-limited; validates; creates auth user with bcrypt password and synthetic email) → trigger handle_new_auth_user creates profile, role, preferences and (if the employee ID is in employee_registry with auto-link) links the profile/operator assignments → client signs in → get_my_context → Official without a link → /claim-profile; Operator with no officials → /operator; everyone else → /dashboard.

W2 Claiming a profile (official)
  /claim-profile → ProfileSearch over faculty_directory (claimed_faculty_ids marks taken profiles) → "Is this you?" modal → RPC claim_faculty_profile (only official accounts; 5/hour; refuses if linked to someone else; replaces own previous link; method 'self'; audit 'identity.self_claimed') → refreshContext → toast "Welcome, <name>" → /availability. My Profile shows the linked directory card (photo, designation, Employee ID, cabin, qualifications), operators list, Change / Unlink (release_my_faculty_profile).

W3 Operators
  /operator → "Add official" → ProfileSearch → RPC operator_add_official (operator role, max 25, audited) → official appears with full status controls → publish_faculty_status with set_via 'operator'. Official removes an operator via official_remove_operator.

W4 Status update and live sync
  Avatar menu / Update Availability / operator card → usePublishStatus → RPC publish_faculty_status (role check self/operator/admin, else "not authorised"; validates until (1 min – 14 days); updates the single faculty_current_status row with version+1 and expires_at; writes history; notifies subscribers if it became Available) → success toast only after the DB confirms → Realtime → every browser's shared channel applies the row to the React Query cache (older versions ignored) → cards, dashboards, dialogs, avatar dots update. Status message via set_faculty_status_note. Expiry: presence_tick every minute + 5 PM reset; the client also recomputes effective status on a timer.

W5 Calendar
  /calendar → EventDialog → insert into official_events (guard trigger forces owner_id and faculty_id from the caller's link, protects bookkeeping columns) → Private/Public; public ones are read through faculty_public_events by everyone → presence_tick → apply_calendar_statuses sets auto_status at start, restores the captured previous status/message at end if the status version is unchanged → Realtime as in W4.

W6 Placement programme lifecycle
  Official → /programs/new → insert placement_programs (trigger add_program_owner adds them to program_staff) → Roster tab → Import wizard: parse in browser (ExcelJS/PapaParse) → detect columns → mapping → validate → preview → RPC import_program_roster (server re-validates, upserts in one transaction, logs history) → New session → RPC create_placement_session (snapshots roster, all unmarked) → session page → RPC mark_attendance (authorises via can_access_session, logs changes, returns counts) → optimistic UI + Realtime for co-coordinators → summary views → Analytics charts → exports built in the browser with safeCell.

W7 Ask Campus
  Question → POST /api/chat with Bearer token → Supabase client as that user → check_rate_limit (20/min) → role context → detectIntent → deterministic answer (X-Ask-Mode: lookup) OR streamText with system prompt (IST date, role, rules) and role-appropriate tools whose results come from RLS-protected queries (X-Ask-Mode: generative) → on model failure a fallback message is streamed.

W8 Delete account
  My Profile → Delete account → "Are you sure?" modal → RPC delete_my_account (rate-limited; refuses the last admin; writes an anonymous audit entry; removes audited link/assignment/permission rows first, then the auth user; everything else cascades or is set null) → client signs out locally, clears cache, goes home with a toast.

W9 Admin
  Admin console → admin_list_users / admin_set_role / admin_link_official / admin_reset_password RPCs + RLS-guarded edits of employee_registry, operator_assignments, placement_staff_permissions, faculty_profiles → audit triggers → Audit tab.

W10 Faculty data import
  scripts/import-faculty/import.mjs (local, admin login) → fetch https://aec.edu.in/api/data/staff (434 records, 14 departments) and https://www.adityauniversity.in/about-us/leadership (28) → normalise → merge only verified duplicates (M V Rajesh = aec:514, S Rama Sree = aec:212, M Sreenivasa Reddy = aec:1) → upsert departments, faculty_profiles, faculty_profile_sources. Six mandatory officials must each appear exactly once and start Unconfirmed: Dr. M Sreenivasa Reddy (Dy. Pro-Chancellor), Dr. M.B. Srinivas (Vice Chancellor), Dr. S Rama Sree (Pro Vice-Chancellor, Academics), Dr. A Ramesh (Pro Vice-Chancellor, Engg. & Sciences), Dr. G Suresh (Registrar), Dr. M V Rajesh (Associate Dean – School of Computing). Source discrepancies are documented in docs/FACULTY_DATA.md.

=====================================================================
8. SECURITY RULES (must be preserved)
=====================================================================
- Browser gets only the Supabase URL + publishable key. No service-role key, DB password or AI key in client code, repo, README or logs.
- RLS on every table; privileged writes only through audited security-definer functions; direct writes to faculty_current_status are denied.
- Students never read placement programmes, rosters, contacts or attendance; an official sees only programmes they own or staff.
- Passwords are bcrypt-hashed in Postgres; never stored in browser storage, profile tables, source, logs or GitHub. Demo passwords only in the gitignored local file. Never publish admin passwords.
- Exports neutralise formula injection; contacts only on explicit opt-in.
- Ask Campus: read-only, rate-limited, runs as the user, sanitises untrusted text, never reveals prompts or secrets.
- Product decisions: no activation codes, no approval queues, self-service linking for officials and operators.
- Use fictional student data only. Do not claim official university adoption.

=====================================================================
9. TEST STATUS (latest runs, 6 Dec 2026)
=====================================================================
- npm run lint: 0 errors. npm run typecheck: pass. npm run build: pass (one harmless Rolldown notice about sonner being both statically and dynamically imported).
- npm test: 15/15 (roster header detection/validation incl. leading zeros and duplicates, formula injection, CSV escaping, status expiry, 5 PM reset incl. Sunday, durations, search ranking/typos, percentages, password strength, intent detection, sanitising).
- npm run test:db: 61/61 against the live database — directory access; six mandatory officials exactly once; status authorisation; direct writes blocked; realtime cross-account delivery; operator access; placement privacy (students, other officials); official creates/sees-only-own/deletes a programme; summary counts; students cannot mark attendance or call admin functions; durations and status messages; calendar ownership, privacy and guard; calendar auto-status applied and restored through the real cron tick; self-claim, refusal of taken profiles, release; operator add/remove; official removes operator; throwaway account deletes itself, cannot sign in again, its profile is released.
- Live checks: site 200; /api/chat 401 without token; deterministic lookups correct; generative mode still blocked by the AI Gateway card requirement.
- Browser checks (Edge, local production build): claim-profile flow, operator add flow, delete-account flow, glass header on scroll, menus, dialogs, Ask Campus panel; no console errors.

=====================================================================
10. FUTURE WORK (prioritised)
=====================================================================
High
1. Unblock generative Ask Campus (owner adds a card in Vercel → AI Gateway, or sets AI_GATEWAY_API_KEY) and fix the X-Ask-Mode header for fallback replies.
2. Update the Help Center for profile claiming, operators choosing officials, the presence menu, calendar, placement for all officials and account deletion.
3. Recapture README screenshots with the new glass UI (npm run build, vite preview on :4173, node scripts/screenshots/capture.mjs).
4. Identity hardening for real use: institutional SSO (Google Workspace / Microsoft Entra) or registry verification before a claim; an admin "unlink / reassign" shortcut for disputed claims.
5. Password recovery (admin-issued one-time codes or a verified personal email).
6. Run the Playwright e2e tests and add an authenticated flow + database tests to CI with a dedicated test account.
Medium
7. Generate Supabase TypeScript types and remove manual casts.
8. Re-verify mobile (390 px) after the glass/animation pass; add a low-power fallback if blur is slow on older phones.
9. Placement: safe "delete programme with data" (or keep archive-only), add staff to a programme from the UI, per-student attendance history, PDF export, eligibility thresholds.
10. Web Push for "notify when available"; scheduled faculty re-sync with admin diff review; office hours / timetable import into the calendar; recurring calendar events.
11. PNG/maskable PWA icons, offline read-only directory cache, dark mode, Telugu/Hindi.
Low
12. Split the large ExcelJS chunk further; tidy the sonner import warning; error tracking/metrics on /api/chat; Supabase advisor review.

=====================================================================
11. HOW TO RUN / OPERATE
=====================================================================
- Local: npm install → copy .env.example to .env.local → set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY → npm run dev (/api/chat only runs on Vercel or with `vercel dev`).
- Fresh database: apply supabase/migrations in filename order → supabase/seed/demo_seed.sql → register an account and grant admin via SQL (user_roles) → npm run import:faculty → node scripts/provision-demo/provision.mjs accounts, then data → node scripts/provision-demo/calendar.mjs.
- Deploy: push to main → Vercel builds aditya-campus-presence-v2.
- Verify: npm run lint && npm run typecheck && npm test && npm run build; npm run test:db (needs the local demo creds file). The DB tests restore demo state themselves (they create and delete their own throwaway account and programme).

=====================================================================
12. INSTRUCTIONS FOR YOU (THE NEXT AI)
=====================================================================
- Keep the architecture: one canonical status row per faculty, security-definer RPCs, RLS everywhere, one shared realtime channel, AI endpoint running as the user, self-service identity without approval queues.
- Database changes go in a NEW migration file timestamped after 20261206001000; never edit applied migrations. Run `npm run test:db` after any database change.
- Keep the design system (section 3.4), the exact footer line and README ending.
- Never touch the old Vercel project `aditya-campus-presence` or the old Supabase project `iotbmrtniviopekpzjmg`.
- Never commit secrets, .env files, credentials, node_modules or real student data. Never force-push.
- Don't invent test results, URLs or faculty statuses; report only what you actually verified.
- Ask the owner before anything that costs money (AI Gateway card, paid plans, domains).

Made by Mudassir Faaiz & Team
