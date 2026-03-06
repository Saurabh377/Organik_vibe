const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Tracking = require('../models/Tracking');
const Order = require('../models/Order');
const ShiprocketService = require('../services/shiprocketService');
const NotificationQueue = require('../services/notificationQueue');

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
    req.userRole = decoded.role;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// Admin middleware
const adminMiddleware = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

/**
 * GET /api/tracking/:orderId
 * Get tracking information for an order
 * Accessible to customer (own orders) and admin
 */
router.get('/:orderId', authMiddleware, async (req, res) => {
  try {
    const tracking = await Tracking.findOne({ orderId: req.params.orderId });

    if (!tracking) {
      return res.status(404).json({
        success: false,
        message: 'Tracking information not found'
      });
    }

    // Verify user can access this tracking (own order or admin)
    const order = await Order.findById(tracking.order);
    if (order.user.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    res.json({
      success: true,
      data: tracking.getTrackingInfo()
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/tracking/awb/:awbCode
 * Get tracking by AWB code (public - for tracking link)
 */
router.get('/awb/:awbCode', async (req, res) => {
  try {
    const tracking = await Tracking.findOne({ awbCode: req.params.awbCode });

    if (!tracking) {
      return res.status(404).json({
        success: false,
        message: 'Tracking not found'
      });
    }

    // Update from Shiprocket if needed (if last update > 1 hour ago)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    if (!tracking.lastUpdateFromShiprocket || tracking.lastUpdateFromShiprocket < oneHourAgo) {
      try {
        const shiprocketData = await ShiprocketService.getTracking(req.params.awbCode);
        await tracking.updateFromShiprocket(shiprocketData);
      } catch (error) {
        console.error('Warning: Could not update from Shiprocket:', error.message);
        // Continue with cached data
      }
    }

    res.json({
      success: true,
      data: tracking.getTrackingInfo()
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/tracking/create-shipment
 * Create a shipment in Shiprocket for an order
 * Admin only
 */
router.post('/create-shipment', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { orderId, pickupLocationId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'orderId is required'
      });
    }

    // Get order details
    const order = await Order.findById(orderId).populate('user').populate('items.product');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if tracking already exists
    const existingTracking = await Tracking.findOne({ orderId });
    if (existingTracking && existingTracking.awbCode) {
      return res.status(400).json({
        success: false,
        message: 'Shipment already created for this order'
      });
    }

    // Prepare shipment data
    const shipmentData = {
      orderId: order._id.toString(),
      orderDate: order.createdAt,
      pickupLocation: { id: pickupLocationId || 1 },
      customerDetails: {
        name: order.user.fullName,
        email: order.user.email,
        phone: order.user.phone
      },
      shippingAddress: order.shippingAddress,
      items: order.items.map(item => ({
        productName: item.product.name,
        quantity: item.quantity,
        price: item.price,
        sku: item.product.id
      })),
      weight: 0.5, // Default weight, can be configured per item
      paymentMethod: order.paymentMethod,
      subtotal: order.subtotal
    };

    // Create shipment in Shiprocket
    const shipmentResult = await ShiprocketService.createShipment(shipmentData);

    // Create or update tracking record
    let tracking = existingTracking || new Tracking({
      order: orderId,
      orderId: order._id.toString()
    });

    tracking.shiprocketId = shipmentResult.shipmentId;
    tracking.awbCode = shipmentResult.awbCode;
    tracking.status = 'pending';
    tracking.shippingAddress = order.shippingAddress;
    tracking.shipmentDetails = {
      weight: shipmentData.weight,
      cod: order.paymentMethod === 'cod'
    };

    await tracking.save();

    // Queue shipment notification email
    await NotificationQueue.queueNotification('shipment-created', order.user.email, {
      orderId: order._id.toString(),
      customerName: order.user.fullName,
      awbCode: shipmentResult.awbCode,
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days estimate
      trackingUrl: `http://localhost:3000/track/${shipmentResult.awbCode}`
    });

    res.json({
      success: true,
      message: 'Shipment created successfully',
      data: {
        trackingId: tracking._id,
        shiprocketId: shipmentResult.shipmentId,
        awbCode: shipmentResult.awbCode,
        status: 'pending'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * PUT /api/tracking/:trackingId/update
 * Update tracking from Shiprocket
 * Admin only
 */
router.put('/:trackingId/update', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const tracking = await Tracking.findById(req.params.trackingId);

    if (!tracking || !tracking.awbCode) {
      return res.status(404).json({
        success: false,
        message: 'Tracking not found or AWB code missing'
      });
    }

    // Fetch latest tracking from Shiprocket
    const shiprocketData = await ShiprocketService.getTracking(tracking.awbCode);
    await tracking.updateFromShiprocket(shiprocketData);

    // Send status update notification if status changed and not already sent
    if (tracking.status === 'delivered' && !tracking.notificationsSent.includes('delivered')) {
      const order = await Order.findById(tracking.order).populate('user');
      await NotificationQueue.queueNotification('shipment-delivered', order.user.email, {
        orderId: tracking.orderId,
        customerName: order.user.fullName,
        awbCode: tracking.awbCode,
        deliveryDate: new Date()
      });
      await tracking.markNotificationSent('delivered');
    } else if (tracking.status === 'out_for_delivery' && !tracking.notificationsSent.includes('out_for_delivery')) {
      const order = await Order.findById(tracking.order).populate('user');
      await NotificationQueue.queueNotification('shipment-out-for-delivery', order.user.email, {
        orderId: tracking.orderId,
        customerName: order.user.fullName,
        awbCode: tracking.awbCode,
        trackingUrl: `http://localhost:3000/track/${tracking.awbCode}`
      });
      await tracking.markNotificationSent('out_for_delivery');
    }

    res.json({
      success: true,
      message: 'Tracking updated successfully',
      data: tracking.getTrackingInfo()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/tracking/:trackingId/request-pickup
 * Request pickup for a shipment
 * Admin only
 */
router.post('/:trackingId/request-pickup', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { pickupDate } = req.body;
    const tracking = await Tracking.findById(req.params.trackingId);

    if (!tracking || !tracking.shiprocketId) {
      return res.status(404).json({
        success: false,
        message: 'Tracking not found'
      });
    }

    // Request pickup from Shiprocket
    const pickupResult = await ShiprocketService.requestPickup([tracking.shiprocketId], pickupDate);

    tracking.pickupScheduled = new Date(pickupDate || Date.now());
    await tracking.save();

    res.json({
      success: true,
      message: 'Pickup scheduled successfully',
      data: {
        pickupId: pickupResult.pickupId,
        scheduledDate: pickupResult.scheduledDate
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/tracking/:trackingId/cancel
 * Cancel a shipment
 * Admin only
 */
router.post('/:trackingId/cancel', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { reason } = req.body;
    const tracking = await Tracking.findById(req.params.trackingId);

    if (!tracking || !tracking.shiprocketId) {
      return res.status(404).json({
        success: false,
        message: 'Tracking not found'
      });
    }

    if (tracking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Shipment already cancelled'
      });
    }

    // Cancel in Shiprocket
    await ShiprocketService.cancelShipment(tracking.shiprocketId);

    // Update tracking
    tracking.status = 'cancelled';
    tracking.cancellationReason = reason || 'Admin cancellation';
    tracking.cancellationDate = new Date();
    await tracking.save();

    // Send cancellation notification
    const order = await Order.findById(tracking.order).populate('user');
    await NotificationQueue.queueNotification('shipment-cancelled', order.user.email, {
      orderId: tracking.orderId,
      customerName: order.user.fullName,
      awbCode: tracking.awbCode,
      reason: reason || 'Order cancelled'
    });

    res.json({
      success: true,
      message: 'Shipment cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/tracking/:trackingId/label
 * Generate shipping label
 * Admin only
 */
router.get('/:trackingId/label', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const tracking = await Tracking.findById(req.params.trackingId);

    if (!tracking || !tracking.awbCode) {
      return res.status(404).json({
        success: false,
        message: 'Tracking not found or AWB not generated'
      });
    }

    // Generate label from Shiprocket
    const labelResult = await ShiprocketService.generateLabel(tracking.awbCode);

    tracking.labelUrl = labelResult.labelUrl;
    await tracking.save();

    res.json({
      success: true,
      data: {
        labelUrl: labelResult.labelUrl,
        awbCode: labelResult.awbCode
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/tracking/admin/pending
 * Get all pending shipments (not yet picked up)
 * Admin only
 */
router.get('/admin/pending', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const pendingShipments = await Tracking.getPendingShipments()
      .populate('order', 'orderId total')
      .limit(50);

    res.json({
      success: true,
      count: pendingShipments.length,
      data: pendingShipments.map(t => ({
        trackingId: t._id,
        orderId: t.orderId,
        awbCode: t.awbCode,
        status: t.status,
        createdAt: t.createdAt,
        pickupScheduled: t.pickupScheduled
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/tracking/admin/undelivered
 * Get all undelivered/failed shipments
 * Admin only
 */
router.get('/admin/undelivered', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const undelivered = await Tracking.getUndelivered().limit(50);

    res.json({
      success: true,
      count: undelivered.length,
      data: undelivered.map(t => ({
        trackingId: t._id,
        orderId: t.orderId,
        awbCode: t.awbCode,
        status: t.status,
        currentLocation: t.currentLocation,
        deliveryAttempts: t.deliveryAttempts,
        lastUpdated: t.lastUpdated
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/tracking/admin/stats
 * Get tracking statistics
 * Admin only
 */
router.get('/admin/stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const total = await Tracking.countDocuments();
    const delivered = await Tracking.countDocuments({ status: 'delivered' });
    const inTransit = await Tracking.countDocuments({ status: { $in: ['in_transit', 'out_for_delivery'] } });
    const pending = await Tracking.countDocuments({ status: 'pending' });
    const failed = await Tracking.countDocuments({ status: { $in: ['undelivered', 'failed', 'lost', 'damaged'] } });

    res.json({
      success: true,
      data: {
        total,
        delivered,
        inTransit,
        pending,
        failed,
        deliveryRate: ((delivered / total) * 100).toFixed(2) + '%'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
