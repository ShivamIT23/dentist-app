const express = require('express');
const { pool } = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get available dentists
router.get('/dentists', authenticate, async (req, res) => {
  try {
    const [dentists] = await pool.query(
      "SELECT id, name, email, phone FROM users WHERE role = 'dentist'"
    );
    res.json({ dentists });
  } catch (error) {
    console.error('Error fetching dentists:', error);
    res.status(500).json({ error: 'Server error.' });
  }
});

// Book an appointment (user)
router.post('/', authenticate, async (req, res) => {
  try {
    const { dentist_id, service, date, time, notes } = req.body;

    if (!service || !date || !time) {
      return res.status(400).json({ error: 'Service, date, and time are required.' });
    }

    // Check for time slot conflict
    const [conflicts] = await pool.query(
      `SELECT id FROM appointments 
       WHERE dentist_id = ? AND date = ? AND time = ? AND status != 'cancelled'`,
      [dentist_id || null, date, time]
    );

    if (conflicts.length > 0) {
      return res.status(409).json({ error: 'This time slot is already booked.' });
    }

    const [result] = await pool.query(
      `INSERT INTO appointments (user_id, dentist_id, service, date, time, notes, status) 
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [req.user.id, dentist_id || null, service, date, time, notes || null]
    );

    res.status(201).json({
      message: 'Appointment booked successfully!',
      appointment: {
        id: result.insertId,
        user_id: req.user.id,
        dentist_id,
        service,
        date,
        time,
        notes,
        status: 'pending',
      },
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ error: 'Server error during booking.' });
  }
});

// Get user's appointments
router.get('/my', authenticate, async (req, res) => {
  try {
    const [appointments] = await pool.query(
      `SELECT a.*, d.name as dentist_name, p.amount as paid_amount, p.status as payment_status
       FROM appointments a 
       LEFT JOIN users d ON a.dentist_id = d.id 
       LEFT JOIN payments p ON a.id = p.appointment_id
       WHERE a.user_id = ? 
       ORDER BY a.date DESC, a.time DESC`,
      [req.user.id]
    );

    res.json({ appointments });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ error: 'Server error.' });
  }
});

// Get all appointments (dentist)
router.get('/all', authenticate, requireRole('dentist'), async (req, res) => {
  try {
    const { status, date } = req.query;
    let query = `
      SELECT a.*, u.name as patient_name, u.email as patient_email, u.phone as patient_phone,
             p.amount as paid_amount, p.status as payment_status
      FROM appointments a 
      JOIN users u ON a.user_id = u.id 
      LEFT JOIN payments p ON a.id = p.appointment_id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }
    if (date) {
      query += ' AND a.date = ?';
      params.push(date);
    }

    query += ' ORDER BY a.date ASC, a.time ASC';

    const [appointments] = await pool.query(query, params);
    res.json({ appointments });
  } catch (error) {
    console.error('Error fetching all appointments:', error);
    res.status(500).json({ error: 'Server error.' });
  }
});

// Update appointment status (dentist)
router.patch('/:id/status', authenticate, requireRole('dentist'), async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!['confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    await pool.query('UPDATE appointments SET status = ? WHERE id = ?', [status, id]);

    res.json({ message: `Appointment ${status} successfully.` });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ error: 'Server error.' });
  }
});

// Cancel appointment (user)
router.patch('/:id/cancel', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const [appointments] = await pool.query(
      'SELECT * FROM appointments WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (appointments.length === 0) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    await pool.query(
      "UPDATE appointments SET status = 'cancelled' WHERE id = ?",
      [id]
    );

    res.json({ message: 'Appointment cancelled successfully.' });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
