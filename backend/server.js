const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const NotificationScheduler = require('./services/notificationScheduler');
const CartCleanupService = require('./services/cartCleanupService');
const SubscriptionRetryService = require('./services/subscriptionRetryService');

const app = express();

// Middleware
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

// apply security headers
app.use(helmet());

// global rate limiter
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // limit each IP to 100 requests per window
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

// auth endpoints stricter
const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 10,
  message: 'Too many auth requests, please try again later.'
});

const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'http://127.0.0.1:3002',
      process.env.CORS_ORIGIN
    ].filter(Boolean);

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS not allowed'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// verify critical env vars
const requiredEnvs = ['JWT_SECRET','RAZORPAY_KEY_ID','RAZORPAY_KEY_SECRET','MONGODB_URI'];
requiredEnvs.forEach(key => {
  if (!process.env[key]) {
    console.error(`FATAL: missing required environment variable ${key}`);
    process.exit(1);
  }
});
// Database Connection
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/organik_vibes';

function maskUri(uri) {
  try {
    return uri.replace(/:\/\/.+?:.+?@/, match => {
      // replace user:pass@ with user:*****@
      return match.replace(/:(.+?)@/, ':*****@');
    });
  } catch (e) {
    return uri;
  }
}

const mongooseOptions = { serverSelectionTimeoutMS: 5000 };
if (process.env.DEBUG_MONGO_TLS === 'true') {
  // DEBUG ONLY: allow skipping TLS certificate validation to diagnose TLS issues
  mongooseOptions.tlsInsecure = true;
  mongooseOptions.tlsAllowInvalidCertificates = true;
  console.warn('WARNING: DEBUG_MONGO_TLS is enabled — TLS validation is disabled (debug only)');
}

console.log('Connecting to MongoDB:', maskUri(mongoUri));
mongoose.connect(mongoUri, mongooseOptions)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authLimiter, require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/subscriptions', require('./routes/subscriptionRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/inventory', require('./routes/inventoryRoutes'));
app.use('/api/tracking', require('./routes/trackingRoutes'));
app.use('/api/webhooks', require('./routes/webhookRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/refunds', require('./routes/refundRoutes'));
app.use('/api/notification-preferences', require('./routes/notificationPreferenceRoutes'));
app.use('/api/email-verification', require('./routes/emailVerificationRoutes'));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  
  try {
    // Start background services
    NotificationScheduler.startScheduler();
    CartCleanupService.startScheduler();
    SubscriptionRetryService.startScheduler();
    console.log('✅ All background services started');
  } catch (error) {
    console.error('Error starting background services:', error.message);
  }
});
