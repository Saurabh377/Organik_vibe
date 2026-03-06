// ============================================
// Brevo (Sendinblue) Email Service Configuration
// ============================================

const axios = require('axios');

const brevoApiKey = process.env.BREVO_API_KEY;
const senderEmail = process.env.BREVO_SENDER_EMAIL;
const senderName = process.env.BREVO_SENDER_NAME || 'Organik Vibes';

const brevoApiClient = axios.create({
  baseURL: 'https://api.brevo.com/v3',
  headers: {
    'api-key': brevoApiKey,
    'Content-Type': 'application/json',
  },
});

// ============================================
// Send Transactional Email
// ============================================
const sendEmail = async (to, subject, htmlContent, templateId = null, params = {}) => {
  try {
    const payload = {
      sender: {
        name: senderName,
        email: senderEmail,
      },
      to: Array.isArray(to) ? to.map((email) => ({ email })) : [{ email: to }],
      subject,
    };

    // If templateId provided, use template; else use htmlContent
    if (templateId) {
      payload.templateId = templateId;
      payload.params = params;
    } else {
      payload.htmlContent = htmlContent;
    }

    const response = await brevoApiClient.post('/smtp/email', payload);
    return {
      success: true,
      messageId: response.data.messageId,
    };
  } catch (error) {
    console.error('Brevo Email Send Error:', error.response?.data || error.message);
    throw new Error(`Failed to send email: ${error.response?.data?.message || error.message}`);
  }
};

// ============================================
// Order Confirmation Email
// ============================================
const sendOrderConfirmationEmail = async (customerEmail, orderData) => {
  const htmlContent = `
    <h2>Order Confirmation - ${orderData.orderId}</h2>
    <p>Hi ${orderData.customerName},</p>
    <p>Thank you for your order! Here are the details:</p>
    
    <h3>Order Details:</h3>
    <ul>
      <li><strong>Order ID:</strong> ${orderData.orderId}</li>
      <li><strong>Date:</strong> ${new Date(orderData.createdAt).toLocaleDateString()}</li>
      <li><strong>Total Amount:</strong> ₹${orderData.totalAmount}</li>
      <li><strong>Delivery Address:</strong> ${orderData.deliveryAddress}</li>
    </ul>
    
    <h3>Items:</h3>
    <ul>
      ${orderData.items.map((item) => `<li>${item.name} x${item.quantity} - ₹${item.price}</li>`).join('')}
    </ul>
    
    <p>Expected Delivery: ${orderData.estimatedDelivery}</p>
    <p>You'll receive tracking updates via SMS and WhatsApp.</p>
    <p>Thank you,<br/>Organik Vibes Team</p>
  `;

  return sendEmail(customerEmail, `Order Confirmation - ${orderData.orderId}`, htmlContent);
};

// ============================================
// Password Reset Email
// ============================================
const sendPasswordResetEmail = async (customerEmail, resetToken, resetUrl) => {
  const htmlContent = `
    <h2>Password Reset Request</h2>
    <p>Click the link below to reset your password:</p>
    <p><a href="${resetUrl}?token=${resetToken}" style="background-color: #2d5016; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
    <p>This link will expire in 1 hour.</p>
    <p>If you didn't request a password reset, ignore this email.</p>
    <p>Organik Vibes Team</p>
  `;

  return sendEmail(customerEmail, 'Reset Your Password', htmlContent);
};

// ============================================
// Subscription Renewal Reminder
// ============================================
const sendSubscriptionRenewalEmail = async (customerEmail, subscriptionData) => {
  const htmlContent = `
    <h2>Your Organik Vibes subscription renews tomorrow!</h2>
    <p>Hi ${subscriptionData.customerName},</p>
    <p>Your subscription will be auto-renewed on <strong>${new Date(subscriptionData.renewalDate).toLocaleDateString()}</strong></p>
    
    <h3>Subscription Details:</h3>
    <ul>
      <li><strong>Plan:</strong> ${subscriptionData.planName}</li>
      <li><strong>Amount:</strong> ₹${subscriptionData.amount}</li>
      <li><strong>Frequency:</strong> ${subscriptionData.frequency}</li>
    </ul>
    
    <p>Your fresh organic vegetables will be delivered as scheduled!</p>
    <p>Need to update your address or cancel? <a href="https://organikvibes.com/account/subscriptions">Manage Subscription</a></p>
    <p>Organik Vibes Team</p>
  `;

  return sendEmail(customerEmail, 'Your Subscription Renews Tomorrow!', htmlContent);
};

// ============================================
// Subscription Renewal Confirmation
// ============================================
const sendSubscriptionRenewalConfirmationEmail = async (customerEmail, subscriptionData) => {
  const htmlContent = `
    <h2>Subscription Renewed Successfully! 🎉</h2>
    <p>Hi ${subscriptionData.customerName},</p>
    <p>Your subscription has been renewed!</p>
    
    <h3>Details:</h3>
    <ul>
      <li><strong>Plan:</strong> ${subscriptionData.planName}</li>
      <li><strong>Amount Charged:</strong> ₹${subscriptionData.amount}</li>
      <li><strong>Next Renewal:</strong> ${new Date(subscriptionData.nextRenewalDate).toLocaleDateString()}</li>
    </ul>
    
    <p>Your fresh organic vegetables are on their way!</p>
    <p>Organik Vibes Team</p>
  `;

  return sendEmail(customerEmail, 'Subscription Renewed Successfully', htmlContent);
};

// ============================================
// Low Stock Alert (Admin)
// ============================================
const sendLowStockAlertEmail = async (adminEmail, productData) => {
  const htmlContent = `
    <h2>⚠️ Low Stock Alert</h2>
    <p>Hi Admin,</p>
    <p>The following product is running low on stock:</p>
    
    <h3>Product Details:</h3>
    <ul>
      <li><strong>Product:</strong> ${productData.name}</li>
      <li><strong>Category:</strong> ${productData.category}</li>
      <li><strong>Current Stock:</strong> ${productData.stockQty} units</li>
      <li><strong>Alert Threshold:</strong> ${productData.threshold} units</li>
    </ul>
    
    <p><a href="https://admin.organikvibes.com/inventory/${productData.productId}" style="background-color: #2d5016; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Update Inventory</a></p>
    <p>Organik Vibes Admin</p>
  `;

  return sendEmail(adminEmail, `⚠️ Low Stock Alert - ${productData.name}`, htmlContent);
};

// ============================================
// Refund Confirmation Email
// ============================================
const sendRefundConfirmationEmail = async (customerEmail, refundData) => {
  const htmlContent = `
    <h2>Refund Initiated</h2>
    <p>Hi ${refundData.customerName},</p>
    <p>We've initiated a refund for your order.</p>
    
    <h3>Refund Details:</h3>
    <ul>
      <li><strong>Order ID:</strong> ${refundData.orderId}</li>
      <li><strong>Refund Amount:</strong> ₹${refundData.amount}</li>
      <li><strong>Reason:</strong> ${refundData.reason}</li>
    </ul>
    
    <p>The refund will be credited to your original payment method within <strong>3-5 business days</strong>.</p>
    <p>Organik Vibes Team</p>
  `;

  return sendEmail(customerEmail, `Refund Initiated - Order ${refundData.orderId}`, htmlContent);
};

// ============================================
// Create Contact/List for Segmentation (Future)
// ============================================
const addContactToList = async (email, firstName, lastName, listId) => {
  try {
    const payload = {
      email,
      firstName,
      lastName,
      listIds: [listId],
    };

    const response = await brevoApiClient.post('/contacts', payload);
    return {
      success: true,
      contactId: response.data.id,
    };
  } catch (error) {
    console.error('Brevo Contact Add Error:', error.response?.data || error.message);
    throw new Error(`Failed to add contact: ${error.message}`);
  }
};

// ============================================
// Get Account Details
// ============================================
const getAccountDetails = async () => {
  try {
    const response = await brevoApiClient.get('/account');
    return response.data;
  } catch (error) {
    console.error('Brevo Account Details Error:', error.message);
    throw new Error(`Failed to get account details: ${error.message}`);
  }
};

module.exports = {
  sendEmail,
  sendOrderConfirmationEmail,
  sendPasswordResetEmail,
  sendSubscriptionRenewalEmail,
  sendSubscriptionRenewalConfirmationEmail,
  sendLowStockAlertEmail,
  sendRefundConfirmationEmail,
  addContactToList,
  getAccountDetails,
};
