# Sweety — Blood Glucose Tracker

A full-stack web application for diabetes patients to log up to 4 blood glucose readings per day and view Daily, Month-to-Date, and Previous Month reports.

Built with **Node.js + Express**, **PostgreSQL**, and **React (Vite)**.

---

## Features

### Required Features
- **Authentication**: Register with name, email, and password (hashed with `bcrypt`), log in with JWT, and strict per-user data isolation.
- **Readings Management**: Add, view, edit, and delete blood glucose readings (`date`, `slot`, `value` in mg/dl).
  - Supported slots: `Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`.
  - Client-side and server-side validation:
    - Required integer value between `40` and `600` mg/dl
    - Maximum 4 readings per day
    - Only 1 reading per slot per day
    - Date cannot be in the future
- **Reports**:
  - **Daily**: Selected date (highest, lowest, average to 1 decimal, count, and slot-by-slot reading list)
  - **Month-to-Date**: 1st of the selected month through the selected date
  - **Previous Month**: Entire previous calendar month
  - Friendly empty states when no readings exist in a range

### Bonus Features Included
- **Pagination** on `GET /api/readings?page=1&limit=20`
- **Month-to-Date Line Chart** using Recharts
- **Frontend Unit Tests** with React Testing Library + Vitest (`ReadingForm.test.jsx`)
- **Backend API & Validation Tests** with Vitest + Supertest
- **Docker Compose** setup for PostgreSQL, Express API, and React (Nginx)

---

## Tech Stack

- **Backend**: Node.js, Express, `pg` (PostgreSQL), `bcrypt`, `jsonwebtoken`, `cors`, `dotenv`
- **Database**: PostgreSQL 16
- **Frontend**: React 18, React Router, Recharts, Lucide Icons, Vite
- **Testing**: Vitest, Supertest, React Testing Library

---

## Prerequisites

- **Node.js** v18+ (tested on v20)
- **PostgreSQL** 14+ (or Docker Desktop)

---

## Setup & Installation (Local)

### 1. Clone and configure environment variables

```bash
cp .env.example .env
cp server/.env.example server/.env
```

Update `DATABASE_URL` and `JWT_SECRET` in `server/.env` (and `.env` if needed) to match your local PostgreSQL credentials.

### 2. Create the PostgreSQL database

```sql
CREATE DATABASE sweety;
```

### 3. Install dependencies & run migrations + seed

```bash
# Backend
cd server
npm install
npm run migrate
npm run seed

# Frontend
cd ../client
npm install
```

Demo user created by the seed script:
- **Email**: `demo@sweety.app`
- **Password**: `Password123!`

### 4. Run the application

In one terminal (Backend API on `http://localhost:5000`):
```bash
cd server
npm run dev
```

In a second terminal (Frontend on `http://localhost:5173`):
```bash
cd client
npm run dev
```

---

## Running with Docker (Optional)

```bash
docker compose up --build
```

Then seed the database inside the running server container:
```bash
docker compose exec server npm run seed
```

Open `http://localhost:5173` in your browser.

---

## Running Tests

### Backend tests (Vitest + Supertest)
```bash
cd server
npm test
```

### Frontend tests (Vitest + React Testing Library)
```bash
cd client
npm test
```

### Frontend production build check
```bash
cd client
npm run build
```

---

## Notes (Assumptions & Future Improvements)

### Assumptions
- **Date handling & timezones**: Dates are stored as PostgreSQL `DATE` (`YYYY-MM-DD`) and parsed as plain strings (`pg` type parser OID `1082`) so readings never shift across days due to UTC/local timezone conversions. "Date cannot be in the future" is checked against the local calendar date (`YYYY-MM-DD`).
- **Authentication**: JWT Bearer tokens are stored in `localStorage` for simplicity in a single-page app. In a stricter production environment, `httpOnly` secure cookies with CSRF protection would be preferred.
- **4 readings/day rule**: Enforced both at the application layer (explicit friendly error messages) and at the database level via `UNIQUE (user_id, reading_date, slot)` and a `CHECK` constraint on the 4 allowed slots.

### What I Would Improve With More Time
- Add end-to-end tests (Playwright) against a real test PostgreSQL database.
- Add Redis caching for `/api/reports` with cache invalidation on reading create/update/delete.
- Add CSV/PDF export for monthly reports to share with a doctor.
- Support configurable target glucose ranges per user and optional doctor role view.
