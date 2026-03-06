const express = require('express');
const router = express.Router();
const NotificationPreference = require('../models/NotificationPreference');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'organik_vibes_secret_key_2026';

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'No token provided' });
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// Get user's notification preferences
router.get('/my-preferences', authMiddleware, async (req, res) => {
  try {
    let preferences = await NotificationPreference.findOne({ user: req.userId });

    // Create default preferences if not exists
    if (!preferences) {
      preferences = new NotificationPreference({
        user: req.userId,
        channels: {
          email: { enabled: true },
          sms: { enabled: false },
          whatsapp: { enabled: false },
          push: { enabled: true }
        },
        notificationTypes: {
          orderConfirmation: { email: true, sms: false, whatsapp: false, push: true },
          orderShipped: { email: true, sms: false, whatsapp: false, push: true },
          orderDelivered: { email: true, sms: false, whatsapp: false, push: true },
          orderCancelled: { email: true, sms: false, whatsapp: false, push: false },
          paymentFailed: { email: true, sms: true, whatsapp: false, push: true },
          promotions: { email: true, sms: false, whatsapp: false, push: false },
          newsletter: { email: true, sms: false, whatsapp: false, push: false },
          productRestock: { email: true, sms: false, whatsapp: false, push: false },
          reviewRequest: { email: true, sms: false, whatsapp: false, push: false }
        }
      });
      await preferences.save();
    }

    res.json({ success: true, preferences });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update channel preferences
router.put('/channels', authMiddleware, async (req, res) => {
  try {
    const { channels } = req.body;

    const validChannels = ['email', 'sms', 'whatsapp', 'push'];
    for (const channel of Object.keys(channels || {})) {
      if (!validChannels.includes(channel)) {
        return res.status(400).json({ success: false, message: `Invalid channel: ${channel}` });
      }
    }

    let preferences = await NotificationPreference.findOne({ user: req.userId });
    if (!preferences) {
      preferences = new NotificationPreference({ user: req.userId });
    }

    preferences.channels = { ...preferences.channels, ...channels };
    await preferences.save();

    res.json({ success: true, preferences });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update notification type preferences
router.put('/types', authMiddleware, async (req, res) => {
  try {
    const { notificationTypes } = req.body;

    const validTypes = [
      'orderConfirmation', 'orderShipped', 'orderDelivered', 'orderCancelled',
      'paymentFailed', 'promotions', 'newsletter', 'productRestock', 'reviewRequest'
    ];

    for (const type of Object.keys(notificationTypes || {})) {
      if (!validTypes.includes(type)) {
        return res.status(400).json({ success: false, message: `Invalid notification type: ${type}` });
      }
    }

    let preferences = await NotificationPreference.findOne({ user: req.userId });
    if (!preferences) {
      preferences = new NotificationPreference({ user: req.userId });
    }

    preferences.notificationTypes = { ...preferences.notificationTypes, ...notificationTypes };
    await preferences.save();

    res.json({ success: true, preferences });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update single notification type
router.patch('/:type', authMiddleware, async (req, res) => {
  try {
    const { type } = req.params;
    const { channels } = req.body;

    const validTypes = [
      'orderConfirmation', 'orderShipped', 'orderDelivered', 'orderCancelled',
      'paymentFailed', 'promotions', 'newsletter', 'productRestock', 'reviewRequest'
    ];

    if (!validTypes.includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid notification type' });
    }

    let preferences = await NotificationPreference.findOne({ user: req.userId });
    if (!preferences) {
      preferences = new NotificationPreference({ user: req.userId });
    }

    if (!preferences.notificationTypes[type]) {
      preferences.notificationTypes[type] = {};
    }

    preferences.notificationTypes[type] = { ...preferences.notificationTypes[type], ...channels };
    await preferences.save();

    res.json({ success: true, preferences });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Disable all notifications
router.post('/disable-all', authMiddleware, async (req, res) => {
  try {
    let preferences = await NotificationPreference.findOne({ user: req.userId });
    if (!preferences) {
      preferences = new NotificationPreference({ user: req.userId });
    }

    // Disable all channels
    Object.keys(preferences.channels).forEach(channel => {
      preferences.channels[channel].enabled = false;
    });

    // Disable all notification types
    Object.keys(preferences.notificationTypes).forEach(type => {
      Object.keys(preferences.notificationTypes[type]).forEach(channel => {
        preferences.notificationTypes[type][channel] = false;
      });
    });

    await preferences.save();
    res.json({ success: true, preferences });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Enable all notifications
router.post('/enable-all', authMiddleware, async (req, res) => {
  try {
    let preferences = await NotificationPreference.findOne({ user: req.userId });
    if (!preferences) {
      preferences = new NotificationPreference({ user: req.userId });
    }

    // Re-enable default channels
    preferences.channels = {
      email: { enabled: true },
      sms: { enabled: false },
      whatsapp: { enabled: false },
      push: { enabled: true }
    };

    // Re-enable all notification types with defaults
    preferences.notificationTypes = {
      orderConfirmation: { email: true, sms: false, whatsapp: false, push: true },
      orderShipped: { email: true, sms: false, whatsapp: false, push: true },
      orderDelivered: { email: true, sms: false, whatsapp: false, push: true },
      orderCancelled: { email: true, sms: false, whatsapp: false, push: false },
      paymentFailed: { email: true, sms: true, whatsapp: false, push: true },
      promotions: { email: true, sms: false, whatsapp: false, push: false },
      newsletter: { email: true, sms: false, whatsapp: false, push: false },
      productRestock: { email: true, sms: false, whatsapp: false, push: false },
      reviewRequest: { email: true, sms: false, whatsapp: false, push: false }
    };

    await preferences.save();
    res.json({ success: true, preferences });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
