# Healthcare Appointment Scheduler — System Design

**Version:** 1.0  
**Date:** March 10, 2026  

---

## Table of Contents

1. [Design Goals](#1-design-goals)
2. [High-Level System Design](#2-high-level-system-design)
3. [Component Design](#3-component-design)
4. [Database Design](#4-database-design)
5. [API Design](#5-api-design)
6. [Real-Time Architecture](#6-real-time-architecture)
7. [Webhook Architecture](#7-webhook-architecture)
8. [Authentication & Authorization Design](#8-authentication--authorization-design)
9. [Caching Strategy](#9-caching-strategy)
10. [Security Design](#10-security-design)
11. [Error Handling Strategy](#11-error-handling-strategy)
12. [Scalability Design](#12-scalability-design)
13. [Deployment Architecture](#13-deployment-architecture)
14. [Data Flow Diagrams](#14-data-flow-diagrams)
15. [Design Decisions & Trade-offs](#15-design-decisions--trade-offs)

---

## 1. Design Goals

| Priority | Goal | Rationale |
|---|---|---|
| P0 | **Reliability** — Booking never silently fails | Lost appointments damage user trust critically |
| P0 | **Real-time feedback** — User sees confirmation instantly | Healthcare is time-sensitive |
| P1 | **Extensibility** — New integrations via webhooks without code changes | Hospitals have diverse existing systems |
| P1 | **Low operational complexity** — Runs in a single Docker container | Reduces deployment barriers for small clinics |
| P2 | **Scalability** — Horizontally scalable without redesign | Platform should grow without re-architecture |
| P2 | **Security** — HIPAA-aware design patterns | Patient data requires careful handling |

---

## 2. High-Level System Design

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            INTERNET                                         │
└──────────────┬──────────────────────────────────────────────────────────────┘
               │ HTTPS (port 443 in production)
               ▼
┌──────────────────────────────────────────────────────┐
│            REVERSE PROXY / CDN (Optional)            │
│            (nginx / Cloudflare)                      │
│   - TLS termination                                  │
│   - Static asset caching                            │
│   - Load balancing (multi-instance)                 │
└──────────────────────────┬───────────────────────────┘
                           │ HTTP (port 5000)
                           ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                     APPLICATION SERVER (Node.js)                             │
│                           server.js — port 5000                              │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐    │
│  │                         EXPRESS.JS                                   │    │
│  │   Middleware: cors · json · urlencoded · static(public/)             │    │
│  └──────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│  ┌───────────┐  ┌────────────┐  ┌────────────────┐  ┌──────────────────┐   │
│  │  /api/auth│  │/api/doctors│  │/api/appointments│  │  /api/webhooks   │   │
│  │  auth.js  │  │ doctors.js │  │ appointments.js │  │  webhooks.js     │   │
│  └───────────┘  └────────────┘  └────────────────┘  └──────────────────┘   │
│                                                                              │
│  ┌────────────────────────────┐    ┌─────────────────────────────────────┐  │
│  │     Socket.IO Server       │    │       Webhook Service               │  │
│  │  join_room · emit updates  │    │  sendWebhook() · fireWebhooks()     │  │
│  └────────────────────────────┘    └─────────────────────────────────────┘  │
└───────────────────────┬──────────────────────────────────────────────────────┘
                        │
          ┌─────────────┼───────────────────┐
          ▼             ▼                   ▼
  ┌──────────────┐ ┌──────────┐   ┌─────────────────────┐
  │   MongoDB    │ │ Firebase │   │  External Services  │
  │  (Mongoose)  │ │(optional)│   │  Stripe · Twilio    │
  │  Users       │ │          │   │  Nodemailer         │
  │  Doctors     │ └──────────┘   └─────────────────────┘
  │  Appointments│
  │  Notifications│
  └──────────────┘
```

---

## 3. Component Design

### 3.1 Express Application (`server.js`)

**Responsibilities:**
- Bootstrap Express app and bind to HTTP server
- Mount Socket.IO on the same HTTP server (port sharing)
- Register all middleware (CORS, JSON body parsing, static files)
- Mount route modules at their respective prefixes
- Register 404 and global error handlers

**Design pattern:** Centralized entry point + modular route files. The `server.js` file is intentionally thin — it wires components together without containing business logic.

---

### 3.2 Route Modules (`src/routes/`)

Each route module follows the same pattern:

```javascript
const router = express.Router();
// Route handlers with try/catch
// res.json() responses
module.exports = router;
```

**Design pattern:** Resource-based routing. One file per API resource.

| Module | Resource | Verb Pattern |
|---|---|---|
| `auth.js` | Sessions / users | POST only |
| `doctors.js` | Doctors | GET (read-only in MVP) |
| `appointments.js` | Appointments | GET · POST · DELETE + webhook fire |
| `webhooks.js` | Webhook registrations | GET · POST · DELETE |

---

### 3.3 Webhook Service (`src/services/webhookService.js`)

**Responsibilities:**
- Abstract all outgoing HTTP delivery logic
- Collect webhook URLs from environment configuration
- Deliver payloads in parallel without blocking the main request
- Log success/failure per URL

**Design pattern:** Service layer — pure functions with no side effects on the Express request/response cycle. The route handler calls `webhookAppointmentBooked(data).catch(err => console.error(err))` — the `.catch` ensures failed webhooks never throw into the route handler.

```
Route Handler
    └─ webhookAppointmentBooked(appointment)   ← async, not awaited in route
         └─ fireWebhooks('appointment.booked', appointment)
              └─ Promise.allSettled([
                   sendWebhook(url1, payload),
                   sendWebhook(url2, payload),
                   ...
                 ])
                 ← allSettled: partial failures allowed
```

---

### 3.4 Frontend (`public/index.html`)

**Design pattern:** Single-file React app with co-located components.

The entire frontend is a single HTML file loaded by the browser. React 18 + Babel Standalone compile JSX at runtime. There is no build step, no bundler, and no `node_modules` dependency on the client side.

**State architecture:**
- All state lives in React `useState` hooks
- Parent-child communication via props and callbacks
- No global state store (Redux/Zustand/Context) — component tree is shallow enough

**Offline-first design:**
- localStorage is the primary persistence in demo mode
- Firebase is opt-in when `FIREBASE_API_KEY` is configured
- Server API is the authoritative source when MongoDB is connected

---

## 4. Database Design

### 4.1 Collections

```
MongoDB: healthcare_scheduler
├── users
├── doctors
├── appointments
└── notifications
```

### 4.2 Entity Relationship

```
User (1) ──────────────────── (N) Appointment
                                        │
Doctor (1) ────────────────── (N) ──────┘
                                        │
                               (1) ─── Notification
```

- One user can have many appointments
- One doctor can have many appointments
- Each appointment can generate one or more notifications

### 4.3 Schema Details

#### `users` Collection

```
Field                 | Type      | Index     | Notes
--------------------- | --------- | --------- | ----
_id                   | ObjectId  | PK        | MongoDB auto-generated
userId                | String    | Unique    | e.g., "user_1710000000000"
email                 | String    | Unique    | lowercase, trimmed
passwordHash          | String    | —         | bcrypt, rounds=10
firstName             | String    | —         | required
lastName              | String    | —         | required
phone                 | String    | Unique    | E.164 format
role                  | String    | Index     | 'patient' | 'doctor' | 'admin'
createdAt             | Date      | Index     | auto-set on insert
```

#### `doctors` Collection

```
Field                 | Type      | Index     | Notes
--------------------- | --------- | --------- | ----
_id                   | ObjectId  | PK        |
doctorId              | String    | Unique    | e.g., "dr_001"
email                 | String    | Unique    |
specialty             | String    | Index     | enables specialty search
rating                | Number    | Index     | 0.0–5.0, enables sort by rating
isVerified            | Boolean   | Index     | filter unverified doctors
createdAt             | Date      | —         |
```

#### `appointments` Collection

```
Field                 | Type      | Index     | Notes
--------------------- | --------- | --------- | ----
_id                   | ObjectId  | PK        |
appointmentId         | String    | Unique    | e.g., "apt_1710000000000"
patientId             | String    | Index     | ref: users.userId
doctorId              | String    | Index     | ref: doctors.doctorId
status                | String    | Index     | 'scheduled' | 'completed' | ...
preferredDate         | Date      | Index     | enables date-range queries
appointmentType       | String    | —         | 'in-person' | 'video' | 'phone'
createdAt             | Date      | Index     |
```

**Compound index:** `{ patientId: 1, status: 1 }` — supports "get all scheduled appointments for a patient" query

#### `notifications` Collection

```
Field                 | Type      | Index     | Notes
--------------------- | --------- | --------- | ----
_id                   | ObjectId  | PK        |
userId                | String    | Index     | target recipient
read                  | Boolean   | Index     | enables "unread count" query
type                  | String    | —         | 'reminder' | 'confirmation' | ...
createdAt             | Date      | Index     |
```

**Compound index:** `{ userId: 1, read: 1 }` — supports "get unread notifications for user" efficiently

### 4.4 Offline / Demo Mode

When `MONGODB_URI` is not set, the system operates in **mock mode**:
- Route handlers return hardcoded sample data
- Frontend falls back to `localStorage` for persistence
- No data is persisted between server restarts

This allows the application to run and demonstrate all UI features without a database dependency.

---

## 5. API Design

### 5.1 Design Principles

1. **Resource-based URLs:** `/api/doctors`, `/api/appointments`
2. **Standard HTTP verbs:** GET (read), POST (create), PUT (update), DELETE (remove)
3. **Consistent response shape:**
   ```json
   // Success (list):  { items: [...], total: N }
   // Success (single): { ...resourceFields }
   // Success (action): { message: "...", ...optionalData }
   // Error: { error: "Human-readable message" }
   ```
4. **HTTP status codes:** 200 (OK), 201 (Created), 400 (Bad Request), 404 (Not Found), 500 (Server Error)
5. **Versioning:** Current version is unversioned (`/api/...`). Future: `/api/v2/...` prefix when breaking changes are needed.

### 5.2 Endpoint Map

```
GET    /                              → serve index.html
GET    /api/health                    → health check

POST   /api/auth/register             → register user, return JWT
POST   /api/auth/login                → login, return JWT
POST   /api/auth/forgot-password      → send reset email

GET    /api/doctors                   → list doctors (filter: specialty, name, rating)
GET    /api/doctors/:id               → doctor profile
GET    /api/doctors/:id/availability  → available time slots

GET    /api/appointments              → list all appointments
GET    /api/appointments/:id          → appointment detail
POST   /api/appointments              → book appointment → fires webhook
PUT    /api/appointments/:id          → reschedule → fires webhook
DELETE /api/appointments/:id          → cancel → fires webhook

GET    /api/webhooks                  → list registered webhooks
POST   /api/webhooks/register         → register webhook URL + events
DELETE /api/webhooks/:id              → remove webhook
POST   /api/webhooks/test             → test webhook URL
GET    /api/webhooks/events           → list supported event names
```

### 5.3 Request Validation Pattern

All POST endpoints follow this pattern:

```javascript
const { field1, field2 } = req.body;
if (!field1 || !field2) {
  return res.status(400).json({ error: 'Missing required fields' });
}
// process request...
```

Input is not sanitized beyond required-field checks in the MVP. Full validation (type checking, length limits, XSS prevention via `express-validator`) is a v1.1 requirement.

---

## 6. Real-Time Architecture

### Socket.IO Integration

Socket.IO is layered on the same HTTP server as Express using `http.createServer(app)`:

```javascript
const server = http.createServer(app);   // shared HTTP server
const io = socketIO(server, { cors });   // Socket.IO attaches to same server
server.listen(PORT);                     // Express and Socket.IO on same port
```

This means WebSocket upgrades and HTTP requests share port 5000, reducing complexity.

### Room-Based Delivery

The platform uses Socket.IO **rooms** to scope notifications:

```
User A (userId: "user_123")
  └── socket.emit('join_room', { room: 'user_123' })
       └── Server: socket.join('user_123')

When appointment booked for user_123:
  └── io.to('user_123').emit('appointment_update', { message, data })
       └── Only user_123's socket receives this
```

This prevents broadcasting sensitive appointment data to all connected clients.

### Sequence: Real-Time Booking Notification

```
Patient Browser                   Server                        Doctor Browser
      │                              │                                │
      │── POST /api/appointments ──► │                                │
      │                              │── io.to(doctorRoom)            │
      │                              │    .emit('appointment_update') ─────► │
      │◄── 201 { appointment } ───── │                                │
      │                              │                                │
      │── socket: join_room ───────► │                                │
      │◄── (joined room) ─────────── │                                │
```

### Scaling Socket.IO

For multi-instance deployment (horizontal scaling), Socket.IO must use Redis adapter to synchronize events across processes:

```javascript
// Future: multi-instance support
const { createAdapter } = require('@socket.io/redis-adapter');
io.adapter(createAdapter(pubClient, subClient));
```

---

## 7. Webhook Architecture

### Delivery Pipeline

```
Appointment Route
│
├── 1. Build appointment object
├── 2. Return 201 response to client (synchronous)
└── 3. webhookAppointmentBooked(appointment)  ← async, non-blocking
      │
      └── fireWebhooks('appointment.booked', appointment)
            │
            ├── Collect URLs: process.env.WEBHOOK_URL (comma-split)
            │                 + WEBHOOK_URL_1 through WEBHOOK_URL_10
            │
            └── Promise.allSettled([
                  sendWebhook(url1, payload),
                  sendWebhook(url2, payload),
                  sendWebhook(url3, payload)
                ])
                │
                ├── Fulfilled → log success + status code
                └── Rejected  → log error (no retry, no throw)
```

**Key design choice:** The webhook is fired **after** the response is sent. The client receives their `201 Created` immediately; webhook delivery happens in the background. This means webhook failures are invisible to the booking user — by design, since external system outages should not degrade the patient experience.

### Payload Schema

```json
{
  "event": "appointment.booked",
  "timestamp": "2026-03-10T12:00:00.000Z",
  "data": {
    "id": "apt_1710000000000",
    "doctorId": "dr_001",
    "date": "2026-03-20",
    "time": "14:30",
    "type": "video",
    "status": "scheduled",
    "createdAt": "2026-03-10T12:00:00.000Z"
  }
}
```

### HTTP Contract

```
Method:  POST
Headers:
  Content-Type:           application/json
  X-Healthcare-Webhook:   1
  X-Webhook-Timestamp:    1710072000000   (Unix ms — for replay detection)
Body:    JSON payload
Timeout: 5 seconds
```

### Security Consideration (Future)

In production, webhook payloads should include an HMAC-SHA256 signature:

```
X-Healthcare-Signature: sha256=<HMAC(secret, body)>
```

The receiving system verifies the signature before processing. This is not yet implemented in the MVP.

### Webhook Registration Model

```
registeredWebhooks[] = [
  {
    id:         "wh_1710000000000",
    url:        "https://crm.hospital.com/webhooks/appointments",
    events:     ["appointment.booked", "appointment.cancelled"],
    active:     true,
    createdAt:  "2026-03-10T12:00:00.000Z"
  }
]
```

> **MVP limitation:** This array is in-memory. It is lost on server restart. Production implementation should persist to MongoDB `webhooks` collection.

---

## 8. Authentication & Authorization Design

### Token Flow

```
Registration / Login
    │
    └── bcrypt.hash(plainPassword, 10)
         └── Store hash in DB
              └── jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
                   └── Return token to client
                        └── Client stores in localStorage
                             └── Attach as: Authorization: Bearer <token>

Protected Route (future middleware)
    │
    └── Extract token from Authorization header
         └── jwt.verify(token, JWT_SECRET)
              ├── Valid → req.user = decoded; next()
              └── Invalid / Expired → 401 Unauthorized
```

### Role-Based Access (Planned)

| Role | Access Level |
|---|---|
| `patient` | View/book/cancel own appointments; view doctors |
| `doctor` | View appointments assigned to them; update status |
| `admin` | Full CRUD on all resources; manage doctor profiles |

Roles are stored in the `user.role` field and should be validated in middleware before sensitive operations.

### JWT Configuration

| Property | Value |
|---|---|
| Algorithm | HS256 |
| Expiry | 7 days |
| Secret | `process.env.JWT_SECRET` (never hardcoded) |
| Payload | `{ userId }` |

---

## 9. Caching Strategy

### Current MVP (No Caching)

The MVP does not implement caching. All requests hit the route handler directly.

### Recommended for v1.1

#### Static Assets
- Express serves `public/` as static files. A CDN or nginx can cache these with long TTLs (CSS, JS files are fingerprinted for cache-busting).

#### Doctor List
- Doctor data rarely changes. Cache the `GET /api/doctors` response in memory (or Redis) with a 5-minute TTL.
- Invalidate on any doctor profile update.

#### In-Memory Cache Pattern (Simple)

```javascript
let doctorCache = null;
let cacheExpiry = 0;

router.get('/', (req, res) => {
  if (doctorCache && Date.now() < cacheExpiry) {
    return res.json(doctorCache);
  }
  // ... fetch from DB
  doctorCache = result;
  cacheExpiry = Date.now() + 5 * 60 * 1000;  // 5 minutes
  res.json(result);
});
```

#### Redis (Multi-Instance Cache)
For horizontal scaling, a Redis cache ensures all instances share the same cache state.

---

## 10. Security Design

### OWASP Top 10 Mitigation

| Threat | Mitigation | Status |
|---|---|---|
| **A01 Broken Access Control** | Auth middleware (JWT verify before protected routes) | Planned v1.1 |
| **A02 Cryptographic Failures** | bcrypt for passwords, JWT HS256, HTTPS in prod | Passwords: ✅ HTTPS: deployment-dependent |
| **A03 Injection** | No raw SQL; MongoDB parameterization via Mongoose | ✅ (no raw queries) |
| **A04 Insecure Design** | Role-based access design in schema | Designed, not enforced yet |
| **A05 Security Misconfiguration** | Secrets in `.env`; CORS restricted; no debug mode in prod | ✅ env vars |
| **A06 Vulnerable Components** | `npm audit` before release; pinned dependency versions | Manual process |
| **A07 Auth Failures** | Strong bcrypt (rounds=10); JWT expiry 7d; no credential logging | ✅ |
| **A08 Software Integrity** | No `eval()`; no dynamic `require()` | ✅ |
| **A09 Logging Failures** | Console logging for errors; no sensitive data in logs | Partial — needs structured logging |
| **A10 SSRF** | Webhook service validates URL format; no server-to-server internal calls based on user input in auth flows | ✅ URL validation |

### Input Validation

All booking and registration endpoints perform required-field validation before processing:

```javascript
if (!doctorId || !date || !time || !type) {
  return res.status(400).json({ error: 'Missing required fields' });
}
```

**Not yet implemented:** Type validation, length limits, XSS sanitization on string fields. Add `express-validator` in v1.1.

### CORS Policy

```javascript
app.use(cors());
// Currently: allows all origins (development mode)
// Production: cors({ origin: process.env.FRONTEND_URL })
```

Production deployment must set `FRONTEND_URL` to the specific domain.

### Secrets Management

All secrets are loaded via `dotenv`:

```
.env  →  dotenv.config()  →  process.env.JWT_SECRET
                              process.env.MONGODB_URI
                              process.env.STRIPE_SECRET_KEY
                              ...
```

The `.env` file must be in `.gitignore` and never committed. `.env.example` with placeholder values is committed as documentation.

---

## 11. Error Handling Strategy

### Request-Level Error Handling

Every route handler is wrapped in `try/catch`:

```javascript
router.post('/', (req, res) => {
  try {
    // business logic
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create appointment' });
  }
});
```

Error messages are generic to avoid leaking implementation details to clients.

### Global Error Handler

`server.js` registers a global Express error handler as the last middleware:

```javascript
app.use((err, req, res, next) => {
  console.error(err.stack);          // logs full stack trace server-side
  res.status(500).json({ error: 'Internal Server Error' });  // generic to client
});
```

### Webhook Error Handling

Webhook failures are silently swallowed with logging — they must never propagate to the booking response:

```javascript
webhookAppointmentBooked(appointment).catch(err => {
  console.error('Webhook delivery failed:', err.message);
  // intentionally not re-thrown
});
```

### 404 Handler

Unmatched routes return a structured JSON 404:

```javascript
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});
```

---

## 12. Scalability Design

### Current State (Single Instance)

```
┌─────────────────────┐
│  Node.js Process    │
│  (single instance)  │
│  port 5000          │
└─────────────────────┘
         │
         └── MongoDB (single node)
```

### Horizontal Scaling Path

To support high throughput (thousands of concurrent users), the design supports horizontal scaling with minimal changes:

```
                      Load Balancer
                      (nginx / ALB)
                     /      │      \
              ┌─────┐   ┌─────┐   ┌─────┐
              │ App │   │ App │   │ App │
              │ :5000│  │ :5000│  │ :5000│
              └─────┘   └─────┘   └─────┘
                     \      │      /
                      MongoDB Replica Set
                      │
                      Redis (session + Socket.IO + cache)
```

**Changes required for multi-instance:**
1. Add Redis adapter to Socket.IO (`@socket.io/redis-adapter`)
2. Store sessions in Redis instead of in-memory for JWT-invalidation lists
3. Move webhook registrations from in-memory array to MongoDB
4. Add Redis for shared caching of doctor lists

### Database Scaling Path

| Scale Level | Strategy |
|---|---|
| Up to 10K users | Single MongoDB instance |
| 10K–100K users | MongoDB Replica Set (1 primary + 2 secondaries) |
| 100K+ users | MongoDB Sharding by `patientId` or `doctorId` |

### Stateless API Design

The Express API is intentionally stateless — no session data is stored in the Node.js process memory for authenticated requests. JWT tokens carry all auth context. This makes horizontal scaling straightforward (no sticky sessions required for REST endpoints).

---

## 13. Deployment Architecture

### Docker Single Container

The `Dockerfile` builds a self-contained image:

```
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

### Docker Compose (Development)

`docker-compose.yml` spins up the full stack locally:

```
services:
  app:              ← Node.js on port 5000
    depends_on: [mongo]
    env_file: .env
  mongo:            ← MongoDB on port 27017
    volumes: [mongo-data:/data/db]
```

### Production Deployment Options

#### Option A: VPS (Single Server)

```
VPS (Ubuntu / Debian)
├── nginx (reverse proxy, TLS termination → port 443)
│    └── proxy_pass http://localhost:5000
├── Node.js app (pm2 process manager)
└── MongoDB (local) or MongoDB Atlas (cloud)
```

#### Option B: Cloud Container (AWS / GCP / Azure)

```
Container Registry (ECR / GCR)
    └── Container Service (ECS / Cloud Run / ACI)
         ├── App container (auto-scaled)
         └── MongoDB Atlas (managed cloud DB)
```

#### Option C: Platform-as-a-Service

Deploy directly to Railway, Render, or Fly.io:

```bash
railway up
# or
render deploy
```

Set environment variables via the platform's dashboard.

### Environment Variables Required for Production

```env
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://your-domain.com
MONGODB_URI=mongodb+srv://...@cluster.mongodb.net/healthcare_scheduler
JWT_SECRET=<cryptographically_random_256_bit_key>
```

---

## 14. Data Flow Diagrams

### 14.1 Patient Books Appointment

```
┌──────────┐     1. SELECT doctor        ┌──────────────┐
│  Patient │ ──────────────────────────► │  DoctorsList  │
│ (Browser)│ ◄─────────────────────────  │  Component   │
└──────────┘     2. Doctor cards shown   └──────────────┘
     │
     │ 3. Click "Book Now"
     ▼
┌──────────────────┐
│  BookingModal    │
│                  │
│  - Date picker   │
│  - Time slots    │
│  - Type selector │
│  - Reason input  │
└───────┬──────────┘
        │ 4. handleSubmit()
        │
        ├─► addNotification(...)       → bell badge +1 (instant)
        │
        ├─► POST /api/appointments     → server
        │        │
        │        ├── validate fields
        │        ├── build appointment object
        │        ├── (future: save to MongoDB)
        │        ├── fire webhook (async, non-blocking)
        │        └── return 201 { appointment }
        │
        └─► setShowSuccess(true)       → SuccessConfirmation modal
```

### 14.2 Webhook Delivery Flow

```
POST /api/appointments
        │
        ├── res.status(201).json(appointment)    ← CLIENT receives response here
        │
        └── webhookAppointmentBooked(appointment)    ← async, after response
                │
                └── fireWebhooks('appointment.booked', appointment)
                        │
                        ├── URL 1: sendWebhook(url1, payload)
                        │         ├── Success → log "✅ Webhook sent..."
                        │         └── Timeout → log "❌ Webhook failed..."
                        │
                        ├── URL 2: sendWebhook(url2, payload)
                        │         └── ...
                        │
                        └── Promise.allSettled → all results collected, logged
```

### 14.3 Authentication Flow

```
┌──────────┐   POST /api/auth/login     ┌─────────────────┐
│  Patient │ ────────────────────────► │  /api/auth       │
│ (Browser)│   { email, password }      │  login handler  │
└──────────┘                            └────────┬────────┘
                                                 │
                                        bcrypt.compare(password, hash)
                                                 │
                                        jwt.sign({ userId }, JWT_SECRET)
                                                 │
         { token }  ◄────────────────────────────┘

┌──────────┐   localStorage.setItem('token', jwt)
│  Browser │
│  Storage │
└──────────┘
     │
     │  GET /api/appointments
     │  Authorization: Bearer <token>
     ▼
┌─────────────────┐
│  Route handler  │
│  (future:       │
│  middleware     │
│  verifies JWT)  │
└─────────────────┘
```

---

## 15. Design Decisions & Trade-offs

### Decision 1: Single-File React Frontend

**Choice:** All React components inline in `public/index.html`  
**Why:** Zero build setup. Works immediately after `npm install`. No webpack, babel config, or npm scripts needed for the frontend.  
**Trade-off:** Components cannot be in separate files; file grows large; no tree-shaking or module splitting. Acceptable for MVP; would extract to multi-file React app in v2.

---

### Decision 2: No Optional Chaining (`?.`)

**Choice:** Use ternary operators instead of optional chaining  
**Why:** The target Node.js version does not support optional chaining  
**Trade-off:** More verbose code  
```javascript
// Instead of: result.reason?.message
// Use:        result.reason ? result.reason.message : 'Unknown error'
```

---

### Decision 3: Webhooks Fire After Response (Non-Blocking)

**Choice:** `webhookAppointmentBooked().catch(...)` — not awaited  
**Why:** External webhook endpoints may be slow or unresponsive. Blocking the booking response on webhook delivery would degrade patient UX for reasons outside our control.  
**Trade-off:** If the process crashes between sending the response and firing the webhook, the webhook is lost. Acceptable for MVP; requires a persistent job queue (e.g., Bull) in production.

---

### Decision 4: In-Memory Webhook Registry

**Choice:** `const registeredWebhooks = []` in `webhooks.js`  
**Why:** Simplest implementation for MVP; avoids needing a database migration  
**Trade-off:** All registered webhooks are lost on server restart. Must be replaced with MongoDB `webhooks` collection before production.

---

### Decision 5: Mock Data in Route Handlers

**Choice:** Hardcoded sample data in route handlers (doctors, appointments arrays)  
**Why:** Allows full UI demonstration without MongoDB connection  
**Trade-off:** Not a real database; data is not actually stored or retrieved. All route handlers must be updated to use Mongoose models before production use.

---

### Decision 6: Port Sharing (Express + Socket.IO)

**Choice:** `http.createServer(app)` → Socket.IO attaches to same server → single port  
**Why:** Simplifies deployment (one port to open, one service to manage). No CORS complications between REST API and WebSocket.  
**Trade-off:** Both protocols share the same process; a crash affects both. In a high-traffic environment, consider separate Socket.IO service.

---

### Decision 7: localStorage for Offline Mode

**Choice:** Frontend stores appointments in `localStorage` when backend/Firebase is not connected  
**Why:** Provides a zero-dependency demo experience  
**Trade-off:** localStorage is not shared between devices, has a 5MB limit, and is cleared on browser data wipe. Production must use the server API exclusively.
