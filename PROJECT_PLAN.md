# Hospital Management System (HMS) — Full Project Plan
**2026 Standards | Local Development | JavaScript Full Stack**

---

## 1. TECH STACK (2026 Recommended)

### Backend
| Cheez | Choice | Wajah |
|---|---|---|
| Runtime | **Node.js 22 LTS** | Latest stable LTS, native `.env` support, better performance |
| Framework | **Express.js 5** | Stable, mature, async error handling built-in |
| Language | **TypeScript 5.x** (on top of JS) | Optional but strongly recommended — type safety, fewer bugs. Agar pure JS chahiye to bina TS bhi chalega, plan dono support karta hai |
| ORM | **Prisma 6.x** | Type-safe DB queries, auto migrations, best DX in 2026 |
| Database | **PostgreSQL 16/17** | Relational data (patients, doctors, appointments) ke liye best — ACID compliant, free, local install easy |
| Cache | **Redis 7.x** | Session storage, rate limiting, caching frequent queries |
| Auth | **JWT (jsonwebtoken) + bcrypt/argon2** | Stateless auth + secure password hashing |
| Validation | **Zod** | Schema validation for every request body |
| Logging | **Winston + Morgan** | Winston = app logs, Morgan = HTTP request logs |
| API Docs | **Swagger/OpenAPI (swagger-jsdoc + swagger-ui-express)** | Auto-generated API documentation |
| Testing | **Jest + Supertest** | Unit + integration testing |
| Process Manager | **PM2** (local prod-like testing) | Auto-restart, log management |

### Frontend
| Cheez | Choice | Wajah |
|---|---|---|
| Framework | **React 19 (Vite)** | Fast dev server, latest React features (Actions, useOptimistic) |
| Styling | **Tailwind CSS 4** | Utility-first, fast, modern |
| State Mgmt | **Zustand** (lightweight) or **Redux Toolkit** (bigger app) | Zustand for simplicity, RTK if app grows complex |
| Routing | **React Router v7** | Standard routing |
| Forms | **React Hook Form + Zod resolver** | Performance + validation sync with backend |
| HTTP Client | **Axios** | Interceptors for auth tokens, error handling |
| UI Components | **shadcn/ui** | Accessible, modern, customizable components |
| Charts | **Recharts** | Dashboard analytics (patients/day, revenue, etc.) |

### Security Stack
- **Helmet.js** — secure HTTP headers
- **express-rate-limit** — brute force / DDoS protection
- **cors** — controlled cross-origin access
- **express-mongo-sanitize / DOMPurify equivalent** — input sanitization
- **csurf alternative (double-submit CSRF token)** — for cookie-based sessions
- **dotenv + dotenv-vault (optional)** — environment variable management, never hardcode secrets
- **HTTPS locally** via mkcert (self-signed cert for local testing)
- **bcrypt/argon2** for password hashing (never plain text, never even reversible encryption)
- **Helmet CSP (Content Security Policy)**

### DevOps / Tooling (local)
- **Docker + Docker Compose** — run Postgres, Redis, backend, frontend in containers (recommended even locally — consistent environment)
- **Git** — version control from day 1
- **ESLint + Prettier** — code quality and formatting
- **Husky + lint-staged** — pre-commit hooks (no bad code commits)
- **Nodemon** — dev hot-reload backend

---

## 2. SYSTEM ARCHITECTURE

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   React Frontend │ <-----> │  Express Backend  │ <-----> │   PostgreSQL     │
│   (Vite, port 5173)        │  REST API (4000)  │         │   (via Prisma)   │
└─────────────────┘         └──────────────────┘         └─────────────────┘
                                      │
                                      ├──> Redis (cache/sessions)
                                      ├──> Winston Logs (files + console)
                                      └──> JWT Auth Middleware
```

**Pattern**: MVC + Service Layer
```
Controller (handles req/res) -> Service (business logic) -> Repository/Prisma (DB access)
```
Yeh layering isliye zaroori hai taake error handling, testing, aur future changes asaan rahein.

---

## 3. DATABASE SCHEMA (Core Entities)

1. **Users** (id, name, email, password_hash, role[admin/doctor/receptionist/patient], status, created_at)
2. **Patients** (id, user_id, dob, gender, blood_group, address, emergency_contact, medical_history)
3. **Doctors** (id, user_id, specialization, qualification, experience_years, consultation_fee, available_days)
4. **Appointments** (id, patient_id, doctor_id, date, time, status[pending/confirmed/completed/cancelled], reason)
5. **MedicalRecords** (id, patient_id, doctor_id, diagnosis, prescription, notes, attachments, created_at)
6. **Departments** (id, name, description, head_doctor_id)
7. **Billing/Invoices** (id, patient_id, appointment_id, items[json], total_amount, payment_status, payment_method)
8. **Rooms/Beds** (id, room_no, type, status[available/occupied], patient_id)
9. **Pharmacy/Medicines** (id, name, stock_qty, price, expiry_date)
10. **Notifications** (id, user_id, message, type, read_status, created_at)
11. **AuditLogs** (id, user_id, action, entity, entity_id, timestamp, ip_address) — security/compliance tracking

---

## 4. FREE APIs / SERVICES (Useful for HMS)

| Purpose | Free API/Service |
|---|---|
| Email notifications | **Nodemailer + Gmail SMTP** (free) or **Resend.com free tier** |
| SMS/OTP (optional) | **Twilio free trial credits** (limited) — or skip SMS for local project |
| Maps (hospital location) | **OpenStreetMap + Leaflet.js** (100% free, no API key needed) |
| Medicine/Drug data | **OpenFDA API** (free, US drug database) — for medicine info reference |
| ICD-10 disease codes | **ICD-10-CM free API (clinicaltables.nlm.nih.gov)** — free, no key |
| PDF generation (invoices/reports) | **pdf-lib / Puppeteer** (local, no API needed) |
| File storage (local) | Local disk storage via Multer (no cloud needed for local testing) |
| Payment gateway (sandbox) | **Stripe Test Mode** (free sandbox, fake cards) |
| Avatar/placeholder images | **DiceBear API** (free avatar generator) |

> Note: Aap ka project **locally** chal raha hai, isliye zyada APIs ki zaroorat nahi — sab kuch local DB aur local services se ho sakta hai. Email aur PDF generation hi sabse useful rahenge.

---

## 5. MODULES — COMPLETE LIST (Detailed Breakdown Below in Section 6)

1. Project Setup & Environment Configuration
2. Database Design & Prisma Setup
3. Authentication & Authorization Module
4. User Management Module (Admin)
5. Patient Module
6. Doctor Module
7. Appointment Module
8. Medical Records Module
9. Billing & Invoicing Module
10. Pharmacy/Inventory Module
11. Room/Bed Management Module
12. Notifications Module
13. Dashboard & Analytics Module
14. Search & Filtering (Global)
15. File Upload Module (reports, prescriptions, profile pics)
16. Logging & Monitoring Module
17. Security Hardening Module
18. Testing Module (Unit + Integration)
19. Frontend UI Module (per role: Admin/Doctor/Receptionist/Patient)
20. Deployment-Ready Packaging (Docker)

Har module ka step-by-step kaam **PROGRESS_TRACKER.md** file mein hai, jahan aap tick kar sakte hain "Done" ya "Pending".

---

## 6. STEP-BY-STEP EXECUTION ORDER (Kaunsa kaam pehle, kaunsa baad mein)

### PHASE 0 — Setup (Foundation)
1. Install Node.js 22 LTS, PostgreSQL, Redis, Docker, Git, VS Code
2. Initialize Git repo
3. Setup folder structure (backend/, frontend/)
4. Setup Docker Compose (Postgres + Redis containers)
5. Initialize backend: `npm init`, install Express, dotenv, nodemon
6. Setup ESLint + Prettier + Husky
7. Create `.env` and `.env.example` (never commit real `.env`)
8. Setup Winston logging from day 1 (so every module logs properly)

### PHASE 1 — Database Layer
9. Design ER diagram (entities mentioned in Section 3)
10. Install Prisma, connect to PostgreSQL
11. Write Prisma schema (all models)
12. Run migrations (`prisma migrate dev`)
13. Seed initial data (admin user, sample departments)

### PHASE 2 — Core Backend Infrastructure
14. Setup Express app skeleton (app.js/server.js separation)
15. Global error handling middleware (catch-all)
16. Request validation middleware (Zod)
17. Security middleware (Helmet, CORS, rate-limit)
18. Setup Morgan + Winston integration
19. Setup Swagger docs skeleton

### PHASE 3 — Authentication Module (DO THIS FIRST before other features)
20. User registration (with role assignment)
21. Password hashing (bcrypt/argon2)
22. Login + JWT token generation (access + refresh tokens)
23. Auth middleware (protect routes)
24. Role-based access control (RBAC) middleware
25. Forgot/reset password flow
26. Logout + token blacklisting (Redis)

### PHASE 4 — Core Modules (Build in this order — dependencies matter)
27. **User Management** (admin creates/manages doctors, receptionists)
28. **Patient Module** (CRUD — register, update, view, search patients)
29. **Doctor Module** (CRUD — profiles, specialization, availability)
30. **Appointment Module** (booking, rescheduling, cancellation, conflict checking)
31. **Medical Records Module** (linked to patient + doctor + appointment)
32. **Billing Module** (generate invoice from appointment/treatment)
33. **Pharmacy Module** (medicine stock, dispensing linked to prescription)
34. **Room/Bed Management** (admission, discharge tracking)
35. **Notifications Module** (email on appointment confirm, etc.)

### PHASE 5 — Supporting Features
36. File upload (Multer) — prescriptions, lab reports, profile photos
37. Global search/filter endpoints
38. Dashboard analytics APIs (counts, revenue charts, appointment stats)
39. Audit logging (who did what, when)

### PHASE 6 — Security Hardening (Critical — don't skip)
40. Input sanitization everywhere
41. Rate limiting per route (especially login)
42. CSRF protection
43. SQL injection prevention (Prisma handles this, but verify raw queries if any)
44. XSS prevention (sanitize output too)
45. Secure headers audit (Helmet config review)
46. Environment secrets audit (no hardcoded keys)
47. HTTPS setup locally (mkcert)

### PHASE 7 — Testing
48. Unit tests for services (business logic)
49. Integration tests for API endpoints (Supertest)
50. Test coverage report (aim 70%+ for critical modules)

### PHASE 8 — Frontend Development
51. Setup Vite + React + Tailwind + shadcn/ui
52. Setup routing (React Router) with protected routes
53. Auth pages (Login/Register/Forgot Password)
54. Admin Dashboard UI
55. Doctor Dashboard UI
56. Receptionist Dashboard UI
57. Patient Portal UI
58. Appointment booking flow (UI)
59. Medical records viewer
60. Billing/invoice UI (with PDF download)
61. Responsive design check (mobile/tablet/desktop)
62. Frontend error boundaries + loading states + toast notifications

### PHASE 9 — Integration & Polish
63. Connect frontend to backend (Axios instance with interceptors)
64. Handle token refresh flow on frontend
65. Global error handling on frontend (catch API errors gracefully)
66. Loading skeletons, empty states, error states everywhere

### PHASE 10 — Final QA & Local Deployment
67. End-to-end manual testing (full user flows)
68. Performance check (DB query optimization, N+1 query check via Prisma)
69. Dockerize backend + frontend (Dockerfile for each)
70. Final docker-compose.yml (one command to run everything locally)
71. Write README with setup instructions
72. Final security review checklist

---

## 7. ERROR HANDLING STRATEGY

- **Centralized error handler** in Express — every error funnels through one middleware
- Custom **AppError class** (statusCode, message, isOperational flag)
- Distinguish **operational errors** (expected — e.g., "patient not found") vs **programming errors** (bugs — log + alert)
- Every async route wrapped in `try/catch` or a `catchAsync` wrapper utility
- Consistent error response format:
```json
{
  "success": false,
  "error": {
    "message": "Patient not found",
    "code": "PATIENT_NOT_FOUND"
  }
}
```
- Frontend shows user-friendly messages, never raw stack traces
- In production mode, never leak stack trace to client; log it server-side only

## 8. LOGGING STRATEGY

- **Winston** with multiple transports:
  - Console (dev only, colorized)
  - `logs/error.log` (errors only)
  - `logs/combined.log` (all levels)
- Log format: JSON with timestamp, level, message, requestId, userId (if available)
- **Morgan** for HTTP access logs, piped into Winston
- Log every: failed login attempt, role changes, data deletion, payment transactions (audit trail)
- Never log sensitive data (passwords, tokens, full card numbers)

## 9. OPTIMIZATION STRATEGY

- Database indexing on frequently queried columns (email, patient_id, doctor_id, appointment date)
- Prisma `select` only needed fields (avoid over-fetching)
- Pagination on all list endpoints (never return full table)
- Redis caching for dashboard stats (refresh every X minutes)
- Lazy loading + code splitting on frontend (React.lazy)
- Image optimization for uploaded files
- Connection pooling (Prisma handles by default, tune pool size)
- Avoid N+1 queries — use Prisma `include` properly

---

## 10. FOLDER STRUCTURE (Backend)

```
backend/
├── src/
│   ├── config/          (db.js, redis.js, env.js)
│   ├── controllers/     (one per module)
│   ├── services/        (business logic)
│   ├── routes/          (route definitions)
│   ├── middlewares/     (auth, error, validation, rateLimit)
│   ├── validators/      (Zod schemas)
│   ├── utils/           (logger, catchAsync, AppError)
│   ├── prisma/          (schema.prisma, migrations/, seed.js)
│   └── app.js
├── tests/
├── logs/
├── .env.example
├── Dockerfile
└── package.json
```

## 11. FOLDER STRUCTURE (Frontend)

```
frontend/
├── src/
│   ├── components/      (shared UI components)
│   ├── pages/            (per role: admin/, doctor/, patient/, receptionist/)
│   ├── features/          (feature-based: appointments/, patients/, billing/)
│   ├── hooks/
│   ├── lib/               (axios instance, utils)
│   ├── store/              (zustand stores)
│   ├── routes/
│   └── App.jsx
├── .env.example
├── Dockerfile
└── package.json
```

---

## 12. HOW TO USE THESE TWO FILES

- **PROJECT_PLAN.md** (yeh file) — reference rahegi, isay change mat karna, sirf padhna
- **PROGRESS_TRACKER.md** — isay aap (ya jisko bhi yeh plan dein) update karte rahenge. Har module complete hone par `[ ]` ko `[x]` karna hai, aur "Notes" column mein date/issue likh sakte hain

Yeh approach kisi bhi developer (ya khud aap) ko de dein, wo seedha **Phase 0, Step 1** se shuru kar sakta hai aur order follow karte hue end tak pohonch sakta hai.
