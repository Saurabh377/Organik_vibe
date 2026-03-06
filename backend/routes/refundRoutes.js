const express = require('express');
const router = express.Router();
const Refund = require('../models/Refund');
const Order = require('../models/Order');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const axios = require('axios');

const JWT_SECRET = process.env.JWT_SECRET || 'organik_vibes_secret_key_2026';
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'No token provided' });
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

// Request refund
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { orderId, reason, amount } = req.body;

    if (!orderId || !reason) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const order = await Order.findOne({ _id: orderId, user: req.userId });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const refundAmount = amount || order.totalPrice;
    const existingRefund = await Refund.findOne({ order: orderId, status: { $ne: 'rejected' } });
    if (existingRefund) {
      return res.status(400).json({ success: false, message: 'Refund already requested for this order' });
    }

    const refund = new Refund({
      order: orderId,
      user: req.userId,
      amount: refundAmount,
      reason,
      refundMethod: 'original_payment',
      status: 'requested'
    });

    await refund.save();
    res.status(201).json({ success: true, refund });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get user's refunds
router.get('/user/my-refunds', authMiddleware, async (req, res) => {
  try {
    const refunds = await Refund.find({ user: req.userId })
      .populate('order', 'orderId totalPrice createdAt')
      .sort({ createdAt: -1 });

    res.json({ success: true, refunds });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get refund details
router.get('/:refundId', authMiddleware, async (req, res) => {
  try {
    const refund = await Refund.findById(req.params.refundId)
      .populate('order')
      .populate('user', 'name email');

    if (!refund) {
      return res.status(404).json({ success: false, message: 'Refund not found' });
    }

    // Ensure user can only see their own refund
    if (req.userRole !== 'admin' && refund.user.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, refund });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Admin: Get all refunds
router.get('/admin/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const refunds = await Refund.find(filter)
      .populate('user', 'name email')
      .populate('order', 'orderId totalPrice')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Refund.countDocuments(filter);

    res.json({ success: true, refunds, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Admin: Approve refund
router.patch('/admin/:refundId/approve', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const refund = await Refund.findById(req.params.refundId).populate('order');
    if (!refund) {
      return res.status(404).json({ success: false, message: 'Refund not found' });
    }

    refund.status = 'approved';
    await refund.save();

    // If using Razorpay refund method
    if (refund.refundMethod === 'original_payment' && refund.order.razorpayPaymentId) {
      try {
        const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
        const response = await axios.post(
          `https://api.razorpay.com/v1/payments/${refund.order.razorpayPaymentId}/refund`,
          { amount: Math.round(refund.amount * 100) },
          { headers: { Authorization: `Basic ${auth}` } }
        );

        refund.razorpayRefundId = response.data.id;
        refund.status = 'processing';
        await refund.save();
      } catch (razorpayError) {
        return res.status(400).json({ success: false, message: 'Razorpay refund failed', error: razorpayError.message });
      }
    }

    res.json({ success: true, refund });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Admin: Reject refund
router.patch('/admin/:refundId/reject', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { reason } = req.body;
    const refund = await Refund.findByIdAndUpdate(
      req.params.refundId,
      { status: 'rejected', rejectionReason: reason },
      { new: true }
    );

    if (!refund) {
      return res.status(404).json({ success: false, message: 'Refund not found' });
    }

    res.json({ success: true, refund });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Admin: Update refund status
router.patch('/admin/:refundId/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const validStatuses = ['requested', 'approved', 'processing', 'completed', 'rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const refund = await Refund.findByIdAndUpdate(
      req.params.refundId,
      { status, notes },
      { new: true }
    ).populate('order').populate('user', 'name email');

    if (!refund) {
      return res.status(404).json({ success: false, message: 'Refund not found' });
    }

    res.json({ success: true, refund });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
