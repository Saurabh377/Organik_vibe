const mongoose = require('mongoose');

const trackingSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    index: true
  },
  orderId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  shiprocketId: {
    type: Number,
    default: null
  },
  awbCode: {
    type: String,
    default: null,
    index: true
  },
  courierName: {
    type: String,
    default: null
  },
  courierCode: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: [
      'pending',           // Shipment created, awaiting pickup
      'picked_up',         // Picked up from sender
      'in_transit',        // In transit to destination
      'out_for_delivery',  // Out for delivery today
      'delivered',         // Delivered successfully
      'attempted',         // Delivery attempt made
      'undelivered',       // Unable to deliver
      'cancelled',         // Shipment cancelled
      'lost',              // Shipment lost
      'damaged',           // Shipment damaged
      'failed'             // Failed to create shipment
    ],
    default: 'pending'
  },
  currentLocation: {
    type: String,
    default: null
  },
  estimatedDelivery: {
    type: Date,
    default: null
  },
  deliveryDate: {
    type: Date,
    default: null
  },
  deliveryAttempts: {
    type: Number,
    default: 0
  },
  trackingEvents: [{
    timestamp: {
      type: Date,
      default: Date.now
    },
    status: String,
    location: String,
    description: String,
    detail: String
  }],
  shippingAddress: {
    name: String,
    email: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: String
  },
  shipmentDetails: {
    weight: Number,
    dimensions: {
      length: Number,
      breadth: Number,
      height: Number
    },
    value: Number,
    cod: Boolean
  },
  pickupScheduled: {
    type: Date,
    default: null
  },
  labelUrl: {
    type: String,
    default: null
  },
  manifestId: {
    type: String,
    default: null
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  lastUpdateFromShiprocket: {
    type: Date,
    default: null
  },
  notificationsSent: [{
    type: String,
    enum: ['created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed'],
    default: null
  }],
  cancellationReason: {
    type: String,
    default: null
  },
  cancellationDate: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for finding by order or AWB
trackingSchema.index({ order: 1, status: 1 });
trackingSchema.index({ awbCode: 1 });
trackingSchema.index({ createdAt: -1 });

// Method to get tracking status with events
trackingSchema.methods.getTrackingInfo = function() {
  return {
    orderId: this.orderId,
    awbCode: this.awbCode,
    status: this.status,
    courierName: this.courierName,
    currentLocation: this.currentLocation,
    estimatedDelivery: this.estimatedDelivery,
    deliveryDate: this.deliveryDate,
    shippingAddress: this.shippingAddress,
    trackingEvents: this.trackingEvents.sort((a, b) => b.timestamp - a.timestamp),
    lastUpdated: this.lastUpdated
  };
};

// Method to add tracking event
trackingSchema.methods.addTrackingEvent = function(statusUpdate) {
  this.trackingEvents.push({
    timestamp: new Date(),
    status: statusUpdate.status,
    location: statusUpdate.location,
    description: statusUpdate.description,
    detail: statusUpdate.detail
  });
  this.lastUpdated = new Date();
  return this.save();
};

// Method to update from Shiprocket API
trackingSchema.methods.updateFromShiprocket = async function(shiprocketData) {
  this.status = shiprocketData.status || this.status;
  this.currentLocation = shiprocketData.currentLocation || this.currentLocation;
  this.estimatedDelivery = shiprocketData.estimatedDelivery || this.estimatedDelivery;
  
  // Add tracking event if available
  if (shiprocketData.events && shiprocketData.events.length > 0) {
    const latestEvent = shiprocketData.events[0];
    const eventExists = this.trackingEvents.some(
      e => e.timestamp.getTime() === new Date(latestEvent.timestamp).getTime() &&
           e.status === latestEvent.status
    );
    
    if (!eventExists) {
      this.trackingEvents.push({
        timestamp: new Date(latestEvent.timestamp),
        status: latestEvent.status,
        location: latestEvent.location,
        description: latestEvent.description,
        detail: latestEvent.detail
      });
    }
  }

  this.lastUpdateFromShiprocket = new Date();
  this.lastUpdated = new Date();
  
  return this.save();
};

// Method to mark notification as sent
trackingSchema.methods.markNotificationSent = function(notificationType) {
  if (!this.notificationsSent.includes(notificationType)) {
    this.notificationsSent.push(notificationType);
  }
  return this.save();
};

// Static method to get tracking by AWB code
trackingSchema.statics.getByAwbCode = function(awbCode) {
  return this.findOne({ awbCode });
};

// Static method to get tracking by order
trackingSchema.statics.getByOrder = function(orderId) {
  return this.findOne({ orderId });
};

// Static method to get pending shipments
trackingSchema.statics.getPendingShipments = function() {
  return this.find({
    status: { $in: ['pending', 'picked_up', 'in_transit', 'out_for_delivery'] }
  }).sort({ createdAt: -1 });
};

// Static method to get undelivered orders
trackingSchema.statics.getUndelivered = function() {
  return this.find({
    status: { $in: ['undelivered', 'failed', 'attempted'] }
  }).sort({ lastUpdated: -1 });
};

module.exports = mongoose.model('Tracking', trackingSchema);
