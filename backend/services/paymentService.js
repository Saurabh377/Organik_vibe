const crypto = require('crypto');

/**
 * Verify Razorpay payment signature (NFR-010: HMAC-SHA256 validation)
 * @param {string} razorpayOrderId - Order ID from Razorpay
 * @param {string} razorpayPaymentId - Payment ID from Razorpay
 * @param {string} razorpaySignature - Signature from Razorpay
 * @returns {boolean} - True if signature is valid
 */
const verifyPaymentSignature = (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  // NFR-010: Use RAZORPAY_WEBHOOK_SECRET for HMAC verification, NOT JWT_SECRET
  const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;
  
  if (!RAZORPAY_WEBHOOK_SECRET) {
    console.error('ERROR: RAZORPAY_WEBHOOK_SECRET or RAZORPAY_KEY_SECRET not configured');
    return false;
  }
  
  const hmac = crypto.createHmac('sha256', RAZORPAY_WEBHOOK_SECRET);
  hmac.update(`${razorpayOrderId}|${razorpayPaymentId}`);
  const digest = hmac.digest('hex');
  
  return digest === razorpaySignature;
};

/**
 * Generate Razorpay order ID
 */
const generateOrderId = () => {
  return `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

module.exports = {
  verifyPaymentSignature,
  generateOrderId
};
