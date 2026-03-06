#!/usr/bin/env node

/**
 * Razorpay Webhook Testing Script
 * Tests e-NACH subscription renewal and payment flows
 * 
 * Usage:
 *   npm run test:webhooks
 *   node tests/webhooks/test-razorpay-webhooks.js
 */

const http = require('http');
const crypto = require('crypto');

// Configuration
const API_HOST = process.env.API_HOST || 'localhost';
const API_PORT = process.env.API_PORT || 5000;
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'test_webhook_secret';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// Test data generators
const testData = {
  // Sample payment entity for one-time payment
  paymentEntity: (orderId) => ({
    id: `pay_${Date.now()}`,
    amount: 10000,
    currency: 'INR',
    status: 'captured',
    created_at: Math.floor(Date.now() / 1000),
    notes: {
      orderId: orderId || '507f1f77bcf86cd799439011',
      orderNumber: 'ORD-001'
    }
  }),

  // Sample subscription entity for e-NACH mandate
  subscriptionEntity: (userId) => ({
    id: `sub_${Date.now()}`,
    customer_id: `cust_12345`,
    entity_type: 'subscription',
    status: 'active',
    start_at: Math.floor(Date.now() / 1000),
    created_at: Math.floor(Date.now() / 1000),
    notes: {
      userId: userId || '507f1f77bcf86cd799439011',
      planId: 'monthly'
    }
  }),

  // Sample charge entity for subscription renewal
  chargeEntity: (userId) => ({
    id: `sub_charge_${Date.now()}`,
    status: 'authorized',
    paid_at: Math.floor(Date.now() / 1000),
    amount: 29900, // Monthly plan: ₹299
    entity_type: 'subscription_charge',
    notes: {
      userId: userId || '507f1f77bcf86cd799439011'
    }
  })
};

/**
 * Send webhook request to server
 */
function sendWebhook(event, entity) {
  return new Promise((resolve, reject) => {
    const payload = {
      event: event,
      data: {
        payload: {
          entity: entity
        }
      }
    };

    const body = JSON.stringify(payload);
    const signature = crypto
      .createHmac('sha256', WEBHOOK_SECRET)
      .update(body)
      .digest('hex');

    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: '/api/webhooks/razorpay',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'x-razorpay-signature': signature
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          data: data ? JSON.parse(data) : {}
        });
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

/**
 * Format test result
 */
function formatResult(name, success, details = '') {
  const icon = success ? `${colors.green}✓${colors.reset}` : `${colors.red}✗${colors.reset}`;
  const status = success ? `${colors.green}PASS${colors.reset}` : `${colors.red}FAIL${colors.reset}`;
  console.log(`  ${icon} ${name.padEnd(40)} [${status}]${details ? ` ${details}` : ''}`);
}

/**
 * Main test suite
 */
async function runTests() {
  console.log(`\n${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}  Razorpay Webhook Integration Tests${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}\n`);

  console.log(`${colors.blue}Server: http://${API_HOST}:${API_PORT}${colors.reset}\n`);

  let passed = 0;
  let failed = 0;

  // Test 1: One-time Payment
  console.log(`${colors.yellow}Test 1: One-Time Payment Flow${colors.reset}`);
  try {
    const orderId = '507f1f77bcf86cd799439011';
    const paymentEntity = testData.paymentEntity(orderId);
    
    const result = await sendWebhook('payment.authorized', paymentEntity);
    const success = result.status === 200 && result.data.success;
    
    if (success) {
      console.log(`  ${colors.green}Payment webhook received and processed${colors.reset}`);
      formatResult('payment.authorized event', success, `[HTTP ${result.status}]`);
      passed++;
    } else {
      formatResult('payment.authorized event', false, `[HTTP ${result.status}] ${result.data?.message}`);
      failed++;
    }
  } catch (error) {
    formatResult('payment.authorized event', false, error.message);
    failed++;
  }

  console.log('');

  // Test 2: e-NACH Mandate Authentication
  console.log(`${colors.yellow}Test 2: e-NACH Mandate Authentication (Subscription Created)${colors.reset}`);
  try {
    const userId = '507f1f77bcf86cd799439012';
    const subscriptionEntity = testData.subscriptionEntity(userId);
    
    const result = await sendWebhook('subscription.authenticated', subscriptionEntity);
    const success = result.status === 200 && result.data.success;
    
    formatResult('subscription.authenticated event', success, `[HTTP ${result.status}]`);
    if (success) {
      passed++;
      console.log(`  ${colors.green}e-NACH mandate confirmed, subscription now active${colors.reset}`);
    } else {
      failed++;
    }
  } catch (error) {
    formatResult('subscription.authenticated event', false, error.message);
    failed++;
  }

  console.log('');

  // Test 3: Subscription Renewal via e-NACH
  console.log(`${colors.yellow}Test 3: Subscription Renewal via e-NACH (Monthly Charge)${colors.reset}`);
  try {
    const userId = '507f1f77bcf86cd799439012';
    const chargeEntity = testData.chargeEntity(userId);
    
    const result = await sendWebhook('subscription.charged', chargeEntity);
    const success = result.status === 200 && result.data.success;
    
    formatResult('subscription.charged event', success, `[HTTP ${result.status}]`);
    if (success) {
      passed++;
      console.log(`  ${colors.green}Monthly subscription charge processed successfully${colors.reset}`);
      console.log(`  ${colors.green}New renewal order created with next billing date${colors.reset}`);
    } else {
      failed++;
    }
  } catch (error) {
    formatResult('subscription.charged event', false, error.message);
    failed++;
  }

  console.log('');

  // Test 4: Subscription Pause
  console.log(`${colors.yellow}Test 4: Subscription Pause${colors.reset}`);
  try {
    const userId = '507f1f77bcf86cd799439012';
    const pausedEntity = {
      ...testData.subscriptionEntity(userId),
      status: 'paused',
      paused_at: Math.floor(Date.now() / 1000)
    };
    
    const result = await sendWebhook('subscription.paused', pausedEntity);
    const success = result.status === 200 && result.data.success;
    
    formatResult('subscription.paused event', success, `[HTTP ${result.status}]`);
    if (success) {
      passed++;
    } else {
      failed++;
    }
  } catch (error) {
    formatResult('subscription.paused event', false, error.message);
    failed++;
  }

  console.log('');

  // Test 5: Subscription Resume
  console.log(`${colors.yellow}Test 5: Subscription Resume${colors.reset}`);
  try {
    const userId = '507f1f77bcf86cd799439012';
    const resumedEntity = {
      ...testData.subscriptionEntity(userId),
      status: 'active',
      start_at: Math.floor(Date.now() / 1000)
    };
    
    const result = await sendWebhook('subscription.resumed', resumedEntity);
    const success = result.status === 200 && result.data.success;
    
    formatResult('subscription.resumed event', success, `[HTTP ${result.status}]`);
    if (success) {
      passed++;
    } else {
      failed++;
    }
  } catch (error) {
    formatResult('subscription.resumed event', false, error.message);
    failed++;
  }

  console.log('');

  // Test 6: Subscription Cancellation
  console.log(`${colors.yellow}Test 6: Subscription Cancellation${colors.reset}`);
  try {
    const userId = '507f1f77bcf86cd799439012';
    const cancelledEntity = {
      ...testData.subscriptionEntity(userId),
      status: 'cancelled',
      ended_at: Math.floor(Date.now() / 1000)
    };
    
    const result = await sendWebhook('subscription.cancelled', cancelledEntity);
    const success = result.status === 200 && result.data.success;
    
    formatResult('subscription.cancelled event', success, `[HTTP ${result.status}]`);
    if (success) {
      passed++;
    } else {
      failed++;
    }
  } catch (error) {
    formatResult('subscription.cancelled event', false, error.message);
    failed++;
  }

  console.log('');

  // Test 7: Subscription Payment Failed (retry increment & email)
  console.log(`${colors.yellow}Test 7: Subscription Payment Failed${colors.reset}`);
  try {
    const userId = '507f1f77bcf86cd799439012';
    const failedEntity = {
      ...testData.subscriptionEntity(userId),
      status: 'pending',
      id: `sub_${Date.now()}`
    };
    
    const result = await sendWebhook('subscription.payment_failed', failedEntity);
    const success = result.status === 200 && result.data.success;
    
    formatResult('subscription.payment_failed event', success, `[HTTP ${result.status}]`);
    if (success) {
      passed++;
    } else {
      failed++;
    }
  } catch (error) {
    formatResult('subscription.payment_failed event', false, error.message);
    failed++;
  }

  console.log('');

  // Summary
  console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}Test Summary${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.green}Passed: ${passed}${colors.reset}`);
  console.log(`${colors.red}Failed: ${failed}${colors.reset}`);
  console.log(`Total:  ${passed + failed}\n`);

  if (failed === 0) {
    console.log(`${colors.green}✓ All webhook tests passed!${colors.reset}`);
    console.log(`${colors.green}✓ e-NACH subscription renewal is working correctly${colors.reset}\n`);
    process.exit(0);
  } else {
    console.log(`${colors.red}✗ Some tests failed. Please check the server logs.${colors.reset}\n`);
    console.log(`${colors.yellow}Troubleshooting tips:${colors.reset}`);
    console.log('1. Ensure server is running: npm start');
    console.log('2. Check RAZORPAY_WEBHOOK_SECRET is set correctly');
    console.log('3. Review server logs for detailed error messages');
    console.log('4. Verify MongoDB connection is active\n');
    process.exit(1);
  }
}

// Run tests
console.log(`${colors.yellow}Starting webhook tests...${colors.reset}`);
console.log(`${colors.yellow}Connecting to API at http://${API_HOST}:${API_PORT}...${colors.reset}\n`);

// Wait a moment for server startup if needed
setTimeout(runTests, 1000);
