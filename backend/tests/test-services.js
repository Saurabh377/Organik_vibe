#!/usr/bin/env node

/**
 * Simple test harness for background services (cart cleanup & subscription retry).
 * Run with `node backend/tests/test-services.js` or add an npm script.
 *
 * It connects to the same MongoDB configured by the application so consider
 * running against a test database (set MONGODB_URI accordingly).
 */

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Subscription = require('../models/Subscription');
const CartCleanupService = require('../services/cartCleanupService');
const SubscriptionRetryService = require('../services/subscriptionRetryService');

// stub helpers
let donatedNotifications = [];
const NotificationQueue = require('../services/notificationQueue');

// override queueNotification for tests
NotificationQueue.queueNotification = async (type, recipient, data) => {
  donatedNotifications.push({ type, recipient, data });
};

// stub inventory release to avoid needing full product logic
const InventoryService = require('../services/inventoryService');
InventoryService.releaseStock = async (productId, qty, reason) => {
  // simply log for test
  console.log(`stub releaseStock called for ${productId} qty ${qty} reason ${reason}`);
};

async function run() {
  await connectDB();
  console.log('Connected to DB for service tests');

  // clear collections used by tests
  await Cart.deleteMany({});
  await Subscription.deleteMany({});
  await Product.deleteMany({});

  // prepare dummy product for reservation
  const prod = await Product.create({
    name: 'Test prod',
    description: 'desc',
    price: 100,
    category: new mongoose.Types.ObjectId(),
    image: 'img.jpg',
    stock: 10
  });

  // create an expired cart
  const expiredCart = await Cart.create({
    items: [{ product: prod._id, quantity: 2, price: prod.price }],
    user: new mongoose.Types.ObjectId(),
    expiresAt: new Date(Date.now() - 1000 * 60),
  });

  console.log('Created expired cart', expiredCart._id);

  // run cleanup manually
  await CartCleanupService.processExpiredCarts();
  const found = await Cart.findById(expiredCart._id);
  console.log('Post-cleanup cart exists?', !!found);

  // subscription retry tests
  const sub = await Subscription.create({
    user: new mongoose.Types.ObjectId(),
    plan: 'monthly',
    planName: 'Wellness Starter',
    price: 29900,
    paymentMethod: 'e-nach',
    startDate: new Date(),
    paymentStatus: 'pending',
    retryCount: 0,
    graceDeadline: new Date(Date.now() + 1000 * 60 * 60 * 24), // tomorrow
    billingAddress: { email: 'test@example.com' }
  });

  console.log('Created subscription', sub._id);

  await SubscriptionRetryService.processRetries();
  const updated = await Subscription.findById(sub._id);
  console.log('Subscription after first retry:', updated.retryCount, updated.paymentStatus);

  // force multiple retries to hit failure
  updated.retryCount = 2;
  await updated.save();
  await SubscriptionRetryService.processRetries();
  const afterFail = await Subscription.findById(sub._id);
  console.log('After 3rd attempt:', afterFail.retryCount, afterFail.paymentStatus);

  console.log('Collected notifications:', donatedNotifications);

  // cleanup and exit
  await mongoose.disconnect();
  console.log('Service tests complete, disconnected.');
}

run().catch(err => {
  console.error('Error in service tests', err);
  process.exit(1);
});
