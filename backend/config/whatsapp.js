// ============================================
// Interakt WhatsApp Integration Configuration
// ============================================

const axios = require('axios');

const interaktApiKey = process.env.INTERAKT_API_KEY;
const businessNumber = process.env.INTERAKT_BUSINESS_NUMBER;

const interaktApiClient = axios.create({
  baseURL: 'https://api.interakt.ai/v1',
  headers: {
    Authorization: `Bearer ${interaktApiKey}`,
    'Content-Type': 'application/json',
  },
});

// ============================================
// Send WhatsApp Message
// ============================================
const sendWhatsappMessage = async (phoneNumber, message, templateName = null, templateParams = {}) => {
  try {
    const payload = {
      phoneNumber: `${phoneNumber}`, // Ensure format: 919876543210
      message: !templateName ? message : undefined,
      templateName,
      templateParams: templateName ? templateParams : undefined,
    };

    const response = await interaktApiClient.post('/send-message', payload);
    return {
      success: true,
      messageId: response.data.messageId,
    };
  } catch (error) {
    console.error('Interakt WhatsApp Send Error:', error.response?.data || error.message);
    throw new Error(`Failed to send WhatsApp message: ${error.message}`);
  }
};

// ============================================
// Order Confirmation WhatsApp
// ============================================
const sendOrderConfirmationWhatsapp = async (phoneNumber, orderData) => {
  const message = `
Hi ${orderData.customerName}! 👋

Thank you for your order! 🎉

📦 Order ID: ${orderData.orderId}
₹ Amount: ${orderData.totalAmount}
🚚 Estimated Delivery: ${orderData.estimatedDelivery}

Your order will be dispatched shortly. You'll receive tracking updates!

Organik Vibes 🌱
  `;

  return sendWhatsappMessage(phoneNumber, message.trim());
};

// ============================================
// Order Status Update WhatsApp
// ============================================
const sendOrderStatusUpdateWhatsapp = async (phoneNumber, orderData) => {
  const statusMessages = {
    confirmed: '✅ Your order has been confirmed!',
    packed: '📦 Your order is being packed!',
    dispatched: '🚚 Your order is on the way! Track it here...',
    delivered: '✨ Your order has been delivered!',
  };

  const message = `
Hi ${orderData.customerName}! 

${statusMessages[orderData.status] || 'Order Status Updated'}

📦 Order ID: ${orderData.orderId}
🚚 Tracking: ${orderData.trackingUrl || 'Coming soon'}

Organik Vibes 🌱
  `;

  return sendWhatsappMessage(phoneNumber, message.trim());
};

// ============================================
// Subscription Renewal Reminder WhatsApp
// ============================================
const sendSubscriptionRenewalReminderWhatsapp = async (phoneNumber, subscriptionData) => {
  const message = `
Hi ${subscriptionData.customerName}! 👋

Reminder: Your Organik Vibes subscription renews tomorrow! 🥗

📅 Renewal Date: ${new Date(subscriptionData.renewalDate).toLocaleDateString()}
₹ Amount: ${subscriptionData.amount}
📍 Plan: ${subscriptionData.planName}

Fresh organic vegetables will be delivered to your doorstep!

Reply STOP to unsubscribe anytime.

Organik Vibes 🌱
  `;

  return sendWhatsappMessage(phoneNumber, message.trim());
};

// ============================================
// Subscription Renewal Confirmation WhatsApp
// ============================================
const sendSubscriptionRenewalConfirmationWhatsapp = async (phoneNumber, subscriptionData) => {
  const message = `
Hi ${subscriptionData.customerName}! 🎉

Your subscription has been renewed successfully!

✅ Renewal Confirmed
₹ Charged: ${subscriptionData.amount}
📍 Plan: ${subscriptionData.planName}
📅 Next Renewal: ${new Date(subscriptionData.nextRenewalDate).toLocaleDateString()}

Your fresh organic vegetables are on their way! 🚚

Organik Vibes 🌱
  `;

  return sendWhatsappMessage(phoneNumber, message.trim());
};

// ============================================
// Delivery Partner Contact WhatsApp
// ============================================
const sendDeliveryPartnerContactWhatsapp = async (phoneNumber, deliveryData) => {
  const message = `
Hi ${deliveryData.customerName}! 

Your delivery partner will reach you soon!

👤 Delivery Partner: ${deliveryData.partnerName}
📱 Contact: ${deliveryData.partnerPhone}
🗓️ Time Window: ${deliveryData.timeWindow}

📍 Delivery Address: ${deliveryData.address}

Organik Vibes 🌱
  `;

  return sendWhatsappMessage(phoneNumber, message.trim());
};

// ============================================
// Create WhatsApp Floating Button HTML
// ============================================
const getWhatsappFloatingButtonCode = (phoneNumber = businessNumber) => {
  return `
<a href="https://wa.me/${phoneNumber}" 
   target="_blank" 
   rel="noopener noreferrer"
   style="
     position: fixed;
     right: 20px;
     bottom: 20px;
     background-color: #25D366;
     color: white;
     border-radius: 50px;
     padding: 15px;
     box-shadow: 0 5px 20px rgba(0,0,0,0.2);
     z-index: 9999;
     display: flex;
     align-items: center;
     gap: 10px;
     text-decoration: none;
     font-weight: bold;
     font-size: 14px;
     transition: all 0.3s ease;
   "
   onmouseover="this.style.transform='scale(1.1)'"
   onmouseout="this.style.transform='scale(1)'">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004c-1.025 0-2.031.311-2.87.893l-.205.122-2.129-.559.569 2.067.131.21c-.655.842-1.02 1.818-1.02 2.854 0 2.833 2.304 5.137 5.137 5.137 1.37 0 2.66-.528 3.623-1.491.964-.963 1.491-2.254 1.491-3.623 0-2.833-2.304-5.137-5.137-5.137zm5.108-3.34c1.886 0 3.624.735 4.941 2.053 1.317 1.317 2.05 3.055 2.05 4.941 0 3.865-3.127 7-7 7h-.014c-1.194 0-2.356-.303-3.383-.879l-3.823.999.998-3.823c-.577-1.027-.88-2.189-.88-3.384 0-3.865 3.135-7 7-7z"/>
  </svg>
  Chat with us
</a>
  `;
};

// ============================================
// Webhook Signature Verification
// ============================================
const verifyInteraktWebhook = (webhookBody, webhookSignature) => {
  const crypto = require('crypto');
  const hash = crypto
    .createHmac('sha256', process.env.INTERAKT_WEBHOOK_SECRET)
    .update(JSON.stringify(webhookBody))
    .digest('hex');
  return hash === webhookSignature;
};

module.exports = {
  sendWhatsappMessage,
  sendOrderConfirmationWhatsapp,
  sendOrderStatusUpdateWhatsapp,
  sendSubscriptionRenewalReminderWhatsapp,
  sendSubscriptionRenewalConfirmationWhatsapp,
  sendDeliveryPartnerContactWhatsapp,
  getWhatsappFloatingButtonCode,
  verifyInteraktWebhook,
};
