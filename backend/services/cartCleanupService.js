const Cart = require('../models/Cart');
const InventoryService = require('./inventoryService');

class CartCleanupService {
  /**
   * Find carts past expiration, release reserved stock and remove the cart
   */
  static async processExpiredCarts() {
    try {
      const now = new Date();
      const expiredCarts = await Cart.find({ expiresAt: { $lte: now } });

      for (const cart of expiredCarts) {
        // release reserved stock for each item
        for (const item of cart.items) {
          try {
            await InventoryService.releaseStock(
              item.product,
              item.quantity,
              `cart-expiry-${cart._id}`
            );
          } catch (err) {
            console.error('Error releasing stock for expired cart:', err.message);
          }
        }

        // remove cart document (use deleteOne for compatibility)
        await Cart.deleteOne({ _id: cart._id });
        console.log(`Expired cart ${cart._id} cleaned up and reserves released`);
      }
    } catch (error) {
      console.error('CartCleanupService error:', error.message);
    }
  }

  /**
   * start periodic job (every 5 minutes)
   */
  static startScheduler() {
    const cron = require('node-cron');

    // run every 5 minutes
    cron.schedule('*/5 * * * *', () => {
      CartCleanupService.processExpiredCarts();
    });

    console.log('Cart cleanup scheduler started (every 5 minutes)');
  }
}

module.exports = CartCleanupService;
