const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    default: null
  },
  avatar: {
    type: String,
    default: null
  },
  // Multiple Addresses Support
  addresses: [{
    label: {
      type: String,
      enum: ['home', 'office', 'other'],
      default: 'home'
    },
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    phone: String,
    isDefault: {
      type: Boolean,
      default: false
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Legacy single address (for backwards compatibility)
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user'
  },
  // Permissions for Admin
  permissions: [{
    type: String,
    enum: ['product_create', 'product_edit', 'product_delete', 'order_view', 'order_update', 'user_view', 'user_manage', 'analytics_view', 'coupon_manage', 'subscription_manage']
  }],
  // Language Preference
  language: {
    type: String,
    enum: ['en', 'hi'],
    default: 'en'
  },
  // Preferences
  preferences: {
    newsletter: {
      type: Boolean,
      default: true
    },
    orderNotifications: {
      type: Boolean,
      default: true
    },
    promotionalEmails: {
      type: Boolean,
      default: true
    },
    whatsappUpdates: {
      type: Boolean,
      default: true
    }
  },
  // Saved Payment Methods
  paymentMethods: [{
    type: {
      type: String,
      enum: ['card', 'upi', 'bank_account', 'e-nach'],
      required: true
    },
    isDefault: Boolean,
    // Card Details (encrypted)
    cardLast4: String,
    cardToken: String, // Razorpay token
    // UPI Details
    upiId: String,
    // Bank Account
    accountNumber: String,
    ifscCode: String,
    // e-NACH
    nachToken: String,
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpiry: Date,
  // Password Reset
  resetPasswordToken: String,
  resetPasswordExpiry: Date,
  // Login Tracking
  lastLogin: Date,
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(passwordAttempt) {
  return await bcrypt.compare(passwordAttempt, this.password);
};

// Get default address
userSchema.methods.getDefaultAddress = function() {
  if (this.addresses && this.addresses.length > 0) {
    const defaultAddr = this.addresses.find(addr => addr.isDefault);
    return defaultAddr || this.addresses[0];
  }
  return this.address; // fallback to legacy address
};

// Set default address
userSchema.methods.setDefaultAddress = function(addressId) {
  if (!this.addresses) return false;
  this.addresses.forEach(addr => {
    addr.isDefault = addr._id.toString() === addressId;
  });
  return true;
};

// Add new address
userSchema.methods.addAddress = function(addressData) {
  if (!this.addresses) this.addresses = [];
  
  // If this is the first address, make it default
  if (this.addresses.length === 0) {
    addressData.isDefault = true;
  }
  
  this.addresses.push(addressData);
  return this.addresses[this.addresses.length - 1];
};

// Check if user has specific permission
userSchema.methods.hasPermission = function(permission) {
  if (this.role === 'admin') return true; // admins have all permissions
  return this.permissions && this.permissions.includes(permission);
};

// Check if user is locked (failed login attempts)
userSchema.methods.isLocked = function() {
  return this.lockUntil && this.lockUntil > Date.now();
};

module.exports = mongoose.model('User', userSchema);
