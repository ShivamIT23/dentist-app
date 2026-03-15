const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Process advance payment
router.post('/', authenticate, async (req, res) => {
  try {
    const { appointment_id, amount, payment_method } = req.body;

    if (!appointment_id || !amount) {
      return res.status(400).json({ error: 'Appointment ID and amount are required.' });
    }

    // Verify appointment belongs to user
    const [appointments] = await pool.query(
      'SELECT * FROM appointments WHERE id = ? AND user_id = ?',
      [appointment_id, req.user.id]
    );

    if (appointments.length === 0) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    // Check if payment already exists
    const [existingPayments] = await pool.query(
      'SELECT id FROM payments WHERE appointment_id = ?',
      [appointment_id]
    );

    if (existingPayments.length > 0) {
      return res.status(409).json({ error: 'Payment already made for this appointment.' });
    }

    const transactionId = `TXN-${uuidv4().substring(0, 8).toUpperCase()}`;

    await pool.query(
      `INSERT INTO payments (appointment_id, user_id, amount, status, payment_method, transaction_id) 
       VALUES (?, ?, ?, 'completed', ?, ?)`,
      [appointment_id, req.user.id, amount, payment_method || 'card', transactionId]
    );

    // Update appointment status to confirmed after payment
    await pool.query(
      "UPDATE appointments SET status = 'confirmed' WHERE id = ?",
      [appointment_id]
    );

    res.status(201).json({
      message: 'Payment successful! Appointment confirmed.',
      payment: {
        transaction_id: transactionId,
        amount,
        status: 'completed',
        payment_method: payment_method || 'card',
      },
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Server error during payment.' });
  }
});

// Get payment history
router.get('/history', authenticate, async (req, res) => {
  try {
    const [payments] = await pool.query(
      `SELECT p.*, a.service, a.date, a.time 
       FROM payments p 
       JOIN appointments a ON p.appointment_id = a.id 
       WHERE p.user_id = ? 
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );

    res.json({ payments });
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
