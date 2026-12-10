# Kartikey Clinic App — Development Checkpoint

Checkpoint updated: 2026-12-10 (continued work session).

## Source of truth
- Repository: https://github.com/vinodsharma4063-source/kartikey-physio-opd
- Active development branch: `production-nextjs-migration`
- Checkpoint parent commit: `8aa1741f78e7a7f80cfc06d917739abc7a734e37`
- Legacy React/Vite app and `main` branch are preserved; do not overwrite them.
- New app stack: Next.js App Router, TypeScript, Tailwind CSS, Supabase SSR/Auth/Postgres/Storage, React PDF, ExcelJS, Vitest and Playwright.

## Clinic identity
- Kartikey Physiotherapy & Rehabilitation Clinic
- कार्तिकेय फिजियोथेरेपी एंड रिहैबिलिटेशन क्लिनिक
- Near Railway Station, Opposite to Nainital Bank, Lalkuan, District Nainital (Uttarakhand) – 262402
- Dr. Vinod Sharma (Physiotherapist, BPT)
- Uttarakhand Paramedical Council, Dehradun · BPT/029

## Implemented in the development branch
- Clinic landing page and Hindi staff login.
- Supabase SSR client, sign-in, sign-out, callback and protected staff routes.
- Password reset email flow and reset-password page (must still be verified end-to-end with a real inbox).
- Home-visit status updates, appointment status updates, and owner-controlled exercise publishing controls.
- Patient registration/list/detail with patient record editing, OPD attendance/session UI, payment and home-visit forms, appointment module with status changes, exercise library with owner publish/unpublish, reports, billing and package pages/actions.
- PDF billing, Excel/report export, JSON backup export and PWA foundation are present in the branch.
- Additive migration to link visits to treatment packages is recorded in `supabase/migrations/20261210080534_link_visits_to_packages.sql`; package-session counter trigger is part of that migration.
- Clinic identity and professional registration details are centralized in `src/lib/clinic.ts`.

## Database and data safety
- Connected Supabase project: `wzethhepoxpyyuyllyas` (Postgres 17, ap-northeast-1).
- Supabase was paused/inactive earlier in this session and was restored; database later became accessible.
- Latest live SQL counts checked on 2026-12-10: patients 4, visits 11, payments 4, packages 0, home_visits 0, appointments 0, exercise_library 0. No legacy patient, visit or payment rows were deleted.
- Existing patient/visit/payment records were not deleted or overwritten.
- Owner profile exists for `vinodsharma4063@gmail.com`; never set or disclose a password through chat. The user must use the reset-email flow and choose their own password.
- Do not run destructive SQL, bulk import, truncate, or overwrite legacy tables.
- Never commit service-role keys, user passwords, patient exports, or other secrets to GitHub.

## Vercel status and deployment blocker
- Vercel project: `kartikey-physio-clinic-app`.
- Project domains include `kartikey-physio-clinic-app.vercel.app`.
- Last confirmed production deployment: `dpl_Drn2Zmf7tzPFmCuVT88JdtwfHQKF`, commit `5bf7008ae316e6134839170669ab81547b683036`, state READY.
- This production deployment is behind the current GitHub branch; it does not include the latest password-reset/login changes or the later home-page button styling correction.
- Vercel deployment API returned HTTP 402: `api-deployments-free-per-day`, limit reached (more than 100 deployments); retryAfter 86400 seconds. Do not repeatedly retry deployments until the quota window resets or Vercel indicates availability.
- The public home page and login page were reachable, but the clinic login button label rendered invisible in the user's screenshot. A CSS/style fix was committed in the branch; it has not yet been deployed to production.

## Next actions
1. Verify current branch head before editing; preserve all commits.
2. Wait for Vercel deployment quota to reset, then deploy the latest branch commit to preview first; inspect home page and login page visually and verify the button label is visible.
3. Run GitHub Actions and inspect typecheck, lint, unit tests, production build and Playwright results for the latest commit. Do not report tests passed unless latest run confirms.
4. Verify password reset email delivery and callback using the owner's inbox; user must set their own password.
5. Re-run and inspect CI on latest commit after patient-edit and status/publishing UI commits; the previous CI run for fc5460e passed all checks. Latest CI runs are in progress at checkpoint time.
6. Audit every Supabase RLS policy, Storage bucket policy and staff role before enabling real patient workflows.
7. End-to-end test patient create/edit/search, OPD Present/Absent/Holiday, date sorting, package linkage, payments, home visits, appointments and status changes, exercise publishing, PDF bill, Excel report and JSON backup export.
8. Implement and test missing items: patient portal OTP/device binding and signed media URLs, WhatsApp Cloud API reminders, JSON backup import/restore with dry-run validation, complete role management and audit trail.
9. Only after all security and acceptance checks, promote a verified deployment and give the user the Android/Windows PWA installation steps.

## Collaboration rules
- Work only on `production-nextjs-migration` for the new app.
- Do not edit the same working tree simultaneously on laptop and desktop.
- Commit and push before switching devices; pull before continuing.
- Keep source-code backups separate from patient-data backups.
- Do not call the app production-ready until the above checks are complete.
