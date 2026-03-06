const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');

// Middleware to authenticate user
const authMiddleware = (req, res, next) => {
  req.userId = req.headers['user-id'];
  if (!req.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
};

// Admin only middleware
const adminMiddleware = (req, res, next) => {
  if (req.headers['user-role'] !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  req.adminId = req.headers['user-id'] || null;
  next();
};

const { recordAudit } = require('../services/auditService');

// Get all active coupons (for users)
router.get('/active', async (req, res) => {
  try {
    const now = new Date();
    const coupons = await Coupon.find({
      isActive: true,
      validFrom: { $lte: now },
      validUntil: { $gte: now }
    }).select('code discountType discountValue minOrderAmount applicableOn description createdAt');
    
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Validate coupon
router.post('/validate', authMiddleware, async (req, res) => {
  try {
    const { couponCode, orderValue, userId } = req.body;
    
    if (!couponCode) {
      return res.status(400).json({ message: 'Coupon code is required' });
    }
    
    const now = new Date();
    const coupon = await Coupon.findOne({
      code: couponCode.toUpperCase(),
      isActive: true,
      validFrom: { $lte: now },
      validUntil: { $gte: now }
    });
    
    if (!coupon) {
      return res.status(404).json({ message: 'Invalid or expired coupon' });
    }
    
    // Check usage limit
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({ message: 'Coupon usage limit reached' });
    }
    
    // Check per-user usage limit
    if (coupon.perUserLimit) {
      const userUsageCount = coupon.usedBy.filter(u => u.userId.toString() === userId).length;
      if (userUsageCount >= coupon.perUserLimit) {
        return res.status(400).json({ message: 'You have already used this coupon maximum times' });
      }
    }
    
    // Check minimum order value
    if (coupon.minOrderAmount && orderValue < coupon.minOrderAmount) {
      return res.status(400).json({ 
        message: `Minimum order value of ₹${coupon.minOrderAmount} required`
      });
    }
    
    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'flat') {
      discountAmount = coupon.discountValue;
    } else if (coupon.discountType === 'percentage') {
      discountAmount = (orderValue * coupon.discountValue) / 100;
    }
    
    // Apply max discount cap if exists
    if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
      discountAmount = coupon.maxDiscountAmount;
    }
    
    res.json({
      valid: true,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        maxDiscountAmount: coupon.maxDiscountAmount
      },
      discountAmount: Math.floor(discountAmount),
      finalAmount: Math.max(0, orderValue - discountAmount)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Apply coupon to order
router.post('/apply', authMiddleware, async (req, res) => {
  try {
    const { couponCode, orderId, orderValue } = req.body;
    
    const now = new Date();
    const coupon = await Coupon.findOne({
      code: couponCode.toUpperCase(),
      isActive: true,
      validFrom: { $lte: now },
      validUntil: { $gte: now }
    });
    
    if (!coupon) {
      return res.status(404).json({ message: 'Invalid or expired coupon' });
    }
    
    // Check usage limit
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({ message: 'Coupon usage limit reached' });
    }
    
    // Check per-user usage limit
    if (coupon.perUserLimit) {
      const userUsageCount = coupon.usedBy.filter(u => u.userId.toString() === req.userId).length;
      if (userUsageCount >= coupon.perUserLimit) {
        return res.status(400).json({ message: 'You have already used this coupon maximum times' });
      }
    }
    
    // Record usage
    coupon.usageCount += 1;
    coupon.usedBy.push({
      userId: req.userId,
      orderId: orderId,
      usedAt: new Date()
    });
    
    await coupon.save();
    
    res.json({
      message: 'Coupon applied successfully',
      coupon: couponCode.toUpperCase()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Create coupon
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  const ip = req.ip;
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      maxDiscountAmount,
      minOrderAmount,
      usageLimit,
      perUserLimit,
      applicableOn,
      productIds,
      categoryIds,
      validFrom,
      validUntil
    } = req.body;
    
    // Validate required fields
    if (!code || !discountType || !discountValue) {
      return res.status(400).json({ 
        message: 'Code, discountType, and discountValue are required' 
      });
    }
    
    // Check if code already exists
    const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (existingCoupon) {
      return res.status(400).json({ message: 'Coupon code already exists' });
    }
    
    const coupon = new Coupon({
      code: code.toUpperCase(),
      description,
      discountType,
      discountValue,
      maxDiscountAmount,
      minOrderAmount,
      usageLimit,
      perUserLimit,
      applicableOn: applicableOn || 'all',
      productIds: productIds || [],
      categoryIds: categoryIds || [],
      validFrom: validFrom || new Date(),
      validUntil: validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default 30 days
      isActive: true,
      createdBy: req.userId
    });
    
    const savedCoupon = await coupon.save();
    
    // audit
    if (req.adminId) {
      await recordAudit({
        adminId: req.adminId,
        actionType: 'coupon_create',
        resourceType: 'Coupon',
        resourceId: savedCoupon._id,
        afterValue: savedCoupon,
        ip
      });
    }

    res.status(201).json({
      message: 'Coupon created successfully',
      coupon: savedCoupon
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Get all coupons
router.get('/admin/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    let query = {};
    if (status === 'active') {
      query.isActive = true;
      query.validFrom = { $lte: new Date() };
      query.validUntil = { $gte: new Date() };
    } else if (status === 'expired') {
      query.validUntil = { $lt: new Date() };
    }
    
    const coupons = await Coupon.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Coupon.countDocuments(query);
    
    res.json({
      coupons,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Get specific coupon
router.get('/admin/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    
    res.json(coupon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Update coupon
router.patch('/admin/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { description, discountValue, maxDiscountAmount, minOrderAmount, 
            usageLimit, perUserLimit, validUntil, isActive } = req.body;
    
    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          description,
          discountValue,
          maxDiscountAmount,
          minOrderAmount,
          usageLimit,
          perUserLimit,
          validUntil,
          isActive,
          updatedAt: new Date()
        }
      },
      { new: true }
    );
    
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    // audit
    if (req.adminId) {
      await recordAudit({
        adminId: req.adminId,
        actionType: 'coupon_update',
        resourceType: 'Coupon',
        resourceId: coupon._id,
        afterValue: coupon,
        ip
      });
    }
    
    res.json({
      message: 'Coupon updated successfully',
      coupon
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Delete coupon
router.delete('/admin/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    
    res.json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
