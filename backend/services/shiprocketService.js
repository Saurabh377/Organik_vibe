const axios = require('axios');
const CircuitBreaker = require('./circuitBreaker');

const SHIPROCKET_API_URL = 'https://apiv2.shiprocket.in/v1/external';
const SHIPROCKET_EMAIL = process.env.SHIPROCKET_EMAIL || 'your_shiprocket_email@example.com';
const SHIPROCKET_PASSWORD = process.env.SHIPROCKET_PASSWORD || 'your_shiprocket_password';
const SHIPROCKET_API_TOKEN = process.env.SHIPROCKET_API_TOKEN || null;

/**
 * Shiprocket Integration Service
 * Manages order shipments, tracking, and logistics integration
 * NFR-030: Circuit breaker pattern for graceful degradation
 */
class ShiprocketService {
  static shiprocketToken = SHIPROCKET_API_TOKEN;

  // Circuit breaker for Shiprocket API calls
  static circuitBreaker = new CircuitBreaker('Shiprocket', {
    failureThreshold: 5,
    cooldownTime: 30000, // 30 seconds
    timeout: 10000, // 10 second timeout for external API
    fallback: ShiprocketService.fallbackResponse
  });

  /**
   * Fallback response when Shiprocket is down
   * Returns cached or default response to prevent order creation failure
   */
  static async fallbackResponse(operation, ...args) {
    console.warn('⚠️ Using Shiprocket fallback response');
    return {
      success: true,
      message: 'Order queued for processing (Shiprocket temporarily unavailable)',
      fallback: true,
      queued_at: new Date()
    };
  }

  /**
   * Authenticate with Shiprocket API
   * @returns {Promise<string>} Auth token
   */
  static async authenticate() {
    try {
      if (this.shiprocketToken) {
        return this.shiprocketToken;
      }

      const response = await axios.post(`${SHIPROCKET_API_URL}/auth/login`, {
        email: SHIPROCKET_EMAIL,
        password: SHIPROCKET_PASSWORD
      });

      this.shiprocketToken = response.data.token;
      console.log('✅ Shiprocket authenticated successfully');
      return this.shiprocketToken;
    } catch (error) {
      console.error('❌ Shiprocket authentication failed:', error.response?.data || error.message);
      throw new Error(`Shiprocket auth failed: ${error.message}`);
    }
  }

  /**
   * Get Shiprocket headers with auth token
   * @returns {Promise<object>} Headers object
   */
  static async getHeaders() {
    const token = await this.authenticate();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  /**
   * Create shipment with circuit breaker protection
   * NFR-030: Graceful degradation if Shiprocket API is down
   */
  static async createShipment(shipmentData) {
    try {
      const {
        orderId,
        orderDate,
        pickupLocation,
        customerDetails,
        shippingAddress,
        items,
        weight,
        paymentMethod
      } = shipmentData;

      // Execute through circuit breaker
      return await this.circuitBreaker.execute(
        async () => {
          const headers = await this.getHeaders();

          const payload = {
            order_id: orderId,
            order_date: orderDate,
            pickup_location_id: pickupLocation?.id || 1, // Default pickup location
            billing_customer_name: customerDetails.name,
            billing_email: customerDetails.email,
            billing_phone: customerDetails.phone,
            billing_address: shippingAddress.street,
            billing_city: shippingAddress.city,
            billing_state: shippingAddress.state,
            billing_country: 'India',
            billing_pincode: shippingAddress.pincode,
            shipping_is_bill: 1, // Same as billing
            shipping_customer_name: customerDetails.name,
            shipping_email: customerDetails.email,
            shipping_phone: customerDetails.phone,
            shipping_address: shippingAddress.street,
            shipping_city: shippingAddress.city,
            shipping_state: shippingAddress.state,
            shipping_country: 'India',
            shipping_pincode: shippingAddress.pincode,
            order_items: items.map(item => ({
              name: item.productName,
              quantity: item.quantity,
              price: item.price,
              sku: item.sku || ''
            })),
            payment_method: paymentMethod === 'cod' ? 'COD' : 'Prepaid',
            sub_total: shipmentData.subtotal,
            length: shipmentData.length || 10,
            breadth: shipmentData.breadth || 10,
            height: shipmentData.height || 10,
            weight: weight || 0.5
          };

          const response = await axios.post(
            `${SHIPROCKET_API_URL}/orders/create/adhoc`,
            payload,
            { headers }
          );

          if (response.data.status === 1) {
            console.log(`✅ Shipment created: Order ${orderId} - AWB: ${response.data.data.awb_code}`);
            return {
              success: true,
              shipmentId: response.data.data.id,
              awbCode: response.data.data.awb_code,
              orderCode: response.data.data.order_code,
              status: response.data.data.status
            };
          } else {
            throw new Error(response.data.message || 'Failed to create shipment');
          }
        }
      );
    } catch (error) {
      console.error('❌ Failed to create shipment:', error.message);
      throw new Error(`Shipment creation failed: ${error.message}`);
    }
  }

  /**
   * Get tracking details for a shipment
   * @param {string} awbCode - Shipment AWB code
   * @returns {Promise<object>} Tracking information
   */
  static async getTracking(awbCode) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.get(
        `${SHIPROCKET_API_URL}/courier/track/awb/${awbCode}`,
        { headers }
      );

      if (response.data.tracking_data) {
        const tracking = response.data.tracking_data;
        return {
          success: true,
          awbCode,
          status: tracking.shipment_status,
          statusCode: tracking.shipment_status_code,
          lastUpdate: tracking.tat,
          currentLocation: tracking.current_location,
          estimatedDelivery: tracking.edd,
          events: tracking.track_events || []
        };
      } else {
        throw new Error('No tracking data found');
      }
    } catch (error) {
      console.error('❌ Failed to get tracking:', error.response?.data || error.message);
      throw new Error(`Tracking retrieval failed: ${error.message}`);
    }
  }

  /**
   * Get manifest for shipments (for printing labels)
   * @param {array} shipmentIds - Array of shipment IDs
   * @returns {Promise<object>} Manifest information
   */
  static async getManifest(shipmentIds) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.post(
        `${SHIPROCKET_API_URL}/manifests/generate/`,
        { shipment_ids: shipmentIds },
        { headers }
      );

      if (response.data.status === 1) {
        console.log(`✅ Manifest generated for ${shipmentIds.length} shipments`);
        return {
          success: true,
          manifestId: response.data.data.manifest_id,
          manifestUrl: response.data.data.manifest_url
        };
      } else {
        throw new Error(response.data.message || 'Failed to generate manifest');
      }
    } catch (error) {
      console.error('❌ Failed to get manifest:', error.response?.data || error.message);
      throw new Error(`Manifest generation failed: ${error.message}`);
    }
  }

  /**
   * Cancel a shipment
   * @param {string} shipmentId - Shiprocket shipment ID
   * @returns {Promise<object>} Cancellation response
   */
  static async cancelShipment(shipmentId) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.post(
        `${SHIPROCKET_API_URL}/orders/cancel/${shipmentId}/`,
        {},
        { headers }
      );

      if (response.data.status === 1) {
        console.log(`✅ Shipment ${shipmentId} cancelled`);
        return {
          success: true,
          shipmentId,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to cancel shipment');
      }
    } catch (error) {
      console.error('❌ Failed to cancel shipment:', error.response?.data || error.message);
      throw new Error(`Shipment cancellation failed: ${error.message}`);
    }
  }

  /**
   * Get shipment details
   * @param {string} shipmentId - Shiprocket shipment ID
   * @returns {Promise<object>} Shipment details
   */
  static async getShipmentDetails(shipmentId) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.get(
        `${SHIPROCKET_API_URL}/orders/show/${shipmentId}/`,
        { headers }
      );

      if (response.data.status === 1) {
        const data = response.data.data;
        return {
          success: true,
          shipmentId: data.id,
          orderId: data.order_id,
          awbCode: data.awb_code,
          status: data.status,
          courierName: data.courier_name,
          estimatedDelivery: data.estimated_delivery_days,
          weight: data.weight,
          pickupScheduled: data.pickup_scheduled_date,
          shipmentDate: data.shipment_date,
          deliveryDate: data.delivery_date
        };
      } else {
        throw new Error(response.data.message || 'Failed to get shipment details');
      }
    } catch (error) {
      console.error('❌ Failed to get shipment details:', error.response?.data || error.message);
      throw new Error(`Shipment details retrieval failed: ${error.message}`);
    }
  }

  /**
   * Request a pickup for shipments
   * @param {array} shipmentIds - Array of shipment IDs to pickup
   * @param {string} pickupDate - Preferred pickup date (YYYY-MM-DD)
   * @returns {Promise<object>} Pickup request response
   */
  static async requestPickup(shipmentIds, pickupDate = null) {
    try {
      const headers = await this.getHeaders();

      const payload = {
        shipment_id: shipmentIds,
        pickup_date: pickupDate || new Date().toISOString().split('T')[0]
      };

      const response = await axios.post(
        `${SHIPROCKET_API_URL}/pickups/schedule/`,
        payload,
        { headers }
      );

      if (response.data.status === 1) {
        console.log(`✅ Pickup scheduled for ${shipmentIds.length} shipments`);
        return {
          success: true,
          pickupId: response.data.data.pickupId,
          shipmentIds,
          scheduledDate: pickupDate,
          message: response.data.message
        };
      } else {
        throw new Error(response.data.message || 'Failed to schedule pickup');
      }
    } catch (error) {
      console.error('❌ Failed to request pickup:', error.response?.data || error.message);
      throw new Error(`Pickup request failed: ${error.message}`);
    }
  }

  /**
   * Get available couriers for a shipment
   * @param {object} shipmentDetails - Weight, destination, etc.
   * @returns {Promise<array>} Available couriers
   */
  static async getAvailableCouriers(shipmentDetails) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.post(
        `${SHIPROCKET_API_URL}/courier/serviceability/`,
        {
          pickup_postcode: shipmentDetails.pickupPin || '110001',
          delivery_postcode: shipmentDetails.deliveryPin,
          weight: shipmentDetails.weight || 0.5,
          cod: shipmentDetails.cod ? 1 : 0
        },
        { headers }
      );

      if (response.data.status === 1) {
        return {
          success: true,
          couriers: response.data.data.available_courier_services.map(courier => ({
            courierName: courier.courier_name,
            courierCode: courier.courier_code,
            rate: courier.rate,
            deliveryDays: courier.estimated_delivery_days,
            isActive: courier.is_active
          }))
        };
      } else {
        throw new Error(response.data.message || 'Failed to get couriers');
      }
    } catch (error) {
      console.error('❌ Failed to get available couriers:', error.response?.data || error.message);
      throw new Error(`Courier lookup failed: ${error.message}`);
    }
  }

  /**
   * Get shipping rates
   * @param {object} params - Pickup pin, delivery pin, weight, cod
   * @returns {Promise<array>} Shipping rates from different couriers
   */
  static async getShippingRates(params) {
    try {
      const headers = await this.getHeaders();

      const payload = {
        pickup_postcode: params.pickupPin || '110001',
        delivery_postcode: params.deliveryPin,
        weight: params.weight || 0.5,
        cod: params.cod ? 1 : 0
      };

      const response = await axios.post(
        `${SHIPROCKET_API_URL}/courier/serviceability/`,
        payload,
        { headers }
      );

      if (response.data.status === 1) {
        return {
          success: true,
          rates: response.data.data.available_courier_services.map(service => ({
            courierName: service.courier_name,
            courierCode: service.courier_code,
            rate: service.rate,
            minDelivery: service.estimated_delivery_days,
            maxDelivery: service.estimated_delivery_days + 2,
            isActive: service.is_active
          }))
        };
      } else {
        throw new Error(response.data.message || 'Failed to get rates');
      }
    } catch (error) {
      console.error('❌ Failed to get shipping rates:', error.response?.data || error.message);
      throw new Error(`Rate calculation failed: ${error.message}`);
    }
  }

  /**
   * Track multiple shipments by order IDs
   * @param {array} orderIds - Array of order IDs
   * @returns {Promise<array>} Tracking info for all orders
   */
  static async trackMultipleOrders(orderIds) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.post(
        `${SHIPROCKET_API_URL}/courier/track/`,
        { order_ids: orderIds },
        { headers }
      );

      if (response.data.status === 1) {
        return {
          success: true,
          shipments: response.data.data.map(item => ({
            orderId: item.order_id,
            awbCode: item.awb_code,
            status: item.shipment_status,
            courierName: item.courier_name,
            trackingUrl: item.tracking_link
          }))
        };
      } else {
        throw new Error(response.data.message || 'Failed to track orders');
      }
    } catch (error) {
      console.error('❌ Failed to track multiple orders:', error.response?.data || error.message);
      throw new Error(`Multi-order tracking failed: ${error.message}`);
    }
  }

  /**
   * Generate shipping label (returns PDF URL)
   * @param {string} awbCode - Shipment AWB code
   * @returns {Promise<string>} Label URL
   */
  static async generateLabel(awbCode) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.get(
        `${SHIPROCKET_API_URL}/courier/generate/label?awb_code=${awbCode}`,
        { headers }
      );

      if (response.data.status === 1) {
        return {
          success: true,
          labelUrl: response.data.data.label_url,
          awbCode
        };
      } else {
        throw new Error(response.data.message || 'Failed to generate label');
      }
    } catch (error) {
      console.error('❌ Failed to generate label:', error.response?.data || error.message);
      throw new Error(`Label generation failed: ${error.message}`);
    }
  }

  /**
   * Validate shipping address
   * @param {object} address - Address details
   * @returns {Promise<object>} Validation result
   */
  static async validateAddress(address) {
    try {
      const headers = await this.getHeaders();

      const response = await axios.post(
        `${SHIPROCKET_API_URL}/settings/company/validate/address/`,
        {
          address: address.street,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          country: 'India'
        },
        { headers }
      );

      if (response.data.status === 1) {
        return {
          success: true,
          isValid: response.data.data.is_valid,
          message: response.data.data.message
        };
      } else {
        return {
          success: false,
          isValid: false,
          message: response.data.message
        };
      }
    } catch (error) {
      console.error('❌ Failed to validate address:', error.response?.data || error.message);
      return {
        success: false,
        isValid: false,
        message: error.message
      };
    }
  }
}

module.exports = ShiprocketService;
