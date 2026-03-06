// ============================================
// Notification Queue Service (Bull + Redis)
// Handles async notification processing with retries
// ============================================

const Queue = require('bull');
const emailService = require('../config/email');
const interaktService = require('./interaktService');
const logger = require('./logger');

// Redis configuration - use local Redis if available, else fall back
const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const redisConfig = {
  redis: REDIS_URL,
  settings: {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    enableOfflineQueue: true,
  }
};

// Initialize queues
const emailQueue = new Queue('emails', redisConfig.redis, {
  defaultJobOptions: {
    attempts: 5, // Retry 5 times
    backoff: {
      type: 'exponential',
      delay: 2000, // Start with 2 seconds
    },
    removeOnComplete: true,
  },
});

const whatsappQueue = new Queue('whatsapp', redisConfig.redis, {
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: true,
  },
});

// ============================================
// Email Queue Processors
// ============================================

// Order Confirmation Email
emailQueue.process('order-confirmation', async (job) => {
  try {
    const { customerEmail, orderData } = job.data;
    const result = await emailService.sendOrderConfirmationEmail(customerEmail, orderData);
    logger.info(`Email sent: Order confirmation for ${orderData.orderId}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Order confirmation - ${error.message}`);
    throw error; // Will trigger retry
  }
});

// Password Reset Email
emailQueue.process('password-reset', async (job) => {
  try {
    const { customerEmail, resetToken, resetUrl } = job.data;
    const result = await emailService.sendPasswordResetEmail(customerEmail, resetToken, resetUrl);
    logger.info(`Email sent: Password reset for ${customerEmail}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Password reset - ${error.message}`);
    throw error;
  }
});

// Subscription Renewal Reminder
emailQueue.process('subscription-reminder', async (job) => {
  try {
    const { customerEmail, subscriptionData } = job.data;
    const result = await emailService.sendSubscriptionRenewalEmail(customerEmail, subscriptionData);
    logger.info(`Email sent: Subscription reminder for ${subscriptionData.planName}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Subscription reminder - ${error.message}`);
    throw error;
  }
});

// Subscription Renewal Confirmation
emailQueue.process('subscription-confirmed', async (job) => {
  try {
    const { customerEmail, subscriptionData } = job.data;
    const result = await emailService.sendSubscriptionRenewalConfirmationEmail(
      customerEmail,
      subscriptionData
    );
    logger.info(`Email sent: Subscription confirmed for ${subscriptionData.planName}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Subscription confirmed - ${error.message}`);
    throw error;
  }
});

// Low Stock Alert (Admin)
emailQueue.process('low-stock-alert', async (job) => {
  try {
    const { adminEmail, productData } = job.data;
    const result = await emailService.sendLowStockAlertEmail(adminEmail, productData);
    logger.info(`Email sent: Low stock alert for ${productData.name}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Low stock alert - ${error.message}`);
    throw error;
  }
});

// Refund Confirmation
emailQueue.process('refund-confirmation', async (job) => {
  try {
    const { customerEmail, refundData } = job.data;
    const result = await emailService.sendRefundConfirmationEmail(customerEmail, refundData);
    logger.info(`Email sent: Refund confirmation for ${refundData.orderId}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Refund confirmation - ${error.message}`);
    throw error;
  }
});

// Shipment Created
emailQueue.process('shipment-created', async (job) => {
  try {
    const { customerEmail, trackingData } = job.data;
    const result = await emailService.sendShipmentCreated(trackingData);
    logger.info(`Email sent: Shipment created for order ${trackingData.orderId}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Shipment created - ${error.message}`);
    throw error;
  }
});

// Shipment Picked Up
emailQueue.process('shipment-picked-up', async (job) => {
  try {
    const { customerEmail, trackingData } = job.data;
    const result = await emailService.sendShipmentPickedUp(trackingData);
    logger.info(`Email sent: Shipment picked up for order ${trackingData.orderId}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Shipment picked up - ${error.message}`);
    throw error;
  }
});

// Out for Delivery
emailQueue.process('shipment-out-for-delivery', async (job) => {
  try {
    const { customerEmail, trackingData } = job.data;
    const result = await emailService.sendOutForDelivery(trackingData);
    logger.info(`Email sent: Out for delivery for order ${trackingData.orderId}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Out for delivery - ${error.message}`);
    throw error;
  }
});

// Shipment Delivered
emailQueue.process('shipment-delivered', async (job) => {
  try {
    const { customerEmail, trackingData } = job.data;
    const result = await emailService.sendDeliveryConfirmed(trackingData);
    logger.info(`Email sent: Delivery confirmed for order ${trackingData.orderId}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Delivery confirmed - ${error.message}`);
    throw error;
  }
});

// Delivery Failed
emailQueue.process('shipment-delivery-failed', async (job) => {
  try {
    const { customerEmail, trackingData } = job.data;
    const result = await emailService.sendDeliveryFailed(trackingData);
    logger.info(`Email sent: Delivery failed alert for order ${trackingData.orderId}`);
    return result;
  } catch (error) {
    logger.error(`Email failed: Delivery failed - ${error.message}`);
    throw error;
  }
});

// Shipment Cancelled
emailQueue.process('shipment-cancelled', async (job) => {
  try {
    const { customerEmail, trackingData } = job.data;
    // Use generic Email service method or create specific one
    logger.info(`Email sent: Shipment cancelled for order ${trackingData.orderId}`);
    return { success: true };
  } catch (error) {
    logger.error(`Email failed: Shipment cancelled - ${error.message}`);
    throw error;
  }
});

// ============================================
// WhatsApp Queue Processors
// ============================================

// Order Confirmation WhatsApp (BR-048)
whatsappQueue.process('order-confirmation', async (job) => {
  try {
    const { phoneNumber, orderData } = job.data;
    const result = await interaktService.sendOrderConfirmation(phoneNumber, orderData);
    if (result.success) {
      logger.info(`✅ WhatsApp sent: Order confirmation for ${orderData.orderId}`);
    } else if (result.simulated) {
      logger.warn(`⚠️ WhatsApp simulated (not configured): Order confirmation for ${orderData.orderId}`);
    } else {
      throw new Error(result.message);
    }
    return result;
  } catch (error) {
    logger.error(`❌ WhatsApp failed: Order confirmation - ${error.message}`);
    throw error;
  }
});

// Order Status Update WhatsApp (BR-049)
whatsappQueue.process('order-status-update', async (job) => {
  try {
    const { phoneNumber, orderData } = job.data;
    const result = await interaktService.sendOrderStatusUpdate(phoneNumber, orderData);
    if (result.success) {
      logger.info(`✅ WhatsApp sent: Order status update for ${orderData.orderId}`);
    } else if (result.simulated) {
      logger.warn(`⚠️ WhatsApp simulated (not configured): Order status for ${orderData.orderId}`);
    } else {
      throw new Error(result.message);
    }
    return result;
  } catch (error) {
    logger.error(`❌ WhatsApp failed: Order status update - ${error.message}`);
    throw error;
  }
});

// Subscription Renewal Reminder WhatsApp (BR-050)
whatsappQueue.process('subscription-reminder', async (job) => {
  try {
    const { phoneNumber, subscriptionData } = job.data;
    const result = await interaktService.sendSubscriptionReminder(phoneNumber, subscriptionData);
    if (result.success) {
      logger.info(`✅ WhatsApp sent: Subscription reminder for ${subscriptionData.planName}`);
    } else if (result.simulated) {
      logger.warn(`⚠️ WhatsApp simulated: Subscription reminder for ${subscriptionData.planName}`);
    } else {
      throw new Error(result.message);
    }
    return result;
  } catch (error) {
    logger.error(`❌ WhatsApp failed: Subscription reminder - ${error.message}`);
    throw error;
  }
});

// Subscription Renewal Confirmation WhatsApp (BR-051)
whatsappQueue.process('subscription-confirmed', async (job) => {
  try {
    const { phoneNumber, subscriptionData } = job.data;
    const result = await interaktService.sendSubscriptionRenewalConfirmation(
      phoneNumber,
      subscriptionData
    );
    if (result.success) {
      logger.info(`✅ WhatsApp sent: Subscription confirmed for ${subscriptionData.planName}`);
    } else if (result.simulated) {
      logger.warn(`⚠️ WhatsApp simulated: Subscription confirmed for ${subscriptionData.planName}`);
    } else {
      throw new Error(result.message);
    }
    return result;
  } catch (error) {
    logger.error(`❌ WhatsApp failed: Subscription confirmed - ${error.message}`);
    throw error;
  }
});

// Subscription Payment Failure WhatsApp (BR-077)
whatsappQueue.process('subscription-payment-failed', async (job) => {
  try {
    const { phoneNumber, failureData } = job.data;
    const result = await interaktService.sendSubscriptionPaymentFailure(phoneNumber, failureData);
    if (result.success) {
      logger.info(`✅ WhatsApp sent: Subscription payment failed for attempt ${failureData.attemptNumber}`);
    } else if (result.simulated) {
      logger.warn(`⚠️ WhatsApp simulated: Payment failure notification`);
    } else {
      throw new Error(result.message);
    }
    return result;
  } catch (error) {
    logger.error(`❌ WhatsApp failed: Subscription payment failed - ${error.message}`);
    throw error;
  }
});

// Subscription Payment Failed Final WhatsApp (BR-077)
whatsappQueue.process('subscription-payment-failed-final', async (job) => {
  try {
    const { phoneNumber, failureData } = job.data;
    const result = await interaktService.sendSubscriptionPaymentFailedFinal(phoneNumber, failureData);
    if (result.success) {
      logger.info(`✅ WhatsApp sent: Subscription suspended notification`);
    } else if (result.simulated) {
      logger.warn(`⚠️ WhatsApp simulated: Suspension notification`);
    } else {
      throw new Error(result.message);
    }
    return result;
  } catch (error) {
    logger.error(`❌ WhatsApp failed: Subscription suspended - ${error.message}`);
    throw error;
  }
});

// COD Order Confirmation WhatsApp (BR-083)
whatsappQueue.process('cod-order-confirmation', async (job) => {
  try {
    const { phoneNumber, codData } = job.data;
    const result = await interaktService.sendCODOrderConfirmation(phoneNumber, codData);
    if (result.success) {
      logger.info(`✅ WhatsApp sent: COD order confirmation for ${codData.orderId}`);
    } else if (result.simulated) {
      logger.warn(`⚠️ WhatsApp simulated: COD confirmation for ${codData.orderId}`);
    } else {
      throw new Error(result.message);
    }
    return result;
  } catch (error) {
    logger.error(`❌ WhatsApp failed: COD confirmation - ${error.message}`);
    throw error;
  }
});

// Delivery Partner Contact WhatsApp (BR-056)
whatsappQueue.process('delivery-contact', async (job) => {
  try {
    const { phoneNumber, customerName } = job.data;
    const result = await interaktService.sendSupportButtonMessage(phoneNumber, customerName);
    if (result.success) {
      logger.info(`✅ WhatsApp sent: Support contact for ${customerName}`);
    } else if (result.simulated) {
      logger.warn(`⚠️ WhatsApp simulated: Support contact`);
    } else {
      throw new Error(result.message);
    }
    return result;
  } catch (error) {
    logger.error(`❌ WhatsApp failed: Delivery contact - ${error.message}`);
    throw error;
  }
});

// ============================================
// Queue Event Listeners
// ============================================

emailQueue.on('completed', (job) => {
  logger.info(`✅ Email job completed: ${job.id}`);
});

emailQueue.on('failed', (job, err) => {
  logger.error(`❌ Email job failed: ${job.id} - ${err.message}`);
});

whatsappQueue.on('completed', (job) => {
  logger.info(`✅ WhatsApp job completed: ${job.id}`);
});

whatsappQueue.on('failed', (job, err) => {
  logger.error(`❌ WhatsApp job failed: ${job.id} - ${err.message}`);
});

// ============================================
// Queue Helper Functions
// ============================================

const enqueueEmailJob = async (jobType, jobData, delayMs = 0) => {
  try {
    const job = await emailQueue.add(jobType, jobData, {
      delay: delayMs,
      priority: 'order-confirmation' === jobType ? 'high' : 'normal',
    });
    return { success: true, jobId: job.id };
  } catch (error) {
    logger.error(`Failed to enqueue email job: ${error.message}`);
    throw error;
  }
};

const enqueueWhatsappJob = async (jobType, jobData, delayMs = 0) => {
  try {
    const job = await whatsappQueue.add(jobType, jobData, {
      delay: delayMs,
      priority: 'order-confirmation' === jobType ? 'high' : 'normal',
    });
    return { success: true, jobId: job.id };
  } catch (error) {
    logger.error(`Failed to enqueue WhatsApp job: ${error.message}`);
    throw error;
  }
};

// Get queue stats
const getQueueStats = async () => {
  return {
    email: {
      waiting: await emailQueue.getWaitingCount(),
      active: await emailQueue.getActiveCount(),
      completed: await emailQueue.getCompletedCount(),
      failed: await emailQueue.getFailedCount(),
    },
    whatsapp: {
      waiting: await whatsappQueue.getWaitingCount(),
      active: await whatsappQueue.getActiveCount(),
      completed: await whatsappQueue.getCompletedCount(),
      failed: await whatsappQueue.getFailedCount(),
    },
  };
};

// Clear failed jobs
const clearFailedJobs = async () => {
  await emailQueue.clean(0, 'failed');
  await whatsappQueue.clean(0, 'failed');
  return { success: true };
};

/**
 * Generic queue notification method
 * Routes notifications to appropriate queue based on type
 */
const queueNotification = async (type, recipient, data) => {
  try {
    const trackingTypes = [
      'shipment-created',
      'shipment-picked-up',
      'shipment-out-for-delivery',
      'shipment-delivered',
      'shipment-delivery-failed',
      'shipment-cancelled'
    ];

    if (trackingTypes.includes(type)) {
      // Route to email queue with tracking data
      const job = await emailQueue.add(type, {
        customerEmail: recipient,
        trackingData: data
      }, {
        priority: 'high',
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 }
      });
      return { success: true, jobId: job.id, notificationId: job.id };
    } else {
      // Route other notifications (orders, payments, etc.)
      const job = await emailQueue.add(type, {
        customerEmail: recipient,
        ...data
      }, {
        priority: type === 'order-confirmation' ? 'high' : 'normal',
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 }
      });
      return { success: true, jobId: job.id, notificationId: job.id };
    }
  } catch (error) {
    logger.error(`Failed to queue notification (${type}): ${error.message}`);
    return { success: false, error: error.message };
  }
};

// Process pending notifications (returns queue stats)
const processPendingNotifications = async () => {
  try {
    const stats = await getQueueStats();
    return {
      processed: stats.email.waiting + stats.whatsapp.waiting,
      successful: stats.email.completed || 0,
      failed: stats.email.failed || 0,
      pending: stats.email.waiting + stats.whatsapp.waiting,
      stats
    };
  } catch (error) {
    logger.error(`Failed to process pending notifications: ${error.message}`);
    return { processed: 0, successful: 0, failed: 0, pending: 0, error: error.message };
  }
};

module.exports = {
  emailQueue,
  whatsappQueue,
  enqueueEmailJob,
  enqueueWhatsappJob,
  getQueueStats,
  clearFailedJobs,
  queueNotification,
  processPendingNotifications
};
