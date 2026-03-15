# 🦷 Dentist Appointment App

A full-stack dentist appointment booking system with an Expo React Native frontend and Node.js backend, using MySQL for data persistence.

## Features

- **User Registration & Authentication** — Patients and Dentists with role-based access
- **Appointment Booking** — Multi-step booking with service, date, time, and dentist selection
- **Advance Payment** — 10% deposit at booking (auto-confirms appointment)
- **Dentist Dashboard** — View all appointments, confirm/reject/complete with patient info
- **Push Notifications** — Morning reminder + 1 hour before appointment
- **Client Info Storage** — MySQL2 stores all patient records for future reference

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Expo SDK 55 (React Native), TypeScript, Expo Router |
| Backend | Node.js, Express.js |
| Database | MySQL with mysql2 driver |
| Notifications | expo-notifications + expo-server-sdk |
| Auth | JWT (jsonwebtoken) + bcryptjs |

## Prerequisites

- Node.js 18+
- MySQL Server running locally
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator / Android Emulator / Physical device with Expo Go

## Setup

### 1. Database

```bash
# Start MySQL server and create the database
mysql -u root -p < backend/config/schema.sql
```

Or the backend will auto-create the tables on first startup.

### 2. Backend

```bash
cd backend

# Configure environment
cp .env .env.local   # Edit with your MySQL credentials

# Install dependencies
npm install

# Start development server
npm run dev
```

The server will start on `http://localhost:3001`.

### 3. Mobile App

```bash
cd mobile

# Install dependencies
npm install

# Start Expo
npm start
```

Then:
- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Scan QR code with Expo Go on your phone

### 4. Environment Variables

Edit `backend/.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=dentist_app
DB_PORT=3306
JWT_SECRET=your_secret_key
PORT=3001
```

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register user/dentist | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/profile` | Get profile | Yes |
| POST | `/api/auth/push-token` | Register push token | Yes |
| GET | `/api/appointments/dentists` | List dentists | Yes |
| POST | `/api/appointments` | Book appointment | Yes |
| GET | `/api/appointments/my` | User's appointments | Yes |
| GET | `/api/appointments/all` | All appointments | Dentist |
| PATCH | `/api/appointments/:id/status` | Update status | Dentist |
| PATCH | `/api/appointments/:id/cancel` | Cancel appointment | Yes |
| POST | `/api/payments` | Process payment | Yes |
| GET | `/api/payments/history` | Payment history | Yes |

## App Screens

### Patient
- **Home** — Dashboard with stats, quick actions, services
- **Book** — 3-step booking flow (Service → Date/Time → Confirm & Pay)
- **Appointments** — List with filters and cancel option
- **Payments** — Payment history with stats

### Dentist
- **Dashboard** — All appointments with patient info, filters, action buttons

## Notifications

The app sends two types of push notifications:
1. **Morning Reminder** (8:00 AM) — "You have an appointment today at [time]"
2. **1-Hour Reminder** — "Your appointment is in about 1 hour"

Both are managed by cron jobs in the backend.
