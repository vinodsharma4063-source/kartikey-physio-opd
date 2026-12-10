# Kartikey Physiotherapy & Rehabilitation Clinic

Next.js App Router + TypeScript + Tailwind CSS migration workspace.

## Current status
This branch starts the new application foundation alongside the preserved legacy React/Vite source. It is not yet a production application. Live patient data, Supabase schema/RLS, private storage, PDF workflows, WhatsApp, and deployment have not been connected or verified.

## Local setup
1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env.local`.
3. Add the clinic's Supabase project URL and publishable/anon key only after confirming the project's RLS policies.
4. Run `npm install`, then `npm run dev`.

## Verification
- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run build`
- `npm run test:e2e`

Do not deploy or import real patient data until schema migration, authorization policies, backups, and tests are reviewed.
