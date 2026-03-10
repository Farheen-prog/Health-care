# Healthcare Appointment Scheduler — MVP Technical Documentation

## Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [Environment Setup](#2-environment-setup)
3. [Running the Application](#3-running-the-application)
4. [API Reference](#4-api-reference)
5. [Data Models](#5-data-models)
6. [Authentication Flow](#6-authentication-flow)
7. [Webhook System](#7-webhook-system)
8. [Real-Time Events (Socket.IO)](#8-real-time-events-socketio)
9. [Frontend Component Reference](#9-frontend-component-reference)
10. [Configuration Variables](#10-configuration-variables)
11. [Docker Deployment](#11-docker-deployment)
12. [Known Limitations & Future Work](#12-known-limitations--future-work)

---

## 1. Tech Stack

### Backend

| Package | Version | Purpose |
|---|---|---|
| `express` | ^4.18.2 | HTTP server and routing |
| `socket.io` | ^4.6.1 | WebSocket real-time updates |
| `mongoose` | ^7.0.0 | MongoDB ODM |
| `bcryptjs` | ^2.4.3 | Password hashing |
| `jsonwebtoken` | ^9.0.0 | JWT auth tokens |
| `dotenv` | ^16.0.3 | Environment variable loading |
| `cors` | ^2.8.5 | Cross-origin request policy |
| `nodemailer` | ^6.9.1 | Email notifications |
| `stripe` | ^12.0.0 | Payment processing |
| `twilio` | ^5.0.0 | SMS reminders |

### Frontend

| Library | Source | Purpose |
|---|---|---|
| React 18 | CDN (unpkg) | UI library |
| ReactDOM 18 | CDN (unpkg) | React DOM renderer |
| Babel Standalone | CDN | In-browser JSX compilation |
| Lucide Icons | CDN | SVG icon set |

> No build tool (webpack, Vite, etc.) is used. JSX is compiled at runtime in the browser.

### Dev Dependencies

| Package | Version | Purpose |
|---|---|---|
| `nodemon` | ^2.0.20 | Auto-restart on file changes |
| `jest` | ^29.5.0 | Unit testing |

---

## 2. Environment Setup

### Prerequisites

- Node.js >= 14.x  
- npm >= 6.x  
- MongoDB (local or Atlas URI) — optional for MVP demo  
- Git

### Installation

```bash
# 1. Clone or open the project
cd Healthcare-Scheduler

# 2. Install dependencies
npm install

# 3. Create environment file
copy .env.example .env
# Edit .env with your values
```

### `.env` Configuration

```env
# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/healthcare_scheduler

# JWT
JWT_SECRET=your_super_secret_jwt_key_here

# Firebase (optional — for cloud storage/auth)
FIREBASE_API_KEY=YOUR_API_KEY
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abc123

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=your_app_password

# Twilio (SMS)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE=+1234567890

# Stripe (Payments)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Outgoing Webhooks
WEBHOOK_URL=https://your-endpoint.com/webhook
WEBHOOK_URL_1=https://second-endpoint.com/webhook
```

---

## 3. Running the Application

### Development Mode (auto-restart)

```bash
cd Healthcare-Scheduler
npm run dev
```

### Production Mode

```bash
cd Healthcare-Scheduler
npm start
```

### Access Points

| URL | Description |
|---|---|
| `http://localhost:5000` | Main application (React SPA) |
| `http://localhost:5000/api/health` | Health check endpoint |
| `http://localhost:5000/api-docs.html` | Interactive API documentation |

---

## 4. API Reference

All endpoints are prefixed with `/api`. The server runs on port `5000` by default.

### Health Check

```
GET /api/health
```

**Response:**
```json
{
  "status": "Healthcare Scheduler API is running",
  "timestamp": "2026-03-10T12:00:00.000Z"
}
```

---

### Authentication — `/api/auth`

#### Register User

```
POST /api/auth/register
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1-234-567-8900"
}
```

**Response `201`:**
```json
{
  "message": "User registered successfully",
  "user": {
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `400` - Missing required fields
- `500` - Registration failed

---

#### Login

```
POST /api/auth/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response `200`:**
```json
{
  "message": "Login successful",
  "user": { "email": "john@example.com", "firstName": "John", "lastName": "Doe" },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Doctors — `/api/doctors`

#### List Doctors

```
GET /api/doctors?specialty=Cardiology&name=Johnson&rating=4.5
```

**Query Parameters:**

| Param | Type | Description |
|---|---|---|
| `specialty` | string | Filter by specialty (partial match) |
| `name` | string | Filter by doctor name (partial match) |
| `rating` | number | Minimum rating filter |

**Response `200`:**
```json
{
  "doctors": [
    {
      "id": "dr_001",
      "name": "Dr. Sarah Johnson",
      "specialty": "Cardiology",
      "experience": 12,
      "rating": 4.8,
      "reviews": 245,
      "inPersonFee": 150,
      "videoFee": 100
    }
  ],
  "total": 1
}
```

---

#### Get Doctor Profile

```
GET /api/doctors/:id
```

**Response `200`:**
```json
{
  "id": "dr_001",
  "name": "Dr. Sarah Johnson",
  "specialty": "Cardiology",
  "experience": 12,
  "rating": 4.8,
  "reviews": 245,
  "qualifications": "MD, Board Certified",
  "bio": "Experienced cardiologist specializing in preventive cardiac care",
  "availability": "Mon-Thu, 9 AM - 5 PM",
  "inPersonFee": 150,
  "videoFee": 100
}
```

---

### Appointments — `/api/appointments`

#### List Appointments

```
GET /api/appointments
Authorization: Bearer <token>
```

**Response `200`:**
```json
{
  "appointments": [
    {
      "id": "apt_001",
      "doctorId": "dr_001",
      "date": "2026-03-20",
      "time": "14:30",
      "status": "scheduled",
      "type": "video"
    }
  ],
  "total": 1
}
```

---

#### Get Appointment Detail

```
GET /api/appointments/:id
```

**Response `200`:**
```json
{
  "id": "apt_001",
  "doctorId": "dr_001",
  "date": "2026-03-20",
  "time": "14:30",
  "status": "scheduled",
  "type": "video",
  "reason": "Follow-up consultation"
}
```

---

#### Book Appointment

```
POST /api/appointments
Content-Type: application/json
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "doctorId": "dr_001",
  "date": "2026-03-20",
  "time": "14:30",
  "type": "video",
  "reason": "Annual checkup"
}
```

**Required fields:** `doctorId`, `date`, `time`, `type`

**Response `201`:**
```json
{
  "message": "Appointment booked successfully",
  "appointment": {
    "id": "apt_1710000000000",
    "doctorId": "dr_001",
    "date": "2026-03-20",
    "time": "14:30",
    "type": "video",
    "reason": "Annual checkup",
    "status": "scheduled",
    "createdAt": "2026-03-10T12:00:00.000Z"
  }
}
```

> **Side effect:** Fires `appointment.booked` webhook to all configured URLs.

**Errors:**
- `400` - Missing required fields
- `500` - Booking failed

---

#### Cancel Appointment

```
DELETE /api/appointments/:id
Authorization: Bearer <token>
```

**Response `200`:**
```json
{
  "message": "Appointment cancelled successfully",
  "appointmentId": "apt_001"
}
```

> **Side effect:** Fires `appointment.cancelled` webhook to all configured URLs.

---

### Webhooks — `/api/webhooks`

#### List Registered Webhooks

```
GET /api/webhooks
```

**Response `200`:**
```json
{
  "webhooks": [
    {
      "id": "wh_1710000000000",
      "url": "https://your-endpoint.com/hook",
      "events": ["appointment.booked", "appointment.cancelled"],
      "active": true,
      "createdAt": "2026-03-10T12:00:00.000Z"
    }
  ],
  "total": 1
}
```

---

#### Register Webhook

```
POST /api/webhooks/register
Content-Type: application/json
```

**Request Body:**
```json
{
  "url": "https://your-endpoint.com/hook",
  "events": ["appointment.booked", "appointment.cancelled"]
}
```

Leave `events` empty to subscribe to all events.

**Response `201`:**
```json
{
  "message": "Webhook registered successfully",
  "webhook": {
    "id": "wh_1710000000000",
    "url": "https://your-endpoint.com/hook",
    "events": ["appointment.booked", "appointment.cancelled"],
    "active": true,
    "createdAt": "2026-03-10T12:00:00.000Z"
  }
}
```

---

#### Delete Webhook

```
DELETE /api/webhooks/:id
```

**Response `200`:**
```json
{ "message": "Webhook removed successfully" }
```

---

#### Test Webhook

```
POST /api/webhooks/test
Content-Type: application/json
```

**Request Body:**
```json
{ "url": "https://your-endpoint.com/hook" }
```

**Response `200`:**
```json
{
  "message": "Test webhook sent",
  "url": "https://your-endpoint.com/hook",
  "statusCode": 200
}
```

---

#### List Supported Events

```
GET /api/webhooks/events
```

**Response `200`:**
```json
{
  "events": [
    { "name": "appointment.booked",       "description": "Fired when a new appointment is booked" },
    { "name": "appointment.cancelled",    "description": "Fired when an appointment is cancelled" },
    { "name": "appointment.rescheduled",  "description": "Fired when an appointment is rescheduled" },
    { "name": "payment.received",         "description": "Fired when a payment is processed" },
    { "name": "webhook.test",             "description": "Fired when testing a webhook endpoint" }
  ]
}
```

---

## 5. Data Models

### User Schema

```javascript
{
  userId:          String (unique),
  email:           String (unique, required),
  passwordHash:    String (bcrypt),
  firstName:       String (required),
  lastName:        String (required),
  dateOfBirth:     Date,
  gender:          String,
  phone:           String (unique),
  address:         String,
  city:            String,
  state:           String,
  zipCode:         String,
  profilePicture:  String (URL),
  role:            Enum ['patient', 'doctor', 'admin'],
  medicalHistory:  Array<Object>,
  allergies:       Array<String>,
  medications:     Array<Object>,
  insurance: {
    provider:       String,
    policyNumber:   String,
    groupNumber:    String,
    memberId:       String
  },
  emergencyContact: {
    name:           String,
    phone:          String,
    relationship:   String
  },
  preferences: {
    emailNotifications: Boolean,
    smsNotifications:   Boolean,
    pushNotifications:  Boolean
  },
  createdAt:       Date,
  updatedAt:       Date,
  lastLogin:       Date
}
```

---

### Doctor Schema

```javascript
{
  doctorId:              String (unique),
  firstName:             String (required),
  lastName:              String (required),
  email:                 String (unique, required),
  phone:                 String,
  specialty:             String (required),
  qualifications:        Array<String>,
  licenseNumber:         String,
  yearsOfExperience:     Number,
  hospitalAffiliations:  Array<String>,
  profilePicture:        String (URL),
  bio:                   String,
  rating:                Number (0–5),
  reviewCount:           Number,
  availableSlots: [{
    date:       Date,
    startTime:  String,
    endTime:    String,
    type:       Enum ['in-person', 'video', 'phone'],
    available:  Boolean
  }],
  consultationFees: {
    inPerson: Number,
    video:    Number,
    phone:    Number
  },
  isVerified:  Boolean,
  createdAt:   Date,
  updatedAt:   Date
}
```

---

### Appointment Schema

```javascript
{
  appointmentId:       String (unique),
  patientId:           String (ref: User.userId),
  doctorId:            String (ref: Doctor.doctorId),
  appointmentType:     Enum ['in-person', 'video', 'phone'],
  preferredDate:       Date (required),
  preferredTime:       String (required),
  reason:              String,
  status:              Enum ['scheduled', 'completed', 'cancelled', 'rescheduled'],
  notes:               String,
  attachments:         Array<String>,
  consultationNotes:   String,
  diagnosis:           String,
  prescriptions:       Array<Object>,
  createdAt:           Date,
  updatedAt:           Date,
  cancelledAt:         Date,
  completedAt:         Date
}
```

---

### Notification Schema

```javascript
{
  notificationId:         String (unique),
  userId:                 String (ref: User.userId),
  doctorId:               String (optional),
  type:                   Enum ['reminder', 'appointment_confirmation', 'message', 'system'],
  title:                  String,
  message:                String,
  read:                   Boolean (default: false),
  deliveryMethod:         Array<Enum ['email', 'sms', 'push', 'in-app']>,
  relatedAppointmentId:   String (optional),
  scheduledFor:           Date,
  sentAt:                 Date,
  readAt:                 Date,
  createdAt:              Date
}
```

---

## 6. Authentication Flow

```
Client                         Server
  │                               │
  │── POST /api/auth/register ──► │
  │   { email, password, ... }    │
  │                               │── bcrypt.hash(password, 10) ──►
  │                               │── Create user record
  │                               │── jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
  │◄── { user, token } ───────── │
  │                               │
  │   Store token (localStorage)  │
  │                               │
  │── POST /api/auth/login ─────► │
  │   { email, password }         │
  │                               │── bcrypt.compare(password, hash)
  │                               │── jwt.sign(...)
  │◄── { user, token } ───────── │
  │                               │
  │── GET /api/appointments ────► │ Authorization: Bearer <token>
  │   (future: middleware verifies│── jwt.verify(token, JWT_SECRET)
  │    token and attaches user)   │── Process request
  │◄── { appointments } ───────  │
```

**Token format:** HS256 JWT containing `{ userId }`, expires in 7 days.  
**Storage:** Client stores token in `localStorage` and sends in `Authorization: Bearer` header.

> Auth middleware in `src/middleware/` is reserved but not yet wired to protect routes. All endpoints are currently public.

---

## 7. Webhook System

### Webhook Service: `src/services/webhookService.js`

#### `sendWebhook(url, payload)`

Sends a single HTTP/HTTPS POST request to the given URL with a JSON payload.

- Uses Node.js built-in `http`/`https` — no external HTTP client dependency
- Automatically detects protocol (http vs https) from URL
- 5-second timeout: destroys request and rejects if exceeded
- Headers sent:
  - `Content-Type: application/json`
  - `X-Healthcare-Webhook: 1`
  - `X-Webhook-Timestamp: <unix_ms>`

#### `fireWebhooks(event, data)`

Collects all webhook URLs from:
1. `process.env.WEBHOOK_URL` — comma-separated list
2. `process.env.WEBHOOK_URL_1` through `process.env.WEBHOOK_URL_10`

Fires all URLs in parallel using `Promise.allSettled` (failed deliveries do not block others).

#### Exported Event Helpers

| Function | Event Name |
|---|---|
| `webhookAppointmentBooked(appointment)` | `appointment.booked` |
| `webhookAppointmentCancelled(appointment)` | `appointment.cancelled` |
| `webhookAppointmentRescheduled(appointment)` | `appointment.rescheduled` |
| `webhookPaymentReceived(payment)` | `payment.received` |

### Testing Webhooks

Use [webhook.site](https://webhook.site) to get a free test URL, then:

```bash
# Register the test URL
curl -X POST http://localhost:5000/api/webhooks/test \
  -H "Content-Type: application/json" \
  -d '{"url": "https://webhook.site/your-unique-id"}'
```

Or book an appointment to trigger an automatic webhook:

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{"doctorId":"dr_001","date":"2026-04-01","time":"10:00","type":"video"}'
```

---

## 8. Real-Time Events (Socket.IO)

The same HTTP server handles both REST and WebSocket connections.

### Connection

```javascript
// Client-side (browser)
const socket = io('http://localhost:5000');

socket.on('connect', () => {
  socket.emit('join_room', { room: userId });
});

socket.on('appointment_update', (data) => {
  console.log('Update received:', data.message, data.data);
});
```

### Events Reference

#### Client → Server

| Event | Payload | Description |
|---|---|---|
| `join_room` | `{ room: string }` | Subscribe to a notification room |
| `appointment_booked` | `{ room, ...appointmentData }` | Notify room of new booking |

#### Server → Client

| Event | Payload | Description |
|---|---|---|
| `appointment_update` | `{ message: string, data: object }` | Broadcast appointment change |

---

## 9. Frontend Component Reference

All components are defined inline in `public/index.html` using React 18 + Babel standalone.

### `App`

Root component. Manages:
- `notifications` state array
- `addNotification(notification)` callback (passed to `BookingModal`)
- Renders `Header`, `DoctorsList`, `AppointmentsList`, `NotificationPanel`

---

### `BookingModal`

Manages the full booking flow:

| Prop | Type | Description |
|---|---|---|
| `doctor` | object | Selected doctor object |
| `onClose` | function | Close handler |
| `addNotification` | function | Callback to add bell notification |

Internal state:
- `showSuccess` — boolean, switches to `SuccessConfirmation` after submit
- `successDetails` — `{ doctorName, date, time }` passed to confirmation screen

**Submit flow:**
1. Validate form fields
2. Call `addNotification({ title, message, time })`
3. Set `showSuccess = true`, `successDetails = { ... }`

---

### `SuccessConfirmation`

Shown after successful booking. Auto-closes after 5 seconds.

| Prop | Type | Description |
|---|---|---|
| `details` | `{ doctorName, date, time }` | Appointment summary |
| `onClose` | function | Close handler |

Features: animated green checkmark via CSS `@keyframes successPopIn` and pulsing circle.

---

### `NotificationPanel`

Displays the notification list. Bell badge shows count of unread notifications.

| Prop | Type | Description |
|---|---|---|
| `notifications` | array | Array of `{ id, title, message, time }` |

---

### `DoctorsList`

Renders searchable, filterable doctor cards. Opens `BookingModal` on "Book Now".

---

### `AppointmentsList`

Lists all appointments (from localStorage in offline mode). Supports cancel action.

---

## 10. Configuration Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | Server listen port |
| `NODE_ENV` | No | `development` | Environment mode |
| `FRONTEND_URL` | No | `http://localhost:3000` | CORS allowed origin |
| `MONGODB_URI` | No | — | MongoDB connection string |
| `JWT_SECRET` | **Yes** (for auth) | `secret_key` (insecure fallback) | JWT signing secret |
| `FIREBASE_API_KEY` | No | — | Firebase project API key |
| `SMTP_HOST` | No | — | Email server host |
| `SMTP_PORT` | No | — | Email server port |
| `SMTP_USER` | No | — | Email sender address |
| `SMTP_PASS` | No | — | Email sender password |
| `TWILIO_ACCOUNT_SID` | No | — | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | No | — | Twilio auth token |
| `TWILIO_PHONE` | No | — | Twilio sender phone |
| `STRIPE_SECRET_KEY` | No | — | Stripe secret key |
| `WEBHOOK_URL` | No | — | Comma-separated outgoing webhook URLs |
| `WEBHOOK_URL_1..10` | No | — | Individual outgoing webhook URLs |

---

## 11. Docker Deployment

### Build and Run

```bash
# Build image
docker build -t healthcare-scheduler .

# Run container
docker run -p 5000:5000 --env-file .env healthcare-scheduler
```

### Docker Compose (app + MongoDB)

```bash
docker-compose up --build
```

The `docker-compose.yml` spins up:
- `app` service on port 5000
- `mongo` service on port 27017

---

## 12. Known Limitations & Future Work

### Current MVP Limitations

| Item | Status | Notes |
|---|---|---|
| **Database** | Demo mode | Routes return mock data; MongoDB not wired to Mongoose models |
| **Auth middleware** | Not enforced | Routes are currently unprotected; middleware directory is reserved |
| **Webhook persistence** | In-memory only | Registered webhooks lost on server restart |
| **Payments** | Stub | Stripe SDK installed but not activated |
| **SMS / Email** | Stub | Twilio and Nodemailer installed but not activated |
| **Node.js version** | Older | No optional chaining (`?.`) support; ternary fallbacks used |
| **Frontend/API integration** | Partial | `BookingModal` saves to localStorage; does not call `POST /api/appointments` |
| **Tests** | None written | Jest is installed; test files not created |

### Recommended Production Upgrades

1. Wire Mongoose models to all routes (replace mock arrays)
2. Implement auth middleware to protect appointment and user routes
3. Add `express-rate-limit` to prevent abuse
4. Add `helmet` for HTTP security headers
5. Persist registered webhooks to database
6. Add HMAC signature to outgoing webhook payloads
7. Connect `BookingModal` frontend submit to `POST /api/appointments`
8. Add Stripe checkout flow for paid consultations
9. Add Twilio SMS reminders 24h before appointment
10. Write unit tests for route handlers and webhook service
