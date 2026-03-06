const Subscription = require('../models/Subscription');
const NotificationQueue = require('./notificationQueue');

// lazily initialize Razorpay client if credentials exist
let razorpay = null;
try {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    const Razorpay = require('razorpay');
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
  } else {
    console.warn('Razorpay credentials missing; subscription retries will be simulated');
  }
} catch (err) {
  console.warn('Could not load Razorpay module, continuing without it');
}

class SubscriptionRetryService {
  /**
   * BR-075: Attempt to charge pending subscriptions with 3-day grace period
   * Retry Schedule:
   * - Retry 1: Immediately on failure (Day 0)
   * - Retry 2: Next day (Day 1)
   * - Retry 3: Day after (Day 2)
   * - If all fail: Subscription marked as 'Payment Failed' on Day 3
   */
  static async processRetries() {
    try {
      const now = new Date();
      
      // BR-076: Find subscriptions in grace period with retries remaining
      const subs = await Subscription.find({
        paymentStatus: 'pending',
        retryCount: { $lt: 3 },
        graceDeadline: { $gte: now }
      }).populate('user');

      for (const sub of subs) {
        try {
          // Calculate days since grace period started
          const daysSinceFailure = Math.floor(
            (now - sub.lastPaymentFailureDate) / (24 * 60 * 60 * 1000)
          );

          // BR-075: Retry on Day 0, Day 1, Day 2
          // retryCount 0 → attempt 1 (Day 0), wait until next day for attempt 2
          // retryCount 1 → attempt 2 (Day 1), wait until next day for attempt 3
          // retryCount 2 → attempt 3 (Day 2)
          
          // Only retry if enough days have passed
          const shouldRetry = daysSinceFailure >= sub.retryCount;
          
          if (!shouldRetry) {
            continue; // Wait for next scheduled day
          }

          console.log(`[Subscription Retry] Processing retry ${sub.retryCount + 1}/3 for subscription ${sub._id}`);

          // Attempt payment via Razorpay
          let paymentSuccess = false;
          if (razorpay && sub.razorpaySubscriptionId) {
            try {
              // Razorpay handles subscription auto-retry; this is a manual trigger
              // In production, you would call the Razorpay payment API
              // For now, we simulate a retry attempt
              console.log(`[Razorpay] Attempting subscription charge: ${sub.razorpaySubscriptionId}`);
              // paymentSuccess = true; // Uncomment when Razorpay API is fully integrated
            } catch (razorpayErr) {
              console.error(`Razorpay retry failed: ${razorpayErr.message}`);
              paymentSuccess = false;
            }
          }

          // Increment retry count
          sub.retryCount += 1;
          sub.lastRetryAt = new Date();

          // Check if this was the last retry
          if (sub.retryCount >= 3) {
            // BR-076: All retries exhausted
            sub.paymentStatus = 'failed';
            sub.status = 'suspended'; // Subscription suspended
            
            // BR-077: Alert customer & admin (Email + WhatsApp)
            const user = sub.user;
            if (user) {
              // Email notification
              if (user.email) {
                await NotificationQueue.enqueueEmailJob('subscription-payment-failed-final', {
                  customerEmail: user.email,
                  subscriptionData: {
                    planName: sub.planName,
                    amount: sub.price,
                    reactivationUrl: `${process.env.FRONTEND_URL}/subscription/${sub._id}/reactivate`,
                  }
                });
              }

              // WhatsApp notification
              if (user.phoneNumber) {
                await NotificationQueue.enqueueWhatsappJob('subscription-payment-failed-final', {
                  phoneNumber: user.phoneNumber,
                  failureData: {
                    planName: sub.planName,
                    reactivationUrl: `${process.env.FRONTEND_URL}/subscription/${sub._id}/reactivate`
                  }
                });
              }
            }

            console.log(`✗ Subscription payment failed after 3 retries: ${sub._id}`);
          } else {
            // BR-077: Notify customer of retry attempt (Email + WhatsApp)
            const attemptsRemaining = 3 - sub.retryCount;
            const user = sub.user;
            if (user) {
              // Email notification
              if (user.email) {
                await NotificationQueue.enqueueEmailJob('subscription-payment-retry-attempt', {
                  customerEmail: user.email,
                  subscriptionData: {
                    planName: sub.planName,
                    amount: sub.price,
                    attemptNumber: sub.retryCount,
                    attemptsRemaining: attemptsRemaining,
                    nextRetryDate: new Date(now.getTime() + (24 * 60 * 60 * 1000))
                  }
                });
              }

              // WhatsApp notification
              if (user.phoneNumber) {
                await NotificationQueue.enqueueWhatsappJob('subscription-payment-failed', {
                  phoneNumber: user.phoneNumber,
                  failureData: {
                    planName: sub.planName,
                    amount: sub.price,
                    attemptNumber: sub.retryCount,
                    attemptsRemaining: attemptsRemaining,
                    updatePaymentUrl: `${process.env.FRONTEND_URL}/subscription/${sub._id}/update-payment`
                  }
                });
              }
            }

            console.log(`⏳ Subscription retry ${sub.retryCount}/3 scheduled for ${sub._id}`);
          }

          await sub.save();
        } catch (innerErr) {
          console.error('Error retrying subscription:', innerErr.message);
        }
      }
    } catch (error) {
      console.error('SubscriptionRetryService error:', error.message);
    }
  }

  /**
   * Called when subscription payment FIRST fails
   * Initializes grace period (BR-076)
   */
  static async initializeGracePeriod(subscription) {
    try {
      const now = new Date();
      const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

      subscription.paymentStatus = 'pending';
      subscription.status = 'payment_pending_grace'; // BR-076: Grace period status
      subscription.lastPaymentFailureDate = now;
      subscription.graceDeadline = threeDaysLater;
      subscription.retryCount = 0; // Start from retry 1

      await subscription.save();

      console.log(`⏰ Grace period initiated for subscription ${subscription._id}. Deadline: ${threeDaysLater}`);

      // Send initial notification via Email & WhatsApp
      const user = await require('../models/User').findById(subscription.user);
      if (user) {
        // Email notification
        if (user.email) {
          await NotificationQueue.enqueueEmailJob('subscription-payment-failed-grace-period', {
            customerEmail: user.email,
            subscriptionData: {
              planName: subscription.planName,
              amount: subscription.price,
              graceDeadline: threeDaysLater,
              retriesRemaining: 3,
              updatePaymentUrl: `${process.env.FRONTEND_URL}/subscription/${subscription._id}/update-payment`
            }
          });
        }

        // WhatsApp notification
        if (user.phoneNumber) {
          await NotificationQueue.enqueueWhatsappJob('subscription-payment-failed', {
            phoneNumber: user.phoneNumber,
            failureData: {
              planName: subscription.planName,
              amount: subscription.price,
              attemptNumber: 0,
              attemptsRemaining: 3,
              updatePaymentUrl: `${process.env.FRONTEND_URL}/subscription/${subscription._id}/update-payment`
            }
          });
        }
      }
    } catch (error) {
      console.error('Error initializing grace period:', error.message);
    }
  }

  /**
   * Scheduled job: Runs every 6 hours to check for retry opportunities
   * Allows fine-grained scheduling for Day 0, Day 1, Day 2 retries
   */
  static startScheduler() {
    const cron = require('node-cron');
    
    // Run every 6 hours to check for subscription payment retries
    cron.schedule('0 */6 * * *', () => {
      console.log('[SubscriptionRetryService] Running scheduled retry check...');
      SubscriptionRetryService.processRetries();
    });

    console.log('✅ Subscription retry scheduler started (every 6 hours)');
  }
}

module.exports = SubscriptionRetryService;
