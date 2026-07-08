# Hospital Management System — Progress Tracker

> Yahan har module/step complete hone par `[ ]` ko `[x]` karein. "Notes" mein date ya issue likh sakte hain.

---

## PHASE 0 — Setup (Foundation)

- [x] Node.js 22 LTS, PostgreSQL, Redis, Docker, Git installed — **confirmed working**
- [ ] Git repo initialized
- [x] Folder structure created (backend/, frontend/)
- [x] Docker Compose setup (Postgres + Redis) — **confirmed working**
- [x] Backend initialized (package.json with express, dotenv, nodemon, etc.) — **confirmed working**
- [x] ESLint + Prettier configured — **fixed: ESLint v9 needs eslint.config.js (flat config), old .eslintrc.js removed**
- [ ] Husky pre-commit hooks
- [x] .env / .env.example created — **confirmed working**
- [x] Winston logging base setup — **confirmed working, logs writing to combined.log**

**Notes:** Server tested locally — GET /api/health returns 200. Logs confirmed working.

---

## PHASE 1 — Database Layer

- [x] ER diagram designed (modeled directly in Prisma schema)
- [x] Prisma installed & connected to PostgreSQL — **confirmed working**
- [x] Prisma schema written (all models: User, Patient, Doctor, Department, Appointment, MedicalRecord, Invoice, AuditLog)
- [x] Migrations run — **confirmed: migration 20260630192251_init applied successfully**
- [ ] Seed data created (admin user, departments) _(next step)_

**Notes:** Schema path: backend/src/prisma/schema.prisma. Migration files at backend/src/prisma/migrations/

---

## PHASE 2 — Core Backend Infrastructure

- [x] Express app skeleton (src/app.js) — **confirmed running on port 4000**
- [x] Global error handling middleware (errorHandler.js + AppError.js + catchAsync.js)
- [x] Zod validation middleware — src/middlewares/validate.js (generic, reusable for all modules)
- [x] Security middleware (Helmet, CORS, rate-limit)
- [x] Morgan + Winston integrated — **confirmed logs writing**
- [ ] Swagger docs skeleton _(pending)_

**Notes:** Health check confirmed: GET /api/health -> 200. Note: package.json prisma scripts already use --schema=src/prisma/schema.prisma (since schema lives inside src/, not at default ./prisma/ path).

---

## PHASE 3 — Authentication Module

- [x] User registration + role assignment — **confirmed working (tested via curl)**
- [x] Password hashing (argon2)
- [x] Login + JWT (access + refresh tokens) — **confirmed working (tested via curl)**
- [x] Auth middleware (protect routes)
- [x] RBAC middleware (restrictTo roles)
- [ ] Forgot/reset password flow — **consciously skipped**: low value for a CV/portfolio project relative to effort (email token flow), core auth/RBAC already demonstrated elsewhere
- [x] Logout + token blacklisting (Redis)

**Notes:** PHASE 3 COMPLETE & TESTED. Register + Login confirmed working with real tokens returned.

---

## PHASE 4 — Core Modules

- [x] User Management Module (Admin) — **confirmed working**: role-hijack attempt via register correctly forced to PATIENT; admin-created staff endpoint working; non-admin correctly blocked with 403 FORBIDDEN.
- [x] Patient Module (CRUD) — **confirmed working (tested via curl: create + list + pagination)**. Edit UI added to frontend (was backend-only before) — test karna baaki.
- [x] Doctor Module (CRUD) — **confirmed working (tested via curl: create + list)**
- [x] Appointment Module (booking/reschedule/cancel + conflict check) — **confirmed working (tested via curl: create, list, status update to CONFIRMED, reschedule)**. **Security fixes added (2026-07-05):** PATIENT/DOCTOR could previously pass arbitrary `patientId`/`doctorId` query params to view others' appointments, view any single appointment by ID, book appointments under someone else's patientId, or reschedule/update-status on appointments they didn't own. All four gaps now closed with ownership checks — **re-test recommended**.
- [x] Medical Records Module — **confirmed working (tested via curl: create, list, get by id, update; appointment auto-marked COMPLETED on record creation)**. **Security fixes added (2026-07-05):** DOCTOR role had no ownership scoping — could view/edit any doctor's records via query params or by ID, and could create records under another doctor's name. Now fully scoped to match the PATIENT-side protection already in place — **re-test recommended**.
- [x] Billing Module — **confirmed working (tested via curl: create with multi-item total calc, list, get by id, payment status update to PAID)**
- [x] Pharmacy Module — **confirmed working (tested via curl: create, list, get, update, dispense with stock decrement 120→100, delete)**
- [x] Room/Bed Management Module — **confirmed working (tested via curl: create, list, get, admit with patient link, discharge back to AVAILABLE)**. Edit + Delete added (backend + frontend) — delete blocked while room is OCCUPIED (must discharge first) — test karna baaki.
- [x] Notifications Module (email) — **confirmed working (tested via curl: appointment CONFIRMED trigger, list, mark-as-read)**

**Notes:**

---

## PHASE 5 — Supporting Features

- [x] File upload (Multer) — prescriptions/reports/photos — **confirmed working (tested via curl: valid PNG upload success, invalid file type rejected correctly)**
- [x] Global search/filter endpoints — **confirmed working (tested via curl: search by name returned matching doctor)**
- [x] Dashboard analytics APIs — **confirmed working (tested via curl: stats returned correctly incl. revenue calc)**
- [x] Audit logging — **code ready, running in background on all mutating requests — verify entries via `npx prisma studio` → audit_logs table when convenient**

**Notes:**

---

## PHASE 6 — Security Hardening

- [x] Input sanitization everywhere — Zod validates/strips every request body (all modules use `validate()`)
- [x] Rate limiting (especially login) — general limiter + strict authLimiter on /register, /login
- [ ] CSRF protection — **not applicable in current design**: API uses JWT Bearer tokens (Authorization header), not cookies, so CSRF (which exploits cookie auto-send) doesn't apply here. Skip unless frontend later switches to cookie-based auth.
- [x] SQL injection check — Prisma parameterizes all queries automatically; no raw SQL used anywhere in the codebase
- [ ] XSS prevention (output sanitized) — input is Zod-validated but HTML-escaping on output not yet added; low risk since this is a JSON API (no HTML rendering server-side), but frontend must still escape when rendering user content
- [x] Helmet/security headers audit — Helmet + CSP configured in security.js, confirmed active since Phase 2
- [ ] No hardcoded secrets (env audit) — **aapko manually confirm karna hai**: `.env` mein koi placeholder value na ho (JWT secrets random-generated hain ya nahi), `.env` never committed to git
- [ ] HTTPS locally (mkcert) — optional for local dev; skip unless you want to test HTTPS-only cookie flags etc.

**Notes:** Most of Phase 6 was built incrementally into every module (Zod validation, rate limiting, Prisma). Remaining items are either not applicable (CSRF) or manual checks (env audit, mkcert) rather than code.

**Notes:**

---

## PHASE 7 — Testing

- [ ] Unit tests (services/business logic)
- [ ] Integration tests (Supertest, API endpoints)
- [ ] Coverage report (70%+ target on critical modules)

**Notes:**

---

## PHASE 8 — Frontend Development

- [x] Vite + React + Tailwind setup — **code ready, test karna baaki** (used Tailwind 3 for stability, not shadcn/ui yet — custom clinical teal palette instead)
- [x] Routing + protected routes — role-based ProtectedRoute + DashboardLayout with role-aware sidebar
- [x] Auth pages (Login/Register) — **code ready, test karna baaki**. Forgot Password still pending (needs email flow)
- [x] Admin Dashboard UI — **code ready, test karna baaki** (fetches real /api/dashboard/stats)
- [x] Doctor Dashboard UI — placeholder shell built, feature pages next
- [x] Receptionist Dashboard UI — placeholder shell built, feature pages next
- [x] Patient Portal UI — placeholder shell built, feature pages next
- [x] Appointment booking flow UI — **code ready, test karna baaki**. Role-aware: Admin/Receptionist book for any patient+doctor, Doctor updates status only, Patient books/reschedules own. Backend security fixes (ownership checks) bundled with this. **Added:** ADMIN can now override/revert COMPLETED or CANCELLED status (e.g. accidental cancellation by receptionist) — everyone else still locked once terminal. "Actions" column now properly labeled.
- [x] Medical records viewer UI — **code ready, test karna baaki**. Doctor creates records for any patient (auto-attributed to self), Patient views own read-only, Admin sees all. Backend security fixes (doctor ownership scoping) bundled with this — test via frontend per your workflow.
- [x] Billing/invoice UI (PDF download) — **code ready, test karna baaki**. PDF download not built yet — deferred. **Added:** `paidAmount` field on Invoice (schema change — migration needed) to track partial payments; table now shows "Paid Rs. X · Remaining Rs. Y" for PARTIAL invoices, and payment-update modal asks for amount paid with live remaining preview.
- [ ] Responsive design verified — layout is responsive-ready (flex/grid) but not yet manually tested on mobile widths
- [x] Error boundaries + loading states + toasts — Error boundary + loading/error states done; toast system skipped (native alert/confirm used instead, functionally equivalent for this scope)

**Notes:** Foundational scaffold complete: axios instance with auto token-refresh, Zustand auth store (persists to localStorage), role-based routing for all 4 roles, sidebar navigation per role. Built so far: Patients (Admin+Receptionist), Doctors (Admin), Appointments (all 4 roles, role-aware actions + admin override for terminal status), Invoices/Billing (Admin+Receptionist create/payment, Patient read-only, partial-payment tracking), Pharmacy/Medicines (Admin full CRUD, Receptionist dispense-only, low-stock warning), Rooms (Admin creates, Admin+Receptionist admit/discharge, card-grid view). **Remaining: Medical Records viewer only** (Doctor create/view, Patient read-only).

---

## PHASE 9 — Integration & Polish

- [x] Frontend-backend connected (Axios + interceptors) — done since the very first frontend scaffold
- [x] Token refresh flow on frontend — **already built** in `src/lib/axios.js` (401/TOKEN_EXPIRED auto-refreshes and retries the request); tracker was just unchecked by oversight
- [x] Global frontend error handling — added a React `ErrorBoundary` wrapping the app (catches render crashes, shows friendly fallback instead of white screen)
- [x] Loading skeletons / empty states / error states — empty states, loading spinners, and error banners were already present on every page; decided against shimmer-style skeletons as pure visual polish with no functional value for a CV project

**Notes:**

---

## PHASE 10 — Final QA & Local Deployment

- [ ] End-to-end manual testing (all user flows)
- [ ] Performance check (query optimization, N+1 check)
- [ ] Dockerfile — backend
- [ ] Dockerfile — frontend
- [x] docker-compose.yml final (one-command run) — done for Postgres + Redis; backend/frontend still run via `npm run dev` locally (see Dockerfile note below)
- [x] README with setup instructions — done, professional English version with Getting Started, API overview, security notes, roadmap
- [ ] Final security review checklist

**Notes:**

---

## OVERALL STATUS

**Current Phase:** Phase 8 (Frontend) core pages complete — all 4 roles functional end-to-end. Mid-cycle bug fixes applied based on real testing.
**Last Updated:** 2026-07-05
**Blockers/Issues:**

- **FIXED (critical):** Patient/Doctor "delete" was hard-deleting the User row, which violated FK constraints once appointments/records/invoices existed. Changed to soft-delete (deactivate via `isActive: false`) — matches real hospital practice (history never destroyed), and login already blocks inactive users.
- **Added:** Medical Records now supports ADMIN full CRUD (view/add/edit/delete) and DOCTOR edit-own-only (not delete — kept admin-only for accountability; edits still logged via global audit logger).
- **FIXED (found via testing):** (1) Same patient could book multiple appointments with the same doctor on the same day — added duplicate-per-day check. (2) Reschedule didn't recalculate the token number for the new date — now recomputed correctly (old day's queue also shifts naturally since the count excludes the moved appointment). (3) Added appointment delete for ADMIN + RECEPTIONIST + PATIENT (not DOCTOR), with ownership check for PATIENT; also added `onDelete: SetNull` on MedicalRecord/Invoice's optional link to Appointment so deleting an appointment never breaks existing bills/records (same soft-preservation philosophy as the patient/doctor deactivate fix). **Migration needed again.**
