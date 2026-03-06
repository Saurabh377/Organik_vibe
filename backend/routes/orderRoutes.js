const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Tracking = require('../models/Tracking');
const Razorpay = require('razorpay');
const { verifyPaymentSignature } = require('../services/paymentService');
const NotificationQueue = require('../services/notificationQueue');
const InventoryService = require('../services/inventoryService');
const ShiprocketService = require('../services/shiprocketService');
const { recordAudit } = require('../services/auditService');

const JWT_SECRET = process.env.JWT_SECRET || 'organik_vibes_secret_key_2026';

// Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'test_key',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_secret'
});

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

// Get user's orders
router.get('/', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name price image');

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single order
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.userId })
      .populate('items.product')
      .populate('user', 'fullName email phone');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create order (initialize payment)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { items, shippingAddress, couponCode, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'Shipping address required' });
    }

    // Get user
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Calculate total
    let subtotal = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.productId} not found` });
      }
      subtotal += product.price * item.quantity;
    }

    // Apply coupon if provided
    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true });
      if (coupon && coupon.isValid()) {
        discount = coupon.discountType === 'percentage'
          ? (subtotal * coupon.discountValue) / 100
          : coupon.discountValue;
      }
    }

    // Calculate shipping
    const shipping = subtotal > 500 ? 0 : 50;
    const total = subtotal - discount + shipping;

    // Create order in database
    const order = new Order({
      user: req.userId,
      items: items.map(item => ({
        product: item.productId,
        quantity: item.quantity,
        price: item.price
      })),
      subtotal,
      discount,
      shipping,
      total,
      shippingAddress,
      couponCode: couponCode || null,
      paymentMethod,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: new Date()
    });

    // BR-084: COD Fake Order Prevention for new accounts
    if (paymentMethod === 'cod') {
      const userRegistrationDate = new Date(user.createdAt);
      const daysSinceRegistration = Math.floor((new Date() - userRegistrationDate) / (24 * 60 * 60 * 1000));
      const isProfileIncomplete = !user.phone || !user.addresses || user.addresses.length === 0;

      if (daysSinceRegistration < 7 && isProfileIncomplete) {
        // Flag for admin review (BR-084)
        order.isCodFlagged = true;
        order.codAdminReviewStatus = 'pending_review';
        order.status = 'pending_admin_review'; // Don't auto-dispatch
        
        console.log(`⚠️ COD Order flagged for admin review: ${order._id} (New account, incomplete profile)`);

        // Alert admin via email (BR-084d)
        await NotificationQueue.queueNotification('cod-fraud-alert', process.env.ADMIN_EMAIL || 'admin@organikvibes.com', {
          orderId: order._id.toString(),
          customerName: user.name,
          customerEmail: user.email,
          customerPhone: user.phone,
          registrationAge: `${daysSinceRegistration} days`,
          profileIncomplete: isProfileIncomplete,
          reason: 'New account with incomplete profile',
          totalAmount: total,
          actionUrl: `http://localhost:3000/admin/orders/${order._id}/review`
        });
      }
    }

    await order.save();

    // Reserve stock for each item in the order
    try {
      for (const item of items) {
        await InventoryService.reserveStock(item.productId, item.quantity, order._id.toString());
      }
    } catch (inventoryError) {
      console.error('Warning: Failed to reserve stock:', inventoryError.message);
      // Don't fail the order creation if stock reservation fails,
      // but log it for manual review
    }

    // Queue order confirmation (Email + WhatsApp)
    await NotificationQueue.enqueueEmailJob('order-confirmation', {
      customerEmail: user.email,
      orderData: {
        orderId: order._id.toString(),
        customerName: user.fullName,
        items: items.map(item => ({
          productName: item.productName || 'Product',
          quantity: item.quantity,
          price: item.price
        })),
        subtotal,
        discount,
        shipping,
        total,
        estimatedDelivery: new Date(new Date().getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days
        orderDate: new Date()
      }
    });

    // Queue WhatsApp order confirmation (BR-048)
    if (user.phoneNumber) {
      await NotificationQueue.enqueueWhatsappJob('order-confirmation', {
        phoneNumber: user.phoneNumber,
        orderData: {
          orderId: order._id.toString(),
          amount: total,
          customerName: user.fullName,
          estimatedDelivery: new Date(new Date().getTime() + 5 * 24 * 60 * 60 * 1000)
        }
      });
    }

    // Queue COD-specific WhatsApp confirmation (BR-083)
    if (paymentMethod === 'cod' && user.phoneNumber && order.codAdminReviewStatus !== 'pending_review') {
      await NotificationQueue.enqueueWhatsappJob('cod-order-confirmation', {
        phoneNumber: user.phoneNumber,
        codData: {
          orderId: order._id.toString(),
          amount: total,
          items: items.map(item => ({
            quantity: item.quantity,
            productName: item.productName || 'Product'
          })),
          deliveryAddress: {
            street: shippingAddress.street || '',
            city: shippingAddress.city || '',
            state: shippingAddress.state || ''
          },
          estimatedDelivery: new Date(new Date().getTime() + 5 * 24 * 60 * 60 * 1000)
        }
      });
    }

    // Create Razorpay order if payment method is razorpay
    if (paymentMethod === 'razorpay') {
      try {
        const razorpayOrder = await razorpay.orders.create({
          amount: Math.round(total * 100), // Convert to paise
          currency: 'INR',
          receipt: order._id.toString(),
          customer_notify: 1,
          notes: {
            orderId: order._id.toString(),
            userId: req.userId,
            userEmail: user.email,
            userName: user.fullName
          }
        });

        // Update order with Razorpay order ID
        order.razorpayOrderId = razorpayOrder.id;
        await order.save();

        return res.json({
          success: true,
          orderId: order._id,
          razorpayOrderId: razorpayOrder.id,
          amount: total,
          amountInPaise: Math.round(total * 100),
          keyId: process.env.RAZORPAY_KEY_ID || 'test_key',
          user: {
            name: user.fullName,
            email: user.email,
            contact: user.phone
          }
        });
      } catch (razorpayError) {
        return res.status(500).json({
          success: false,
          message: 'Failed to create payment order',
          error: razorpayError.message
        });
      }
    }

    res.json({
      success: true,
      orderId: order._id,
      message: 'Order created successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Verify payment
router.post('/verify-payment', authMiddleware, async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    // Verify signature
    hmac = require('crypto').createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret');
    hmac.update(`${razorpayOrderId}|${razorpayPaymentId}`);
    const computedSignature = hmac.digest('hex');

    if (computedSignature !== razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature'
      });
    }

    // Update order with payment details
    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        paymentStatus: 'completed',
        status: 'confirmed',
        razorpayPaymentId,
        razorpayOrderId,
        paidAt: new Date()
      },
      { new: true }
    ).populate('user').populate('items.product');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Create shipment in Shiprocket (non-blocking)
    try {
      const shipmentData = {
        orderId: order._id.toString(),
        orderDate: order.createdAt,
        pickupLocation: { id: 1 }, // Default pickup location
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
          sku: item.product._id.toString()
        })),
        weight: 0.5, // Default weight
        paymentMethod: order.paymentMethod,
        subtotal: order.subtotal
      };

      const shipmentResult = await ShiprocketService.createShipment(shipmentData);

      // Create tracking record
      const tracking = new Tracking({
        order: order._id,
        orderId: order._id.toString(),
        shiprocketId: shipmentResult.shipmentId,
        awbCode: shipmentResult.awbCode,
        status: 'pending',
        shippingAddress: order.shippingAddress,
        shipmentDetails: {
          weight: shipmentData.weight,
          cod: order.paymentMethod === 'cod'
        }
      });

      await tracking.save();

      // Queue shipment created notification
      await NotificationQueue.queueNotification('shipment-created', order.user.email, {
        orderId: order._id.toString(),
        customerName: order.user.fullName,
        awbCode: shipmentResult.awbCode,
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        trackingUrl: `http://localhost:3000/track/${shipmentResult.awbCode}`
      });

      // Update order with tracking info
      order.trackingId = tracking._id;
      await order.save();

    } catch (shiprocketError) {
      console.error('Warning: Failed to create shipment in Shiprocket:', shiprocketError.message);
      // Don't fail payment verification if Shiprocket fails
      // Admin can manually create shipment later
    }

    // Queue payment confirmation email
    await NotificationQueue.queueNotification('payment-confirmation', order.user.email, {
      orderId: order._id.toString(),
      customerEmail: order.user.email,
      customerName: order.user.fullName,
      amount: order.total,
      paymentId: razorpayPaymentId,
      paymentMethod: order.paymentMethod,
      paymentDate: new Date()
    });

    res.json({
      success: true,
      message: 'Payment verified successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update order status (admin only)
router.put('/:id', async (req, res) => {
  const adminId = req.headers['user-id'] || null;
  const ip = req.ip;
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true }
    ).populate('user').populate('items.product');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Process inventory based on status change
    if (status === 'delivered' || status === 'completed') {
      // Convert reserved stock to actual sold stock
      try {
        for (const item of order.items) {
          await InventoryService.reduceStock(
            item.product._id,
            item.quantity,
            order._id.toString()
          );
        }
      } catch (inventoryError) {
        console.error('Warning: Failed to process stock reduction:', inventoryError.message);
      }
    } else if (status === 'cancelled') {
      // Release reserved stock
      try {
        for (const item of order.items) {
          await InventoryService.releaseStock(
            item.product._id,
            item.quantity,
            order._id.toString()
          );
        }
      } catch (inventoryError) {
        console.error('Warning: Failed to release stock:', inventoryError.message);
      }
    }

    // audit log for status update
    if (adminId) {
      await recordAudit({
        adminId,
        actionType: 'order_status_update',
        resourceType: 'Order',
        resourceId: order._id,
        beforeValue: { status: order.status },
        afterValue: { status: status },
        ip
      });
    }

    // Queue order status update email
    await NotificationQueue.queueNotification('order-status', order.user.email, {
      orderId: order._id.toString(),
      customerEmail: order.user.email,
      customerName: order.user.fullName,
      status: status,
      statusTimestamp: new Date(),
      trackingUrl: `http://localhost:3000/orders/${order._id}`
    });

    res.json({
      success: true,
      message: 'Order status updated',
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Cancel order (BR-081, BR-082)
// Permitted only before 'packed' status
router.post('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.userId })
      .populate('user')
      .populate('items.product');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // BR-081: Only allow cancellation before 'packed' status
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled after Packed status. Please contact support.'
      });
    }

    // Store previous state for audit
    const previousStatus = order.status;

    // BR-082: Handle refund based on payment method
    if (order.paymentMethod === 'razorpay' && order.razorpayPaymentId && order.paymentStatus === 'completed') {
      try {
        // Trigger Razorpay refund API
        const refund = await razorpay.payments.refund(order.razorpayPaymentId, {
          amount: Math.round(order.total * 100), // Convert to paise
          notes: {
            orderId: order._id.toString(),
            reason: 'Customer requested cancellation'
          }
        });

        order.paymentStatus = 'refunded';
        console.log(`✓ Refund initiated for order ${order._id}: ${refund.id}`);

        // Queue refund notification
        await NotificationQueue.queueNotification('refund-confirmation', order.user.email, {
          orderId: order._id.toString(),
          customerName: order.user.name,
          amount: order.total,
          refundId: refund.id,
          refundStatus: refund.status,
          refundMethod: 'original_payment',
          refundTimeline: '3-5 business days',
          message: 'Your refund has been initiated and will be credited within 3-5 business days.'
        });
      } catch (refundError) {
        console.error('Error initiating refund:', refundError.message);
        return res.status(500).json({
          success: false,
          message: 'Failed to process refund. Please contact support.'
        });
      }
    } else if (order.paymentMethod === 'cod') {
      // BR-082b: COD orders - no refund needed, just cancel and notify delivery team
      console.log(`✓ COD order ${order._id} cancelled - no refund required`);
      
      // Queue COD cancellation notification to admin
      await NotificationQueue.queueNotification('cod-order-cancelled', process.env.ADMIN_EMAIL || 'admin@organikvibes.com', {
        orderId: order._id.toString(),
        customerName: order.user.name,
        customerPhone: order.user.phone,
        deliveryAddress: order.shippingAddress,
        reason: 'Customer requested cancellation'
      });
    }

    // Release reserved stock (BR-081)
    try {
      for (const item of order.items) {
        await InventoryService.releaseStock(
          item.product._id,
          item.quantity,
          order._id.toString()
        );
      }
      console.log(`✓ Stock released for cancelled order ${order._id}`);
    } catch (inventoryError) {
      console.error('Warning: Failed to release stock on cancellation:', inventoryError.message);
    }

    // Update order status
    order.status = 'cancelled';
    order.cancelledAt = new Date();
    await order.save();

    // Audit log
    await recordAudit({
      adminId: req.userId,
      actionType: 'order_cancellation',
      resourceType: 'Order',
      resourceId: order._id,
      beforeValue: { status: previousStatus, paymentStatus: order.paymentStatus },
      afterValue: { status: 'cancelled', paymentStatus: order.paymentStatus },
      ip: req.ip
    });

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order: {
        id: order._id,
        status: order.status,
        paymentStatus: order.paymentStatus,
        refundStatus: order.paymentMethod === 'razorpay' ? 'initiated' : 'not_applicable',
        refundTimeline: order.paymentMethod === 'razorpay' ? '3-5 business days' : 'N/A'
      }
    });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
