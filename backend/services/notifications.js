const { Expo } = require('expo-server-sdk');
const { pool } = require('../config/db');

const expo = new Expo();

/**
 * Send push notification to a specific user
 */
async function sendPushNotification(userId, title, body, data = {}) {
  try {
    const [tokens] = await pool.query(
      'SELECT token FROM push_tokens WHERE user_id = ?',
      [userId]
    );

    if (tokens.length === 0) {
      console.log(`No push tokens found for user ${userId}`);
      return;
    }

    const messages = [];

    for (const { token } of tokens) {
      if (!Expo.isExpoPushToken(token)) {
        console.warn(`Invalid Expo push token: ${token}`);
        continue;
      }

      messages.push({
        to: token,
        sound: 'default',
        title,
        body,
        data,
        priority: 'high',
      });
    }

    if (messages.length === 0) return;

    const chunks = expo.chunkPushNotifications(messages);
    const tickets = [];

    for (const chunk of chunks) {
      try {
        const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);
      } catch (error) {
        console.error('Error sending notification chunk:', error);
      }
    }

    console.log(`✅ Sent ${tickets.length} notifications to user ${userId}`);
    return tickets;
  } catch (error) {
    console.error('Error sending push notification:', error);
  }
}

/**
 * Register an Expo push token for a user
 */
async function registerPushToken(userId, token) {
  try {
    // Check if token already exists
    const [existing] = await pool.query(
      'SELECT id FROM push_tokens WHERE user_id = ? AND token = ?',
      [userId, token]
    );

    if (existing.length > 0) {
      return { message: 'Token already registered' };
    }

    await pool.query(
      'INSERT INTO push_tokens (user_id, token) VALUES (?, ?)',
      [userId, token]
    );

    return { message: 'Push token registered successfully' };
  } catch (error) {
    console.error('Error registering push token:', error);
    throw error;
  }
}

module.exports = { sendPushNotification, registerPushToken };
