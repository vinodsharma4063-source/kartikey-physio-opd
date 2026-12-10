# Kartikey Physiotherapy Clinic — Full Master Prompt Audit
**Audit date:** 2026-12-10  
**Repository:** `vinodsharma4063-source/kartikey-physio-opd`  
**Branch:** `production-nextjs-migration`  
**Audited commit:** `a51baba1d5d0e39121d0f8e122dc43ee916399b2`  
**Scope:** 25-section Complete Master Prompt; source code, current Supabase schema/migrations/RLS/storage, exact row counts, Supabase advisors, and latest GitHub Actions CI.

> This is an audit snapshot, not a claim that the application is production-ready. No source code, database records, schema, policies, storage objects, or deployment were changed during this audit. Live user-flow tests (real OTP, WhatsApp delivery, patient workflows on physical devices) were not performed.

## 1. Executive summary

The Next.js foundation and several clinic-operation modules exist, but the application does **not** yet satisfy the complete Master Prompt. The largest gaps are the patient exercise assignment/portal ecosystem, full media workflows, treatment library, WhatsApp automation, safe restore, complete payment accounting, and broad acceptance testing.

### Status vocabulary
- **Implemented — needs end-to-end verification:** code/schema exists, but complete real workflow has not been proven.
- **Partially implemented:** some required parts exist; important acceptance criteria remain.
- **Missing:** no complete implementation was identified in the reviewed branch.
- **Defined:** workflow or documentation exists, not necessarily a working feature.

No section is marked “Completed & Tested” solely from source inspection.

## 2. Master Prompt traceability — all 25 sections

| # | Requirement | Audit status | Evidence / remaining work |
|---:|---|---|---|
| 1 | Official clinic identity and branding | Implemented — verify all surfaces | Centralized in `src/lib/clinic.ts`; verify all bills, portal, WhatsApp and print views use it. |
| 2 | Responsive UI/UX and dashboard | Partially implemented | Landing/login and staff modules exist; full responsive/accessibility and dashboard acceptance tests remain. |
| 3 | Logo, visual identity and managed illustrations | Partially implemented | PWA SVG icons exist; no complete image-management/crop/replace workflow or clinically reviewed illustration pipeline verified. |
| 4 | Patient management | Partially implemented | List/detail/edit/actions exist; duplicate detection, document management, richer clinical history and account summary need review/testing. |
| 5 | OPD sessions and attendance | Partially implemented | Present/Absent/Holiday, date field and package linkage exist; concurrency, same-day multiple sessions, audit-safe edits and chronological ordering need end-to-end verification. |
| 6 | Advanced billing and A4 PDFs | Partially implemented | PDF route exists; Devanagari font missing (current PDF uses Helvetica); allocation-aware date-range accounting, page-break and all three bill types need testing. |
| 7 | Payments, receipts, refunds and allocations | Partially implemented | Payment form/history exists; no complete allocation ledger/refund/correction workflow verified. |
| 8 | Financial analytics and exports | Partially implemented | Monthly Excel/report foundation exists; charges vs received vs outstanding, daily/weekly, other income and full reconciliation need testing. |
| 9 | Home visit management | Partially implemented | Home visit module/table/actions exist; patient address, calendar, complete billing and outstanding reconciliation need verification. |
| 10 | Treatment library | Missing | No dedicated editable treatment catalogue with reusable multi-treatment selection was found. |
| 11 | Exercise image library | Partially implemented / incomplete | Exercise text metadata and media path exist; dedicated image upload, preview/crop, categorization and full clinical fields not verified. |
| 12 | Exercise video library and quality control | Partially implemented / incomplete | Private media bucket and video-quality field exist; upload/transcoding/thumbnail/360p-1080p delivery workflow not verified. |
| 13 | Patient-specific exercise assignment | Missing | No complete assignment entity/workflow with patient, dosage, Hindi instructions and completion history identified. |
| 14 | Secure patient portal | Foundation only | Portal access and log tables exist; OTP, patient-facing portal, token lifecycle, device binding, secure streaming and revocation not verified. |
| 15 | Hindi education, captions and voiceover | Partially implemented / incomplete | Hindi exercise text fields exist; TTS, voiceover upload, captioned videos and elderly-friendly delivery not verified. |
| 16 | WhatsApp integration | Missing / external dependency | No complete official API/webhook/template/delivery workflow verified. Manual share link can be a later no-cost option; automated provider may cost. |
| 17 | Database, auth, RLS and audit security | Partially implemented | PostgreSQL 17, RLS on listed public tables, owner/staff policies, triggers and audit table exist; granular roles and full authorization testing remain. |
| 18 | Backup, restore and migration | Partially implemented | Owner-only JSON export and preview exist; no safe transactional import/restore or media/legacy migration workflow. |
| 19 | Owner/staff management | Partially implemented | Profile roles currently owner/staff; full staff management, granular permissions and activity UI remain. |
| 20 | Appointments and follow-ups | Partially implemented | Appointment table/module/status actions exist; calendar, reminders, missed-session automation and full linkage need testing. |
| 21 | Global search, filters and pagination | Partially implemented / incomplete | Patient search exists in module; global cross-module search and consistent pagination need implementation/verification. |
| 22 | Performance, reliability and observability | Partially implemented | Server-side app and indexes exist; advisor reported 8 unindexed foreign keys; load/error/recovery tests remain. |
| 23 | Acceptance testing | Incomplete | Current Playwright coverage inspected: landing-page identity and health endpoint only. Critical workflows need E2E tests. |
| 24 | Documentation and deliverables | Partially implemented | README and Windows/Android installation guide exist; schema/API/security/backup/admin/test documentation incomplete. |
| 25 | Phased workflow and release gates | Defined | Project branch/checkpoint and phased workflow exist; continue module-by-module with evidence and approval before deployment. |

## 3. Database and live project audit

Supabase project was reachable and reported `ACTIVE_HEALTHY`, PostgreSQL 17.11, region `ap-northeast-1`.

### Exact row counts (read-only SQL, 2026-12-10)

| Table | Rows |
|---|---:|
| patients | 4 |
| visits | 11 |
| payments | 4 |
| packages | 0 |
| home_visits | 0 |
| appointments | 0 |
| exercise_library | 0 |
| user_profiles | 1 |
| patient_portal_access | 0 |
| audit_logs | 0 |

The compact table listing had displayed estimated zero counts for some tables; exact SQL counts above are the authoritative counts from this audit. **No records were modified or deleted.**

### Confirmed database structure
- RLS enabled on all reviewed public tables.
- Tables include patients, visits, packages, payments, user_profiles, home_visits, appointments, exercise_library, patient_portal_access, patient_portal_access_logs, audit_logs and clinic_settings.
- Migrations recorded: `20261210075206`, `20261210075256`, `20261210075615`, `20261210075906`, `20261210075936`, `20261210080534`.
- Private Storage bucket `rehab-media` exists; allowed MIME types include JPEG, PNG, WebP, MP4 and WebM; size limit 500 MiB.
- Database functions include patient-code assignment, session renumbering, package-session synchronization and private audit logging.
- Existing profile schema is `user_id, full_name, role, created_at`; do not assume qualification/mobile/registration columns exist in that table.

### Security and performance findings
Supabase project checks completed. Findings returned:
1. **Warning:** Leaked Password Protection is disabled. Enable after reviewing Auth settings and impact.
2. **Performance info:** 8 foreign-key constraints have no covering index (appointments, audit_logs, clinic_settings, exercise_library, home_visits and portal tables). Review query patterns and add indexes via a reviewed migration.
3. **Performance info:** 12 indexes are currently reported unused. Do not delete blindly; low row counts and limited workload may explain this. Reassess after production-like usage.
4. RLS policies generally gate access through `user_profiles` roles. Review the Visits DELETE policy (currently owner/staff) against the desired audit-safe correction workflow.
5. Audit table currently has 0 rows. Trigger/function presence does not prove every desired event is captured; verify by safe test transactions in a non-production test environment.
6. Private storage bucket exists, but app-side upload, signed URL, streaming and patient authorization workflows are not proven.

No critical Supabase advisor finding was returned in this scan. This is not a penetration test.

## 4. Application architecture and deployment

- Current development branch uses Next.js App Router, TypeScript, Tailwind, Supabase SSR/Auth/Postgres, React PDF and ExcelJS foundations.
- PWA manifest and service worker exist. Service worker only provides an offline fallback shell; it intentionally does not cache private API/auth/patient data.
- This is an installable PWA foundation, not a signed native Android APK or Windows EXE.
- Existing production deployment is known to be behind the current development branch (per project checkpoint). Do not claim the latest commit is live.
- Vercel previously returned a free deployment quota 402. Do not repeatedly retry; deploy only after tests and explicit approval.

## 5. CI and automated test evidence

Latest push workflow for audited commit `a51baba1d5d0e39121d0f8e122dc43ee916399b2`:
- Workflow: Clinic app CI
- Run: `48515164240` (run #55)
- Status: completed
- Conclusion: success

CI success confirms the configured pipeline passed for this commit. It does **not** prove every business workflow works.

Playwright tests inspected:
- Clinic landing page displays official identity and login link.
- Health endpoint responds.

Critical E2E coverage still required: authentication/reset, patient create/edit/search, session backdating and ordering, attendance fee rules, package linkage, payment allocations/refunds, all PDF bill types, report totals, home visits, appointments, exercise upload/publish/assignment, patient portal authorization/expiry, backup preview/restore, role/RLS boundaries and mobile install.

## 6. Prioritized remediation backlog

### P0 — Protect patient data and financial correctness
- [ ] Add Devanagari font to PDF and verify Hindi rendering.
- [ ] Define and implement payment allocation ledger and correct outstanding calculations.
- [ ] Test all bill types, date-range accounting, partial payments and refunds.
- [ ] Verify session numbering under backdated, same-day and concurrent writes.
- [ ] Review role permissions and destructive action audit history.
- [ ] Design safe restore: dry-run, schema validation, duplicate/collision report, pre-restore backup, explicit confirmation, transactional execution and rollback plan.
- [ ] Enable leaked-password protection after controlled configuration review.

### P1 — Core clinic operations
- [ ] Patient duplicate detection and complete clinical record fields.
- [ ] Treatment library and reusable treatment selection.
- [ ] Complete home visit schedule, patient address and account reconciliation.
- [ ] Daily/weekly/monthly financial and operational reports.
- [ ] Appointment calendar, missed sessions and follow-up reminders.
- [ ] Global search, filters and pagination.
- [ ] Granular owner/staff permissions and activity history.

### P2 — Rehabilitation content and patient experience
- [ ] Exercise image manager with upload/preview/crop/replace.
- [ ] Exercise video upload, thumbnails and quality variants.
- [ ] Clinical approval before publishing patient-facing exercise content.
- [ ] Patient-specific exercise assignments and completion tracking.
- [ ] Hindi TTS/voiceover/captions and accessibility checks.
- [ ] Patient portal with OTP, expiring/revocable access, secure media delivery, watermark and access logs.

### P3 — Communication, quality and release
- [ ] WhatsApp manual sharing, then official automation only with provider credentials and cost approval.
- [ ] Comprehensive Vitest/integration/Playwright coverage.
- [ ] Supabase RLS/storage authorization tests.
- [ ] Windows/Android real-device acceptance testing.
- [ ] Complete API, schema, backup/restore, admin and test documentation.
- [ ] Production deployment only after all release gates and user approval.

## 7. Required acceptance test matrix

| Test area | Current evidence | Status |
|---|---|---|
| Landing page and clinic identity | Playwright test | Passed in CI |
| Health endpoint | Playwright test | Passed in CI |
| Auth login/logout/reset | Code exists; real inbox flow not verified | Pending |
| Patient create/edit/search/duplicate | Module exists; E2E missing | Pending |
| Patient code concurrency | DB helper exists; concurrent test missing | Pending |
| Present/Absent/Holiday and fee rules | OPD UI/DB constraints exist; E2E missing | Pending |
| Backdated and same-day session numbering | Trigger exists; scenario tests missing | Pending |
| Package session counter | Trigger/migration exists; scenario tests missing | Pending |
| Payment partial/allocation/refund | Incomplete implementation | Pending |
| Single/date-range/complete PDF | PDF route exists; Hindi and accounting tests missing | Pending |
| Monthly clinic + home visit reconciliation | Report/export foundation exists; scenario tests missing | Pending |
| Home visits and appointments | Modules exist; E2E missing | Pending |
| Exercise upload and patient assignment | Incomplete | Pending |
| Patient portal OTP/security | Tables/foundation only | Pending |
| WhatsApp send/delivery | Not configured/verified | Pending |
| JSON export and preview | Owner-only implementation exists; end-to-end test needed | Pending |
| JSON restore and rollback | Not implemented | Missing |
| RLS owner/staff boundary tests | Policies exist; automated authorization tests missing | Pending |
| Android/Windows PWA install | Guide exists; physical-device tests missing | Pending |
| Production deployment smoke test | Current production is behind branch | Pending |

## 8. Safety and working rules

- Do not delete, truncate, overwrite or bulk-import patient data without explicit approval and a verified recovery plan.
- Do not run existing migrations blindly; compare migration history first.
- Never expose or commit Supabase service-role keys, passwords, patient exports or secrets.
- GitHub branch `production-nextjs-migration` remains the source of truth for the new app.
- Work on one computer at a time; commit/push before switching devices and pull before continuing.
- Supabase remains the patient-data source of truth; GitHub sync is for source code only.
- Free-first implementation. No paid provider/service without explicit approval.
- Do not deploy to production until the audit backlog's release gates, CI, security and user approval are satisfied.

## 9. Audit conclusion

The app has a credible Next.js/Supabase foundation and the audited CI run passed. It is **not yet a complete or production-ready clinic and rehabilitation ecosystem**. P0 financial correctness, PDF Hindi rendering, safe backup restore and security verification should be addressed before expanding patient-facing capabilities. The remaining modules should then be implemented and tested in the priority order above.

**Audit snapshot only — no code, database or deployment changes were made by this audit report commit.**
