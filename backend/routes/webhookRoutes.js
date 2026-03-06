/**
 * Webhook Routes for External Service Integrations
 * Handles: Razorpay (Payment & Subscription), Shiprocket (Tracking), Brevo (Email), Interakt (WhatsApp)
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Order = require('../models/Order');
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const Tracking = require('../models/Tracking');
const NotificationQueue = require('../services/notificationQueue');
const InventoryService = require('../services/inventoryService');

// ==========================================
// RAZORPAY WEBHOOKS
// ==========================================

/**
 * Razorpay Webhook Handler
 * POST /api/webhooks/razorpay
 * 
 * Handles multiple event types:
 * - payment.authorized (one-time payment confirmation)
 * - subscription.authorized (subscription created)
 * - subscription.charged (subscription renewal via e-NACH)
 * - subscription.cancelled (subscription cancelled)
 * - subscription.paused (subscription paused)
 */
router.post('/razorpay', async (req, res) => {
  let savedEvent = null;
  try {
    const WebhookEvent = require('../models/WebhookEvent');
    const eventId = req.body.id; // Razorpay provides unique event ID
    const eventType = req.body.event || 'unknown';

    // NFR-029: Check for idempotency - prevent duplicate processing
    const existingEvent = await WebhookEvent.findOne({
      provider: 'razorpay',
      eventId: eventId
    });

    if (existingEvent && existingEvent.processingStatus === 'processed') {
      console.log(`[Webhook Idempotency] Event already processed: ${eventId}`);
      return res.json({
        success: true,
        message: 'Webhook already processed',
        duplicate: true
      });
    }

    // Verify webhook signature BEFORE saving
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      console.error('ERROR: RAZORPAY_WEBHOOK_SECRET not configured');
      return res.status(500).json({
        success: false,
        message: 'Webhook configuration error'
      });
    }

    // Verify webhook signature
    const signature = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      console.error('Invalid Razorpay webhook signature');
      return res.status(401).json({
        success: false,
        message: 'Invalid signature'
      });
    }

    // Create/update webhook event for audit trail
    if (existingEvent) {
      savedEvent = existingEvent;
      await savedEvent.updateOne({
        processingStatus: 'pending',
        lastRetryAt: new Date()
      });
    } else {
      savedEvent = await WebhookEvent.create({
        provider: 'razorpay',
        eventType: eventType,
        eventId: eventId, // NFR-029: Store unique event ID
        payload: req.body,
        processingStatus: 'pending'
      });
    }

    const event = req.body.event;
    const data = req.body.data?.payload;

    console.log(`[Razorpay Webhook] Event: ${event}`, {
      eventId: eventId,
      entityId: data?.entity?.id,
      status: data?.entity?.status
    });

    // Handle different event types
    switch (event) {
      case 'payment.authorized':
        await handlePaymentAuthorized(data?.entity);
        break;

      case 'subscription.authenticated':
        await handleSubscriptionAuthenticated(data?.entity);
        break;

      case 'subscription.charged':
        await handleSubscriptionCharged(data?.entity);
        break;

      case 'subscription.payment_failed':
        await handleSubscriptionPaymentFailed(data?.entity);
        break;

      case 'subscription.paused':
        await handleSubscriptionPaused(data?.entity);
        break;

      case 'subscription.resumed':
        await handleSubscriptionResumed(data?.entity);
        break;

      case 'subscription.cancelled':
        await handleSubscriptionCancelled(data?.entity);
        break;

      default:
        console.log(`[Razorpay] Unhandled event type: ${event}`);
    }

    // Mark saved event processed
    if (savedEvent) {
      await savedEvent.updateOne({
        processingStatus: 'processed',
        resolvedAt: new Date()
      });
    }

    // Return success to Razorpay
    res.json({
      success: true,
      message: 'Webhook processed'
    });

  } catch (error) {
    console.error('Error processing Razorpay webhook:', error);
    // update saved event to failed and increment retry
    if (savedEvent) {
      await savedEvent.updateOne({
        processingStatus: 'failed',
        errorMessage: error.message,
        lastRetryAt: new Date(),
        $inc: { retryCount: 1 }
      });
    }
    // Return 200 to prevent Razorpay from retrying (we manage our own retry logic)
    res.json({
      success: false,
      message: error.message
    });
  }
});

/**
 * Handle: payment.authorized
 * Marks one-time payment as completed
 */
async function handlePaymentAuthorized(paymentEntity) {
  try {
    if (!paymentEntity || !paymentEntity.notes?.orderId) {
      console.log('Skipping: No order ID in payment notes');
      return;
    }

    const orderId = paymentEntity.notes.orderId;
    const order = await Order.findById(orderId).populate('user').populate('items.product');

    if (!order) {
      console.error(`Order not found: ${orderId}`);
      return;
    }

    if (order.paymentStatus === 'completed') {
      console.log(`Order already completed: ${orderId}`);
      return;
    }

    // Update order status
    order.paymentStatus = 'completed';
    order.status = 'confirmed';
    order.razorpayPaymentId = paymentEntity.id;
    order.paidAt = new Date(paymentEntity.created_at * 1000);
    await order.save();

    console.log(`✓ Order confirmed: ${orderId}`);

    const user = order.user;
    
    // Queue confirmation email
    await NotificationQueue.enqueueEmailJob('order-confirmation', {
      customerEmail: user.email,
      orderData: {
        orderId: orderId,
        customerName: user.fullName,
        items: order.items.map(item => ({
          productName: item.product?.name || 'Product',
          quantity: item.quantity,
          price: item.price
        })),
        subtotal: order.subtotal,
        discount: order.discount,
        shipping: order.shipping,
        total: order.total,
        amount: order.total,
        estimatedDelivery: new Date(new Date().getTime() + 5 * 24 * 60 * 60 * 1000),
        paymentId: paymentEntity.id,
        paymentMethod: order.paymentMethod,
        paymentDate: new Date()
      }
    });

    // Queue WhatsApp order status update (BR-049)
    if (user.phoneNumber) {
      await NotificationQueue.enqueueWhatsappJob('order-status-update', {
        phoneNumber: user.phoneNumber,
        orderData: {
          orderId: orderId,
          status: 'confirmed',
          trackingUrl: `${process.env.FRONTEND_URL}/order/${orderId}/track`
        }
      });
    }

  } catch (error) {
    console.error('Error in handlePaymentAuthorized:', error.message);
  }
}

/**
 * Handle: subscription.authenticated
 * Marks subscription as active (e-NACH mandate confirmed)
 */
async function handleSubscriptionAuthenticated(subscriptionEntity) {
  try {
    if (!subscriptionEntity || !subscriptionEntity.notes?.userId) {
      console.log('Skipping: No user ID in subscription notes');
      return;
    }

    const userId = subscriptionEntity.notes.userId;
    const subscription = await Subscription.findOne({
      user: userId,
      razorpaySubscriptionId: subscriptionEntity.id
    });

    if (!subscription) {
      console.error(`Subscription not found for user: ${userId}`);
      return;
    }

    // Activate subscription (e-NACH mandate confirmed)
    subscription.status = 'active';
    subscription.razorpaySubscriptionId = subscriptionEntity.id;
    subscription.activatedAt = new Date(subscriptionEntity.start_at * 1000);
    await subscription.save();

    console.log(`✓ Subscription activated (e-NACH mandate confirmed): ${subscription._id}`);

    const user = await User.findById(userId);
    if (user) {
      // Queue subscription activation email
      await NotificationQueue.queueNotification('subscription-activated', user.email, {
        userId: userId,
        customerName: user.fullName,
        planName: subscription.plan,
        nextBillingDate: subscription.nextBillingDate,
        amount: subscription.amount
      });
    }

  } catch (error) {
    console.error('Error in handleSubscriptionAuthenticated:', error.message);
  }
}

/**
 * Handle: subscription.charged
 * Recurring payment via e-NACH succeeded
 * Creates a new order for the subscription items
 */
async function handleSubscriptionCharged(subscriptionEntity) {
  try {
    if (!subscriptionEntity || !subscriptionEntity.notes?.userId) {
      console.log('Skipping: No user ID in subscription notes');
      return;
    }

    const userId = subscriptionEntity.notes.userId;
    const subscription = await Subscription.findOne({
      user: userId,
      razorpaySubscriptionId: subscriptionEntity.id
    }).populate('items.product');

    if (!subscription) {
      console.error(`Subscription not found: ${subscriptionEntity.id}`);
      return;
    }

    // Verify this renewal hasn't been processed yet
    if (subscription.lastChargeId === subscriptionEntity.id) {
      console.log(`Already processed: Charge ${subscriptionEntity.id}`);
      return;
    }

    const user = await User.findById(userId);
    if (!user) {
      console.error(`User not found: ${userId}`);
      return;
    }

    // Create new order for subscription renewal
    const renewalOrder = new Order({
      user: userId,
      items: subscription.items,
      shippingAddress: subscription.billingAddress || user.addresses?.[0],
      subtotal: subscription.amount,
      tax: 0,
      total: subscription.amount,
      paymentMethod: 'subscription',
      paymentStatus: 'completed',
      status: 'confirmed',
      razorpayPaymentId: subscriptionEntity.paid_at ? `subscription-${subscriptionEntity.id}` : null,
      razorpayOrderId: subscriptionEntity.id,
      paidAt: new Date(subscriptionEntity.paid_at * 1000),
      isSubscriptionRenewal: true,
      subscriptionId: subscription._id
    });

    await renewalOrder.save();

    // Update subscription tracking
    subscription.lastChargeId = subscriptionEntity.id;
    subscription.lastChargedAt = new Date(subscriptionEntity.paid_at * 1000);
    subscription.chargeCount = (subscription.chargeCount || 0) + 1;
    // reset retry counters if any
    subscription.retryCount = 0;
    subscription.paymentStatus = 'paid';
    subscription.graceDeadline = null;
    
    // Calculate next billing date
    const nextBillingDate = new Date(subscriptionEntity.paid_at * 1000);
    const durationMap = { monthly: 1, quarterly: 3, 'semi-annual': 6, annual: 12 };
    const months = durationMap[subscription.plan] || 1;
    nextBillingDate.setMonth(nextBillingDate.getMonth() + months);
    subscription.nextBillingDate = nextBillingDate;

    await subscription.save();

    console.log(`✓ Subscription renewal successful: ${subscription._id}`);
    console.log(`  - Renewal order created: ${renewalOrder._id}`);
    console.log(`  - Next billing date: ${nextBillingDate.toISOString()}`);

    // Queue renewal notification (Email + WhatsApp)
    // Email notification (BR-051)
    await NotificationQueue.enqueueEmailJob('subscription-confirmed', {
      customerEmail: user.email,
      subscriptionData: {
        planName: subscription.plan,
        orderId: renewalOrder._id.toString(),
        amount: subscription.amount,
        nextBillingDate: nextBillingDate,
        chargeStatusMessage: `Your subscription has been renewed successfully for ₹${subscription.amount}`
      }
    });

    // WhatsApp notification (BR-051)
    if (user.phoneNumber) {
      await NotificationQueue.enqueueWhatsappJob('subscription-confirmed', {
        phoneNumber: user.phoneNumber,
        subscriptionData: {
          planName: subscription.plan,
          amount: subscription.amount,
          nextBillingDate: nextBillingDate
        }
      });
    }

  } catch (error) {
    console.error('Error in handleSubscriptionCharged:', error.message);
  }
}

/**
 * Handle: subscription.paused
 * Subscription paused by user or system
 */
async function handleSubscriptionPaused(subscriptionEntity) {
  try {
    if (!subscriptionEntity?.notes?.userId) {
      return;
    }

    const subscription = await Subscription.findOne({
      user: subscriptionEntity.notes.userId,
      razorpaySubscriptionId: subscriptionEntity.id
    });

    if (!subscription) {
      return;
    }

    subscription.status = 'paused';
    subscription.pausedAt = new Date();
    await subscription.save();

    console.log(`✓ Subscription paused: ${subscription._id}`);
  } catch (error) {
    console.error('Error in handleSubscriptionPaused:', error.message);
  }
}

/**
 * Handle: subscription.resumed
 * Subscription resumed by user
 */
async function handleSubscriptionResumed(subscriptionEntity) {
  try {
    if (!subscriptionEntity?.notes?.userId) {
      return;
    }

    const subscription = await Subscription.findOne({
      user: subscriptionEntity.notes.userId,
      razorpaySubscriptionId: subscriptionEntity.id
    });

    if (!subscription) {
      return;
    }

    subscription.status = 'active';
    subscription.pausedAt = null;
    subscription.resumedAt = new Date();
    await subscription.save();

    console.log(`✓ Subscription resumed: ${subscription._id}`);
  } catch (error) {
    console.error('Error in handleSubscriptionResumed:', error.message);
  }
}

/**
 * Handle: subscription.cancelled
 * Subscription cancelled
 */
async function handleSubscriptionPaymentFailed(subscriptionEntity) {
  try {
    if (!subscriptionEntity?.notes?.userId) {
      return;
    }
    const subscription = await Subscription.findOne({
      user: subscriptionEntity.notes.userId,
      razorpaySubscriptionId: subscriptionEntity.id
    });
    if (!subscription) {
      return;
    }
    // mark pending and setup grace
    subscription.paymentStatus = 'pending';
    subscription.retryCount = 0;
    const now = new Date();
    subscription.graceDeadline = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    await subscription.save();

    console.log(`⚠️ Subscription payment failed, entering grace period: ${subscription._id}`);

    const user = await User.findById(subscription.user);
    if (user) {
      await NotificationQueue.queueNotification('subscription-payment-failed', user.email, {
        userId: user._id.toString(),
        subscriptionId: subscription._id.toString(),
        graceDeadline: subscription.graceDeadline
      });
    }
  } catch (error) {
    console.error('Error in handleSubscriptionPaymentFailed:', error.message);
  }
}

async function handleSubscriptionCancelled(subscriptionEntity) {
  try {
    if (!subscriptionEntity?.notes?.userId) {
      return;
    }

    const subscription = await Subscription.findOne({
      user: subscriptionEntity.notes.userId,
      razorpaySubscriptionId: subscriptionEntity.id
    });

    if (!subscription) {
      return;
    }

    subscription.status = 'cancelled';
    subscription.cancelledAt = new Date();
    await subscription.save();

    console.log(`✓ Subscription cancelled: ${subscription._id}`);
  } catch (error) {
    console.error('Error in handleSubscriptionCancelled:', error.message);
  }
}

// ==========================================
// SHIPROCKET WEBHOOK
// ==========================================

/**
 * Shiprocket Webhook Handler
 * POST /api/webhooks/shiprocket
 * 
 * Handles tracking updates from Shiprocket
 */
router.post('/shiprocket', async (req, res) => {
  try {
    const webhookSecret = process.env.SHIPROCKET_WEBHOOK_SECRET;
    const signature = req.headers['x-webhook-signature'];

    if (webhookSecret && signature) {
      const body = JSON.stringify(req.body);
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(body)
        .digest('hex');

      if (signature !== expectedSignature) {
        console.error('Invalid Shiprocket webhook signature');
        return res.status(401).json({ success: false, message: 'Invalid signature' });
      }
    }

    const event = req.body.event_type;
    const data = req.body.data;

    console.log(`[Shiprocket Webhook] Event: ${event}`, {
      trackingId: data?.tracking_id,
      status: data?.shipment_status
    });

    // Handle tracking updates
    if (event === 'shipment_status_update' || event === 'tracking_update') {
      const tracking = await Tracking.findOne({
        awbCode: data?.awb_code || data?.tracking_id
      });

      if (tracking) {
        tracking.status = data?.shipment_status || data?.status || tracking.status;
        tracking.currentLocation = data?.current_location || tracking.currentLocation;
        tracking.lastUpdated = new Date();

        if (data?.tracking_events) {
          tracking.recentEvents = data.tracking_events.slice(0, 3);
        }

        if (data?.out_of_delivery_date) {
          tracking.estimatedDelivery = new Date(data.out_of_delivery_date);
        }

        await tracking.save();
        console.log(`✓ Tracking updated: ${tracking.awbCode}`);

        // Queue delivery notification if delivered
        if (tracking.status === 'delivered') {
          const order = await Order.findById(tracking.order).populate('user');
          if (order) {
            await NotificationQueue.queueNotification('delivery-confirmation', order.user.email, {
              orderId: order._id.toString(),
              awbCode: tracking.awbCode,
              deliveryDate: tracking.lastUpdated
            });
          }
        }
      }
    }

    res.json({ success: true });

  } catch (error) {
    console.error('Error processing Shiprocket webhook:', error);
    res.json({ success: false, message: error.message });
  }
});

// ==========================================
// TEST ENDPOINTS (Development Only)
// ==========================================

if (process.env.NODE_ENV !== 'production') {
  /**
   * Simulate Razorpay webhook for testing
   * POST /api/webhooks/test/razorpay
   */
  router.post('/test/razorpay', async (req, res) => {
    try {
      const { event, data } = req.body;

      console.log(`[TEST WEBHOOK] Simulating Razorpay event: ${event}`);

      switch (event) {
        case 'payment.authorized':
          await handlePaymentAuthorized(data);
          break;
        case 'subscription.authenticated':
          await handleSubscriptionAuthenticated(data);
          break;
        case 'subscription.charged':
          await handleSubscriptionCharged(data);
          break;
        case 'subscription.paused':
          await handleSubscriptionPaused(data);
          break;
        case 'subscription.resumed':
          await handleSubscriptionResumed(data);
          break;
        case 'subscription.cancelled':
          await handleSubscriptionCancelled(data);
          break;
        default:
          return res.status(400).json({ success: false, message: 'Unknown event' });
      }

      res.json({ success: true, message: `Event processed: ${event}` });
    } catch (error) {
      console.error('Test webhook error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  /**
   * List of test webhooks available
   * GET /api/webhooks/test/available
   */
  router.get('/test/available', (req, res) => {
    res.json({
      available_webhooks: [
        {
          event: 'payment.authorized',
          description: 'One-time payment completed',
          endpoint: 'POST /api/webhooks/test/razorpay'
        },
        {
          event: 'subscription.authenticated',
          description: 'e-NACH mandate confirmed, subscription active',
          endpoint: 'POST /api/webhooks/test/razorpay'
        },
        {
          event: 'subscription.charged',
          description: 'Subscription renewal via e-NACH succeeded',
          endpoint: 'POST /api/webhooks/test/razorpay'
        },
        {
          event: 'subscription.paused',
          description: 'Subscription paused',
          endpoint: 'POST /api/webhooks/test/razorpay'
        },
        {
          event: 'subscription.resumed',
          description: 'Subscription resumed',
          endpoint: 'POST /api/webhooks/test/razorpay'
        },
        {
          event: 'subscription.cancelled',
          description: 'Subscription cancelled',
          endpoint: 'POST /api/webhooks/test/razorpay'
        }
      ],
      documentation: 'See test scripts in backend/tests/webhooks/'
    });
  });
}

module.exports = router;
