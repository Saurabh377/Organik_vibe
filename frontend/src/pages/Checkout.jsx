import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AiOutlineShoppingCart, AiOutlineCheck, AiOutlineLock, AiOutlineUser, AiOutlineHome } from 'react-icons/ai';
import { useAuth } from '../context/AuthContext';
import '../styles/Checkout.css';

function Checkout({ cart = [] }) {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [localCart, setLocalCart] = useState(cart);

  useEffect(() => {
    // if parent didn't pass a cart or it's empty, fetch from backend
    const fetchCart = async () => {
      if ((!localCart || localCart.length === 0) && token) {
        try {
          const res = await fetch(`${API_URL}/cart`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setLocalCart(data.cart.items || []);
          }
        } catch (e) {
          console.error('Unable to load cart for checkout', e);
        }
      }
    };
    fetchCart();
  }, [token]);

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    paymentMethod: 'razorpay'
  });

  const [errors, setErrors] = useState({});

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!/^[0-9]{10}$/.test(formData.phone.replace(/\D/g, ''))) newErrors.phone = 'Phone must be 10 digits';
    if (!formData.street.trim()) newErrors.street = 'Street address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.state.trim()) newErrors.state = 'State is required';
    if (!formData.zipCode.trim()) newErrors.zipCode = 'ZIP code is required';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (formData.paymentMethod === 'razorpay') {
      await initiateRazorpayPayment();
    }
  };

  const initiateRazorpayPayment = async () => {
    setLoading(true);

    try {
      // Create order on backend
      const orderResponse = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart.map(item => ({
            productId: item._id,
            quantity: item.quantity,
            price: item.price
          })),
          shippingAddress: {
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            street: formData.street,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
            country: formData.country
          },
          paymentMethod: 'razorpay'
        })
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json();
        throw new Error(errorData.message || 'Failed to create order');
      }

      const orderData = await orderResponse.json();
      setOrderId(orderData.orderId);

      // Open Razorpay payment modal
      if (!window.Razorpay) {
        throw new Error('Razorpay script not loaded');
      }

      const razorpayOptions = {
        key: orderData.keyId,
        amount: orderData.amountInPaise,
        currency: 'INR',
        name: 'OrganiK Vibes',
        description: 'Order Payment',
        order_id: orderData.razorpayOrderId,
        // prefill: {
        //   name: orderData.user.name,
        //   email: orderData.user.email,
        //   contact: orderData.user.contact
        // },
        handler: (response) => verifyPayment(response, orderData.orderId),
        modal: {
          ondismiss: () => {
            setPaymentProcessing(false);
            setLoading(false);
          }
        },
        theme: {
          color: '#10b981'
        }
      };

      setPaymentProcessing(true);
      const rzp = new window.Razorpay(razorpayOptions);
      rzp.open();
    } catch (error) {
      console.error('Payment initiation error:', error);
      setErrors({ submit: error.message || 'Failed to initiate payment' });
      setLoading(false);
    }
  };

  const verifyPayment = async (response, backendOrderId) => {
    try {
      const verifyResponse = await fetch(`${API_URL}/orders/verify-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
          orderId: backendOrderId
        })
      });

      const verifyData = await verifyResponse.json();

      if (verifyData.success) {
        setOrderPlaced(true);
        setPaymentProcessing(false);
        setLoading(false);
      } else {
        throw new Error(verifyData.message || 'Payment verification failed');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      setErrors({ submit: error.message || 'Payment verification failed' });
      setPaymentProcessing(false);
      setLoading(false);
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 500 ? 0 : 50;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="checkout-empty">
        <div className="flex flex-col items-center justify-center text-center py-20">
          <div className="text-7xl mb-8 animate-bounce">🛒</div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent mb-4">
            Your Cart is Empty
          </h1>
          <p className="text-neutral-600 mb-12 max-w-md text-lg">
            You need to add items to your cart before checking out.
          </p>
          <button
            onClick={() => navigate('/products')}
            className="px-8 py-4 bg-gradient-to-r from-primary-600 to-success-600 text-white rounded-2xl font-bold 
                       hover:shadow-lg hover:scale-105 transition-all duration-300 active:scale-95 flex items-center gap-2"
          >
            <AiOutlineShoppingCart size={24} />
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="checkout-success">
        <div className="success-container">
          <div className="success-content">
            <div className="success-icon-wrapper">
              <AiOutlineCheck size={64} />
            </div>
            <h1 className="success-title">Payment Successful!</h1>
            <p className="success-message">
              Thank you for your order. You'll receive an email confirmation shortly.
            </p>
            <div className="success-details">
              <div className="detail-item">
                <span className="detail-label">Order Total:</span>
                <span className="detail-value">₹{(cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + (cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) > 500 ? 0 : 50))}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Order ID:</span>
                <span className="detail-value">{orderId}</span>
              </div>
            </div>
            <div className="success-actions">
              <button
                onClick={() => navigate('/orders')}
                className="btn-primary-gradient"
              >
                Track Order
              </button>
              <button
                onClick={() => navigate('/products')}
                className="btn-secondary-outline"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      {/* Page Header */}
      <div className="checkout-header">
        <h1 className="checkout-title">Complete Your Order</h1>
        <p className="checkout-subtitle">Secure checkout with Razorpay</p>
      </div>

      {/* Step Indicator */}
      <div className="step-indicator">
        <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
          <div className="step-icon"><AiOutlineUser size={20} /></div>
          <span className="step-label">Information</span>
        </div>
        <div className="step-line $currentstep >= 2 ? 'active' : '' }" />
        <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
          <div className="step-icon"><AiOutlineHome size={20} /></div>
          <span className="step-label">Address</span>
        </div>
        <div className="step-line" />
        <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
          <div className="step-icon"><AiOutlineLock size={20} /></div>
          <span className="step-label">Payment</span>
        </div>
      </div>

      <div className="checkout-layout">
        {/* Checkout Form */}
        <div className="checkout-form-section">
          <form onSubmit={handleSubmit} className="checkout-form">
            {errors.submit && (
              <div className="error-alert">
                <span className="error-icon">⚠️</span>
                <span>{errors.submit}</span>
              </div>
            )}

            {/* Personal Information Section */}
            <div className="form-section">
              <div className="section-header">
                <AiOutlineUser size={24} />
                <h2>Personal Information</h2>
              </div>

              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={`form-input ${errors.fullName ? 'error' : ''}`}
                  placeholder="John Doe"
                />
                {errors.fullName && <p className="error-text">{errors.fullName}</p>}
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`form-input ${errors.email ? 'error' : ''}`}
                    placeholder="john@example.com"
                  />
                  {errors.email && <p className="error-text">{errors.email}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`form-input ${errors.phone ? 'error' : ''}`}
                    placeholder="9876543210"
                  />
                  {errors.phone && <p className="error-text">{errors.phone}</p>}
                </div>
              </div>
            </div>

            {/* Shipping Address Section */}
            <div className="form-section">
              <div className="section-header">
                <AiOutlineHome size={24} />
                <h2>Shipping Address</h2>
              </div>

              <div className="form-group">
                <label className="form-label">Street Address *</label>
                <input
                  type="text"
                  name="street"
                  value={formData.street}
                  onChange={handleChange}
                  className={`form-input ${errors.street ? 'error' : ''}`}
                  placeholder="123 Main Street"
                />
                {errors.street && <p className="error-text">{errors.street}</p>}
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className={`form-input ${errors.city ? 'error' : ''}`}
                    placeholder="New Delhi"
                  />
                  {errors.city && <p className="error-text">{errors.city}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">State *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className={`form-input ${errors.state ? 'error' : ''}`}
                    placeholder="Delhi"
                  />
                  {errors.state && <p className="error-text">{errors.state}</p>}
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">ZIP Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    className={`form-input ${errors.zipCode ? 'error' : ''}`}
                    placeholder="110001"
                  />
                  {errors.zipCode && <p className="error-text">{errors.zipCode}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    value="India"
                    readOnly
                    className="form-input readonly"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Section */}
            <div className="form-section">
              <div className="section-header">
                <AiOutlineLock size={24} />
                <h2>Payment Method</h2>
              </div>

              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="razorpay"
                  checked={formData.paymentMethod === 'razorpay'}
                  onChange={handleChange}
                  className="payment-radio"
                />
                <div className="payment-detail">
                  <p className="payment-title">Razorpay (UPI, Cards, Net Banking)</p>
                  <p className="payment-desc">Secure payment gateway</p>
                </div>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || paymentProcessing}
              className={`checkout-submit-btn ${loading || paymentProcessing ? 'disabled' : ''}`}
            >
              {paymentProcessing ? (
                <>
                  <span className="spinner-small"></span>
                  Processing Payment...
                </>
              ) : loading ? (
                <>
                  <span className="spinner-small"></span>
                  Preparing Payment...
                </>
              ) : (
                <>
                  <AiOutlineLock size={20} />
                  Proceed to Payment
                </>
              )}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="order-summary-section">
          <div className="order-summary-card">
            <h2 className="summary-title">Order Summary</h2>

            {/* Cart Items */}
            <div className="summary-items">
              {cart.map((item, idx) => (
                <div key={item._id} className="summary-item" style={{ animation: `slideUp 0.4s ease-out ${idx * 50}ms backwards` }}>
                  <div className="item-info">
                    <p className="item-name">{item.name}</p>
                    <p className="item-qty">Qty: {item.quantity}</p>
                  </div>
                  <p className="item-price">₹{(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            {/* Pricing */}
            <div className="summary-pricing">
              <div className="price-row">
                <span>Subtotal</span>
                <span>₹{cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}</span>
              </div>
              <div className="price-row">
                <span>Shipping</span>
                <span className={cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) > 500 ? 'free-badge' : ''}>
                  {cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) > 500 ? 'Free' : '₹50'}
                </span>
              </div>
              {cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) < 500 && (
                <div className="free-shipping-hint">
                  🎁 Add ₹{(500 - cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)).toFixed(2)} more for free shipping
                </div>
              )}
            </div>

            <div className="summary-divider"></div>

            {/* Total */}
            <div className="summary-total">
              <span>Total Amount</span>
              <span className="total-amount">₹{(cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + (cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) > 500 ? 0 : 50)).toFixed(2)}</span>
            </div>

            {/* Trust Badges */}
            <div className="trust-badges">
              <div className="badge-item">
                <span className="badge-icon">🔒</span>
                <span>Secure checkout</span>
              </div>
              <div className="badge-item">
                <span className="badge-icon">✓</span>
                <span>Money-back guarantee</span>
              </div>
              <div className="badge-item">
                <span className="badge-icon">🚚</span>
                <span>Fast delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;