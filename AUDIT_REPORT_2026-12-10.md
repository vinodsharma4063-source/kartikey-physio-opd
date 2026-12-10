# Production Migration Audit — 2026-12-10

## Scope and safety
Reviewed the current React + Vite application files on `laptop-sync-2026-11-16`: `package.json`, `src/main.jsx`, `src/supabase.js`, and `src/style.css`, plus the development checkpoint. This is a source review only; no live Supabase data, RLS policies, storage buckets, Vercel deployment, or production environment was changed or verified.

A separate branch, `production-nextjs-migration`, was created from the checkpoint branch. The existing `main` and working branches are preserved.

## Confirmed findings
1. The current app is React + Vite, not the requested Next.js App Router / TypeScript architecture.
2. Patient codes are generated in the browser by reading existing rows and selecting max + 1. This is race-prone when two staff members register patients concurrently; it does not implement the requested PostgreSQL advisory-lock RPC.
3. Visit numbering is read, inserted, then renumbered through multiple client-side requests. This is not atomic; concurrent entries or a failure midway can leave duplicate/gapped numbering.
4. `sortAndNumberVisits` sorts same-day rows by their existing session number, not by a stable creation timestamp/time field. It cannot guarantee the requested chronological ordering for multiple entries on one date.
5. Payments are summed directly against all session fees. There is no payment-allocation ledger in the reviewed client code, so the requested allocation-date vs payment-date accounting and safe partial-payment allocation are not implemented here.
6. The bill implementation is browser-generated printable HTML, not `@react-pdf/renderer`. The reviewed code filters payment rows by payment date, but does not implement allocation-aware period accounting.
7. The session UI includes a `Sunday` attendance option, while the stated target statuses are Present, Absent, Holiday. This needs a deliberate data migration/compatibility decision, not silent deletion.
8. `src/supabase.js` contains a Supabase URL and publishable/anon-style key in client code. A publishable key is intended for client use only when RLS is correctly configured; live RLS policies were not inspected. No service-role secret was found in the reviewed file.
9. The reviewed package manifest has only Vite build/dev scripts and no TypeScript, Next.js, PDF, Excel, Vitest, or Playwright dependencies/scripts.
10. The reviewed app does not contain the requested exercise portal, OTP/session-token security, media library, home visits, appointments, staff roles, WhatsApp Cloud API, backup/restore workflow, or comprehensive audit trail.

## Next implementation gates
- Inspect and export the actual Supabase schema, constraints, triggers, RLS policies, storage buckets, and auth configuration before migration.
- Define a safe data-preserving migration plan. Never drop or overwrite patient records.
- Implement database-first invariants: concurrency-safe patient code generation; atomic chronological Present-only session numbering with audit history; transaction-safe payment allocations/refunds.
- Build the Next.js App Router application in isolated modules and add SQL migrations, server-side authorization, private storage policies, tests, and deployment configuration.
- Verify typecheck, unit/integration tests, Playwright E2E, production build, and deployed smoke tests before calling the app production-ready.

## Not yet verified
- Live Supabase schema/RLS/storage configuration and existing patient data.
- Vercel project, environment variables, domain, and current deployment status.
- Actual production build/test results for this branch.
- WhatsApp Business Cloud API credentials/templates/webhook verification.
