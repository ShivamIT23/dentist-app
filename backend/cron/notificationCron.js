const cron = require('node-cron');
const { pool } = require('../config/db');
const { sendPushNotification } = require('../services/notifications');

/**
 * Check for appointments today and send morning notifications
 * Runs every day at 8:00 AM
 */
function startMorningNotificationCron() {
  cron.schedule('0 8 * * *', async () => {
    console.log('🔔 Running morning notification cron job...');
    try {
      const today = new Date().toISOString().split('T')[0];

      const [appointments] = await pool.query(
        `SELECT a.*, u.name as user_name 
         FROM appointments a 
         JOIN users u ON a.user_id = u.id 
         WHERE a.date = ? AND a.notified_today = FALSE AND a.status != 'cancelled'`,
        [today]
      );

      for (const apt of appointments) {
        await sendPushNotification(
          apt.user_id,
          '📅 Appointment Today!',
          `Hi ${apt.user_name}! You have a ${apt.service} appointment today at ${apt.time}. Don't forget to arrive on time!`,
          { appointmentId: apt.id, type: 'today_reminder' }
        );

        await pool.query(
          'UPDATE appointments SET notified_today = TRUE WHERE id = ?',
          [apt.id]
        );
      }

      console.log(`✅ Sent ${appointments.length} morning notifications`);
    } catch (error) {
      console.error('❌ Morning notification cron error:', error);
    }
  });

  console.log('⏰ Morning notification cron scheduled (8:00 AM daily)');
}

/**
 * Check for appointments in the next hour and send 1-hour reminders
 * Runs every 5 minutes
 */
function startHourlyNotificationCron() {
  cron.schedule('*/5 * * * *', async () => {
    try {
      const now = new Date();
      const today = now.toISOString().split('T')[0];

      // Get current time and 1 hour from now
      const currentHour = now.getHours().toString().padStart(2, '0');
      const currentMin = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${currentHour}:${currentMin}:00`;

      const oneHourLater = new Date(now.getTime() + 65 * 60 * 1000); // 65 min buffer
      const laterHour = oneHourLater.getHours().toString().padStart(2, '0');
      const laterMin = oneHourLater.getMinutes().toString().padStart(2, '0');
      const laterTime = `${laterHour}:${laterMin}:00`;

      const [appointments] = await pool.query(
        `SELECT a.*, u.name as user_name 
         FROM appointments a 
         JOIN users u ON a.user_id = u.id 
         WHERE a.date = ? AND a.time BETWEEN ? AND ? 
         AND a.notified_1hr = FALSE AND a.status != 'cancelled'`,
        [today, currentTime, laterTime]
      );

      for (const apt of appointments) {
        await sendPushNotification(
          apt.user_id,
          '⏰ Appointment in 1 Hour!',
          `Hi ${apt.user_name}! Your ${apt.service} appointment is in about 1 hour at ${apt.time}. Please get ready!`,
          { appointmentId: apt.id, type: 'hour_reminder' }
        );

        await pool.query(
          'UPDATE appointments SET notified_1hr = TRUE WHERE id = ?',
          [apt.id]
        );
      }

      if (appointments.length > 0) {
        console.log(`✅ Sent ${appointments.length} 1-hour reminder notifications`);
      }
    } catch (error) {
      console.error('❌ Hourly notification cron error:', error);
    }
  });

  console.log('⏰ Hourly notification cron scheduled (every 5 minutes)');
}

function startAllCrons() {
  startMorningNotificationCron();
  startHourlyNotificationCron();
}

module.exports = { startAllCrons };
