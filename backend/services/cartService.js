const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const InventoryService = require('./inventoryService');

class CartService {
  /**
   * Get or create user's cart
   */
  static async getCart(userId) {
    try {
      let cart = await Cart.findOne({ user: userId }).populate('items.product', 'name price stock image');
      
      if (!cart) {
        cart = new Cart({ user: userId, items: [] });
        await cart.save();
      }
      
      return cart;
    } catch (error) {
      throw new Error(`Failed to get cart: ${error.message}`);
    }
  }

  /**
   * Add item to cart with stock validation
   */
  static async addToCart(userId, productId, quantity) {
    try {
      // Validate product exists
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }
      
      // Check stock availability
      const hasStock = await InventoryService.checkStock(productId, quantity);
      if (!hasStock) {
        const stockInfo = await InventoryService.getStock(productId);
        throw new Error(`Insufficient stock. Available: ${stockInfo.availableStock}, Requested: ${quantity}`);
      }

      // Get or create cart
      let cart = await this.getCart(userId);
      
      // Add item to cart
      cart.addItem(productId, quantity, product.price);
      
      // Recalculate totals
      cart.calculateTotals();
      
      await cart.save();
      
      return await this.getCart(userId);
    } catch (error) {
      throw new Error(`Failed to add item to cart: ${error.message}`);
    }
  }

  /**
   * Update item quantity in cart with stock validation
   */
  static async updateCartItem(userId, productId, quantity) {
    try {
      if (quantity < 0) {
        throw new Error('Quantity cannot be negative');
      }

      // Validate product has stock if quantity > 0
      if (quantity > 0) {
        const product = await Product.findById(productId);
        if (!product) {
          throw new Error('Product not found');
        }
        
        const hasStock = await InventoryService.checkStock(productId, quantity);
        if (!hasStock) {
          const stockInfo = await InventoryService.getStock(productId);
          throw new Error(`Insufficient stock. Available: ${stockInfo.availableStock}, Requested: ${quantity}`);
        }
      }

      const cart = await this.getCart(userId);
      
      if (quantity === 0) {
        cart.removeItem(productId);
      } else {
        cart.updateItemQuantity(productId, quantity);
      }
      
      cart.calculateTotals();
      await cart.save();
      
      return await this.getCart(userId);
    } catch (error) {
      throw new Error(`Failed to update cart item: ${error.message}`);
    }
  }

  /**
   * Remove item from cart
   */
  static async removeFromCart(userId, productId) {
    try {
      const cart = await this.getCart(userId);
      
      cart.removeItem(productId);
      cart.calculateTotals();
      
      await cart.save();
      
      return await this.getCart(userId);
    } catch (error) {
      throw new Error(`Failed to remove item from cart: ${error.message}`);
    }
  }

  /**
   * Clear entire cart
   */
  static async clearCart(userId) {
    try {
      const cart = await this.getCart(userId);
      cart.clearCart();
      
      await cart.save();
      
      return cart;
    } catch (error) {
      throw new Error(`Failed to clear cart: ${error.message}`);
    }
  }

  /**
   * Apply coupon to cart
   */
  static async applyCoupon(userId, couponCode) {
    try {
      const cart = await this.getCart(userId);
      
      // Find coupon
      const coupon = await Coupon.findOne({ 
        code: couponCode.toUpperCase(), 
        active: true 
      });
      
      if (!coupon) {
        throw new Error('Coupon not found or inactive');
      }

      // Validate coupon
      if (!coupon.isValid()) {
        throw new Error('Coupon expired or usage limit exceeded');
      }

      // Check minimum order value
      if (coupon.minOrderValue && cart.subtotal < coupon.minOrderValue) {
        throw new Error(`Minimum order value ₹${coupon.minOrderValue} required`);
      }

      // Calculate discount
      let discount = 0;
      if (coupon.discountType === 'percentage') {
        discount = (cart.subtotal * coupon.discountValue) / 100;
        if (coupon.maxDiscount) {
          discount = Math.min(discount, coupon.maxDiscount);
        }
      } else if (coupon.discountType === 'flat') {
        discount = coupon.discountValue;
      }

      // Apply coupon
      cart.couponCode = coupon.code;
      cart.discount = discount;
      cart.calculateTotals();
      
      await cart.save();
      
      return await this.getCart(userId);
    } catch (error) {
      throw new Error(`Failed to apply coupon: ${error.message}`);
    }
  }

  /**
   * Remove coupon from cart
   */
  static async removeCoupon(userId) {
    try {
      const cart = await this.getCart(userId);
      
      cart.couponCode = null;
      cart.discount = 0;
      cart.calculateTotals();
      
      await cart.save();
      
      return await this.getCart(userId);
    } catch (error) {
      throw new Error(`Failed to remove coupon: ${error.message}`);
    }
  }

  /**
   * Get cart summary
   */
  static async getCartSummary(userId) {
    try {
      const cart = await this.getCart(userId);
      
      return {
        itemCount: cart.getItemCount(),
        productCount: cart.getProductCount(),
        subtotal: cart.subtotal,
        discount: cart.discount,
        couponCode: cart.couponCode,
        total: cart.total,
        items: cart.items
      };
    } catch (error) {
      throw new Error(`Failed to get cart summary: ${error.message}`);
    }
  }

  /**
   * Validate cart before checkout using InventoryService
   */
  static async validateCart(userId) {
    try {
      const cart = await this.getCart(userId);

      if (cart.items.length === 0) {
        throw new Error('Cart is empty');
      }

      // Prepare items for validation
      const items = cart.items.map(item => ({
        productId: item.product._id.toString(),
        quantity: item.quantity
      }));

      // Use InventoryService for bulk validation
      const validation = await InventoryService.validateCartStock(items);

      if (!validation.isValid) {
        const messages = validation.insufficientItems.map(
          item => `${item.productName}: ${item.message}`
        );
        throw new Error(`Stock validation failed: ${messages.join(', ')}`);
      }

      return { valid: true, message: 'Cart is valid', details: validation };
    } catch (error) {
      return { valid: false, message: error.message };
    }
  }

  /**
   * Convert cart to order items (for checkout)
   */
  static async getCartForCheckout(userId) {
    try {
      const cart = await this.getCart(userId);

      // Validate cart
      const validation = await this.validateCart(userId);
      if (!validation.valid) {
        throw new Error(validation.message);
      }

      // Return cart items in order format
      const items = cart.items.map(item => ({
        productId: item.product._id,
        quantity: item.quantity,
        price: item.price
      }));

      return {
        items,
        subtotal: cart.subtotal,
        discount: cart.discount,
        couponCode: cart.couponCode,
        total: cart.total
      };
    } catch (error) {
      throw new Error(`Failed to get cart for checkout: ${error.message}`);
    }
  }
}

module.exports = CartService;
