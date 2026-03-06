const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const InventoryService = require('../services/inventoryService');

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

// Verify admin/manager role
const checkInventoryAccess = (req, res, next) => {
  if (!req.userRole || !['admin', 'manager'].includes(req.userRole)) {
    return res.status(403).json({
      success: false,
      message: 'Inventory access requires admin or manager role'
    });
  }
  next();
};

/**
 * GET /api/inventory/product/:productId/stock
 * Get current stock status for a product
 */
router.get('/product/:productId/stock', async (req, res) => {
  try {
    const stockInfo = await InventoryService.getStock(req.params.productId);
    res.json({
      success: true,
      data: stockInfo
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/inventory/validate-cart
 * Validate if cart items have sufficient stock
 */
router.post('/validate-cart', async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'Items array is required'
      });
    }

    const validation = await InventoryService.validateCartStock(items);
    
    res.json({
      success: validation.isValid,
      data: validation
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/inventory/metrics
 * Get overall inventory dashboard metrics
 */
router.get('/metrics', authMiddleware, checkInventoryAccess, async (req, res) => {
  try {
    const metrics = await InventoryService.getInventoryMetrics();
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/inventory/low-stock
 * Get all products with low stock
 */
router.get('/low-stock', authMiddleware, checkInventoryAccess, async (req, res) => {
  try {
    const products = await InventoryService.getLowStockProducts();
    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/inventory/critical-stock
 * Get all products with critical stock
 */
router.get('/critical-stock', authMiddleware, checkInventoryAccess, async (req, res) => {
  try {
    const products = await InventoryService.getCriticalStockProducts();
    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/inventory/reorder
 * Get products that need reordering
 */
router.get('/reorder', authMiddleware, checkInventoryAccess, async (req, res) => {
  try {
    const products = await InventoryService.getReorderProducts();
    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/inventory/product/:productId/history
 * Get stock history for a product
 */
router.get('/product/:productId/history', authMiddleware, checkInventoryAccess, async (req, res) => {
  try {
    const { limit } = req.query;
    const history = await InventoryService.getStockHistory(
      req.params.productId,
      limit ? parseInt(limit) : 50
    );
    
    res.json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/inventory/product/:productId/adjust
 * Manually adjust stock (admin only)
 */
router.post('/product/:productId/adjust', authMiddleware, checkInventoryAccess, async (req, res) => {
  try {
    const { quantity, reason } = req.body;

    if (!quantity || !reason) {
      return res.status(400).json({
        success: false,
        message: 'quantity and reason are required'
      });
    }

    let result;
    if (quantity > 0) {
      result = await InventoryService.increaseStock(
        req.params.productId,
        quantity,
        reason
      );
    } else {
      result = await InventoryService.reduceStock(
        req.params.productId,
        Math.abs(quantity),
        `Manual adjustment: ${reason}`
      );
    }

    res.json({
      success: true,
      message: 'Stock adjusted successfully',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/inventory/product/:productId/reserve
 * Reserve stock for an order (internal use)
 */
router.post('/product/:productId/reserve', authMiddleware, async (req, res) => {
  try {
    const { quantity, orderId } = req.body;

    if (!quantity || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'quantity and orderId are required'
      });
    }

    const result = await InventoryService.reserveStock(
      req.params.productId,
      quantity,
      orderId
    );

    res.json({
      success: true,
      message: 'Stock reserved successfully',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/inventory/product/:productId/release
 * Release reserved stock (on order cancellation)
 */
router.post('/product/:productId/release', authMiddleware, async (req, res) => {
  try {
    const { quantity, orderId } = req.body;

    if (!quantity || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'quantity and orderId are required'
      });
    }

    const result = await InventoryService.releaseStock(
      req.params.productId,
      quantity,
      orderId
    );

    res.json({
      success: true,
      message: 'Stock released successfully',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/inventory/product/:productId/process
 * Process stock reduction (on order fulfillment)
 */
router.post('/product/:productId/process', authMiddleware, checkInventoryAccess, async (req, res) => {
  try {
    const { quantity, orderId } = req.body;

    if (!quantity || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'quantity and orderId are required'
      });
    }

    const result = await InventoryService.reduceStock(
      req.params.productId,
      quantity,
      orderId
    );

    res.json({
      success: true,
      message: 'Stock processed successfully',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/inventory/product/:productId/return
 * Process product return (increase stock)
 */
router.post('/product/:productId/return', authMiddleware, checkInventoryAccess, async (req, res) => {
  try {
    const { quantity, orderId, reason } = req.body;

    if (!quantity || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'quantity and orderId are required'
      });
    }

    const result = await InventoryService.increaseStock(
      req.params.productId,
      quantity,
      'return',
      orderId
    );

    res.json({
      success: true,
      message: 'Return processed and stock increased',
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
