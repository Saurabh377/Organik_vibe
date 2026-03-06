const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  plan: {
    type: String,
    enum: ['monthly', '3months', '6months', 'yearly'],
    required: true
  },
  planName: {
    type: String,
    required: true // WELLNESS STARTER, WELLNESS PLUS, etc.
  },
  price: {
    type: Number,
    required: true
  },
  products: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    quantity: Number
  }],
  billingAddress: {
    fullName: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    phone: String
  },
  paymentMethod: {
    type: String,
    enum: ['e-nach', 'card', 'upi', 'net_banking'],
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'cancelled', 'expired'],
    default: 'active'
  },
  razorpaySubscriptionId: String,
  nextBillingDate: Date,
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: Date,
  autoRenewal: {
    type: Boolean,
    default: true
  },
  renewalReminder: {
    type: Boolean,
    default: true
  },
  totalOrders: {
    type: Number,
    default: 0
  },
  totalSpent: {
    type: Number,
    default: 0
  },
  lastOrderDate: Date,
  // BR-075/BR-076: Payment retry fields for 3-day grace period
  retryCount: {
    type: Number,
    default: 0
  },
  lastPaymentFailureDate: Date, // When payment first failed
  lastRetryAt: Date, // When last retry attempt was made
  graceDeadline: Date, // 3 days from failure date
  paymentStatus: {
    type: String,
    enum: ['paid', 'pending', 'failed', 'payment_pending_grace'],
    default: 'paid'
  },
  cancelReason: String,
  cancelledAt: Date,
  cancelledBy: {
    type: String,
    enum: ['user', 'admin', 'system'],
    default: 'user'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
