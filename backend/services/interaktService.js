/**
 * Interakt WhatsApp Integration Service
 * Handles all WhatsApp messaging via Interakt API
 * BR-056, BR-041, BR-050, BR-083
 */

const axios = require('axios');
const logger = require('./logger');

const INTERAKT_API_URL = 'https://api.interakt.ai/v1';
const INTERAKT_API_KEY = process.env.INTERAKT_API_KEY || null;
const BUSINESS_PHONE = process.env.INTERAKT_BUSINESS_NUMBER || null;

class InteraktService {
  /**
   * Send WhatsApp message via Interakt
   * Uses pre-configured templates for compliance
   */
  static async sendWhatsAppMessage(phoneNumber, templateId, variables = {}) {
    try {
      if (!INTERAKT_API_KEY) {
        console.warn('⚠️ Interakt API key not configured - skipping WhatsApp send');
        return { success: false, message: 'Interakt not configured', simulated: true };
      }

      // Remove +91 if present, ensure proper format
      const cleanPhone = phoneNumber.replace(/\D/g, '').slice(-10);
      const fullPhone = `91${cleanPhone}`;

      console.log(`📱 Sending WhatsApp to ${fullPhone} using template: ${templateId}`);

      const payload = {
        phone: fullPhone,
        template: {
          name: templateId,
          language: {
            code: 'en'
          },
          bodyParameters: Object.values(variables)
        }
      };

      const response = await axios.post(
        `${INTERAKT_API_URL}/whatsapp/sendTemplate`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${INTERAKT_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      logger.info(`✅ WhatsApp sent to ${fullPhone}`, {
        templateId,
        messageId: response.data.messageId
      });

      return {
        success: true,
        messageId: response.data.messageId,
        status: response.data.status
      };
    } catch (error) {
      logger.error(`❌ Failed to send WhatsApp: ${error.message}`, {
        phone: phoneNumber,
        template: templateId
      });

      return {
        success: false,
        message: error.message,
        error: error.response?.data || null
      };
    }
  }

  /**
   * BR-048: Order confirmation WhatsApp
   */
  static async sendOrderConfirmation(phoneNumber, orderData) {
    const { orderId, amount, customerName, estimatedDelivery } = orderData;

    return this.sendWhatsAppMessage(phoneNumber, 'order_confirmation', {
      orderId,
      amount,
      customerName,
      estimatedDelivery: new Date(estimatedDelivery).toLocaleDateString('en-IN')
    });
  }

  /**
   * BR-049: Order status update WhatsApp
   */
  static async sendOrderStatusUpdate(phoneNumber, orderData) {
    const { orderId, status, trackingUrl } = orderData;

    const statusMessages = {
      confirmed: 'Your order has been confirmed and is being prepared',
      packed: 'Your order has been packed and will be dispatched soon',
      dispatched: `Your order is on its way! Track here: ${trackingUrl}`,
      delivered: 'Your order has been delivered. Thank you for your purchase!'
    };

    return this.sendWhatsAppMessage(phoneNumber, 'order_status_update', {
      orderId,
      status: statusMessages[status] || status,
      trackingUrl
    });
  }

  /**
   * BR-050: Subscription renewal reminder WhatsApp
   */
  static async sendSubscriptionReminder(phoneNumber, subscriptionData) {
    const { planName, renewalDate, amount } = subscriptionData;

    return this.sendWhatsAppMessage(phoneNumber, 'subscription_renewal_reminder', {
      planName,
      renewalDate: new Date(renewalDate).toLocaleDateString('en-IN'),
      amount
    });
  }

  /**
   * BR-051: Subscription renewal success WhatsApp
   */
  static async sendSubscriptionRenewalConfirmation(phoneNumber, subscriptionData) {
    const { planName, nextBillingDate, amount } = subscriptionData;

    return this.sendWhatsAppMessage(phoneNumber, 'subscription_renewed', {
      planName,
      nextBillingDate: new Date(nextBillingDate).toLocaleDateString('en-IN'),
      amount
    });
  }

  /**
   * BR-077: Subscription payment failure notification
   * Includes retry information and link to update payment method
   */
  static async sendSubscriptionPaymentFailure(phoneNumber, failureData) {
    const { attemptNumber, attemptsRemaining, planName, amount, updatePaymentUrl } = failureData;

    return this.sendWhatsAppMessage(phoneNumber, 'subscription_payment_failed', {
      planName,
      amount,
      attemptNumber,
      attemptsRemaining,
      updatePaymentUrl
    });
  }

  /**
   * BR-077: Final payment failure (all retries exhausted)
   */
  static async sendSubscriptionPaymentFailedFinal(phoneNumber, failureData) {
    const { planName, reactivationUrl } = failureData;

    return this.sendWhatsAppMessage(phoneNumber, 'subscription_suspended', {
      planName,
      reactivationUrl,
      supportContact: process.env.SUPPORT_PHONE || '+91-XXXX-XXXX-XX'
    });
  }

  /**
   * BR-083: COD order confirmation WhatsApp
   * Includes amount and delivery address for customer commitment
   */
  static async sendCODOrderConfirmation(phoneNumber, codData) {
    const { orderId, amount, items, deliveryAddress, estimatedDelivery } = codData;

    const itemsList = items.map(item => `${item.quantity}x ${item.productName}`).join(', ');

    return this.sendWhatsAppMessage(phoneNumber, 'cod_order_confirmation', {
      orderId,
      items: itemsList,
      amount,
      address: `${deliveryAddress.street}, ${deliveryAddress.city}`,
      estimatedDelivery: new Date(estimatedDelivery).toLocaleDateString('en-IN')
    });
  }

  /**
   * BR-056: WhatsApp support button message
   * Sends quick reply with link to WhatsApp support
   */
  static async sendSupportButtonMessage(phoneNumber, customerName) {
    return this.sendWhatsAppMessage(phoneNumber, 'support_contact', {
      customerName,
      supportPhone: BUSINESS_PHONE || '+91-9876543210'
    });
  }

  /**
   * Webhook handler for incoming messages (setup for future use)
   */
  static async handleIncomingMessage(req) {
    try {
      const { messages } = req.body;

      if (messages && messages.length > 0) {
        const message = messages[0];
        const { from, text, timestamp } = message;

        logger.info('Incoming WhatsApp message', {
          from,
          text,
          timestamp
        });

        // Future: Implement chatbot or support ticket creation
        return { success: true, processed: true };
      }
    } catch (error) {
      logger.error('Error handling incoming message:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = InteraktService;
