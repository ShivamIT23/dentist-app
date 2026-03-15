const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initializeDatabase } = require('./config/db');
const authRoutes = require('./routes/auth');
const appointmentRoutes = require('./routes/appointments');
const paymentRoutes = require('./routes/payments');
const { startAllCrons } = require('./cron/notificationCron');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} | ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/payments', paymentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
async function start() {
  try {
    await initializeDatabase();
    startAllCrons();

    app.listen(PORT, () => {
      console.log(`\n🦷 Dentist Appointment Server running on http://localhost:${PORT}`);
      console.log(`📋 API endpoints:`);
      console.log(`   POST   /api/auth/register`);
      console.log(`   POST   /api/auth/login`);
      console.log(`   GET    /api/auth/profile`);
      console.log(`   POST   /api/auth/push-token`);
      console.log(`   GET    /api/appointments/dentists`);
      console.log(`   POST   /api/appointments`);
      console.log(`   GET    /api/appointments/my`);
      console.log(`   GET    /api/appointments/all (dentist)`);
      console.log(`   PATCH  /api/appointments/:id/status (dentist)`);
      console.log(`   PATCH  /api/appointments/:id/cancel`);
      console.log(`   POST   /api/payments`);
      console.log(`   GET    /api/payments/history\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

start();
