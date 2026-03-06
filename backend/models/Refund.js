const mongoose = require('mongoose');

const refundSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    enum: ['damaged', 'not_as_described', 'wrong_item', 'customer_request', 'other'],
    required: true
  },
  description: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['requested', 'approved', 'processing', 'completed', 'rejected'],
    default: 'requested'
  },
  refundMethod: {
    type: String,
    enum: ['original_payment', 'store_credit'],
    default: 'original_payment'
  },
  razorpayRefundId: {
    type: String
  },
  processedAt: {
    type: Date
  },
  notes: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

refundSchema.index({ order: 1, user: 1 });
refundSchema.index({ status: 1 });

module.exports = mongoose.model('Refund', refundSchema);
