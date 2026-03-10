# Healthcare Appointment Scheduler — Architecture

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Architecture Diagram](#2-architecture-diagram)
3. [Layer Breakdown](#3-layer-breakdown)
4. [Frontend Architecture](#4-frontend-architecture)
5. [Backend Architecture](#5-backend-architecture)
6. [Data Layer](#6-data-layer)
7. [Real-Time Layer](#7-real-time-layer)
8. [Webhook System](#8-webhook-system)
9. [External Integrations](#9-external-integrations)
10. [File & Directory Structure](#10-file--directory-structure)
11. [Request Lifecycle](#11-request-lifecycle)
12. [Security Architecture](#12-security-architecture)

---

## 1. System Overview

The Healthcare Appointment Scheduler is a full-stack web application that allows patients to find doctors and book appointments online. It supports in-person, video, and phone consultation types and delivers real-time notifications using WebSockets.

**Runtime:** Node.js (Express.js)  
**Frontend:** React 18 (CDN / Babel-standalone — no build step)  
**Protocol:** HTTP/1.1 + WebSocket (Socket.IO)  
**Storage:** MongoDB (Mongoose) with localStorage fallback for offline/demo mode  
**Deployment:** Docker-ready, single container

---

## 2. Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          BROWSER (Client)                               │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │              React 18 SPA (Babel-standalone, CDN)                │   │
│  │                                                                  │   │
│  │  ┌────────────┐  ┌──────────────┐  ┌────────────────────────┐   │   │
│  │  │  App Shell │  │  BookingModal│  │   NotificationPanel    │   │   │
│  │  │  + Routing │  │ + Success UI │  │   + Bell Badge         │   │   │
│  │  └────────────┘  └──────────────┘  └────────────────────────┘   │   │
│  │                                                                  │   │
│  │  ┌───────────────┐  ┌─────────────────┐  ┌──────────────────┐  │   │
│  │  │  DoctorsList  │  │  AppointmentList │  │  Auth / Profile  │  │   │
│  │  └───────────────┘  └─────────────────┘  └──────────────────┘  │   │
│  │                                                                  │   │
│  │  State: React useState / useCallback / useEffect                │   │
│  │  Persistence: localStorage (offline) / Firebase (cloud)        │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                  │ REST (fetch)             ▲ Socket.IO events          │
└──────────────────┼──────────────────────────┼──────────────────────────┘
                   │                          │
                   ▼                          │
┌─────────────────────────────────────────────────────────────────────────┐
│                        NODE.JS / EXPRESS SERVER                         │
│                          (server.js — port 5000)                        │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                       Middleware Stack                           │   │
│  │   cors()  →  express.json()  →  express.urlencoded()            │   │
│  │   →  express.static('./public')  →  Routes                      │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌───────────────┐  ┌────────────────┐  ┌───────────────────────────┐  │
│  │  /api/auth    │  │ /api/doctors   │  │    /api/appointments       │  │
│  │  auth.js      │  │  doctors.js    │  │    appointments.js         │  │
│  │  (JWT / bcrypt)│  │  (search, prof)│  │  (CRUD + webhook fire)    │  │
│  └───────────────┘  └────────────────┘  └───────────────────────────┘  │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │               /api/webhooks  (webhooks.js)                       │   │
│  │    register · list · delete · test · events                      │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │              Socket.IO Server (real-time layer)                  │   │
│  │   join_room → appointment_booked → appointment_update broadcast  │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │              Webhook Service (webhookService.js)                 │   │
│  │   sendWebhook() · fireWebhooks() · event helpers                 │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          ▼                    ▼                    ▼
  ┌───────────────┐   ┌────────────────┐   ┌──────────────────┐
  │   MongoDB     │   │   Firebase     │   │  External SaaS   │
  │  (Mongoose)   │   │  (Auth + DB)   │   │  Stripe / Twilio │
  │  Appointments │   │  (optional)    │   │  / Nodemailer    │
  │  Doctors      │   └────────────────┘   └──────────────────┘
  │  Users        │
  │  Notifications│
  └───────────────┘
```

---

## 3. Layer Breakdown

| Layer | Technology | Responsibility |
|---|---|---|
| **Presentation** | React 18, Lucide Icons, Custom CSS | UI rendering, state management, UX |
| **API Gateway** | Express.js 4.x | Route handling, request validation, response formatting |
| **Business Logic** | Route controllers (inline) | Appointment booking rules, doctor search, auth flows |
| **Service Layer** | `webhookService.js` | Outgoing HTTP POST to external webhook endpoints |
| **Real-Time** | Socket.IO 4.x | Live appointment updates broadcast to connected clients |
| **Data Access** | Mongoose 7.x | MongoDB document operations via schemas |
| **Persistence** | MongoDB | Primary database |
| **Auth** | bcryptjs + jsonwebtoken | Password hashing + stateless JWT sessions |
| **Notifications** | Nodemailer, Twilio SDK | Email & SMS delivery |
| **Payments** | Stripe SDK | Payment processing |

---

## 4. Frontend Architecture

### Single-File React App

The entire frontend is `public/index.html` — a single HTML file that loads React 18, ReactDOM, Babel-standalone (JSX transpiler), and Lucide icons from CDN. There is **no build step**.

```
public/
├── index.html              ← Main SPA (all React components inline)
├── index-react.html        ← Alternate entry (legacy)
├── api-docs.html           ← API documentation page
├── manifest.json           ← PWA manifest
├── css/
│   ├── styles.css          ← Base / vanilla CSS
│   ├── react-styles.css    ← Component-scoped React CSS
│   └── responsive.css      ← Media query breakpoints
└── js/
    ├── app.js              ← Vanilla JS bootstrap
    ├── appointments.js     ← Appointment logic (vanilla)
    ├── doctors.js          ← Doctor directory logic
    └── ui.js               ← UI helpers
```

### Component Tree

```
App
├── Header (navigation, auth state)
├── DoctorsList
│   └── DoctorCard × N
│       └── [triggers BookingModal]
├── BookingModal
│   ├── BookingForm (step 1 — date, time, type)
│   └── SuccessConfirmation (step 2 — confirmation overlay)
├── AppointmentsList
│   └── AppointmentCard × N
├── NotificationPanel
│   └── NotificationItem × N
└── AuthModal (login / register)
```

### State Management

React hooks (`useState`, `useEffect`, `useCallback`) manage all state. No external state library (Redux/Zustand) is used. Key state flows:

- `notifications` array lives in `App`, mutated via `addNotification` callback passed as prop
- `showSuccess` + `successDetails` live in `BookingModal`, toggled after `handleSubmit`
- localStorage persists appointments and user session in offline mode

---

## 5. Backend Architecture

### Entry Point: `server.js`

```
server.js
└── Express app
    ├── Middleware (cors, json, static, urlencoded)
    ├── Socket.IO server (attached to http.Server)
    ├── GET  /                       → serve index.html
    ├── GET  /api/health             → health check
    ├── POST /api/auth/...           → auth.js
    ├── GET/POST/DELETE /api/appointments → appointments.js
    ├── GET  /api/doctors            → doctors.js
    └── POST/GET/DELETE /api/webhooks → webhooks.js
```

### Route Modules

| File | Mount Point | Key Endpoints |
|---|---|---|
| `src/routes/auth.js` | `/api/auth` | `POST /register`, `POST /login`, `POST /forgot-password` |
| `src/routes/appointments.js` | `/api/appointments` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` |
| `src/routes/doctors.js` | `/api/doctors` | `GET /` (with filters), `GET /:id`, `GET /:id/availability` |
| `src/routes/webhooks.js` | `/api/webhooks` | `GET /`, `POST /register`, `DELETE /:id`, `POST /test`, `GET /events` |

### Service Modules

| File | Responsibility |
|---|---|
| `src/services/webhookService.js` | Sends outgoing HTTP/HTTPS POST to registered webhook URLs; collects URLs from env vars; `Promise.allSettled` for parallel delivery |

---

## 6. Data Layer

### MongoDB Schemas

```
MongoDB Database: healthcare_scheduler
├── users          (User.js schema)
├── doctors        (Doctor.js schema)
├── appointments   (Appointment.js schema)
└── notifications  (Notification.js schema)
```

### Schema Summary

**User**
```
userId, email, passwordHash, firstName, lastName, dateOfBirth,
phone, address, role (patient|doctor|admin),
medicalHistory[], allergies[], medications[],
insurance { provider, policyNumber, groupNumber, memberId },
emergencyContact { name, phone, relationship },
preferences { emailNotifications, smsNotifications, pushNotifications }
```

**Doctor**
```
doctorId, firstName, lastName, email, specialty, qualifications[],
licenseNumber, yearsOfExperience, hospitalAffiliations[],
rating (0-5), reviewCount,
availableSlots[{ date, startTime, endTime, type, available }],
consultationFees { inPerson, video, phone },
isVerified
```

**Appointment**
```
appointmentId, patientId, doctorId,
appointmentType (in-person|video|phone),
preferredDate, preferredTime, reason, status (scheduled|completed|cancelled|rescheduled),
notes, attachments[], consultationNotes, diagnosis, prescriptions[],
createdAt, updatedAt, cancelledAt, completedAt
```

**Notification**
```
notificationId, userId, doctorId?,
type (reminder|appointment_confirmation|message|system),
title, message, read, deliveryMethod (email|sms|push|in-app)[],
relatedAppointmentId?, scheduledFor, sentAt, readAt
```

### Offline / Demo Mode

When MongoDB is not configured, the frontend stores data in `localStorage` and the server operates in a stateless mock mode (routes return hardcoded sample data). Firebase can optionally replace MongoDB for cloud storage.

---

## 7. Real-Time Layer

Socket.IO is layered on top of the same HTTP server as Express:

```
http.createServer(app)  →  socketIO(server, { cors })
```

### Events

| Event (Client → Server) | Purpose |
|---|---|
| `join_room` | Patient subscribes to a room (e.g., their userId) |
| `appointment_booked` | Client triggers notification to room |

| Event (Server → Client) | Purpose |
|---|---|
| `appointment_update` | Broadcasts booking/update data to subscribed room |

---

## 8. Webhook System

When an appointment is booked or cancelled via the REST API, `webhookService.js` POSTs a JSON payload to all configured external URLs.

### Payload Format

```json
{
  "event": "appointment.booked",
  "timestamp": "2026-03-10T12:00:00.000Z",
  "data": {
    "id": "apt_1234567890",
    "doctorId": "dr_001",
    "date": "2026-03-20",
    "time": "14:30",
    "type": "video"
  }
}
```

### Supported Events

| Event | Trigger |
|---|---|
| `appointment.booked` | `POST /api/appointments` succeeds |
| `appointment.cancelled` | `DELETE /api/appointments/:id` succeeds |
| `appointment.rescheduled` | `PUT /api/appointments/:id` updates date/time |
| `payment.received` | Payment confirmed |
| `webhook.test` | `POST /api/webhooks/test` called |

### URL Configuration

Webhook URLs are read from environment variables:

```
WEBHOOK_URL=https://endpoint1.com/hook,https://endpoint2.com/hook
WEBHOOK_URL_1=https://third-endpoint.com/hook
```

All registered URLs receive the event in parallel via `Promise.allSettled`.

---

## 9. External Integrations

| Integration | SDK / Module | Use Case | Status |
|---|---|---|---|
| **MongoDB** | `mongoose` | Primary database | Optional (demo uses mock data) |
| **Firebase** | Firebase CDN | Auth + Firestore alternative | Optional (requires API keys) |
| **Stripe** | `stripe` | Payment processing | Wired, not activated |
| **Twilio** | `twilio` | SMS appointment reminders | Wired, not activated |
| **Nodemailer** | `nodemailer` | Email notifications | Wired, not activated |
| **Socket.IO** | `socket.io` | Real-time updates | Active |

---

## 10. File & Directory Structure

```
Healthcare-Scheduler/
│
├── server.js                      ← Express + Socket.IO entry point
├── package.json                   ← Dependencies & npm scripts
├── Dockerfile                     ← Docker container definition
├── docker-compose.yml             ← Multi-service compose (app + MongoDB)
├── .env.example                   ← Environment variable template
│
├── public/                        ← Static files served by Express
│   ├── index.html                 ← Main React SPA (all components inline)
│   ├── index-react.html           ← Alternate React entry
│   ├── api-docs.html              ← Human-readable API docs
│   ├── manifest.json              ← PWA manifest
│   ├── css/
│   │   ├── styles.css             ← Global base styles
│   │   ├── react-styles.css       ← React component styles + animations
│   │   └── responsive.css         ← Mobile-first breakpoints
│   ├── js/
│   │   ├── app.js                 ← Vanilla JS app bootstrap
│   │   ├── appointments.js        ← Client-side appointment logic
│   │   ├── doctors.js             ← Doctor directory logic
│   │   └── ui.js                  ← DOM helpers
│   └── docs/
│       └── production-requirement.md
│
└── src/                           ← Server-side source
    ├── routes/
    │   ├── auth.js                ← Authentication (register, login)
    │   ├── appointments.js        ← Appointment CRUD + webhook fire
    │   ├── doctors.js             ← Doctor directory & availability
    │   └── webhooks.js            ← Webhook management API
    ├── models/
    │   ├── User.js                ← User/patient schema
    │   ├── Doctor.js              ← Healthcare provider schema
    │   ├── Appointment.js         ← Appointment schema
    │   └── Notification.js        ← Notification schema
    ├── services/
    │   └── webhookService.js      ← Outgoing webhook HTTP engine
    ├── controllers/               ← (reserved for controller extraction)
    └── middleware/                ← (reserved for auth middleware)
```

---

## 11. Request Lifecycle

### Booking an Appointment

```
Browser
  └─ handleSubmit() in BookingModal
       └─ fetch('POST /api/appointments', appointmentData)
            └─ Express router (appointments.js)
                 ├─ Validate required fields
                 ├─ Create appointment object
                 ├─ Save to DB (MongoDB / localStorage)
                 ├─ webhookAppointmentBooked(appointment)  ← async, non-blocking
                 │    └─ fireWebhooks('appointment.booked', data)
                 │         └─ sendWebhook(url, payload) × N (parallel)
                 └─ res.status(201).json(appointment)
                      └─ Back to BookingModal
                           ├─ addNotification(...)   ← updates bell badge
                           └─ setShowSuccess(true)   ← shows SuccessConfirmation
```

### Real-Time Update Flow

```
Server route handler
  └─ io.to(room).emit('appointment_update', data)
       └─ Socket.IO broadcasts to all sockets in that room
            └─ Browser socket.on('appointment_update')
                 └─ React state update → UI re-render
```

---

## 12. Security Architecture

| Concern | Mechanism |
|---|---|
| **Authentication** | JWT (HS256), 7-day expiry, stored client-side |
| **Password storage** | bcryptjs with salt rounds = 10 |
| **Transport security** | HTTPS (when deployed behind reverse proxy / nginx) |
| **CORS** | `cors()` middleware; origin restricted to `FRONTEND_URL` env var |
| **Input validation** | Required-field checks on all POST endpoints |
| **Webhook security** | `X-Healthcare-Webhook` header on outgoing requests; `X-Webhook-Timestamp` for replay detection |
| **Error handling** | Global error handler; stack traces not exposed to client |
| **Secrets** | All keys via `.env` (dotenv) — never hardcoded |

> **Production hardening required:** Add rate limiting (`express-rate-limit`), helmet.js headers, webhook HMAC signature verification, and database connection auth before going live.
