const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  originalPrice: {
    type: Number,
    default: null
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  image: {
    type: String,
    required: true
  },
  images: [{
    type: String
  }],
  stock: {
    type: Number,
    required: true,
    default: 0
  },
  reservedStock: {
    type: Number,
    default: 0,
    min: 0
  },
  lastStockUpdate: {
    type: Date,
    default: Date.now
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: String,
    rating: Number,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  organic: {
    type: Boolean,
    default: true
  },
  certifications: [{
    type: String
  }],
  origin: {
    type: String,
    default: null
  },
  tags: [{
    type: String
  }],
  featured: {
    type: Boolean,
    default: false
  },
  // Dynamic Pricing
  lastPriceUpdate: {
    type: Date,
    default: Date.now
  },
  priceUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Farm Information
  farmSource: {
    name: String,
    location: String,
    certifications: [String],
    description: String
  },
  // Badges for display
  badges: [{
    type: String,
    enum: ['organic', 'bestseller', 'limited', 'new', 'seasonal', 'discount', 'vegan', 'gluten-free']
  }],
  // Inventory Alerts
  lowStockThreshold: {
    type: Number,
    default: 10
  },
  criticalStockThreshold: {
    type: Number,
    default: 5
  },
  reorderLevel: {
    type: Number,
    default: 20
  },
  supplierSKU: {
    type: String,
    default: null
  },
  stockHistory: [{
    date: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ['purchase', 'return', 'adjustment', 'reservation', 'release'],
      required: true
    },
    quantity: Number,
    reason: String,
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order'
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  // Bilingual support
  nameHi: String,
  descriptionHi: String,
  // Views & Metrics
  viewCount: {
    type: Number,
    default: 0
  },
  purchaseCount: {
    type: Number,
    default: 0
  },
  wishlistCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
