const mongoose = require('mongoose');

const webhookEventSchema = new mongoose.Schema({
  provider: { type: String, required: true },
  eventType: { type: String, required: true },
  eventId: { type: String, required: true, unique: true }, // NFR-029: Unique event ID for idempotency
  payload: { type: Object, required: true },
  receivedAt: { type: Date, default: Date.now },
  processingStatus: {
    type: String,
    enum: ['pending', 'processed', 'failed'],
    default: 'pending'
  },
  retryCount: { type: Number, default: 0 },
  resolvedAt: Date,
  errorMessage: String,
  lastRetryAt: Date
});

// Index for fast idempotency lookup (NFR-029)
webhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });

module.exports = mongoose.model('WebhookEvent', webhookEventSchema);
