# Hospital Management System (HMS)

A full-stack hospital management system — patient/doctor/appointment/billing/pharmacy/room management with role-based dashboards (Admin, Doctor, Receptionist, Patient), token/queue system, and doctor scheduling.

**Stack:** Node.js + Express + PostgreSQL + Prisma (backend) · React + Vite + Tailwind (frontend)

---

## Suggested GitHub repo name

```
hospital-management-system
```

or, if you want it more specific/brandable: `hms-clinic-manager`, `clinicos`, `hms-fullstack`.

## Pushing this to GitHub

```bash
cd ~/Downloads/project/hospital\ management/hospital-management-system
git init
git add .
git commit -m "Initial commit: full HMS backend + frontend"
git branch -M main
git remote add origin https://github.com/<your-username>/hospital-management-system.git
git push -u origin main
```

> Before your first commit, double-check `backend/.env` and `frontend/.env` are **not** staged (`.gitignore` already excludes them) — only `.env.example` files should be committed.

---

# Local Setup (Ubuntu)

Yeh commands **order mein** apne Ubuntu terminal mein chalayein.

---

## 1. System Tools Install (agar pehle se nahi hain)

```bash
sudo apt update && sudo apt upgrade -y

# Node.js 22 LTS install (via NodeSource)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v && npm -v

# Docker + Docker Compose
sudo apt install -y docker.io docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
# IMPORTANT: is command ke baad terminal close karke dobara kholein (group apply ke liye)

# Git
sudo apt install -y git
git --version
```

---

## 2. Project Files Ko Apni Jagah Rakhein

Maine project structure pehle se bana di hai (zip file mil jayegi). Isay extract karein:

```bash
cd ~/Projects   # ya jahan bhi rakhna ho
unzip hospital-management-system.zip
cd hospital-management-system
```

Agar zip nahi hai aur scratch se folder structure banani ho, yeh commands chalayein:

```bash
mkdir -p hospital-management-system/backend/src/{config,controllers,services,routes,middlewares,validators,utils,prisma}
mkdir -p hospital-management-system/backend/{tests,logs}
mkdir -p hospital-management-system/frontend
cd hospital-management-system
git init
```

---

## 3. Database + Redis Start Karein (Docker)

```bash
docker compose up -d
docker ps   # check karein dono containers (postgres, redis) chal rahe hain
```

---

## 4. Backend Setup

```bash
cd backend
cp .env.example .env
nano .env   # ya koi bhi editor — DATABASE_URL, JWT secrets check/update karein

npm install
```

### JWT secrets generate karne ke liye (terminal mein):

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Yeh output `.env` mein `JWT_ACCESS_SECRET` aur `JWT_REFRESH_SECRET` mein paste karein (dono alag-alag generate karein).

### Prisma setup:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Yeh database mein tables bana dega (users, patients, doctors, appointments, etc.)

### Server run karein:

```bash
npm run dev
```

Browser/curl se test karein:

```bash
curl http://localhost:4000/api/health
```

Agar `"success": true` mile to backend sahi chal raha hai.

---

## 5. Logs Check Karna

```bash
tail -f backend/logs/combined.log
tail -f backend/logs/error.log
```

---

## 6. Code Quality Tools

```bash
cd backend
npm run lint
npm run format
```

---

## 7. Database GUI (Optional but useful)

```bash
npx prisma studio
```

Yeh browser mein database visually dikhayega — `http://localhost:5555`

---

## 8. Frontend Setup

```bash
cd ../frontend    # (backend se bahar nikal kar frontend mein)
cp .env.example .env
npm install
npm run dev
```

Browser mein `http://localhost:5173` khulega. Backend (`npm run dev` in `backend/`) bhi saath mein chalna chahiye.

**Test accounts banane ke liye:** pehle Register page se ek PATIENT account bana lein, phir usi email/password se `psql` ya Prisma Studio se uska role manually `ADMIN` kar dein (ya `/api/auth/register` → login → phir apne pehle ADMIN se `/api/users` endpoint se aur staff banayein).

---

## Project Status

Poora system (backend + frontend, sab 4 roles: Admin, Doctor, Receptionist, Patient) functional hai:

- **Backend:** Auth (JWT + RBAC), Patients, Doctors (+ weekly availability schedule), Appointments (+ token/queue system, conflict + duplicate-per-day checks, reschedule, admin override, delete), Medical Records, Billing/Invoices (+ partial payment tracking), Pharmacy, Rooms, Notifications, File Upload, Dashboard Analytics, Global Search, Audit Logging.
- **Frontend:** Role-based dashboards for all 4 roles, with feature pages for every module above.
- **Security:** Every module has ownership scoping (patients/doctors can only see their own data), rate limiting, input validation, and centralized error handling.

See `PROGRESS_TRACKER.md` for the detailed module-by-module status and testing history.

## Known Gaps / Next Steps (not yet built)

- Automated tests (Jest/Supertest) — Phase 7 was deferred in favor of manual testing throughout
- PDF invoice download
- Forgot/reset password flow
- HTTPS for local dev (optional, mkcert)
- Toast notification system (currently uses browser `alert()`/`confirm()` for feedback)
