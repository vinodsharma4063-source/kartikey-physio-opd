# Kartikey Physiotherapy & Rehabilitation Clinic

Next.js App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL/Auth/Storage, React PDF, ExcelJS and installable PWA.

## Official clinic identity

- **Clinic:** Kartikey Physiotherapy & Rehabilitation Clinic
- **Hindi:** कार्तिकेय फिजियोथेरेपी एंड रिहैबिलिटेशन क्लिनिक
- **Address:** Near Railway Station, Opposite to Nainital Bank, Lalkuan, District Nainital (Uttarakhand) – 262402
- **Professional:** Dr. Vinod Sharma (Physiotherapist, BPT)
- **Registration:** Uttarakhand Paramedical Council, Dehradun · BPT/029

## Implemented in this branch

- Supabase SSR login/logout and protected staff routes.
- Existing patients, OPD visits, payments and user profiles retained in the connected database.
- Patient list/search, patient detail and session history.
- Daily OPD attendance (Present/Absent/Holiday), server-generated patient codes and date-ordered session numbering.
- Clinic payments and home-visit payments with separate monthly collection totals.
- Home-visit records and appointment scheduling.
- Hindi exercise library records with diagnosis, phase, instructions, repetitions, precautions and quality metadata.
- Complete patient PDF bill and date-to-date PDF bill.
- Monthly Excel collection export.
- Private JSON backup export.
- Private rehab-media bucket, owner/staff RLS policies and audit logging.
- Installable PWA shell with offline fallback page.

## Not yet complete

- Patient portal OTP/device binding, patient streaming UI and signed short-lived media links.
- WhatsApp Cloud API delivery/reminders.
- JSON backup import/restore workflow and safe cross-database migration.
- Package editing/deletion, payment allocation ledger, refunds and role administration.
- Live hosting configuration and final device acceptance testing.

Do not use this branch for clinical production until deployment environment variables, Auth password policy, owner login, real-device flows and backup/restore have been verified.

## Step-by-step Windows and Android setup

See [docs/INSTALL-WINDOWS-ANDROID.md](docs/INSTALL-WINDOWS-ANDROID.md) for the verified setup guide for this existing repository and Supabase project. It covers Node.js 22, environment variables, safe migration checks, Owner profile creation, local verification, Vercel hosting, PWA installation, offline limitations, backups and Git sync. Do not create a second Supabase project for this branch.

## Supabase setup

Copy .env.example to .env.local. The publishable key is intended for browser/server Supabase clients and relies on RLS. Never expose a service-role key in client code.

Supabase migrations applied to the connected clinic project are recorded in supabase/migrations/. The legacy data was checked before the additive schema changes; no legacy patient, visit or payment rows were deleted.

## Local development

Node.js 22 is used by CI.

```bash
npm install
npm run dev
```

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

## Install on Android / Windows

After Vercel hosting is connected and a production URL is published:
- Android: open the clinic URL in Chrome and choose **Install app** / **Add to Home screen**.
- Windows: open the clinic URL in Edge or Chrome and choose **Install this site as an app**.

This is a PWA install, not a standalone signed .exe or .apk installer.
