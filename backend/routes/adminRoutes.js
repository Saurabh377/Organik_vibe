const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Coupon = require('../models/Coupon');
const { recordAudit } = require('../services/auditService');

const JWT_SECRET = process.env.JWT_SECRET || 'organik_vibes_secret_key_2026';

// Admin authentication middleware using JWT
const adminAuth = (req, res, next) => {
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
    req.userRole = decoded.role;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// ============ DASHBOARD ANALYTICS ============

// Get dashboard overview
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalSubscriptions = await Subscription.countDocuments();

    // Revenue calculation (only completed orders)
    const revenueData = await Order.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' }
        }
      }
    ]);

    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    // Recent Orders
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'fullName email');

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalOrders,
        totalProducts,
        totalSubscriptions,
        totalRevenue
      },
      recentOrders
    });

  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load dashboard"
    });
  }
});
// ============ PRODUCT MANAGEMENT ============

// Get all products (admin view with all fields)
router.get('/products', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, category, stock } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) query.category = category;
    
    if (stock === 'low') query.stock = { $lt: 10 };
    if (stock === 'critical') query.stock = { $lt: 5 };
    
    const products = await Product.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Product.countDocuments(query);
    
    res.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create product
router.post('/products', adminAuth, async (req, res) => {
  try {
    const {
      name,
      nameHi,
      description,
      descriptionHi,
      price,
      originalPrice,
      category,
      images,
      stock,
      farmSource,
      badges,
      tags,
      organic
    } = req.body;
    
    const product = new Product({
      name,
      nameHi,
      description,
      descriptionHi,
      price,
      originalPrice,
      category,
      images,
      stock,
      farmSource,
      badges: badges || [],
      tags: tags || [],
      organic: organic || true,
      priceUpdatedBy: req.userId,
      lastPriceUpdate: new Date()
    });
    
    const savedProduct = await product.save();
    // audit
    await recordAudit({
      adminId: req.userId,
      actionType: 'product_create',
      resourceType: 'Product',
      resourceId: savedProduct._id,
      afterValue: savedProduct,
      ip: req.ip
    });
    
    res.status(201).json({
      message: 'Product created successfully',
      product: savedProduct
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update product
router.patch('/products/:id', adminAuth, async (req, res) => {
  try {
    const {
      name,
      nameHi,
      description,
      descriptionHi,
      price,
      originalPrice,
      stock,
      farmSource,
      badges,
      tags,
      images
    } = req.body;
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name,
          nameHi,
          description,
          descriptionHi,
          price,
          originalPrice,
          stock,
          farmSource,
          badges,
          tags,
          images,
          priceUpdatedBy: req.userId,
          lastPriceUpdate: new Date(),
          updatedAt: new Date()
        }
      },
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // audit
    await recordAudit({
      adminId: req.userId,
      actionType: 'product_update',
      resourceType: 'Product',
      resourceId: product._id,
      afterValue: product,
      ip: req.ip
    });
    res.json({
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete product
router.delete('/products/:id', adminAuth, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // audit
    await recordAudit({
      adminId: req.userId,
      actionType: 'product_delete',
      resourceType: 'Product',
      resourceId: product._id,
      ip: req.ip
    });
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update product stock
router.patch('/products/:id/stock', adminAuth, async (req, res) => {
  try {
    const { quantity, operation } = req.body; // operation: 'add', 'subtract', 'set'
    
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    if (operation === 'add') {
      product.stock += quantity;
    } else if (operation === 'subtract') {
      product.stock = Math.max(0, product.stock - quantity);
    } else if (operation === 'set') {
      product.stock = quantity;
    }
    
    // Check stock thresholds
    if (product.stock <= product.criticalStockThreshold) {
      // Trigger low stock alert
      console.log(`ALERT: Product ${product.name} at critical stock level (${product.stock})`);
    }
    
    await product.save();
    // audit
    await recordAudit({
      adminId: req.userId,
      actionType: 'product_stock_update',
      resourceType: 'Product',
      resourceId: product._id,
      afterValue: { stock: product.stock },
      ip: req.ip
    });
    
    res.json({
      message: 'Stock updated successfully',
      product
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============ AUDIT LOGS ============

// List audit logs with optional filters (admin, action, resource, date range)
router.get('/audit-logs', adminAuth, async (req, res) => {
  try {
    const { adminId, actionType, resourceType, resourceId, startDate, endDate, page = 1, limit = 20 } = req.query;
    let query = {};
    if (adminId) query.adminUserId = adminId;
    if (actionType) query.actionType = actionType;
    if (resourceType) query.resourceType = resourceType;
    if (resourceId) query.resourceId = resourceId;
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    const AuditLog = require('../models/AuditLog');
    const total = await AuditLog.countDocuments(query);
    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ logs, total, page: parseInt(page), totalPages: Math.ceil(total/limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ============ WEBHOOK EVENTS ============

// List webhook events that have been received (filter by provider/event/status)
router.get('/webhook-events', adminAuth, async (req, res) => {
  try {
    const { provider, eventType, status, page = 1, limit = 20 } = req.query;
    let query = {};
    if (provider) query.provider = provider;
    if (eventType) query.eventType = eventType;
    if (status) query.processingStatus = status;
    const WebhookEvent = require('../models/WebhookEvent');
    const total = await WebhookEvent.countDocuments(query);
    const events = await WebhookEvent.find(query)
      .sort({ receivedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ events, total, page: parseInt(page), totalPages: Math.ceil(total/limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ============ ORDER MANAGEMENT ============

// Get all orders
router.get('/orders', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, user } = req.query;
    
    let query = {};
    if (status) query.status = status;
    if (user) query.user = user;
    
    const orders = await Order.find(query)
      .populate('user', 'name email phone address')
      .populate('items.product', 'name price')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Order.countDocuments(query);
    
    res.json({
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get order details
router.get('/orders/:id', adminAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user')
      .populate('items.product');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update order status
router.patch('/orders/:id/status', adminAuth, async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    const before = await Order.findById(req.params.id);
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status,
          notes,
          updatedAt: new Date()
        }
      },
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // audit
    await recordAudit({
      adminId: req.userId,
      actionType: 'order_status_update',
      resourceType: 'Order',
      resourceId: order._id,
      beforeValue: { status: before?.status },
      afterValue: { status: order.status },
      ip: req.ip
    });
    
    res.json({
      message: 'Order status updated',
      order
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============ USER MANAGEMENT ============

// Get all users
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (role) query.role = role;
    
    const users = await User.find(query)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments(query);
    
    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user details
router.get('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('addresses');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const orders = await Order.find({ user: req.params.id });
    const subscriptions = await Subscription.find({ user: req.params.id });
    
    res.json({
      user,
      stats: {
        totalOrders: orders.length,
        totalSubscriptions: subscriptions.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user role/permissions
router.patch('/users/:id/role', adminAuth, async (req, res) => {
  try {
    const { role, permissions } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          role,
          permissions,
          updatedAt: new Date()
        }
      },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({
      message: 'User role updated',
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============ SUBSCRIPTION MANAGEMENT ============

// Get all subscriptions
router.get('/subscriptions', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    let query = {};
    if (status) query.status = status;
    
    const subscriptions = await Subscription.find(query)
      .populate('user', 'name email phone')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Subscription.countDocuments(query);
    
    res.json({
      subscriptions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============ REPORTS ============

// Get sales report
router.get('/reports/sales', adminAuth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const orders = await Order.find({
      ...query,
      status: 'completed'
    });
    
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    
    res.json({
      totalRevenue,
      totalOrders,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      orders: orders.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get product popularity report
router.get('/reports/products', adminAuth, async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ purchaseCount: -1, viewCount: -1 })
      .limit(10)
      .select('name purchaseCount viewCount price');
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============ COD (Cash on Delivery) MANAGEMENT ============

/**
 * BR-084: Get flagged COD orders pending admin review
 * GET /api/admin/cod/flagged-orders
 */
router.get('/cod/flagged-orders', adminAuth, async (req, res) => {
  try {
    const flaggedOrders = await Order.find({
      paymentMethod: 'cod',
      isCodFlagged: true,
      codAdminReviewStatus: 'pending_review'
    })
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: flaggedOrders.length,
      orders: flaggedOrders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * BR-084: Approve/Reject flagged COD order
 * PATCH /api/admin/cod/flagged-orders/:orderId
 */
router.patch('/cod/flagged-orders/:orderId', adminAuth, async (req, res) => {
  try {
    const { action, reason } = req.body; // action: 'approve' or 'reject'

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use "approve" or "reject"'
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      {
        codAdminReviewStatus: action === 'approve' ? 'approved' : 'rejected',
        codReviewedAt: new Date(),
        codReviewedBy: req.userId,
        // If rejected, cancel the order
        status: action === 'approve' ? 'confirmed' : 'cancelled',
        codReturnReason: action === 'reject' ? reason : null
      },
      { new: true }
    ).populate('user');

    // Audit log
    await recordAudit({
      adminId: req.userId,
      actionType: 'cod_order_review',
      resourceType: 'Order',
      resourceId: order._id,
      afterValue: {
        codAdminReviewStatus: order.codAdminReviewStatus,
        status: order.status
      },
      ip: req.ip
    });

    // Notify customer if rejected
    if (action === 'reject') {
      await require('../services/notificationQueue').queueNotification('cod-order-rejected', order.user.email, {
        orderId: order._id.toString(),
        reason: reason,
        refundInstructions: 'Your order has been cancelled. No charges will be made.'
      });
    }

    res.json({
      success: true,
      message: `Order ${action}ed successfully`,
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * BR-085: Get COD reconciliation summary for a date
 * GET /api/admin/cod/reconciliation-summary?date=2026-03-05
 */
router.get('/cod/reconciliation-summary', adminAuth, async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const nextDay = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);

    const summary = {
      date: targetDate.toISOString().split('T')[0],
      dispatched: await Order.countDocuments({
        paymentMethod: 'cod',
        status: { $in: ['dispatched', 'delivered'] },
        createdAt: { $gte: targetDate, $lt: nextDay }
      }),
      collected: await Order.countDocuments({
        paymentMethod: 'cod',
        codStatus: 'collected',
        codCollectedAt: { $gte: targetDate, $lt: nextDay }
      }),
      pending: await Order.countDocuments({
        paymentMethod: 'cod',
        codStatus: { $in: [null, 'pending'] },
        createdAt: { $gte: targetDate, $lt: nextDay }
      }),
      failed: await Order.countDocuments({
        paymentMethod: 'cod',
        codStatus: { $in: ['failed', 'returned'] },
        createdAt: { $gte: targetDate, $lt: nextDay }
      })
    };

    res.json({
      success: true,
      summary
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * BR-085: Mark COD order as cash collected
 * PATCH /api/admin/cod/orders/:orderId/mark-collected
 */
router.patch('/cod/orders/:orderId/mark-collected', adminAuth, async (req, res) => {
  try {
    const { collectedBy } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      {
        codStatus: 'collected',
        codCollectedAt: new Date(),
        codCollectedBy: collectedBy || 'System'
      },
      { new: true }
    );

    // Audit log
    await recordAudit({
      adminId: req.userId,
      actionType: 'cod_cash_collected',
      resourceType: 'Order',
      resourceId: order._id,
      afterValue: { codStatus: 'collected', codCollectedAt: order.codCollectedAt },
      ip: req.ip
    });

    res.json({
      success: true,
      message: 'Order marked as cash collected',
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * BR-085: Handle COD delivery failure/return
 * PATCH /api/admin/cod/orders/:orderId/mark-failed
 */
router.patch('/cod/orders/:orderId/mark-failed', adminAuth, async (req, res) => {
  try {
    const { reason } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      {
        codStatus: 'failed',
        codReturnReason: reason,
        status: 'cancelled'
      },
      { new: true }
    ).populate('items.product');

    // Release stock on failed delivery
    try {
      for (const item of order.items) {
        await require('../services/inventoryService').releaseStock(
          item.product._id,
          item.quantity,
          order._id.toString()
        );
      }
    } catch (inventoryError) {
      console.error('Warning: Failed to release stock:', inventoryError.message);
    }

    // Audit log
    await recordAudit({
      adminId: req.userId,
      actionType: 'cod_delivery_failed',
      resourceType: 'Order',
      resourceId: order._id,
      afterValue: { codStatus: 'failed', codReturnReason: reason },
      ip: req.ip
    });

    res.json({
      success: true,
      message: 'Order marked as failed delivery. Stock released.',
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * BR-085: Export COD reconciliation report as CSV
 * GET /api/admin/cod/reconciliation-export?date=2026-03-05
 */
router.get('/cod/reconciliation-export', adminAuth, async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const nextDay = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);

    const orders = await Order.find({
      paymentMethod: 'cod',
      createdAt: { $gte: targetDate, $lt: nextDay }
    })
      .populate('user', 'name email phone')
      .select('_id user shippingAddress total status codStatus codCollectedAt createdAt');

    // Generate CSV
    const csv = [
      ['Order ID', 'Customer Name', 'Phone', 'Amount', 'Status', 'COD Status', 'Collected At', 'Created At'],
      ...orders.map(order => [
        order._id.toString(),
        order.user?.name || 'N/A',
        order.user?.phone || 'N/A',
        order.total,
        order.status,
        order.codStatus || 'pending',
        order.codCollectedAt ? new Date(order.codCollectedAt).toLocaleDateString('en-IN') : 'N/A',
        new Date(order.createdAt).toLocaleDateString('en-IN')
      ])
    ].map(row => row.join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="cod-reconciliation-${targetDate.toISOString().split('T')[0]}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
