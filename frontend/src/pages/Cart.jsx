import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AiOutlineMinus, AiOutlinePlus, AiOutlineDelete, AiOutlineShoppingCart } from 'react-icons/ai';
import '../styles/Cart.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Cart = () => {
  const navigate = useNavigate();
  const { isAuthenticated, token } = useContext(AuthContext);
  
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  // FetchCart function - declared before useEffect that uses it
  const fetchCart = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_URL}/cart`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to load cart');
      }

      const data = await response.json();
      setCart(data.cart);
    } catch (err) {
      setError(err.message);
      setCart({ items: [], itemCount: 0, subtotal: 0, discount: 0, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  // Fetch cart on mount
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchCart();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, token, navigate]);

  const updateQuantity = async (productId, newQuantity) => {
    try {
      const response = await fetch(`${API_URL}/cart/${productId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ quantity: newQuantity })
      });

      if (!response.ok) {
        throw new Error('Failed to update cart');
      }

      const data = await response.json();
      setCart(data.cart);
    } catch (err) {
      setError(err.message);
    }
  };

  const removeItem = async (productId) => {
    try {
      const response = await fetch(`${API_URL}/cart/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to remove item');
      }

      const data = await response.json();
      setCart(data.cart);
    } catch (err) {
      setError(err.message);
    }
  };

  const applyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    try {
      setCouponLoading(true);
      setCouponError('');
      const response = await fetch(`${API_URL}/cart/coupon/apply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ couponCode: couponCode.toUpperCase() })
      });

      const data = await response.json();

      if (!response.ok) {
        setCouponError(data.message);
        return;
      }

      setCart(data.cart);
      setCouponCode('');
    } catch (err) {
      setCouponError(err.message);
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = async () => {
    try {
      const response = await fetch(`${API_URL}/cart/coupon`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to remove coupon');
      }

      const data = await response.json();
      setCart(data.cart);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCheckout = async () => {
    try {
      // Validate cart before checkout
      const response = await fetch(`${API_URL}/cart/validate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.message);
        return;
      }

      // Navigate to checkout
      navigate('/checkout');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="cart-container">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="inline-block bg-gradient-to-r from-primary-600 to-success-600 rounded-full p-1 mb-4 animate-spin">
              <div className="bg-white rounded-full w-8 h-8"></div>
            </div>
            <p className="text-neutral-600 font-semibold">Loading your cart...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="cart-container">
        <div className="flex flex-col items-center justify-center min-h-screen text-center py-20">
          <div className="text-7xl mb-8 animate-bounce">🛒</div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent mb-4">
            Your Cart is Empty
          </h2>
          <p className="text-neutral-600 mb-12 max-w-md text-lg">
            Looks like you haven't added anything yet. Start shopping to fill your cart!
          </p>
          <button 
            className="px-8 py-4 bg-gradient-to-r from-primary-600 to-success-600 text-white rounded-2xl font-bold 
                       hover:shadow-lg hover:scale-105 transition-all duration-300 active:scale-95 flex items-center gap-2"
            onClick={() => navigate('/products')}
          >
            <AiOutlineShoppingCart size={24} />
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      {/* Page Header */}
      <div className="cart-header">
        <h1 className="cart-title">Shopping Cart</h1>
        <p className="cart-subtitle">
          You have <span>{cart.itemCount}</span> item{cart.itemCount !== 1 ? 's' : ''} in your cart
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert-banner alert-error animate-slide-down">
          <span className="alert-icon">⚠️</span>
          <span className="alert-message">{error}</span>
          <button className="alert-close" onClick={() => setError(null)}>×</button>
        </div>
      )}

      <div className="cart-layout">
        {/* Cart Items Section */}
        <div className="cart-items-section">
          <div className="section-title">Order Items</div>
          
          <div className="cart-items-list">
            {cart.items.map((item, index) => (
              <div 
                key={item.product._id} 
                className="cart-item-card"
                style={{ animation: `slideUp 0.5s ease-out ${index * 100}ms backwards` }}
              >
                {/* Product Image */}
                <div className="item-image-container">
                  <img 
                    src={item.product.image || '/placeholder.png'} 
                    alt={item.product.name}
                    className="item-image"
                  />
                </div>

                {/* Product Details */}
                <div className="item-details">
                  <h3 className="item-name">{item.product.name}</h3>
                  <p className="item-id">SKU: {item.product._id.slice(0, 12)}</p>
                  <p className="item-price">₹{item.price.toFixed(2)}</p>
                </div>

                {/* Quantity Control */}
                <div className="item-quantity">
                  <button
                    className="qty-btn"
                    onClick={() => updateQuantity(item.product._id, Math.max(1, item.quantity - 1))}
                    title="Decrease quantity"
                  >
                    <AiOutlineMinus size={16} />
                  </button>
                  <span className="qty-display">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                    title="Increase quantity"
                  >
                    <AiOutlinePlus size={16} />
                  </button>
                </div>

                {/* Item Total */}
                <div className="item-total">
                  <span className="label">Subtotal</span>
                  <span className="amount">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>

                {/* Remove Button */}
                <button
                  className="item-remove-btn"
                  onClick={() => removeItem(item.product._id)}
                  title="Remove from cart"
                >
                  <AiOutlineDelete size={20} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Cart Summary Section */}
        <div className="cart-summary-section">
          {/* Coupon Applied Info */}
          {cart.couponCode && (
            <div className="coupon-applied-card">
              <span className="coupon-badge">✓ COUPON APPLIED</span>
              <p className="coupon-code">{cart.couponCode}</p>
              <button
                type="button"
                onClick={removeCoupon}
                className="coupon-remove-btn"
              >
                Remove Coupon
              </button>
            </div>
          )}

          {/* Coupon Input */}
          {!cart.couponCode && (
            <form onSubmit={applyCoupon} className="coupon-form">
              <label className="form-label">Apply Coupon Code</label>
              <div className="coupon-input-group">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  disabled={couponLoading}
                  className="coupon-input"
                />
                <button
                  type="submit"
                  disabled={couponLoading}
                  className="coupon-btn"
                >
                  {couponLoading ? 'Applying...' : 'Apply'}
                </button>
              </div>
              {couponError && (
                <p className="coupon-error">
                  <span className="error-icon">✗</span>
                  {couponError}
                </p>
              )}
            </form>
          )}

          {/* Price Summary */}
          <div className="price-summary">
            <h3 className="summary-title">Order Summary</h3>
            
            <div className="summary-rows">
              <div className="summary-row">
                <span className="label">Subtotal</span>
                <span className="value">₹{cart.subtotal.toFixed(2)}</span>
              </div>

              {cart.discount > 0 && (
                <div className="summary-row discount-row">
                  <span className="label">Discount</span>
                  <span className="value discount-value">−₹{cart.discount.toFixed(2)}</span>
                </div>
              )}

              <div className="summary-row shipping-row">
                <span className="label">Shipping</span>
                <span className="value">
                  {cart.subtotal > 500 ? (
                    <span className="free-badge">FREE</span>
                  ) : (
                    '₹50'
                  )}
                </span>
              </div>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span className="total-label">Total Price</span>
              <span className="total-amount">₹{cart.total.toFixed(2)}</span>
            </div>

            {/* Action Buttons */}
            <div className="summary-actions">
              <button
                className="btn-checkout"
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </button>
              <button
                className="btn-continue-shopping"
                onClick={() => navigate('/products')}
              >
                Continue Shopping
              </button>
            </div>
          </div>

          {/* Info Card */}
          <div className="info-card">
            <div className="info-item">
              <span className="info-icon">🚚</span>
              <span className="info-text">Free delivery on orders above ₹500</span>
            </div>
            <div className="info-item">
              <span className="info-icon">🔄</span>
              <span className="info-text">Easy returns & exchanges</span>
            </div>
            <div className="info-item">
              <span className="info-icon">🛡️</span>
              <span className="info-text">100% fresh guarantee</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
