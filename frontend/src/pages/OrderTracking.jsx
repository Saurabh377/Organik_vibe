/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AiOutlineWarning, AiOutlineArrowRight, AiOutlineClose } from 'react-icons/ai';
import { MdLocalShipping } from 'react-icons/md';
import '../styles/OrderTracking.css';

function OrderTracking() {
  const { user, token, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [trackingData, setTrackingData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (isAuthenticated && token && user) {
      fetchOrders();
    }
  }, [isAuthenticated, token, user]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
        // Fetch tracking for each order
        data.orders?.forEach(order => fetchOrderTracking(order._id));
      } else {
        setError('Failed to load orders');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderTracking = async (orderId) => {
    try {
      const response = await fetch(`${API_URL}/tracking/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTrackingData(prev => ({
          ...prev,
          [orderId]: data.data
        }));
      }
    } catch (err) {
      console.error('Error fetching tracking:', err);
    }
  };



  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="order-tracking-loading">
        <div className="loading-spinner"></div>
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="order-tracking-page">
      <div className="order-tracking-bg-top" />
      <div className="order-tracking-bg-bottom" />

      {/* Header Section */}
      <div className="order-tracking-header">
        <div className="header-content">
          <h1 className="order-tracking-title">📦 Order Tracking</h1>
          <p className="order-tracking-subtitle">Monitor your orders and their delivery status</p>
        </div>
      </div>

      {error && (
        <div className="order-tracking-error">
          <AiOutlineClose size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Content Section */}
      <div className="order-tracking-content">
        {/* Empty State */}
        {orders.length === 0 ? (
          <div className="empty-orders">
            <div className="empty-icon">📋</div>
            <h2 className="empty-title">No Orders Yet</h2>
            <p className="empty-desc">You haven't placed any orders yet. Start shopping to see your orders here.</p>
            <a href="/products" className="btn-browse-products">
              Browse Products
            </a>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order, index) => {
              const tracking = trackingData[order._id];

              return (
                <div key={order._id} className="order-card" style={{ animationDelay: `${index * 0.1}s` }}>
                  {/* Order Header */}
                  <div className="order-header-section">
                    <div className="order-id-info">
                      <h3>Order #{order._id?.substring(0, 8).toUpperCase() || 'N/A'}</h3>
                      <p>Placed on {formatDate(order.createdAt)}</p>
                    </div>
                    <span className={`order-status-badge order-status-${order.status}`}>
                      {order.status?.charAt(0).toUpperCase() + order.status?.slice(1) || 'Pending'}
                    </span>
                  </div>

                  {/* Tracking Section */}
                  {tracking ? (
                    <div className="tracking-section">
                      <div className="tracking-header">
                        <div className="tracking-title-group">
                          <MdLocalShipping size={20} className="tracking-icon" />
                          <h4>Shipment Tracking</h4>
                        </div>
                        <span className={`tracking-status tracking-status-${tracking.status})`}>
                          {tracking.status?.replace('_', ' ').charAt(0).toUpperCase() + tracking.status?.replace('_', ' ').slice(1)}
                        </span>
                      </div>
                      <p className="tracking-awb">AWB: {tracking.awbCode}</p>

                      <div className="tracking-details">
                        <div className="detail-box">
                          <span className="detail-label">Current Location</span>
                          <p className="detail-value">{tracking.currentLocation || 'In Transit'}</p>
                        </div>
                        {tracking.estimatedDelivery && (
                          <div className="detail-box">
                            <span className="detail-label">Estimated Delivery</span>
                            <p className="detail-value">{formatDate(tracking.estimatedDelivery)}</p>
                          </div>
                        )}
                      </div>

                      {tracking.recentEvents && tracking.recentEvents.length > 0 && (
                        <div className="recent-events">
                          <p className="events-label">Recent Events:</p>
                          <div className="events-list">
                            {tracking.recentEvents.slice(0, 3).map((event, idx) => (
                              <div key={idx} className="event-item">
                                <AiOutlineArrowRight size={14} className="event-icon" />
                                <div className="event-content">
                                  <p className="event-message">{event.message || event.status}</p>
                                  <p className="event-time">{formatDate(event.timestamp)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <a
                        href={`/track/${tracking.awbCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="view-full-tracking"
                      >
                        View Full Tracking →
                      </a>
                    </div>
                  ) : (
                    <div className="tracking-pending">
                      <AiOutlineWarning size={16} />
                      <p>Your shipment is being prepared. Tracking information will appear once your order ships.</p>
                    </div>
                  )}

                  {/* Order Items */}
                  <div className="order-items-section">
                    <h4>Items</h4>
                    <div className="items-list">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="item-row">
                          <span className="item-name">
                            {item.productName} x {item.quantity}
                          </span>
                          <span className="item-price">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping Address */}
                  {order.shippingAddress && (
                    <div className="shipping-address-section">
                      <h4>Shipping Address</h4>
                      <div className="address-content">
                        <p>{order.shippingAddress.fullName}</p>
                        <p>{order.shippingAddress.street}</p>
                        <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                      </div>
                    </div>
                  )}

                  {/* Order Total */}
                  <div className="order-total-section">
                    <span className="total-label">Total Amount</span>
                    <div className="total-amount">
                      ₹{(order.total || 0).toLocaleString('en-IN')}
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="order-timeline">
                    <h4>Delivery Timeline</h4>
                    <div className="timeline-steps">
                      {/* Step 1: Order Placed */}
                      <div className="timeline-step completed">
                        <div className="timeline-dot" />
                        <div className="timeline-line" />
                        <div className="timeline-content">
                          <p className="step-title">Order Placed</p>
                          <p className="step-date">{formatDate(order.createdAt)}</p>
                        </div>
                      </div>

                      {/* Step 2: Processing */}
                      <div className={`timeline-step ${order.status !== 'pending' ? 'completed' : ''}`}>
                        <div className="timeline-dot" />
                        <div className="timeline-line" />
                        <div className="timeline-content">
                          <p className="step-title">Processing</p>
                          <p className="step-date">Expected within 24 hours</p>
                        </div>
                      </div>

                      {/* Step 3: Shipped */}
                      <div className={`timeline-step ${order.status === 'shipped' || order.status === 'completed' ? 'completed' : ''}`}>
                        <div className="timeline-dot" />
                        <div className="timeline-line" />
                        <div className="timeline-content">
                          <p className="step-title">Shipped</p>
                          <p className="step-date">Track with courier</p>
                        </div>
                      </div>

                      {/* Step 4: Delivered */}
                      <div className={`timeline-step ${order.status === 'completed' ? 'completed' : ''}`}>
                        <div className="timeline-dot" />
                        <div className="timeline-content">
                          <p className="step-title">Delivered</p>
                          <p className="step-date">
                            {order.status === 'completed' ? `Delivered on ${formatDate(order.deliveredAt || order.updatedAt)}` : 'In progress'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderTracking;