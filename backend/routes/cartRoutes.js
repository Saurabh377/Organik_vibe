const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const CartService = require('../services/cartService');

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

/**
 * GET /api/cart
 * Get current user's cart with all items and details
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const cart = await CartService.getCart(req.userId);
    
    res.status(200).json({
      success: true,
      cart: {
        items: cart.items,
        itemCount: cart.getItemCount(),
        productCount: cart.getProductCount(),
        subtotal: cart.subtotal,
        discount: cart.discount,
        couponCode: cart.couponCode,
        total: cart.total,
        lastUpdated: cart.lastUpdated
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
 * POST /api/cart/add
 * Add item to cart
 * Body: { productId, quantity }
 */
router.post('/add', authMiddleware, async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and quantity are required'
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1'
      });
    }

    const cart = await CartService.addToCart(req.userId, productId, quantity);

    res.status(200).json({
      success: true,
      message: 'Item added to cart',
      cart: {
        items: cart.items,
        itemCount: cart.getItemCount(),
        productCount: cart.getProductCount(),
        subtotal: cart.subtotal,
        discount: cart.discount,
        total: cart.total
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * PUT /api/cart/:productId
 * Update item quantity in cart
 * Body: { quantity }
 */
router.put('/:productId', authMiddleware, async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined || quantity === null) {
      return res.status(400).json({
        success: false,
        message: 'Quantity is required'
      });
    }

    if (quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity cannot be negative'
      });
    }

    const cart = await CartService.updateCartItem(req.userId, productId, quantity);

    res.status(200).json({
      success: true,
      message: quantity === 0 ? 'Item removed from cart' : 'Cart item updated',
      cart: {
        items: cart.items,
        itemCount: cart.getItemCount(),
        productCount: cart.getProductCount(),
        subtotal: cart.subtotal,
        discount: cart.discount,
        total: cart.total
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * DELETE /api/cart/:productId
 * Remove item from cart
 */
router.delete('/:productId', authMiddleware, async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await CartService.removeFromCart(req.userId, productId);

    res.status(200).json({
      success: true,
      message: 'Item removed from cart',
      cart: {
        items: cart.items,
        itemCount: cart.getItemCount(),
        productCount: cart.getProductCount(),
        subtotal: cart.subtotal,
        discount: cart.discount,
        total: cart.total
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * DELETE /api/cart
 * Clear entire cart
 */
router.delete('/', authMiddleware, async (req, res) => {
  try {
    const cart = await CartService.clearCart(req.userId);

    res.status(200).json({
      success: true,
      message: 'Cart cleared',
      cart: {
        items: [],
        itemCount: 0,
        productCount: 0,
        subtotal: 0,
        discount: 0,
        total: 0
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/cart/coupon/apply
 * Apply coupon code to cart
 * Body: { couponCode }
 */
router.post('/coupon/apply', authMiddleware, async (req, res) => {
  try {
    const { couponCode } = req.body;

    if (!couponCode) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code is required'
      });
    }

    const cart = await CartService.applyCoupon(req.userId, couponCode);

    res.status(200).json({
      success: true,
      message: 'Coupon applied successfully',
      cart: {
        items: cart.items,
        itemCount: cart.getItemCount(),
        productCount: cart.getProductCount(),
        subtotal: cart.subtotal,
        discount: cart.discount,
        couponCode: cart.couponCode,
        total: cart.total
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * DELETE /api/cart/coupon
 * Remove coupon from cart
 */
router.delete('/coupon', authMiddleware, async (req, res) => {
  try {
    const cart = await CartService.removeCoupon(req.userId);

    res.status(200).json({
      success: true,
      message: 'Coupon removed',
      cart: {
        items: cart.items,
        itemCount: cart.getItemCount(),
        productCount: cart.getProductCount(),
        subtotal: cart.subtotal,
        discount: 0,
        couponCode: null,
        total: cart.total
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/cart/summary
 * Get cart summary (item count, totals)
 */
router.get('/summary', authMiddleware, async (req, res) => {
  try {
    const summary = await CartService.getCartSummary(req.userId);

    res.status(200).json({
      success: true,
      summary
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/cart/validate
 * Validate cart before checkout
 */
router.post('/validate', authMiddleware, async (req, res) => {
  try {
    const result = await CartService.validateCart(req.userId);

    if (!result.valid) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cart is valid for checkout'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/cart/checkout
 * Get cart data formatted for checkout
 */
router.get('/checkout', authMiddleware, async (req, res) => {
  try {
    const checkoutData = await CartService.getCartForCheckout(req.userId);

    res.status(200).json({
      success: true,
      checkoutData
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
