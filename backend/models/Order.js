const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    price: {
      type: Number,
      required: true
    }
  }],
  subtotal: {
    type: Number,
    required: true
  },
  discount: {
    type: Number,
    default: 0
  },
  shipping: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true
  },
  couponCode: {
    type: String,
    default: null
  },
  shippingAddress: {
    fullName: String,
    email: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'cod', 'upi'],
    default: 'razorpay'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'packed', 'dispatched', 'delivered', 'cancelled'],
    default: 'pending'
  },
  // Razorpay Fields
  razorpayOrderId: {
    type: String,
    default: null
  },
  razorpayPaymentId: {
    type: String,
    default: null
  },
  razorpaySignature: {
    type: String,
    default: null
  },
  paidAt: {
    type: Date,
    default: null
  },
  deliveredAt: {
    type: Date,
    default: null
  },
  trackingNumber: {
    type: String,
    default: null
  },
  notes: {
    type: String,
    default: null
  },
  trackingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tracking',
    default: null
  },
  // BR-084: COD Fraud Prevention Fields
  isCodFlagged: {
    type: Boolean,
    default: false // Flagged for admin review if true
  },
  codAdminReviewStatus: {
    type: String,
    enum: [null, 'pending_review', 'approved', 'rejected'],
    default: null
  },
  codReviewedAt: Date,
  codReviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // BR-085: COD Reconciliation Fields
  codStatus: {
    type: String,
    enum: [null, 'pending', 'collected', 'failed', 'returned'],
    default: null // Only relevant for COD orders
  },
  codCollectedAt: Date,
  codCollectedBy: String, // Delivery agent name
  codReturnReason: String, // If returned/failed
  cancelledAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
