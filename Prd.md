# Healthcare Appointment Scheduler — Product Requirements Document (PRD)

**Version:** 1.0  
**Date:** March 10, 2026  
**Status:** MVP — Active Development  

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [Product Vision](#2-product-vision)
3. [Target Users](#3-target-users)
4. [Goals & Success Metrics](#4-goals--success-metrics)
5. [User Stories](#5-user-stories)
6. [Functional Requirements](#6-functional-requirements)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Feature Prioritization — MoSCoW](#8-feature-prioritization--moscow)
9. [MVP Scope](#9-mvp-scope)
10. [Out of Scope (v1)](#10-out-of-scope-v1)
11. [UI/UX Requirements](#11-uiux-requirements)
12. [Integration Requirements](#12-integration-requirements)
13. [Constraints & Assumptions](#13-constraints--assumptions)
14. [Roadmap](#14-roadmap)
15. [Acceptance Criteria](#15-acceptance-criteria)

---

## 1. Problem Statement

Patients today face significant friction when trying to book healthcare appointments:

- Phone-based booking during office hours only
- No visibility into doctor availability before calling
- No immediate booking confirmation or reminders
- No ability to choose appointment type (in-person, video, phone)
- Missed appointments due to lack of automated reminders
- No unified view of past and upcoming appointments

Healthcare providers lose revenue from no-shows (estimated 5–10% of appointments) and spend administrative staff hours manually managing bookings.

**This platform solves these problems** by providing a self-service, 24/7 appointment booking system with real-time confirmations, notifications, and automated reminders.

---

## 2. Product Vision

> "To become the trusted bridge between patients and healthcare providers — making quality healthcare accessible through intuitive, always-available appointment scheduling."

The Healthcare Appointment Scheduler enables patients to browse verified doctors, book consultations of any type, and receive instant confirmations and reminders — all without calling an office or waiting on hold.

---

## 3. Target Users

### Primary Users

#### 3.1 Patient (End User)
**Profile:** Adults aged 25–65 who need to schedule healthcare appointments  
**Goals:**
- Find the right doctor quickly by specialty, availability, and rating
- Book, reschedule, or cancel appointments at any time
- Receive confirmation and reminders so they don't miss appointments
- Choose between in-person, video, or phone consultations

**Pain Points:**
- Currently must call during office hours
- Hard to compare doctors and fees before committing
- No digital record of past appointments

---

#### 3.2 Healthcare Provider / Doctor
**Profile:** Licensed physicians, specialists, and allied health professionals  
**Goals:**
- Manage availability and reduce scheduling admin work
- Reduce no-shows through automated reminders
- Receive patient appointment data before the consultation

**Pain Points:**
- No-show rates affect revenue
- Manual phone scheduling wastes staff time
- No visibility into upcoming bookings without checking the front desk

---

#### 3.3 Clinic Administrator
**Profile:** Office managers, practice administrators  
**Goals:**
- Monitor and manage all appointments across doctors
- Configure doctor profiles and availability
- Export booking reports

---

### Secondary Users

#### 3.4 Integration Consumers (Developers / Other Systems)
**Profile:** Third-party systems (CRMs, EMRs, billing platforms) that need appointment event data  
**Goals:**
- Receive real-time appointment events via webhooks
- Integrate appointment data into their own workflows

---

## 4. Goals & Success Metrics

### Business Goals

| Goal | Metric | Target |
|---|---|---|
| Reduce no-show rate | % of appointments missed | < 5% (from ~10% baseline) |
| Increase booking efficiency | Avg. time to book appointment | < 3 minutes |
| Increase patient satisfaction | Post-booking satisfaction score | ≥ 4.2/5 |
| Drive adoption | Monthly active patients | 500+ in first 3 months |
| Reduce admin overhead | Calls handled by staff for bookings | -60% |

### Technical Goals

| Goal | Metric | Target |
|---|---|---|
| Availability | System uptime | ≥ 99.5% |
| Response time | API p95 latency | < 500ms |
| Scalability | Concurrent users supported | 500+ |
| Real-time delivery | Socket.IO notification latency | < 200ms |
| Webhook reliability | Successful delivery rate | ≥ 98% |

---

## 5. User Stories

### Patient Stories

| ID | Story | Priority |
|---|---|---|
| P-01 | As a patient, I want to search for doctors by specialty so I can find the right care | Must Have |
| P-02 | As a patient, I want to see a doctor's rating, experience, and fees before booking | Must Have |
| P-03 | As a patient, I want to book an appointment with a specific date, time, and consultation type | Must Have |
| P-04 | As a patient, I want to receive an instant confirmation after booking | Must Have |
| P-05 | As a patient, I want to see a notification in the app after booking | Must Have |
| P-06 | As a patient, I want to cancel an appointment if my plans change | Must Have |
| P-07 | As a patient, I want to view all my upcoming appointments in one place | Must Have |
| P-08 | As a patient, I want to register an account so my bookings are saved | Should Have |
| P-09 | As a patient, I want to receive a reminder before my appointment | Should Have |
| P-10 | As a patient, I want to reschedule an existing appointment | Should Have |
| P-11 | As a patient, I want to add my insurance information to my profile | Could Have |
| P-12 | As a patient, I want to pay for my consultation online | Could Have |

### Doctor Stories

| ID | Story | Priority |
|---|---|---|
| D-01 | As a doctor, I want my profile to show my specialty, bio, and fees | Must Have |
| D-02 | As a doctor, I want to set my available time slots | Should Have |
| D-03 | As a doctor, I want to receive notifications when a patient books with me | Should Have |

### Admin Stories

| ID | Story | Priority |
|---|---|---|
| A-01 | As an admin, I want to register and verify doctor profiles | Should Have |
| A-02 | As an admin, I want to view all appointments across the platform | Should Have |

### Integration Stories

| ID | Story | Priority |
|---|---|---|
| I-01 | As a developer, I want to register a webhook URL to receive appointment events | Must Have |
| I-02 | As a developer, I want the payload to include appointment details and a timestamp | Must Have |
| I-03 | As a developer, I want to test my webhook endpoint before going live | Must Have |

---

## 6. Functional Requirements

### 6.1 Doctor Discovery

- **DR-01:** The system shall display a list of doctors with name, specialty, rating, experience, and consultation fees.
- **DR-02:** The system shall support filtering doctors by specialty (partial text match).
- **DR-03:** The system shall support searching doctors by name.
- **DR-04:** The system shall display each doctor's availability and accepted consultation types.
- **DR-05:** The system shall display individual doctor profile pages with full details.

### 6.2 Appointment Booking

- **AB-01:** The system shall allow any user to book an appointment by selecting a doctor, date, time, and consultation type.
- **AB-02:** Required fields for booking: `doctorId`, `date`, `time`, `type`. Missing fields shall return a 400 error.
- **AB-03:** The system shall generate a unique appointment ID on successful booking.
- **AB-04:** The system shall set the initial appointment status to `scheduled`.
- **AB-05:** The system shall store the appointment reason/notes if provided.
- **AB-06:** The system shall display a success confirmation screen (with doctor name, date, time) after booking.
- **AB-07:** The system shall fire an `appointment.booked` webhook event after a successful booking.

### 6.3 Appointment Management

- **AM-01:** The system shall allow users to view all their appointments with status.
- **AM-02:** The system shall allow users to cancel an appointment by ID.
- **AM-03:** The system shall fire an `appointment.cancelled` webhook event on cancellation.
- **AM-04:** The system shall support rescheduling (update date/time) and fire `appointment.rescheduled`.
- **AM-05:** Appointments shall have statuses: `scheduled`, `completed`, `cancelled`, `rescheduled`.

### 6.4 Notifications

- **NT-01:** The system shall display an in-app notification bell with unread count badge.
- **NT-02:** The system shall add a new notification to the bell after each successful booking.
- **NT-03:** Notification content shall include the doctor's name, appointment date, and time.
- **NT-04:** The system shall support email and SMS notifications when configured.

### 6.5 User Authentication

- **UA-01:** The system shall allow new users to register with email, password, first name, and last name.
- **UA-02:** The system shall hash passwords using bcrypt (salt rounds ≥ 10) before storage.
- **UA-03:** The system shall issue a JWT token (HS256, 7-day expiry) on successful registration or login.
- **UA-04:** The system shall validate credentials on login and return an error for invalid credentials.

### 6.6 Webhook System

- **WH-01:** The system shall allow external systems to register webhook URLs via `POST /api/webhooks/register`.
- **WH-02:** The system shall fire webhooks asynchronously and non-blocking to the main request flow.
- **WH-03:** The system shall deliver webhooks to all registered URLs in parallel.
- **WH-04:** A failed webhook delivery shall not affect the API response to the client.
- **WH-05:** The system shall support a test endpoint for validating webhook connectivity.
- **WH-06:** The system shall include `X-Healthcare-Webhook` and `X-Webhook-Timestamp` headers on all webhook requests.

### 6.7 Real-Time Updates

- **RT-01:** The system shall support WebSocket connections via Socket.IO.
- **RT-02:** Users shall be able to join a notification room identified by a user-specific key.
- **RT-03:** The server shall broadcast `appointment_update` events to the relevant room on booking.

---

## 7. Non-Functional Requirements

### Performance
- **NFR-P1:** The home page shall load within 3 seconds on a standard broadband connection.
- **NFR-P2:** API responses shall complete within 500ms at p95 under normal load.
- **NFR-P3:** Webhook delivery shall be attempted within 1 second of the triggering event.

### Availability
- **NFR-A1:** The system shall target 99.5% uptime (≤ 3.6 hours downtime/month).
- **NFR-A2:** The system shall handle graceful degradation — if MongoDB is unavailable, return mock/cached data rather than crashing.

### Security
- **NFR-S1:** Passwords shall never be stored in plaintext.
- **NFR-S2:** JWT secrets shall be stored in environment variables, never hardcoded.
- **NFR-S3:** All API endpoints accepting user data shall validate and sanitize inputs.
- **NFR-S4:** CORS shall be configured to restrict allowed origins.
- **NFR-S5:** HTTPS shall be enforced in production (via reverse proxy or TLS termination).

### Scalability
- **NFR-SC1:** The server shall support horizontal scaling behind a load balancer.
- **NFR-SC2:** Socket.IO shall be configurable with Redis adapter for multi-instance deployments.

### Maintainability
- **NFR-M1:** Routes shall be organized by resource in separate files (`auth.js`, `appointments.js`, `doctors.js`, `webhooks.js`).
- **NFR-M2:** Sensitive configuration shall be managed exclusively through `.env` files.
- **NFR-M3:** The codebase shall include a `GETTING_STARTED.md` for new developers.

### Compatibility
- **NFR-C1:** The application shall support the latest 2 major versions of Chrome, Firefox, and Safari.
- **NFR-C2:** The UI shall be responsive and usable on screens 375px wide and above.

---

## 8. Feature Prioritization — MoSCoW

### Must Have (MVP)

- Doctor search and filtering
- Appointment booking (date, time, type selection)
- Booking confirmation modal with success animation
- In-app notification bell with badge on booking
- Appointment cancellation
- Appointment list view
- Outgoing webhook system (fire on book/cancel)
- Webhook management API (register, list, delete, test, events)
- Express REST API with health check
- Static frontend served from the Node server

### Should Have (v1.1)

- Full JWT auth with protected routes
- Email confirmation on booking (Nodemailer)
- SMS reminder 24h before appointment (Twilio)
- Doctor availability calendar
- Appointment reschedule flow
- User profile page

### Could Have (v1.2)

- Stripe payment integration for paid consultations
- Patient medical history and notes
- Doctor rating and review submission
- Firebase real-time sync as MongoDB alternative
- Progressive Web App (PWA) install prompt

### Won't Have (v1)

- Multi-tenant clinic management
- Prescription generation / e-prescribing
- Video call integration (Zoom/Teams embedded)
- Insurance claims processing
- Mobile native app (iOS/Android)

---

## 9. MVP Scope

The MVP delivers the core patient booking loop end-to-end:

```
Browse doctors → Select doctor → Book appointment → See confirmation → View in appointment list
```

### In MVP

| Feature | Status |
|---|---|
| Doctor listing with search/filter | ✅ Complete |
| Booking modal (date, time, type) | ✅ Complete |
| Success confirmation screen | ✅ Complete |
| Notification bell + badge update | ✅ Complete |
| Appointment list (read) | ✅ Complete |
| Appointment cancel | ✅ Complete |
| Webhook service (fire on book/cancel) | ✅ Complete |
| Webhook management API | ✅ Complete |
| REST API with express routes | ✅ Complete |
| Socket.IO real-time layer | ✅ Complete |
| Offline/demo mode (localStorage) | ✅ Complete |
| Docker support | ✅ Complete |

---

## 10. Out of Scope (v1)

The following are explicitly excluded from the current release:

- Video consultation (embedded video call)
- E-prescriptions or prescription management
- Insurance billing or claims
- Multi-clinic / multi-branch management
- Admin dashboard with full CRUD on all entities
- Appointment review and rating workflow post-consultation
- Native iOS / Android apps

---

## 11. UI/UX Requirements

### Design Principles

1. **Clarity first:** Users should understand what to do next without reading instructions
2. **Progressive disclosure:** Don't overwhelm with options — surface the most important action (Book Now) prominently
3. **Instant feedback:** Every user action (booking, cancelling) must produce immediate visual feedback
4. **Mobile-first:** Design for 375px screens, enhance for larger viewports

### Key UX Flows

#### Booking Flow
1. Patient opens app → sees doctor cards
2. Clicks "Book Now" on a doctor → booking modal opens
3. Selects date, time, appointment type, enters reason
4. Clicks "Confirm Appointment"
5. Booking form replaced by success screen with animated checkmark
6. Bell icon shows +1 notification badge
7. Success screen auto-closes after 5 seconds (or user clicks "Done")

#### Notification Flow
1. Bell icon always visible in header
2. Unread count badge appears after first booking
3. Clicking bell opens notification panel with recent activity

### Accessibility Requirements

- All interactive elements must be keyboard-accessible
- Color contrast must meet WCAG 2.1 AA (4.5:1 for text)
- Success confirmation must not rely on color alone (includes text "Appointment Confirmed!")

### Responsive Breakpoints

| Breakpoint | Width | Layout |
|---|---|---|
| Mobile | < 768px | Single column, full-width cards |
| Tablet | 768px–1024px | 2-column doctor grid |
| Desktop | > 1024px | 3-column doctor grid, sidebar for filters |

---

## 12. Integration Requirements

### Outgoing Webhooks

The platform must support outgoing webhooks to enable integration with:
- Hospital EMR/EHR systems
- CRM tools (Salesforce, HubSpot)
- Calendar platforms (Google Calendar, Outlook)
- Billing systems

**Delivery requirements:**
- POST request with JSON payload
- Signed with `X-Webhook-Timestamp` header
- 5-second timeout per attempt
- Parallel delivery to all registered URLs ( `Promise.allSettled`)

### Email (Nodemailer)

When configured (SMTP credentials set), the system shall:
- Send booking confirmation email on `appointment.booked`
- Send reminder email 24h before appointment date

### SMS (Twilio)

When configured (Twilio credentials set), the system shall:
- Send SMS confirmation immediately after booking
- Send SMS reminder 2h before appointment

### Payments (Stripe)

When configured (Stripe key set), the system shall:
- Create a Stripe Payment Intent for the consultation fee
- Redirect to Stripe Checkout for card payment
- Fire `payment.received` webhook on successful charge

---

## 13. Constraints & Assumptions

### Constraints

- **Node.js version:** Must be compatible with Node 14+ (no optional chaining `?.` or nullish coalescing `??` without transpilation)
- **No build step:** Frontend uses CDN-loaded React + Babel; no webpack/Vite build tooling
- **Single-file frontend:** All React components must be inlined in `public/index.html`
- **Budget:** MVP must use free or low-cost services (no paid infrastructure required for demo)
- **Port:** Default port 5000 must be configurable via `PORT` env var

### Assumptions

- Users have a modern browser (Chrome/Firefox/Safari within last 2 major versions)
- MongoDB is available if database persistence is needed (or Firebase credentials are set)
- Webhook endpoints are HTTPS in production
- The server is deployed on a VPS or cloud container with a public IP
- Firebase is available but optional — app works fully offline with localStorage

---

## 14. Roadmap

### v1.0 — MVP (Current)
- Core booking loop with confirmation and notifications
- Webhook system (outgoing)
- REST API with mock data
- Docker deployment
- Socket.IO real-time layer

### v1.1 — Auth & Notifications (Next)
- Full JWT auth middleware (protect routes)
- Email confirmation via Nodemailer
- SMS reminder via Twilio
- User profile management
- Doctor availability calendar

### v1.2 — Payments & Reviews
- Stripe payment for consultations
- Post-appointment review and rating
- PWA support (install prompt, offline cache)
- Firebase Firestore sync

### v2.0 — Clinic Platform
- Multi-doctor clinic management
- Admin dashboard with reporting
- Appointment analytics (no-show rate, peak hours)
- Webhook HMAC signing for security

### v3.0 — Advanced Care
- Video consultation (WebRTC / Twilio Video)
- Medical records upload
- Prescription management
- Insurance billing integration

---

## 15. Acceptance Criteria

### AC-1: Doctor Search

- **Given** a user opens the app  
- **When** they view the doctor list  
- **Then** at least 2 doctors are displayed with name, specialty, rating, and fee  

- **Given** a user types a specialty into the search box  
- **When** they submit the search  
- **Then** only doctors matching that specialty appear  

---

### AC-2: Booking Confirmation

- **Given** a user clicks "Book Now" on a doctor  
- **When** they fill in date, time, and type and click "Confirm"  
- **Then** a success modal appears with the doctor's name, selected date, and time  

- **Given** the success modal is displayed  
- **When** 5 seconds pass  
- **Then** the modal auto-closes  

---

### AC-3: Notification Bell

- **Given** the user has just completed a booking  
- **When** they look at the bell icon  
- **Then** the unread badge count has increased by 1  

- **Given** the user clicks the bell  
- **When** the notification panel opens  
- **Then** the most recent notification mentions the doctor booked and the appointment time  

---

### AC-4: Webhook Delivery

- **Given** `WEBHOOK_URL` is set in `.env`  
- **When** an appointment is booked via `POST /api/appointments`  
- **Then** the configured URL receives a POST with `event: "appointment.booked"` and appointment data  

---

### AC-5: Health Check

- **Given** the server is running  
- **When** `GET /api/health` is called  
- **Then** the response is 200 OK with `{ "status": "Healthcare Scheduler API is running" }`  

---

### AC-6: Appointment Cancellation

- **Given** an appointment exists  
- **When** `DELETE /api/appointments/:id` is called  
- **Then** the response is 200 OK with a cancellation confirmation  
- **And** an `appointment.cancelled` webhook is fired  
