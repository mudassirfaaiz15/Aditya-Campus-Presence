# Security model

- **Browser holds only public config**: `VITE_SUPABASE_URL` and the Supabase *publishable* key. No service-role key, database password or AI key is ever bundled (`VITE_` is used only for these two).
- **Row-level security on every table.** Students cannot read placement programs, rosters or contacts; placement staff see only programs they own or are staff on.
- **Canonical status writes go through `publish_faculty_status` / `clear_faculty_status`** (security definer). They authorise *self* (linked official), *operator* (explicit assignment) or *admin*; direct table writes are denied.
- **Registration** runs in `register_account` (rate-limited per IP, validates identifiers, bcrypt-hashes the password inside Postgres). Passwords are never stored in browser storage, profile tables or logs. Official/operator accounts link to faculty profiles only through the admin-maintained `employee_registry` or an audited admin action — there are no activation codes or approval screens.
- **Ask Campus** (`/api/chat`) runs server-side with the *user's* JWT, so every lookup is subject to the same RLS. It is read-only, rate-limited (20 req/min), strips untrusted text before sending it to the model, and the model key (`AI_GATEWAY_API_KEY` or Vercel OIDC) lives only in server env.
- **Exports** neutralise spreadsheet formula injection and exclude contact details unless explicitly requested by authorised staff.
- **Audit log** records role changes, links, assignments, password resets and admin edits.
- **Daily reset**: `pg_cron` clears statuses at 5:00 PM IST Mon–Sat and sweeps expired statuses every 5 minutes, server-side.

### Known limitations
- No email-based password recovery (accounts use roll numbers / employee IDs); admins reset passwords.
- Linking real staff requires institutional identity verification by an admin (SSO integration would be the production path).
