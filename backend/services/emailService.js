const axios = require('axios');

const BREVO_API_URL = 'https://api.brevo.com/v3';
const BREVO_API_KEY = process.env.BREVO_API_KEY || 'test_brevo_key';

/**
 * Email Service using Brevo API
 * Handles all email sending operations
 */
class EmailService {
  /**
   * Send email using Brevo API
   * @param {string} recipientEmail - Email address of recipient
   * @param {string} subject - Email subject
   * @param {string} htmlContent - HTML email content
   * @param {string} templateId - Brevo template ID (optional)
   * @param {object} params - Template parameters (optional)
   * @returns {Promise<object>} - Brevo API response
   */
  static async sendEmail(recipientEmail, subject, htmlContent, templateId = null, params = {}) {
    try {
      const payload = {
        to: [{ email: recipientEmail }],
        subject: subject,
        sender: {
          name: 'OrganiK Vibes',
          email: 'noreply@organikvibes.com'
        }
      };

      // Use template if provided, otherwise use HTML content
      if (templateId) {
        payload.templateId = templateId;
        payload.params = params;
      } else {
        payload.htmlContent = htmlContent;
      }

      const response = await axios.post(`${BREVO_API_URL}/smtp/email`, payload, {
        headers: {
          'api-key': BREVO_API_KEY,
          'Content-Type': 'application/json'
        }
      });

      console.log(`✅ Email sent to ${recipientEmail}:`, response.data);
      return { success: true, messageId: response.data.messageId };
    } catch (error) {
      console.error(`❌ Failed to send email to ${recipientEmail}:`, error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send order confirmation email
   */
  static async sendOrderConfirmation(orderData) {
    const { id, customerEmail, customerName, items, subtotal, discount, shipping, total, orderDate } = orderData;

    const itemsList = items
      .map(
        (item) =>
          `<tr style="border-bottom: 1px solid #ddd;">
            <td style="padding: 12px; text-align: left;">${item.productName}</td>
            <td style="padding: 12px; text-align: center;">${item.quantity}</td>
            <td style="padding: 12px; text-align: right;">₹${item.price}</td>
            <td style="padding: 12px; text-align: right;">₹${item.quantity * item.price}</td>
          </tr>`
      )
      .join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: white; padding: 20px; }
          .order-details { margin: 20px 0; }
          .order-details h2 { color: #667eea; font-size: 18px; margin-bottom: 15px; }
          .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          .items-table th { background: #f0f0f0; padding: 12px; text-align: left; font-weight: bold; }
          .summary { background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .summary-row { display: flex; justify-content: space-between; margin: 8px 0; }
          .total-row { font-size: 18px; font-weight: bold; color: #667eea; border-top: 2px solid #ddd; padding-top: 10px; }
          .cta-button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌱 Order Confirmed!</h1>
            <p>Thank you for your purchase</p>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>
            <p>Your order has been confirmed and is being prepared for shipment.</p>

            <div class="order-details">
              <h2>Order #${id}</h2>
              <p><strong>Order Date:</strong> ${new Date(orderDate).toLocaleDateString('en-IN')}</p>
              <p><strong>Status:</strong> <span style="color: #4CAF50; font-weight: bold;">✓ Confirmed</span></p>
            </div>

            <h3>Order Items</h3>
            <table class="items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
            </table>

            <div class="summary">
              <div class="summary-row">
                <span>Subtotal:</span>
                <span>₹${subtotal}</span>
              </div>
              ${discount > 0 ? `<div class="summary-row"><span>Discount:</span><span>-₹${discount}</span></div>` : ''}
              <div class="summary-row">
                <span>Shipping:</span>
                <span>₹${shipping}</span>
              </div>
              <div class="summary-row total-row">
                <span>Total:</span>
                <span>₹${total}</span>
              </div>
            </div>

            <p style="margin-top: 20px;">
              <a href="http://localhost:3000/orders" class="cta-button">Track Your Order</a>
            </p>

            <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
            <p>If you have any questions about your order, please don't hesitate to contact us.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
            <p>Follow us on social media for organic farming tips and special offers!</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(customerEmail, `Order Confirmation - #${id}`, htmlContent);
  }

  /**
   * Send payment confirmation email
   */
  static async sendPaymentConfirmation(paymentData) {
    const { orderId, customerEmail, customerName, amount, paymentId, paymentMethod, paymentDate } = paymentData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: white; padding: 20px; }
          .success-badge { display: inline-block; background: #4CAF50; color: white; padding: 10px 20px; border-radius: 5px; font-weight: bold; margin: 20px 0; }
          .details-box { background: #f9f9f9; padding: 15px; border-left: 4px solid #4CAF50; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
          .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✓ Payment Successful!</h1>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>
            <p>Your payment has been successfully processed.</p>

            <div class="success-badge">Payment Confirmed</div>

            <div class="details-box">
              <div class="detail-row">
                <span><strong>Order ID:</strong></span>
                <span>#${orderId}</span>
              </div>
              <div class="detail-row">
                <span><strong>Payment ID:</strong></span>
                <span>${paymentId}</span>
              </div>
              <div class="detail-row">
                <span><strong>Amount Paid:</strong></span>
                <span>₹${amount}</span>
              </div>
              <div class="detail-row">
                <span><strong>Payment Method:</strong></span>
                <span>${paymentMethod}</span>
              </div>
              <div class="detail-row">
                <span><strong>Date & Time:</strong></span>
                <span>${new Date(paymentDate).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <p><strong>Next Steps:</strong></p>
            <ul>
              <li>Your order is now being prepared</li>
              <li>You'll receive shipping updates via email and WhatsApp</li>
              <li>Track your order status anytime from your account</li>
            </ul>

            <p style="margin-top: 30px;">
              Thank you for choosing OrganiK Vibes for your organic produce needs!
            </p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(customerEmail, `Payment Confirmed - Order #${orderId}`, htmlContent);
  }

  /**
   * Send order status update email
   */
  static async sendOrderStatusUpdate(statusData) {
    const { orderId, customerEmail, customerName, status, statusTimestamp, trackingUrl } = statusData;

    const statusMessages = {
      pending: { icon: '⏳', message: 'Your order is pending confirmation' },
      confirmed: { icon: '✓', message: 'Your order has been confirmed' },
      processing: { icon: '🔄', message: 'Your order is being prepared for shipment' },
      shipped: { icon: '📦', message: 'Your order has been shipped!' },
      delivered: { icon: '✓✓', message: 'Your order has been delivered' },
      cancelled: { icon: '✗', message: 'Your order has been cancelled' }
    };

    const statusInfo = statusMessages[status] || statusMessages.pending;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: white; padding: 20px; }
          .status-card { background: #f0f7ff; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 5px; }
          .status-icon { font-size: 32px; }
          .cta-button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Status Update</h1>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>

            <div class="status-card">
              <div class="status-icon">${statusInfo.icon}</div>
              <h2 style="margin-top: 0;">Order #${orderId}</h2>
              <p style="font-size: 18px; color: #667eea; margin: 10px 0;">${statusInfo.message}</p>
              <p style="color: #999; font-size: 14px;">Updated: ${new Date(statusTimestamp).toLocaleString('en-IN')}</p>
            </div>

            ${trackingUrl ? `<p><a href="${trackingUrl}" class="cta-button">Track Your Package</a></p>` : ''}

            <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
            <p>If you have any questions about your order, please reply to this email or contact our support team.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      customerEmail,
      `Order #${orderId} - ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      htmlContent
    );
  }

  /**
   * Send password reset email
   */
  static async sendPasswordReset(resetData) {
    const { customerEmail, customerName, resetLink, expiryTime } = resetData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: white; padding: 20px; }
          .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .reset-button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold; }
          .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>
            <p>We received a request to reset your password. Click the button below to set a new password.</p>

            <div class="warning">
              <strong>⚠️ Security Note:</strong> This link will expire in ${expiryTime} hours. If you didn't request this, please ignore this email.
            </div>

            <p style="text-align: center; margin: 30px 0;">
              <a href="${resetLink}" class="reset-button">Reset Password</a>
            </p>

            <p style="margin-top: 20px; font-size: 14px; color: #999;">
              Or copy and paste this link in your browser:<br>
              <code style="background: #f0f0f0; padding: 10px; display: block; word-break: break-all;">${resetLink}</code>
            </p>

            <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
            <p style="font-size: 14px; color: #666;">If you did not request a password reset, please contact our support team immediately.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(customerEmail, 'Reset Your OrganiK Vibes Password', htmlContent);
  }

  /**
   * Send welcome email
   */
  static async sendWelcomeEmail(userData) {
    const { email, fullName } = userData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: white; padding: 20px; }
          .benefits { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
          .benefit-card { background: #f9f9f9; padding: 15px; border-radius: 5px; text-align: center; }
          .benefit-icon { font-size: 32px; margin-bottom: 10px; }
          .cta-button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to OrganiK Vibes! 🌱</h1>
          </div>
          <div class="content">
            <p>Hi ${fullName},</p>
            <p>Thank you for joining OrganiK Vibes! We're excited to have you as part of our organic farming community.</p>

            <h3>What you can enjoy:</h3>
            <div class="benefits">
              <div class="benefit-card">
                <div class="benefit-icon">🥬</div>
                <p><strong>Fresh Produce</strong><br>Directly from farms</p>
              </div>
              <div class="benefit-card">
                <div class="benefit-icon">📦</div>
                <p><strong>Fast Delivery</strong><br>To your doorstep</p>
              </div>
              <div class="benefit-card">
                <div class="benefit-icon">💚</div>
                <p><strong>Special Deals</strong><br>Exclusive discounts</p>
              </div>
              <div class="benefit-card">
                <div class="benefit-icon">🎁</div>
                <p><strong>Subscriptions</strong><br>Save up to 20%</p>
              </div>
            </div>

            <p style="margin-top: 30px;">
              <a href="http://localhost:3000/products" class="cta-button">Start Shopping</a>
            </p>

            <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
            <p style="font-size: 14px;">Have questions? We're here to help! Contact us anytime.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
            <p>🌿 Supporting Organic Farming | 🌍 Sustainable Living</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(email, 'Welcome to OrganiK Vibes!', htmlContent);
  }

  /**
   * Send subscription confirmation email
   */
  static async sendSubscriptionConfirmation(subscriptionData) {
    const { orderId, customerEmail, customerName, planName, planPrice, frequency, nextBillingDate } = subscriptionData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: white; padding: 20px; }
          .subscription-card { background: #f0f7ff; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 5px; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; }
          .cta-button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✓ Subscription Confirmed!</h1>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>
            <p>Your subscription to the ${planName} plan is now active!</p>

            <div class="subscription-card">
              <h2 style="margin-top: 0; color: #667eea;">${planName} Plan</h2>
              <div class="detail-row">
                <span><strong>Subscription ID:</strong></span>
                <span>#${orderId}</span>
              </div>
              <div class="detail-row">
                <span><strong>Plan Price:</strong></span>
                <span>₹${planPrice}</span>
              </div>
              <div class="detail-row">
                <span><strong>Frequency:</strong></span>
                <span>${frequency}</span>
              </div>
              <div class="detail-row">
                <span><strong>Next Billing:</strong></span>
                <span>${new Date(nextBillingDate).toLocaleDateString('en-IN')}</span>
              </div>
            </div>

            <p><strong>Your subscription includes:</strong></p>
            <ul>
              <li>Fresh organic produce delivered ${frequency}</li>
              <li>Priority customer support</li>
              <li>Exclusive subscriber-only deals</li>
              <li>Flexible pause and resume options</li>
            </ul>

            <p style="margin-top: 30px;">
              <a href="http://localhost:3000/subscriptions" class="cta-button">Manage Subscription</a>
            </p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(customerEmail, `Subscription Confirmed - ${planName}`, htmlContent);
  }

  /**
   * Send low stock alert email (admin)
   */
  static async sendLowStockAlert(productData) {
    const { productName, currentStock, threshold } = productData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: white; padding: 20px; }
          .alert-box { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
          .alert-box h2 { color: #b45309; margin-top: 0; }
          .details { background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .detail-row { display: flex; justify-content: space-between; margin: 8px 0; }
          .cta-button { display: inline-block; background: #f59e0b; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Low Stock Alert</h1>
            <p>Inventory needs attention</p>
          </div>
          <div class="content">
            <div class="alert-box">
              <h2>${productName}</h2>
              <p>This product is running low on stock and requires attention.</p>
            </div>

            <div class="details">
              <div class="detail-row">
                <span><strong>Product:</strong></span>
                <span>${productName}</span>
              </div>
              <div class="detail-row">
                <span><strong>Current Stock:</strong></span>
                <span><strong>${currentStock}</strong> units</span>
              </div>
              <div class="detail-row">
                <span><strong>Low Stock Threshold:</strong></span>
                <span>${threshold} units</span>
              </div>
            </div>

            <p><strong>Recommended Actions:</strong></p>
            <ul>
              <li>Review current orders and customer demand</li>
              <li>Plan stock replenishment</li>
              <li>Contact suppliers if needed</li>
              <li>Consider temporary product visibility adjustment</li>
            </ul>

            <p style="margin-top: 30px;">
              <a href="http://localhost:5000/api/inventory/low-stock" class="cta-button">View All Low Stock Items</a>
            </p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      process.env.ADMIN_EMAIL || 'admin@organikvibes.com',
      `⚠️ Low Stock Alert: ${productName}`,
      htmlContent
    );
  }

  /**
   * Send critical stock alert email (admin)
   */
  static async sendCriticalStockAlert(productData) {
    const { productName, currentStock, threshold } = productData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: white; padding: 20px; }
          .alert-box { background: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
          .alert-box h2 { color: #991b1b; margin-top: 0; }
          .details { background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .detail-row { display: flex; justify-content: space-between; margin: 8px 0; }
          .cta-button { display: inline-block; background: #ef4444; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚨 CRITICAL - Stock Danger</h1>
            <p>Immediate action required</p>
          </div>
          <div class="content">
            <div class="alert-box">
              <h2>${productName}</h2>
              <p><strong>URGENT:</strong> This product stock is at critical level!</p>
            </div>

            <div class="details">
              <div class="detail-row">
                <span><strong>Product:</strong></span>
                <span>${productName}</span>
              </div>
              <div class="detail-row">
                <span><strong>Current Stock:</strong></span>
                <span><strong style="color: #ef4444;">${currentStock}</strong> units</span>
              </div>
              <div class="detail-row">
                <span><strong>Critical Threshold:</strong></span>
                <span>${threshold} units</span>
              </div>
            </div>

            <p><strong>IMMEDIATE ACTIONS RECOMMENDED:</strong></p>
            <ul>
              <li>🚨 Contact suppliers immediately for emergency restocking</li>
              <li>📋 Review and prioritize pending orders</li>
              <li>👥 Consider temporarily limiting customer orders</li>
              <li>🔍 Check for any inventory tracking issues</li>
            </ul>

            <p style="margin-top: 30px;">
              <a href="http://localhost:5000/api/inventory/critical-stock" class="cta-button">View Critical Items</a>
            </p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      process.env.ADMIN_EMAIL || 'admin@organikvibes.com',
      `🚨 CRITICAL: Stock Danger - ${productName}`,
      htmlContent
    );
  }

  /**
   * Send reorder alert email (admin)
   */
  static async sendReorderAlert(productData) {
    const { productName, currentStock, reorderLevel, supplierSKU } = productData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: white; padding: 20px; }
          .alert-box { background: #dbeafe; border-left: 4px solid #3b82f6; padding: 15px; margin: 20px 0; }
          .alert-box h2 { color: #1e40af; margin-top: 0; }
          .details { background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .detail-row { display: flex; justify-content: space-between; margin: 8px 0; }
          .cta-button { display: inline-block; background: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .footer { background: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📦 Reorder Alert</h1>
            <p>Time to replenish stock</p>
          </div>
          <div class="content">
            <div class="alert-box">
              <h2>${productName}</h2>
              <p>This product has reached the reorder level. It's a good time to place a new order with your supplier.</p>
            </div>

            <div class="details">
              <div class="detail-row">
                <span><strong>Product:</strong></span>
                <span>${productName}</span>
              </div>
              <div class="detail-row">
                <span><strong>Current Stock:</strong></span>
                <span>${currentStock} units</span>
              </div>
              <div class="detail-row">
                <span><strong>Reorder Level:</strong></span>
                <span>${reorderLevel} units</span>
              </div>
              ${supplierSKU ? `<div class="detail-row">
                <span><strong>Supplier SKU:</strong></span>
                <span>${supplierSKU}</span>
              </div>` : ''}
            </div>

            <p><strong>Suggested Actions:</strong></p>
            <ul>
              <li>Contact your supplier to place a reorder</li>
              <li>Verify estimated delivery time</li>
              <li>Plan warehouse space for incoming stock</li>
              <li>Update any customer expectations on availability</li>
            </ul>

            <p style="margin-top: 30px;">
              <a href="http://localhost:5000/api/inventory/reorder" class="cta-button">View All Reorder Items</a>
            </p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      process.env.ADMIN_EMAIL || 'admin@organikvibes.com',
      `📦 Reorder Alert: ${productName}`,
      htmlContent
    );
  }

  /**
   * Send shipment created email
   */
  static async sendShipmentCreated(trackingData) {
    const { orderId, customerName, customerEmail, awbCode, estimatedDelivery, trackingUrl } = trackingData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: white; padding: 30px; }
          .notification-box { background: #e8f4f8; border-left: 4px solid #00bcd4; padding: 20px; margin: 20px 0; border-radius: 3px; }
          .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #ddd; }
          .detail-row:last-child { border-bottom: none; }
          .detail-label { font-weight: bold; color: #667eea; }
          .tracking-code { background: #f0f0f0; padding: 15px; text-align: center; border-radius: 5px; margin: 20px 0; font-family: monospace; font-size: 16px; font-weight: bold; color: #333; }
          .cta-button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { background: #f0f0f0; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📦 Your Order is on the Way!</h1>
            <p>Your shipment has been prepared and is ready to leave our warehouse</p>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>

            <div class="notification-box">
              <strong>Great news!</strong> Your order has been packaged and is ready to be picked up by the courier. You'll receive another update once it's picked up.
            </div>

            <div class="detail-row">
              <span class="detail-label">Order ID:</span>
              <span>${orderId}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Tracking Code:</span>
              <span>${awbCode}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Estimated Delivery:</span>
              <span>${new Date(estimatedDelivery).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            <div class="tracking-code">${awbCode}</div>

            <p><strong>Next Steps:</strong></p>
            <ul>
              <li>Save your tracking number for reference</li>
              <li>Watch for pickup in the next 24 hours</li>
              <li>You'll get a notification once it's picked up</li>
            </ul>

            <a href="${trackingUrl}" class="cta-button">Track Your Order</a>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
            <p>Questions? Contact us at support@organikvibes.com</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      customerEmail,
      '📦 Your Order is Shipment Ready!',
      htmlContent
    );
  }

  /**
   * Send shipment picked up email
   */
  static async sendShipmentPickedUp(trackingData) {
    const { orderId, customerName, customerEmail, awbCode, estimatedDelivery, trackingUrl } = trackingData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #ffa726 0%, #fb8c00 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: white; padding: 30px; }
          .notification-box { background: #fff3e0; border-left: 4px solid #ffa726; padding: 20px; margin: 20px 0; border-radius: 3px; }
          .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #ddd; }
          .cta-button { display: inline-block; background: #ffa726; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { background: #f0f0f0; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚚 Your Order is on the Road!</h1>
            <p>Picked up by the courier and heading to you</p>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>

            <div class="notification-box">
              <strong>Your order has been picked up!</strong> It's now in transit and on its way to you. You're closer to receiving your fresh organic products!
            </div>

            <div class="detail-row">
              <span><strong>Order ID:</strong></span>
              <span>${orderId}</span>
            </div>
            <div class="detail-row">
              <span><strong>Tracking Number:</strong></span>
              <span>${awbCode}</span>
            </div>
            <div class="detail-row">
              <span><strong>Estimated Delivery:</strong></span>
              <span>${new Date(estimatedDelivery).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            <p>Track your shipment in real-time to see exactly where it is:</p>
            <a href="${trackingUrl}" class="cta-button">View Live Tracking</a>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      customerEmail,
      '🚚 Your Order is in Transit!',
      htmlContent
    );
  }

  /**
   * Send out for delivery email
   */
  static async sendOutForDelivery(trackingData) {
    const { orderId, customerName, customerEmail, awbCode, trackingUrl } = trackingData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #66bb6a 0%, #43a047 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: white; padding: 30px; }
          .notification-box { background: #e8f5e9; border-left: 4px solid #66bb6a; padding: 20px; margin: 20px 0; border-radius: 3px; }
          .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #ddd; }
          .cta-button { display: inline-block; background: #66bb6a; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { background: #f0f0f0; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Out for Delivery Today!</h1>
            <p>Your order is on its final leg!</p>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>

            <div class="notification-box">
              <strong>Exciting news!</strong> Your package is out for delivery today. Our delivery partner will reach you soon with your fresh organic products!
            </div>

            <div class="detail-row">
              <span><strong>Order ID:</strong></span>
              <span>${orderId}</span>
            </div>
            <div class="detail-row">
              <span><strong>Tracking Number:</strong></span>
              <span>${awbCode}</span>
            </div>

            <p><strong>What to expect:</strong></p>
            <ul>
              <li>Delivery partner will attempt delivery during business hours</li>
              <li>You'll receive a call before arrival</li>
              <li>Keep your contact number reachable</li>
              <li>Ensure someone is home to receive the fresh produce</li>
            </ul>

            <a href="${trackingUrl}" class="cta-button">Live Location Tracking</a>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      customerEmail,
      '🎉 Your Order is Out for Delivery!',
      htmlContent
    );
  }

  /**
   * Send delivered email
   */
  static async sendDeliveryConfirmed(trackingData) {
    const { orderId, customerName, customerEmail, awbCode, deliveryDate } = trackingData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #42a5f5 0%, #1e88e5 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: white; padding: 30px; }
          .notification-box { background: #e3f2fd; border-left: 4px solid #42a5f5; padding: 20px; margin: 20px 0; border-radius: 3px; }
          .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #ddd; }
          .cta-button { display: inline-block; background: #42a5f5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { background: #f0f0f0; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Order Delivered Successfully!</h1>
            <p>Thank you for shopping with OrganiK Vibes</p>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>

            <div class="notification-box">
              <strong>Your order has been delivered!</strong> We hope you enjoy your fresh, organic products. Thank you for supporting sustainable farming.
            </div>

            <div class="detail-row">
              <span><strong>Order ID:</strong></span>
              <span>${orderId}</span>
            </div>
            <div class="detail-row">
              <span><strong>Tracking Number:</strong></span>
              <span>${awbCode}</span>
            </div>
            <div class="detail-row">
              <span><strong>Delivered on:</strong></span>
              <span>${new Date(deliveryDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            <p><strong>Next Steps:</strong></p>
            <ul>
              <li>Check if everything is as expected</li>
              <li>Store products in appropriate conditions</li>
              <li>Leave a review to help other customers</li>
              <li>Place your next order anytime!</li>
            </ul>

            <p>Have any issues? Contact our support team at support@organikvibes.com</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      customerEmail,
      '✅ Your Order Has Been Delivered!',
      htmlContent
    );
  }

  /**
   * Send delivery failed email
   */
  static async sendDeliveryFailed(trackingData) {
    const { orderId, customerName, customerEmail, awbCode, reason, trackingUrl } = trackingData;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
          .header { background: linear-gradient(135deg, #ef5350 0%, #e53935 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: white; padding: 30px; }
          .notification-box { background: #ffebee; border-left: 4px solid #ef5350; padding: 20px; margin: 20px 0; border-radius: 3px; }
          .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #ddd; }
          .cta-button { display: inline-block; background: #ef5350; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { background: #f0f0f0; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Delivery Attempt Failed</h1>
            <p>We need your help to complete delivery</p>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>

            <div class="notification-box">
              <strong>We had an issue delivering your order.</strong> Please contact us or check the tracking details to reschedule delivery.
            </div>

            <div class="detail-row">
              <span><strong>Order ID:</strong></span>
              <span>${orderId}</span>
            </div>
            <div class="detail-row">
              <span><strong>Tracking Number:</strong></span>
              <span>${awbCode}</span>
            </div>
            <div class="detail-row">
              <span><strong>Reason:</strong></span>
              <span>${reason}</span>
            </div>

            <p><strong>What you can do:</strong></p>
            <ul>
              <li>Check the tracking for more details on the failed attempt</li>
              <li>Call our support team to reschedule delivery</li>
              <li>Ensure someone will be available for the next attempt</li>
              <li>Update your contact number if needed</li>
            </ul>

            <a href="${trackingUrl}" class="cta-button">View Tracking Details</a>

            <p>Contact us: support@organikvibes.com | Phone: +91-XXXXXXXXXX</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 OrganiK Vibes. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(
      customerEmail,
      '⚠️ Your Delivery Needs Attention',
      htmlContent
    );
  }
}

module.exports = EmailService;
