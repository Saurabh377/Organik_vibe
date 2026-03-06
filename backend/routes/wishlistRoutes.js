const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

// Middleware to authenticate user
const authMiddleware = (req, res, next) => {
  req.userId = req.headers['user-id'];
  if (!req.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
};

// Get user's wishlist
router.get('/', authMiddleware, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.userId })
      .populate('items.product', 'name price image organic badge discount rating');
    
    if (!wishlist) {
      // Create empty wishlist if doesn't exist
      wishlist = new Wishlist({
        user: req.userId,
        items: []
      });
      await wishlist.save();
    }
    
    res.json({
      count: wishlist.items.length,
      items: wishlist.items
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add product to wishlist
router.post('/add', authMiddleware, async (req, res) => {
  try {
    const { productId } = req.body;
    
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    let wishlist = await Wishlist.findOne({ user: req.userId });
    
    if (!wishlist) {
      // Create new wishlist
      wishlist = new Wishlist({
        user: req.userId,
        items: [{
          product: productId,
          addedAt: new Date()
        }]
      });
    } else {
      // Check if product already in wishlist
      const itemExists = wishlist.items.some(
        item => item.product.toString() === productId
      );
      
      if (itemExists) {
        return res.status(400).json({ message: 'Product already in wishlist' });
      }
      
      wishlist.items.push({
        product: productId,
        addedAt: new Date()
      });
    }
    
    // Update product's wishlist count
    product.wishlistCount = (product.wishlistCount || 0) + 1;
    await product.save();
    
    const savedWishlist = await wishlist.save();
    await savedWishlist.populate('items.product', 'name price image organic badge discount rating');
    
    res.status(201).json({
      message: 'Product added to wishlist',
      wishlist: savedWishlist
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove product from wishlist
router.post('/remove', authMiddleware, async (req, res) => {
  try {
    const { productId } = req.body;
    
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }
    
    const wishlist = await Wishlist.findOne({ user: req.userId });
    
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' });
    }
    
    // Find and remove item
    const itemIndex = wishlist.items.findIndex(
      item => item.product.toString() === productId
    );
    
    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Product not in wishlist' });
    }
    
    wishlist.items.splice(itemIndex, 1);
    
    // Update product's wishlist count
    const product = await Product.findById(productId);
    if (product) {
      product.wishlistCount = Math.max(0, (product.wishlistCount || 1) - 1);
      await product.save();
    }
    
    const savedWishlist = await wishlist.save();
    await savedWishlist.populate('items.product', 'name price image organic badge discount rating');
    
    res.json({
      message: 'Product removed from wishlist',
      wishlist: savedWishlist
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check if product is in wishlist
router.post('/check', authMiddleware, async (req, res) => {
  try {
    const { productId } = req.body;
    
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }
    
    const wishlist = await Wishlist.findOne({ user: req.userId });
    
    if (!wishlist) {
      return res.json({ inWishlist: false });
    }
    
    const inWishlist = wishlist.items.some(
      item => item.product.toString() === productId
    );
    
    res.json({ inWishlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Clear wishlist
router.delete('/clear', authMiddleware, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.userId });
    
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' });
    }
    
    // Update product wishlist counts
    for (const item of wishlist.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.wishlistCount = Math.max(0, (product.wishlistCount || 1) - 1);
        await product.save();
      }
    }
    
    wishlist.items = [];
    await wishlist.save();
    
    res.json({ message: 'Wishlist cleared' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get wishlist count
router.get('/count', authMiddleware, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.userId });
    
    const count = wishlist ? wishlist.items.length : 0;
    
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
