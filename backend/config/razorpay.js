// ============================================
// RAZORPAY Payment Gateway Configuration
// ============================================

const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ============================================
// Webhook Signature Verification
// ============================================
const verifyRazorpayWebhook = (webhookBody, webhookSignature) => {
  const shasum = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET);
  shasum.update(JSON.stringify(webhookBody));
  const digest = shasum.digest('hex');
  return digest === webhookSignature;
};

// ============================================
// One-Time Payment Order Creation
// ============================================
const createPaymentOrder = async (amount, customerId, notes = {}) => {
  try {
    const order = await razorpayInstance.orders.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      receipt: `order_${Date.now()}`,
      customer_notify: 1,
      notes: {
        customerId,
        ...notes,
      },
    });
    return order;
  } catch (error) {
    console.error('Razorpay Order Creation Error:', error);
    throw new Error(`Failed to create Razorpay order: ${error.message}`);
  }
};

// ============================================
// Subscription Creation (e-NACH / UPI Autopay)
// ============================================
const createSubscription = async (planId, customerId, totalCount, startAt) => {
  try {
    const subscription = await razorpayInstance.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      quantity: 1,
      total_count: totalCount,
      start_at: startAt,
      notes: {
        customerId,
      },
    });
    return subscription;
  } catch (error) {
    console.error('Razorpay Subscription Creation Error:', error);
    throw new Error(`Failed to create subscription: ${error.message}`);
  }
};

// ============================================
// Subscription Plan Creation
// ============================================
const createSubscriptionPlan = async (planName, planDescription, period, interval, amount) => {
  try {
    const plan = await razorpayInstance.plans.create({
      period, // monthly, yearly, weekly, daily
      interval,
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      description: planDescription,
      notes: {
        planName,
      },
    });
    return plan;
  } catch (error) {
    console.error('Razorpay Plan Creation Error:', error);
    throw new Error(`Failed to create subscription plan: ${error.message}`);
  }
};

// ============================================
// Refund Initiation
// ============================================
const initiateRefund = async (paymentId, amount, notes = {}) => {
  try {
    const refund = await razorpayInstance.payments.refund(paymentId, {
      amount: Math.round(amount * 100), // Convert to paise
      notes,
    });
    return refund;
  } catch (error) {
    console.error('Razorpay Refund Error:', error);
    throw new Error(`Failed to initiate refund: ${error.message}`);
  }
};

// ============================================
// Payment Capture (for authorized payments)
// ============================================
const capturePayment = async (paymentId, amount) => {
  try {
    const payment = await razorpayInstance.payments.capture(paymentId, Math.round(amount * 100));
    return payment;
  } catch (error) {
    console.error('Razorpay Payment Capture Error:', error);
    throw new Error(`Failed to capture payment: ${error.message}`);
  }
};

// ============================================
// Cancel Subscription
// ============================================
const cancelSubscription = async (subscriptionId, shouldNotifyCustomer = true) => {
  try {
    const subscription = await razorpayInstance.subscriptions.cancel(subscriptionId, {
      notify_customer: shouldNotifyCustomer ? 1 : 0,
    });
    return subscription;
  } catch (error) {
    console.error('Razorpay Subscription Cancel Error:', error);
    throw new Error(`Failed to cancel subscription: ${error.message}`);
  }
};

module.exports = {
  razorpayInstance,
  verifyRazorpayWebhook,
  createPaymentOrder,
  createSubscription,
  createSubscriptionPlan,
  initiateRefund,
  capturePayment,
  cancelSubscription,
};
