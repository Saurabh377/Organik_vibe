import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AiOutlineHeart, AiOutlineShopping, AiOutlineShoppingCart, AiOutlineClose } from 'react-icons/ai';
import ProductCard from '../components/ProductCard';
import '../styles/Wishlist.css';

function Wishlist({ addToCart }) {
  const { user, token } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (user && token) {
      fetchWishlist();
    }
  }, [user, token]);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setWishlistItems(data.wishlist?.products || []);
      } else {
        setError('Failed to load wishlist');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const response = await fetch(`${API_URL}/wishlist/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        setWishlistItems(wishlistItems.filter(item => item._id !== productId));
      }
    } catch (err) {
      console.error('Error removing from wishlist:', err);
    }
  };

  if (loading) {
    return (
      <div className="wishlist-loading">
        <div className="loading-spinner"></div>
        <p>Loading wishlist...</p>
      </div>
    );
  }

  return (
    <div className="wishlist-page">
      <div className="wishlist-bg-top" />
      <div className="wishlist-bg-bottom" />

      {/* Header Section */}
      <div className="wishlist-header">
        <div className="header-content">
          <h1 className="wishlist-title">❤️ My Wishlist</h1>
          <p className="wishlist-count">
            {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved
          </p>
        </div>
      </div>

      {error && (
        <div className="wishlist-error">
          <AiOutlineClose size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Content Section */}
      <div className="wishlist-content">
        {/* Empty State */}
        {wishlistItems.length === 0 ? (
          <div className="empty-wishlist">
            <div className="empty-icon">❤️</div>
            <h2 className="empty-title">Your Wishlist is Empty</h2>
            <p className="empty-desc">Save your favorite organic products to your wishlist for later</p>
            <a href="/products" className="btn-browse-products">
              <AiOutlineShopping size={18} />
              Browse Products
            </a>
          </div>
        ) : (
          <>
            {/* Products Grid */}
            <div className="wishlist-grid">
              {wishlistItems.map((product, index) => (
                <div key={product._id} className="wishlist-item" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="wishlist-product-wrapper">
                    <ProductCard 
                      product={product}
                      addToCart={() => {
                        addToCart(product);
                        removeFromWishlist(product._id);
                      }}
                    />
                  </div>
                  <div className="wishlist-item-overlay">
                    <button
                      onClick={() => removeFromWishlist(product._id)}
                      className="remove-wishlist-btn"
                      title="Remove from wishlist"
                    >
                      <AiOutlineClose size={20} />
                    </button>
                    <button
                      onClick={() => {
                        addToCart(product);
                        removeFromWishlist(product._id);
                      }}
                      className="move-to-cart-btn"
                    >
                      <AiOutlineShoppingCart size={18} />
                      Move to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Section */}
            <div className="wishlist-cta">
              <div className="cta-icon">
                <AiOutlineShopping size={48} />
              </div>
              <h3>Ready to Checkout?</h3>
              <p>Add items from your wishlist to your cart and proceed to checkout</p>
              <a href="/cart" className="btn-go-to-cart">
                <AiOutlineShoppingCart size={18} />
                Go to Cart
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Wishlist;
