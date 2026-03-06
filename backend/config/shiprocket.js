// ============================================
// Shiprocket Delivery Tracking Integration
// ============================================

const axios = require('axios');

const shiprocketApiToken = process.env.SHIPROCKET_API_TOKEN;

const shiprocketApiClient = axios.create({
  baseURL: 'https://apiv2.shiprocket.in/v1',
  headers: {
    'Authorization': `Bearer ${shiprocketApiToken}`,
    'Content-Type': 'application/json',
  },
});

// ============================================
// Create Shipment Order
// ============================================
const createShipment = async (orderData) => {
  try {
    const payload = {
      order_id: orderData.orderId,
      order_date: orderData.orderDate,
      pickup_location_id: orderData.pickupLocationId,
      billing_customer_name: orderData.customerName,
      billing_last_name: orderData.customerLastName || '',
      billing_email: orderData.customerEmail,
      billing_phone: orderData.customerPhone,
      billing_address: orderData.billingAddress,
      billing_city: orderData.billingCity,
      billing_state: orderData.billingState,
      billing_country: 'India',
      billing_pincode: orderData.billingPincode,
      order_items: orderData.items.map((item) => ({
        name: item.productName,
        sku: item.productSku,
        units: item.quantity,
        selling_price: item.price,
      })),
      payment_method: orderData.paymentMethod, // 'Prepaid' or 'COD'
      sub_total: orderData.subtotal,
      length: 10,
      breadth: 10,
      height: 10,
      weight: 1,
    };

    const response = await shiprocketApiClient.post('/external/orders/create/adhoc', payload);
    
    return {
      success: true,
      shipmentId: response.data.shipment_id,
      orderId: response.data.order_id,
      message: response.data.message,
    };
  } catch (error) {
    console.error('Shiprocket Shipment Creation Error:', error.response?.data || error.message);
    throw new Error(`Failed to create shipment: ${error.message}`);
  }
};

// ============================================
// Get Shipment Status
// ============================================
const getShipmentStatus = async (shipmentId) => {
  try {
    const response = await shiprocketApiClient.get(`/external/shipments/track/`, {
      params: { shipment_id: shipmentId },
    });

    const shipmentData = response.data.data[0];
    
    return {
      shipmentId: shipmentData.shipment_id,
      orderId: shipmentData.order_id,
      status: shipmentData.shipment_status,
      statusCode: shipmentData.shipment_status_id,
      trackingUrl: shipmentData.track_url,
      carrier: shipmentData.courier_company_id,
      awb: shipmentData.awb_code,
      estimatedDeliveryDate: shipmentData.estimated_delivery_days,
      currentLocation: shipmentData.current_location,
      lastUpdate: shipmentData.last_update,
    };
  } catch (error) {
    console.error('Shiprocket Status Check Error:', error.response?.data || error.message);
    throw new Error(`Failed to get shipment status: ${error.message}`);
  }
};

// ============================================
// Get Tracking Details
// ============================================
const getTrackingDetails = async (shipmentId) => {
  try {
    const response = await shiprocketApiClient.get(`/external/shipments/track/`, {
      params: { shipment_id: shipmentId },
    });

    const shipmentData = response.data.data[0];
    const statusTimeline = response.data.tracking_data || [];

    return {
      shipmentId: shipmentData.shipment_id,
      orderId: shipmentData.order_id,
      currentStatus: shipmentData.shipment_status,
      trackingUrl: shipmentData.track_url,
      awb: shipmentData.awb_code,
      courier: shipmentData.courier_company_id,
      estimatedDelivery: shipmentData.estimated_delivery_days,
      timeline: statusTimeline.map((event) => ({
        status: event.status,
        timestamp: event.timestamp,
        location: event.location,
      })),
    };
  } catch (error) {
    console.error('Shiprocket Tracking Details Error:', error.response?.data || error.message);
    throw new Error(`Failed to get tracking details: ${error.message}`);
  }
};

// ============================================
// Cancel Shipment
// ============================================
const cancelShipment = async (shipmentId) => {
  try {
    const response = await shiprocketApiClient.post(
      `/external/shipments/${shipmentId}/cancel/`,
      {}
    );

    return {
      success: true,
      message: response.data.message,
    };
  } catch (error) {
    console.error('Shiprocket Cancel Error:', error.response?.data || error.message);
    throw new Error(`Failed to cancel shipment: ${error.message}`);
  }
};

// ============================================
// Get Courier Assignment Options
// ============================================
const getCourierOptions = async (shipmentId) => {
  try {
    const response = await shiprocketApiClient.get(
      `/external/shipments/${shipmentId}/courier_assignment/options/`
    );

    return {
      shipmentId,
      courierOptions: response.data.data.map((option) => ({
        courierId: option.courier_id,
        courierName: option.courier_company_name,
        etd: option.etd,
        rating: option.rating,
        cost: option.cost,
      })),
    };
  } catch (error) {
    console.error('Shiprocket Courier Options Error:', error.response?.data || error.message);
    throw new Error(`Failed to get courier options: ${error.message}`);
  }
};

// ============================================
// Assign Courier to Shipment
// ============================================
const assignCourier = async (shipmentId, courierId) => {
  try {
    const response = await shiprocketApiClient.post(
      `/external/shipments/${shipmentId}/courier_assignment/`,
      { courier_id: courierId }
    );

    return {
      success: true,
      shipmentId,
      courierId,
      message: response.data.message,
    };
  } catch (error) {
    console.error('Shiprocket Courier Assignment Error:', error.response?.data || error.message);
    throw new Error(`Failed to assign courier: ${error.message}`);
  }
};

// ============================================
// Generate Shipping Label
// ============================================
const generateShippingLabel = async (shipmentId) => {
  try {
    const response = await shiprocketApiClient.post(
      `/external/shipments/${shipmentId}/generate/label/`,
      { label_format: 'pdf' }
    );

    return {
      success: true,
      labelUrl: response.data.label_url,
      shipmentId,
    };
  } catch (error) {
    console.error('Shiprocket Label Generation Error:', error.response?.data || error.message);
    throw new Error(`Failed to generate label: ${error.message}`);
  }
};

// ============================================
// Get Shipment Info
// ============================================
const getShipmentInfo = async (shipmentId) => {
  try {
    const response = await shiprocketApiClient.get(
      `/external/shipments/${shipmentId}/info/`
    );

    return response.data.data;
  } catch (error) {
    console.error('Shiprocket Info Error:', error.response?.data || error.message);
    throw new Error(`Failed to get shipment info: ${error.message}`);
  }
};

// ============================================
// Map Shiprocket Status to Order Status
// ============================================
const mapShiprocketStatusToOrderStatus = (shiprocketStatus) => {
  const statusMap = {
    'pending': 'confirmed',
    'processing': 'packed',
    'ready_to_dispatch': 'packed',
    'dispatched': 'dispatched',
    'in_transit': 'dispatched',
    'out_for_delivery': 'dispatched',
    'delivered': 'delivered',
    'cancelled': 'cancelled',
    'return_initiated': 'return_initiated',
    'returned': 'returned',
    'failed': 'failed',
  };

  return statusMap[shiprocketStatus] || 'unknown';
};

// ============================================
// Webhook Signature Verification
// ============================================
const verifyShiprocketWebhook = (webhookBody, webhookSignature) => {
  const crypto = require('crypto');
  const hash = crypto
    .createHmac('sha256', process.env.SHIPROCKET_WEBHOOK_SECRET)
    .update(JSON.stringify(webhookBody))
    .digest('hex');
  return hash === webhookSignature;
};

module.exports = {
  createShipment,
  getShipmentStatus,
  getTrackingDetails,
  cancelShipment,
  getCourierOptions,
  assignCourier,
  generateShippingLabel,
  getShipmentInfo,
  mapShiprocketStatusToOrderStatus,
  verifyShiprocketWebhook,
};
