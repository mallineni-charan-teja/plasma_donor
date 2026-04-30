# VitalPlasma – Plasma Donor Management System

Production-ready **3-tier MERN** app (React + Tailwind, Express REST APIs, MongoDB/Mongoose) with **JWT auth**, **role-based dashboards** (donor/hospital/admin), **donor matching**, and **real-time in-app notifications** (Socket.IO).

## Prerequisites

- Node.js (you have it)
- **Local MongoDB** running on your machine
  - Default URI used: `mongodb://127.0.0.1:27017/vitalplasma`

## Quick start (local MongoDB)

1. Create env file for backend:

   - Copy `server/.env.example` to `server/.env`
   - Keep `MONGO_URI` pointing to your local DB (already set in the example)

2. Install dependencies (root workspaces):

   ```bash
   npm install
   ```

3. Start both backend + frontend:

   ```bash
   npm run dev
   ```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000` (health: `GET /api/health`)

## Roles and flows

- **Donor**
  - Register → create donor profile → toggle availability → receive notifications → accept/reject requests
- **Hospital**
  - Register → create hospital profile → search donors → create request → system notifies matching donors
- **Admin**
  - Register as admin (local dev) → manage users → monitor requests

## API overview

- **Auth**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- **Donor**
  - `POST /api/donor/create`
  - `PUT /api/donor/update`
  - `GET /api/donor`
- **Hospital**
  - `POST /api/hospital/create`
  - `GET /api/hospital`
- **Requests**
  - `POST /api/request` (hospital)
  - `GET /api/request` (role-aware)
  - `GET /api/request/:id`
  - `PUT /api/request/:id/respond` (donor accept/reject)
- **Search**
  - `GET /api/search?bloodGroup=&location=&availability=` (hospital/admin)
- **Notifications**
  - `GET /api/notify` (my notifications)
  - `POST /api/notify` (hospital/admin manual send)
  - `PUT /api/notify/:id/read`

