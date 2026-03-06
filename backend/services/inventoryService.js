const Product = require('../models/Product');
const NotificationQueue = require('./notificationQueue');

class InventoryService {
  /**
   * Get current stock for a product
   * @param {string} productId - Product ID
   * @returns {object} Current and reserved stock
   */
  static async getStock(productId) {
    try {
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      return {
        productId: product._id,
        productName: product.name,
        totalStock: product.stock,
        reservedStock: product.reservedStock || 0,
        availableStock: product.stock - (product.reservedStock || 0),
        lowStockThreshold: product.lowStockThreshold,
        criticalStockThreshold: product.criticalStockThreshold,
        isLowStock: product.stock <= product.lowStockThreshold,
        isCriticalStock: product.stock <= product.criticalStockThreshold,
        lastUpdate: product.lastStockUpdate
      };
    } catch (error) {
      throw new Error(`Failed to get stock: ${error.message}`);
    }
  }

  /**
   * Check if product has sufficient stock
   * @param {string} productId - Product ID
   * @param {number} quantity - Required quantity
   * @returns {boolean} True if stock available
   */
  static async checkStock(productId, quantity) {
    try {
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      const availableStock = product.stock - (product.reservedStock || 0);
      return availableStock >= quantity;
    } catch (error) {
      throw new Error(`Failed to check stock: ${error.message}`);
    }
  }

  /**
   * Check if product is low on stock
   * @param {string} productId - Product ID
   * @returns {boolean} True if stock is low
   */
  static async checkLowStock(productId) {
    try {
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      return product.stock <= product.lowStockThreshold;
    } catch (error) {
      throw new Error(`Failed to check low stock: ${error.message}`);
    }
  }

  /**
   * Check if product stock is critical
   * @param {string} productId - Product ID
   * @returns {boolean} True if stock is critical
   */
  static async checkCriticalStock(productId) {
    try {
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      return product.stock <= product.criticalStockThreshold;
    } catch (error) {
      throw new Error(`Failed to check critical stock: ${error.message}`);
    }
  }

  /**
   * Validate cart items have sufficient stock
   * @param {array} items - Cart items [{productId, quantity}]
   * @returns {object} Validation result with details
   */
  static async validateCartStock(items) {
    try {
      const results = {
        isValid: true,
        items: [],
        unavailableItems: [],
        insufficientItems: []
      };

      for (const item of items) {
        const hasStock = await this.checkStock(item.productId, item.quantity);
        const stockInfo = await this.getStock(item.productId);

        if (!hasStock) {
          results.isValid = false;
          results.insufficientItems.push({
            productId: item.productId,
            productName: stockInfo.productName,
            requested: item.quantity,
            available: stockInfo.availableStock,
            message: `Only ${stockInfo.availableStock} units available`
          });
        } else {
          results.items.push({
            productId: item.productId,
            requested: item.quantity,
            available: stockInfo.availableStock,
            status: 'available'
          });
        }
      }

      return results;
    } catch (error) {
      throw new Error(`Failed to validate cart stock: ${error.message}`);
    }
  }

  /**
   * Reserve stock for pending order
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to reserve
   * @param {string} orderId - Order ID
   * @returns {object} Updated stock info
   */
  /**
   * BR-078, BR-079: Atomically reserve stock to prevent overselling
   * Uses MongoDB atomic update (findByIdAndUpdate) instead of read-modify-write
   * Prevents race condition when multiple concurrent checkout requests
   * 
   * CRITICAL: This prevents overselling during concurrent checkouts
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to reserve
   * @param {string} orderId - Order ID for audit trail
   * @returns {object} Updated stock info
   */
  static async reserveStock(productId, quantity, orderId) {
    try {
      // ATOMIC OPERATION: Increment reserved stock without race condition
      // This is atomic at the database level - MongoDB locks during write
      const updatedProduct = await Product.findByIdAndUpdate(
        productId,
        {
          $inc: { reservedStock: quantity },
          $set: { lastStockUpdate: new Date() },
          $push: {
            stockHistory: {
              type: 'reservation',
              quantity,
              reason: `Reserved for order ${orderId}`,
              orderId,
              timestamp: new Date()
            }
          }
        },
        { new: true } // Return updated document
      );

      if (!updatedProduct) {
        throw new Error('Product not found');
      }

      // VALIDATION: After atomic update, check if we overbooked
      // This can happen if stock was already reserved by other concurrent requests
      const actualAvailableStock = updatedProduct.stock - updatedProduct.reservedStock;
      
      if (actualAvailableStock < 0) {
        // Race condition detected! Rollback the reservation
        console.warn(`⚠️ Race condition detected for product ${productId}: Overselling prevented`);
        console.warn(`   Stock: ${updatedProduct.stock}, Reserved: ${updatedProduct.reservedStock}`);

        // Atomically undo the reservation (decrement back)
        const rollbackProduct = await Product.findByIdAndUpdate(
          productId,
          {
            $inc: { reservedStock: -quantity },
            $push: {
              stockHistory: {
                type: 'reservation_rollback',
                quantity,
                reason: `Rollback for order ${orderId} due to race condition`,
                orderId,
                timestamp: new Date()
              }
            }
          },
          { new: true }
        );

        throw new Error(
          `Insufficient stock. Available: 0, Requested: ${quantity}. Another customer just purchased the last items.`
        );
      }

      // Check if stock fell below threshold and trigger alert
      if (updatedProduct.stock <= updatedProduct.criticalStockThreshold) {
        await this.triggerStockAlert(updatedProduct, 'critical');
      } else if (updatedProduct.stock <= updatedProduct.lowStockThreshold) {
        await this.triggerStockAlert(updatedProduct, 'low');
      }

      console.log(`✓ Stock reserved atomically: ${productId} - ${quantity} units for order ${orderId}`);

      return {
        productId: updatedProduct._id,
        reservedStock: updatedProduct.reservedStock,
        availableStock: actualAvailableStock,
        orderId
      };
    } catch (error) {
      throw new Error(`Failed to reserve stock: ${error.message}`);
    }
  }

  /**
   * Release reserved stock atomically (on order cancellation)
   * BR-078, BR-079: Atomic operation to prevent race conditions
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to release
   * @param {string} orderId - Order ID
   * @returns {object} Updated stock info
   */
  static async releaseStock(productId, quantity, orderId) {
    try {
      // ATOMIC OPERATION: Decrement reserved stock atomically
      const updatedProduct = await Product.findByIdAndUpdate(
        productId,
        {
          $inc: { reservedStock: -quantity },
          $set: { lastStockUpdate: new Date() },
          $push: {
            stockHistory: {
              type: 'release',
              quantity,
              reason: `Released from order ${orderId}`,
              orderId,
              timestamp: new Date()
            }
          }
        },
        { new: true }
      );

      if (!updatedProduct) {
        throw new Error('Product not found');
      }

      if (updatedProduct.reservedStock < 0) {
        // Validation: Don't allow negative reserved stock
        console.error(`ERROR: Reserved stock became negative for ${productId}. Rolling back.`);
        await Product.findByIdAndUpdate(productId, {
          $inc: { reservedStock: quantity } // Undo the decrement
        });
        throw new Error('Cannot release more stock than reserved');
      }

      console.log(`✓ Stock released atomically: ${productId} - ${quantity} units from order ${orderId}`);

      return {
        productId: updatedProduct._id,
        reservedStock: updatedProduct.reservedStock,
        availableStock: updatedProduct.stock - updatedProduct.reservedStock
      };
    } catch (error) {
      throw new Error(`Failed to release stock: ${error.message}`);
    }
  }

  /**
   * Reduce stock atomically (on order fulfillment/completion)
   * BR-078, BR-079: Atomic operation to prevent race conditions
   * Both reduces available stock and decrements reserved stock
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to reduce
   * @param {string} orderId - Order ID
   * @returns {object} Updated stock info
   */
  static async reduceStock(productId, quantity, orderId) {
    try {
      // ATOMIC OPERATION: Decrement both stock and reserved atomically
      const updatedProduct = await Product.findByIdAndUpdate(
        productId,
        {
          $inc: { 
            stock: -quantity,
            reservedStock: -quantity
          },
          $set: { lastStockUpdate: new Date() },
          $push: {
            stockHistory: {
              type: 'purchase',
              quantity,
              reason: `Sold in order ${orderId}`,
              orderId,
              timestamp: new Date()
            }
          }
        },
        { new: true }
      );

      if (!updatedProduct) {
        throw new Error('Product not found');
      }

      // Validation: Check stock didn't go negative
      if (updatedProduct.stock < 0) {
        console.error(`ERROR: Stock became negative for ${productId}. Rolling back.`);
        await Product.findByIdAndUpdate(productId, {
          $inc: { 
            stock: quantity,
            reservedStock: quantity
          }
        });
        throw new Error(`Insufficient stock. Current: 0, Requested: ${quantity}`);
      }

      // Check if stock fell below reorder level
      if (updatedProduct.stock <= updatedProduct.reorderLevel) {
        await this.triggerReorderAlert(updatedProduct);
      }

      console.log(`✓ Stock reduced atomically: ${productId} - ${quantity} units for order ${orderId}`);

      return {
        productId: updatedProduct._id,
        currentStock: updatedProduct.stock,
        reservedStock: updatedProduct.reservedStock,
        availableStock: updatedProduct.stock - updatedProduct.reservedStock
      };
    } catch (error) {
      throw new Error(`Failed to reduce stock: ${error.message}`);
    }
  }

  /**
   * Increase stock atomically (returns, restocks, adjustments)
   * BR-078, BR-079: Atomic operation using MongoDB $inc
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to increase
   * @param {string} reason - Reason for increase
   * @param {string} orderId - Related order ID (optional)
   * @returns {object} Updated stock info
   */
  static async increaseStock(productId, quantity, reason, orderId = null) {
    try {
      // ATOMIC OPERATION: Increment stock atomically
      const updatedProduct = await Product.findByIdAndUpdate(
        productId,
        {
          $inc: { stock: quantity },
          $set: { lastStockUpdate: new Date() },
          $push: {
            stockHistory: {
              type: reason === 'return' ? 'return' : 'adjustment',
              quantity,
              reason: reason || 'Stock adjustment',
              orderId,
              timestamp: new Date()
            }
          }
        },
        { new: true }
      );

      if (!updatedProduct) {
        throw new Error('Product not found');
      }

      console.log(`✓ Stock increased atomically: ${productId} - ${quantity} units (${reason})`);

      return {
        productId: updatedProduct._id,
        currentStock: product.stock,
        reserved: product.reservedStock,
        available: product.stock - product.reservedStock
      };
    } catch (error) {
      throw new Error(`Failed to increase stock: ${error.message}`);
    }
  }

  /**
   * Get all products with low stock
   * @returns {array} Products below low stock threshold
   */
  static async getLowStockProducts() {
    try {
      const products = await Product.find({
        $expr: {
          $lte: ['$stock', '$lowStockThreshold']
        }
      }).select('name stock lowStockThreshold lastStockUpdate');

      return products.map(p => ({
        productId: p._id,
        productName: p.name,
        currentStock: p.stock,
        threshold: p.lowStockThreshold,
        lastUpdate: p.lastStockUpdate
      }));
    } catch (error) {
      throw new Error(`Failed to get low stock products: ${error.message}`);
    }
  }

  /**
   * Get all products with critical stock
   * @returns {array} Products below critical stock threshold
   */
  static async getCriticalStockProducts() {
    try {
      const products = await Product.find({
        $expr: {
          $lte: ['$stock', '$criticalStockThreshold']
        }
      }).select('name stock criticalStockThreshold lastStockUpdate');

      return products.map(p => ({
        productId: p._id,
        productName: p.name,
        currentStock: p.stock,
        threshold: p.criticalStockThreshold,
        lastUpdate: p.lastStockUpdate
      }));
    } catch (error) {
      throw new Error(`Failed to get critical stock products: ${error.message}`);
    }
  }

  /**
   * Get products below reorder level
   * @returns {array} Products needing reorder
   */
  static async getReorderProducts() {
    try {
      const products = await Product.find({
        $expr: {
          $lte: ['$stock', '$reorderLevel']
        }
      }).select('name stock reorderLevel supplierSKU lastStockUpdate');

      return products.map(p => ({
        productId: p._id,
        productName: p.name,
        currentStock: p.stock,
        reorderLevel: p.reorderLevel,
        supplierSKU: p.supplierSKU,
        lastUpdate: p.lastStockUpdate
      }));
    } catch (error) {
      throw new Error(`Failed to get reorder products: ${error.message}`);
    }
  }

  /**
   * Get stock history for a product
   * @param {string} productId - Product ID
   * @param {number} limit - Max records (default 50)
   * @returns {array} Stock history records
   */
  static async getStockHistory(productId, limit = 50) {
    try {
      const product = await Product.findById(productId).populate([
        'stockHistory.changedBy',
        'stockHistory.orderId'
      ]);

      if (!product) {
        throw new Error('Product not found');
      }

      return product.stockHistory
        .slice(-limit)
        .reverse()
        .map(record => ({
          date: record.date,
          type: record.type,
          quantity: record.quantity,
          reason: record.reason,
          orderId: record.orderId,
          changedBy: record.changedBy
        }));
    } catch (error) {
      throw new Error(`Failed to get stock history: ${error.message}`);
    }
  }

  /**
   * Trigger low stock alert
   * @param {object} product - Product document
   * @param {string} level - 'low' or 'critical'
   */
  static async triggerStockAlert(product, level) {
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@organikvibes.com';
      const alertType = level === 'critical' ? 'critical-stock-alert' : 'low-stock-alert';

      await NotificationQueue.queueNotification(alertType, adminEmail, {
        productId: product._id.toString(),
        productName: product.name,
        currentStock: product.stock,
        threshold: level === 'critical' ? product.criticalStockThreshold : product.lowStockThreshold,
        level,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Failed to trigger stock alert:', error.message);
    }
  }

  /**
   * Trigger reorder alert
   * @param {object} product - Product document
   */
  static async triggerReorderAlert(product) {
    try {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@organikvibes.com';

      await NotificationQueue.queueNotification('reorder-alert', adminEmail, {
        productId: product._id.toString(),
        productName: product.name,
        currentStock: product.stock,
        reorderLevel: product.reorderLevel,
        supplierSKU: product.supplierSKU,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Failed to trigger reorder alert:', error.message);
    }
  }

  /**
   * Get inventory dashboard metrics
   * @returns {object} Overall inventory stats
   */
  static async getInventoryMetrics() {
    try {
      const allProducts = await Product.find().select(
        'stock reservedStock lowStockThreshold criticalStockThreshold reorderLevel'
      );

      let totalStock = 0;
      let totalReserved = 0;
      let lowStockCount = 0;
      let criticalStockCount = 0;
      let reorderCount = 0;

      allProducts.forEach(p => {
        totalStock += p.stock;
        totalReserved += p.reservedStock || 0;

        if (p.stock <= p.criticalStockThreshold) {
          criticalStockCount++;
        } else if (p.stock <= p.lowStockThreshold) {
          lowStockCount++;
        }

        if (p.stock <= p.reorderLevel) {
          reorderCount++;
        }
      });

      return {
        totalProducts: allProducts.length,
        totalStock,
        totalReserved,
        totalAvailable: totalStock - totalReserved,
        averageStockLevel: (totalStock / allProducts.length).toFixed(2),
        lowStockProducts: lowStockCount,
        criticalStockProducts: criticalStockCount,
        productsNeedingReorder: reorderCount,
        stockUtilization: `${((totalReserved / totalStock) * 100).toFixed(2)}%`
      };
    } catch (error) {
      throw new Error(`Failed to get inventory metrics: ${error.message}`);
    }
  }
}

module.exports = InventoryService;
