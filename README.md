# Hospital Management System (HMS)

A full-stack, role-based hospital management system built with a modern JavaScript stack. It covers the core operational workflow of a small-to-mid-size clinic or hospital: patient registration, doctor scheduling, appointment booking with a live token/queue system, medical records, billing, pharmacy inventory, and room/bed management.

Four distinct dashboards are provided out of the box — **Admin**, **Doctor**, **Receptionist**, and **Patient** — each scoped to only the data and actions relevant to that role.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Database Schema (ER Diagram)](#database-schema-er-diagram)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Default Roles & Access](#default-roles--access)
- [API Overview](#api-overview)
- [Security](#security)
- [Roadmap](#roadmap)
- [License](#license)

---

## Features

### Admin
- Full CRUD on patients, doctors, staff accounts, pharmacy inventory, and rooms
- Set and edit doctor weekly availability schedules
- Dashboard with live stats: patient/doctor counts, today's appointments, monthly revenue, low-stock medicines, room occupancy
- Override terminal appointment statuses (e.g. revert an accidental cancellation)
- Full medical record CRUD, admin-only record deletion
- Global search across patients and doctors
- Audit log of all mutating actions across the system

### Doctor
- View and manage their own appointment queue for the day (token-based)
- Update appointment status (confirm / complete)
- Create and edit their own medical records for patients
- Cannot view or modify another doctor's data (enforced server-side)

### Receptionist
- Register walk-in patients and book appointments on their behalf
- Generate and update invoices, track partial payments
- Dispense pharmacy stock
- Admit / discharge patients to rooms
- Check any doctor's current queue status

### Patient
- Self-register (always created as a `PATIENT` role — cannot escalate privileges)
- Book, reschedule, and cancel their own appointments within a doctor's available hours
- Choose to pay at booking or after consultation
- View their own medical records and invoices (read-only)
- Receive in-app + email notifications when an appointment is confirmed

### Cross-cutting
- Doctor-day token/queue numbering (e.g. "Now serving token #4 of 9 today")
- Duplicate-booking prevention (same patient + same doctor + same day)
- Doctor availability windows enforced on both booking and rescheduling
- Soft-delete (deactivate) for patients/doctors — history is never destroyed
- File uploads for prescriptions/reports/photos

---

## Architecture

```mermaid
graph TB
    subgraph Client["Client"]
        A["React 19 + Vite Frontend<br/>Tailwind · Zustand · React Router"]
    end

    subgraph API["Express API — Node.js 22"]
        B["Routes"] --> C["Middlewares<br/>Auth (JWT) · Zod Validation · Rate Limit · Audit Logger"]
        C --> D["Controllers"]
        D --> E["Services<br/>Business Logic"]
    end

    subgraph Data["Data Layer"]
        F[("PostgreSQL 17<br/>via Prisma ORM")]
        G[("Redis<br/>Logout Token Blacklist")]
    end

    H["SMTP<br/>Email Notifications"]

    A -- "HTTPS REST + JWT Bearer" --> B
    E --> F
    C -. "blacklist on logout" .-> G
    E -. "appointment confirmed" .-> H
```

**Request flow:** every API call passes through Helmet/CORS → rate limiter → JWT auth middleware → Zod validation → role-based access control → controller → service (business logic + ownership checks) → Prisma → PostgreSQL. Mutating requests are also recorded by a global audit-logging middleware.

---

## Database Schema (ER Diagram)

```mermaid
erDiagram
    USER ||--o| PATIENT : "has profile"
    USER ||--o| DOCTOR : "has profile"
    USER ||--o{ AUDIT_LOG : performs
    USER ||--o{ NOTIFICATION : receives
    PATIENT ||--o{ APPOINTMENT : books
    DOCTOR ||--o{ APPOINTMENT : attends
    DOCTOR }o--o| DEPARTMENT : "belongs to"
    APPOINTMENT ||--o| MEDICAL_RECORD : generates
    APPOINTMENT ||--o| INVOICE : "billed as"
    PATIENT ||--o{ MEDICAL_RECORD : has
    DOCTOR ||--o{ MEDICAL_RECORD : authors
    PATIENT ||--o{ INVOICE : owes
    PATIENT ||--o{ ROOM : occupies

    USER {
        uuid id PK
        string name
        string email UK
        string passwordHash
        enum role
        boolean isActive
    }
    PATIENT {
        uuid id PK
        uuid userId FK
        date dob
        string gender
        string bloodGroup
        string address
        string medicalHistory
    }
    DOCTOR {
        uuid id PK
        uuid userId FK
        string specialization
        int experienceYears
        decimal consultationFee
        json availability
        uuid departmentId FK
    }
    DEPARTMENT {
        uuid id PK
        string name UK
    }
    APPOINTMENT {
        uuid id PK
        uuid patientId FK
        uuid doctorId FK
        datetime date
        enum status
        int tokenNumber
        enum paymentPreference
    }
    MEDICAL_RECORD {
        uuid id PK
        uuid patientId FK
        uuid doctorId FK
        uuid appointmentId FK
        string diagnosis
        string prescription
    }
    INVOICE {
        uuid id PK
        uuid patientId FK
        uuid appointmentId FK
        json items
        decimal totalAmount
        decimal paidAmount
        enum paymentStatus
    }
    ROOM {
        uuid id PK
        string roomNo UK
        string type
        enum status
        uuid patientId FK
    }
    MEDICINE {
        uuid id PK
        string name
        int stockQty
        decimal price
        date expiryDate
    }
    NOTIFICATION {
        uuid id PK
        uuid userId FK
        string message
        boolean readStatus
    }
    AUDIT_LOG {
        uuid id PK
        uuid userId FK
        string action
        string entity
    }
```

> `MEDICINE` has no foreign-key relations — it's a standalone inventory table referenced only by dispensing operations.

---

## Tech Stack

**Backend**
- Node.js 22 + Express 5
- PostgreSQL 17 + Prisma ORM
- Redis (token blacklisting on logout)
- JWT (access + refresh tokens), Argon2 password hashing
- Zod request validation
- Winston + Morgan logging
- Helmet, CORS, rate limiting

**Frontend**
- React 19 + Vite
- Tailwind CSS
- Zustand (state management)
- React Router v7
- Axios (with automatic token refresh interceptor)
- Lucide icons

**Infrastructure**
- Docker Compose (PostgreSQL + Redis for local development)

---

## Project Structure

```
hospital-management-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Prisma client, Redis, mail transport
│   │   ├── controllers/     # Request handlers
│   │   ├── services/        # Business logic
│   │   ├── routes/          # Express route definitions
│   │   ├── middlewares/     # Auth, validation, error handling, audit logging
│   │   ├── validators/      # Zod schemas
│   │   ├── utils/           # Logger, error classes, helpers
│   │   └── prisma/          # schema.prisma + migrations
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/           # Route-level page components
│   │   ├── components/      # Reusable UI components
│   │   ├── store/           # Zustand auth store
│   │   ├── lib/              # Axios instance
│   │   └── routes/          # Protected route wrapper
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## Prerequisites

- Node.js ≥ 22 (LTS)
- Docker & Docker Compose (for PostgreSQL + Redis), or your own local instances of both
- Git

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/hospital-management-system.git
cd hospital-management-system
```

### 2. Start PostgreSQL and Redis

```bash
docker compose up -d
docker ps   # confirm both containers are running
```

### 3. Backend setup

```bash
cd backend
cp .env.example .env
```

Generate secure JWT secrets and paste them into `.env` (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`):

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Install dependencies, run migrations, and start the server:

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Verify it's running:

```bash
curl http://localhost:4000/api/health
```

### 4. Frontend setup

In a separate terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### 5. Create your first admin account

The public registration endpoint always creates a `PATIENT` account (by design — see [Security](#security)). To get an admin account:

1. Register a normal account via the frontend or `POST /api/auth/register`.
2. Open the database directly (`npx prisma studio` from `backend/`, table `users`) and change that user's `role` to `ADMIN`.
3. Log back in — you'll now land on the Admin dashboard, and can create further staff accounts (Doctor, Receptionist, Admin) through the app itself via `POST /api/users` or the Doctors page.

---

## Environment Variables

**`backend/.env`**

| Variable | Description |
|---|---|
| `PORT` | Backend server port (default `4000`) |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Random secrets for signing tokens |
| `JWT_ACCESS_EXPIRES_IN` / `JWT_REFRESH_EXPIRES_IN` | Token lifetimes |
| `CLIENT_URL` | Frontend origin, used for CORS |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Email delivery (optional — app degrades gracefully without it) |

**`frontend/.env`**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL (default `http://localhost:4000/api`) |

See `.env.example` in each folder for a ready-to-copy template.

---

## Available Scripts

**Backend** (`cd backend`)

| Command | Description |
|---|---|
| `npm run dev` | Start the API with hot-reload (nodemon) |
| `npm start` | Start the API in production mode |
| `npm run lint` | Run ESLint |
| `npm run format` | Run Prettier |
| `npx prisma studio` | Open a visual database browser |
| `npx prisma migrate dev` | Run/create database migrations |

**Frontend** (`cd frontend`)

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

---

## Default Roles & Access

| Role | Can do |
|---|---|
| `ADMIN` | Everything — full system access, including staff account management and overriding locked appointment states |
| `DOCTOR` | Manage only their own appointments and the medical records they authored |
| `RECEPTIONIST` | Register patients, book/manage appointments, billing, pharmacy dispensing, room admission |
| `PATIENT` | Book/manage their own appointments, view their own records and bills |

All list/detail endpoints are scoped server-side by role — a Doctor or Patient cannot access another user's data by manipulating query parameters or IDs, even if the frontend didn't block it.

---

## API Overview

All endpoints are prefixed with `/api`. Authentication is via a JWT Bearer token in the `Authorization` header, obtained from `POST /api/auth/login`.

| Resource | Base path |
|---|---|
| Auth | `/api/auth` |
| Staff/user management (admin) | `/api/users` |
| Patients | `/api/patients` |
| Doctors | `/api/doctors` |
| Appointments (+ queue) | `/api/appointments` |
| Medical records | `/api/medical-records` |
| Invoices/billing | `/api/invoices` |
| Pharmacy | `/api/medicines` |
| Rooms | `/api/rooms` |
| Notifications | `/api/notifications` |
| File uploads | `/api/uploads` |
| Dashboard stats | `/api/dashboard` |
| Global search | `/api/search` |

---

## Security

- Passwords hashed with Argon2
- JWT access + refresh token flow with Redis-backed logout blacklisting
- Every request body validated with Zod before it reaches business logic
- Role-based access control enforced in middleware on every route
- Public registration is hard-coded to the `PATIENT` role — the `role` field is never accepted from client input, closing a privilege-escalation path
- Ownership checks on every resource (patients see only their own records/bills/appointments; doctors see only their own patients/appointments/records)
- Rate limiting on authentication endpoints
- Helmet security headers, CORS restricted to the configured frontend origin
- Soft-delete (deactivate) instead of hard-delete for patient/doctor accounts to preserve medical history integrity
- All mutating requests logged to an audit trail

---

## Roadmap

Not yet implemented — contributions welcome:

- [ ] Automated test suite (Jest + Supertest)
- [ ] PDF invoice generation/download
- [ ] Forgot/reset password flow
- [ ] Toast notification system (currently uses native browser dialogs)
- [ ] HTTPS for local development
- [ ] Payment gateway integration (currently payment status is tracked manually)

---

## License

This project is provided as-is for educational and portfolio purposes. Add a license of your choice (MIT is a common default) before publishing publicly.
