const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const NotificationQueue = require('../services/notificationQueue');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'organik_vibes_secret_key_2026';

// Auth middleware
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// Admin middleware
const adminMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

/**
 * Send test email
 * POST /api/notifications/test-email
 * Allowed: Authenticated users
 */
router.post('/test-email', authMiddleware, async (req, res) => {
  try {
    const { recipientEmail } = req.body;

    if (!recipientEmail) {
      return res.status(400).json({ success: false, message: 'Recipient email required' });
    }

    const result = await NotificationQueue.queueNotification('welcome', recipientEmail, {
      email: recipientEmail,
      fullName: 'Test User'
    });

    res.json({
      success: result.success,
      message: result.success ? 'Test email queued successfully' : 'Failed to queue test email',
      notificationId: result.notificationId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Queue order confirmation email
 * POST /api/notifications/order-confirmation
 * Allowed: System (called from orderRoutes)
 */
router.post('/order-confirmation', async (req, res) => {
  try {
    const { orderId, customerEmail, customerName, items, subtotal, discount, shipping, total, orderDate } = req.body;

    if (!customerEmail || !orderId) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const result = await NotificationQueue.queueNotification('order-confirmation', customerEmail, {
      id: orderId,
      customerEmail,
      customerName,
      items,
      subtotal,
      discount,
      shipping,
      total,
      orderDate
    });

    res.json({
      success: result.success,
      message: 'Email queued for sending',
      notificationId: result.notificationId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Queue payment confirmation email
 * POST /api/notifications/payment-confirmation
 * Allowed: System (called from orderRoutes)
 */
router.post('/payment-confirmation', async (req, res) => {
  try {
    const { orderId, customerEmail, customerName, amount, paymentId, paymentMethod, paymentDate } = req.body;

    if (!customerEmail || !orderId) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const result = await NotificationQueue.queueNotification('payment-confirmation', customerEmail, {
      orderId,
      customerEmail,
      customerName,
      amount,
      paymentId,
      paymentMethod,
      paymentDate
    });

    res.json({
      success: result.success,
      message: 'Email queued for sending',
      notificationId: result.notificationId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Queue order status update email
 * POST /api/notifications/order-status
 * Allowed: Admin (called from admin order management)
 */
router.post('/order-status', adminMiddleware, async (req, res) => {
  try {
    const { orderId, customerEmail, customerName, status, statusTimestamp, trackingUrl } = req.body;

    if (!customerEmail || !orderId || !status) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const result = await NotificationQueue.queueNotification('order-status', customerEmail, {
      orderId,
      customerEmail,
      customerName,
      status,
      statusTimestamp,
      trackingUrl
    });

    res.json({
      success: result.success,
      message: 'Status update email queued',
      notificationId: result.notificationId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Queue password reset email
 * POST /api/notifications/password-reset
 */
router.post('/password-reset', async (req, res) => {
  try {
    const { customerEmail, customerName, resetLink, expiryTime } = req.body;

    if (!customerEmail || !resetLink) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const result = await NotificationQueue.queueNotification('password-reset', customerEmail, {
      customerEmail,
      customerName,
      resetLink,
      expiryTime: expiryTime || 1
    });

    res.json({
      success: result.success,
      message: 'Password reset email queued',
      notificationId: result.notificationId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Queue subscription confirmation email
 * POST /api/notifications/subscription-confirmation
 * Allowed: System (called from subscriptionRoutes)
 */
router.post('/subscription-confirmation', async (req, res) => {
  try {
    const { orderId, customerEmail, customerName, planName, planPrice, frequency, nextBillingDate } = req.body;

    if (!customerEmail || !orderId) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const result = await NotificationQueue.queueNotification('subscription-confirmation', customerEmail, {
      orderId,
      customerEmail,
      customerName,
      planName,
      planPrice,
      frequency,
      nextBillingDate
    });

    res.json({
      success: result.success,
      message: 'Subscription confirmation email queued',
      notificationId: result.notificationId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Get notification status
 * GET /api/notifications/:id
 * Allowed: Authenticated users
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await NotificationQueue.getNotificationStatus(req.params.id);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Retry failed notification
 * POST /api/notifications/:id/retry
 * Allowed: Admin
 */
router.post('/:id/retry', adminMiddleware, async (req, res) => {
  try {
    const result = await NotificationQueue.retryNotification(req.params.id);

    res.json({
      success: result.success,
      message: result.success ? 'Notification retry queued' : result.error,
      result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Get notification queue statistics
 * GET /api/notifications/admin/stats
 * Allowed: Admin
 */
router.get('/admin/queue-stats', adminMiddleware, async (req, res) => {
  try {
    const stats = await NotificationQueue.getNotificationStats();

    res.json({
      success: stats.success,
      stats: stats.byStatus,
      byType: stats.byType,
      total: stats.total
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Get queue history
 * GET /api/notifications/admin/history
 * Allowed: Admin
 */
router.get('/admin/history', adminMiddleware, async (req, res) => {
  try {
    const { limit = 50, skip = 0, status, type } = req.query;

    const filters = {};
    if (status) filters.status = status;
    if (type) filters.type = type;

    const result = await NotificationQueue.getQueueHistory(parseInt(limit), parseInt(skip), filters);

    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * Process pending notifications immediately
 * POST /api/notifications/admin/process-pending
 * Allowed: Admin (for manual triggering)
 */
router.post('/admin/process-pending', adminMiddleware, async (req, res) => {
  try {
    const result = await NotificationQueue.processPendingNotifications();

    res.json({
      success: true,
      message: `Processed ${result.processed} notifications`,
      result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/notifications/low-stock
 * Queue low stock alert email (admin only)
 */
router.post('/low-stock', adminMiddleware, async (req, res) => {
  try {
    const { productName, currentStock, threshold } = req.body;

    if (!productName || currentStock === undefined || !threshold) {
      return res.status(400).json({
        success: false,
        message: 'productName, currentStock, and threshold are required'
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@organikvibes.com';
    
    await NotificationQueue.queueNotification('low-stock-alert', adminEmail, {
      productName,
      currentStock,
      threshold
    });

    res.json({
      success: true,
      message: 'Low stock alert queued successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/notifications/critical-stock
 * Queue critical stock alert email (admin only)
 */
router.post('/critical-stock', adminMiddleware, async (req, res) => {
  try {
    const { productName, currentStock, threshold } = req.body;

    if (!productName || currentStock === undefined || !threshold) {
      return res.status(400).json({
        success: false,
        message: 'productName, currentStock, and threshold are required'
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@organikvibes.com';
    
    await NotificationQueue.queueNotification('critical-stock-alert', adminEmail, {
      productName,
      currentStock,
      threshold
    });

    res.json({
      success: true,
      message: 'Critical stock alert queued successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/notifications/reorder
 * Queue reorder alert email (admin only)
 */
router.post('/reorder', adminMiddleware, async (req, res) => {
  try {
    const { productName, currentStock, reorderLevel, supplierSKU } = req.body;

    if (!productName || currentStock === undefined || !reorderLevel) {
      return res.status(400).json({
        success: false,
        message: 'productName, currentStock, and reorderLevel are required'
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@organikvibes.com';
    
    await NotificationQueue.queueNotification('reorder-alert', adminEmail, {
      productName,
      currentStock,
      reorderLevel,
      supplierSKU: supplierSKU || null
    });

    res.json({
      success: true,
      message: 'Reorder alert queued successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
