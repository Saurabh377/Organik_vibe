const express = require('express');
const router = express.Router();
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { recordAudit } = require('../services/auditService');

const JWT_SECRET = process.env.JWT_SECRET || 'organik_vibes_secret_key_2026';

// Middleware to authenticate user using JWT
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Get subscription plans
router.get('/plans', async (req, res) => {
  try {
    const plans = [
      {
        id: 'monthly',
        name: 'Monthly',
        price: 299,
        duration: 1,
        durationUnit: 'month',
        description: 'Fresh produce every month'
      },
      {
        id: 'quarterly',
        name: 'Quarterly',
        price: 799,
        duration: 3,
        durationUnit: 'months',
        description: 'Fresh produce for 3 months',
        savings: '10%'
      },
      {
        id: 'semi-annual',
        name: 'Semi-Annual',
        price: 1499,
        duration: 6,
        durationUnit: 'months',
        description: 'Fresh produce for 6 months',
        savings: '18%'
      },
      {
        id: 'annual',
        name: 'Annual',
        price: 2799,
        duration: 12,
        durationUnit: 'months',
        description: 'Fresh produce for a full year',
        savings: '25%'
      }
    ];
    
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's subscriptions
router.get('/user/:userId', authMiddleware, async (req, res) => {
  try {
    // Check authorization - user can only see their own subscriptions unless they're admin
    if (req.userId !== req.params.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const subscriptions = await Subscription.find({ user: req.params.userId })
      .populate('products')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      subscriptions: subscriptions || []
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// Create new subscription
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { plan, products, paymentMethod, billingAddress } = req.body;

    // ---------------------------
    // Plan Configuration (Single Source of Truth)
    // --------------------------
    const planConfig = {
      monthly: { price: 299, durationMonths: 1, displayName: "Monthly" },
      quarterly: { price: 799, durationMonths: 3, displayName: "Quarterly" },
      "semi-annual": { price: 1499, durationMonths: 6, displayName: "Semi-Annual" },
      annual: { price: 2799, durationMonths: 12, displayName: "Annual" }
    };

    // Validate Plan
    if (!planConfig[plan]) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan"
      });
    }

    const selectedPlan = planConfig[plan];

    // ---------------------------
    // Calculate Next Billing Date (Accurate Month Handling)
    // ---------------------------
    const nextBillingDate = new Date();
    nextBillingDate.setMonth(
      nextBillingDate.getMonth() + selectedPlan.durationMonths
    );

    // ---------------------------
    // Create Subscription
    // ---------------------------
    const subscription = new Subscription({
      user: req.userId,
      plan,
      planName: selectedPlan.displayName,
      products: products || [],
      price: selectedPlan.price,
      billingAddress,
      paymentMethod,
      status: "pending",
      paymentStatus: "pending",
      nextBillingDate,
      autoRenewal: true
    });

    const savedSubscription = await subscription.save();

    res.status(201).json({
      success: true,
      message: "Subscription created successfully",
      subscription: savedSubscription
    });

  } catch (error) {
    console.error("Subscription Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create subscription"
    });
  }
});
// Get specific subscription
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id)
      .populate('products')
      .populate('user', 'name email phone');
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    
    // Check authorization
    if (subscription.user._id.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    res.json(subscription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update subscription
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const { products, autoRenewal, billingAddress } = req.body;
    
    const subscription = await Subscription.findById(req.params.id);
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    
    // Check authorization
    if (subscription.user.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    if (products) subscription.products = products;
    if (autoRenewal !== undefined) subscription.autoRenewal = autoRenewal;
    if (billingAddress) subscription.billingAddress = billingAddress;
    
    subscription.updatedAt = new Date();
    const updated = await subscription.save();
    
    res.json({
      message: 'Subscription updated',
      subscription: updated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Cancel subscription
router.post('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const { reason } = req.body;
    
    const subscription = await Subscription.findById(req.params.id);
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    
    // Check authorization
    if (subscription.user.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const before = subscription.toObject();

    subscription.status = 'cancelled';
    subscription.cancelReason = reason;
    subscription.cancelledAt = new Date();
    subscription.cancelledBy = req.userRole === 'admin' ? 'admin' : 'user';
    
    const updated = await subscription.save();

    // audit if admin cancelled
    if (req.userRole === 'admin') {
      await recordAudit({
        adminId: req.userId,
        actionType: 'subscription_cancel',
        resourceType: 'Subscription',
        resourceId: updated._id,
        beforeValue: before,
        afterValue: updated,
        ip: req.ip
      });
    }
    
    res.json({
      message: 'Subscription cancelled',
      subscription: updated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Pause subscription
router.post('/:id/pause', authMiddleware, async (req, res) => {
  try {
    const { pauseUntil } = req.body;
    
    const subscription = await Subscription.findById(req.params.id);
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    
    // Check authorization
    if (subscription.user.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    if (subscription.status !== 'active') {
      return res.status(400).json({ message: 'Can only pause active subscriptions' });
    }
    const before = subscription.toObject();
    subscription.status = 'paused';
    subscription.pausedAt = new Date();
    subscription.pauseUntil = pauseUntil || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // Default 7 days
    
    const updated = await subscription.save();
    // audit if admin
    if (req.userRole === 'admin') {
      await recordAudit({
        adminId: req.userId,
        actionType: 'subscription_pause',
        resourceType: 'Subscription',
        resourceId: updated._id,
        beforeValue: before,
        afterValue: updated,
        ip: req.ip
      });
    }
    
    res.json({
      message: 'Subscription paused',
      subscription: updated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Resume subscription
router.post('/:id/resume', authMiddleware, async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id);
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    
    // Check authorization
    if (subscription.user.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    if (subscription.status !== 'paused') {
      return res.status(400).json({ message: 'Only paused subscriptions can be resumed' });
    }
    const before = subscription.toObject();
    subscription.status = 'active';
    subscription.pausedAt = null;
    subscription.pauseUntil = null;
    
    const updated = await subscription.save();
    // audit if admin
    if (req.userRole === 'admin') {
      await recordAudit({
        adminId: req.userId,
        actionType: 'subscription_resume',
        resourceType: 'Subscription',
        resourceId: updated._id,
        beforeValue: before,
        afterValue: updated,
        ip: req.ip
      });
    }
    
    res.json({
      message: 'Subscription resumed',
      subscription: updated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
