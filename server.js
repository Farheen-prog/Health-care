const express   = require('express');
const cors      = require('cors');
const dotenv    = require('dotenv');
const http      = require('http');
const path      = require('path');
const socketIO  = require('socket.io');

// ── Clean Architecture: Interface layer routes ─────────────────────────────
const appointmentRoutes = require('./src/interfaces/http/routes/appointments');
const doctorRoutes      = require('./src/interfaces/http/routes/doctors');
const authRoutes        = require('./src/interfaces/http/routes/auth');
const webhookRoutes     = require('./src/interfaces/http/routes/webhooks');

// ── Infrastructure: Socket.IO handler ─────────────────────────────────────
const { registerSocketHandlers } = require('./src/infrastructure/socket/socketHandler');

// ── Interface: Error middleware ────────────────────────────────────────────
const { notFoundMiddleware, errorMiddleware } = require('./src/interfaces/http/middleware/errorMiddleware');

// Load environment variables
dotenv.config();

const app    = express();
const server = http.createServer(app);
const io     = socketIO(server, {
    cors: {
        origin:  process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST']
    }
});

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ── Root — serve React SPA ─────────────────────────────────────────────────
app.get('/', function (req, res) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Health check ───────────────────────────────────────────────────────────
app.get('/api/health', function (req, res) {
    res.json({ status: 'Healthcare Scheduler API is running', timestamp: new Date() });
});

// ── API Routes ─────────────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/doctors',      doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/webhooks',     webhookRoutes);

// ── Real-time (Socket.IO) ──────────────────────────────────────────────────
registerSocketHandlers(io);

// ── Error Handlers (must be last) ─────────────────────────────────────────
app.use(notFoundMiddleware);
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Healthcare Appointment Scheduler running on port ${PORT}`);
  console.log(`🌐 Server: http://localhost:${PORT}`);
  console.log(`🔗 API Docs available at: http://localhost:${PORT}/api/docs`);
});

module.exports = { app, io };
