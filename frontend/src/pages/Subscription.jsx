import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { AiOutlineCheckCircle, AiOutlinePause, AiOutlineStop, AiOutlinePlayCircle, AiOutlineClose } from 'react-icons/ai';
import '../styles/Subscription.css';

function Subscription() {
  const { token, user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activeTab, setActiveTab] = useState('plans');

  // Fetch subscription plans
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await fetch('/api/subscriptions/plans');
        if (response.ok) {
          const data = await response.json();
          setPlans(data);
        }
      } catch (err) {
        console.error('Error fetching plans:', err);
        setError('Failed to load subscription plans');
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const fetchUserSubscriptions = useCallback(async () => {
    if (!user?._id) return;
    
    try {
      const response = await fetch(`/api/subscriptions/user/${user._id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(data.subscriptions || []);
      } else if (response.status !== 401) {
        console.error('Error fetching subscriptions:', response.statusText);
      }
    } catch (err) {
      console.error('Error fetching subscriptions:', err);
    }
  }, [token, user?._id]);

  // Fetch user's subscriptions
  useEffect(() => {
    if (token && activeTab === 'my-subscriptions') {
      fetchUserSubscriptions();
    }
  }, [token, activeTab, fetchUserSubscriptions]);

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setActiveTab('checkout');
  };

  const handleCreateSubscription = async (e) => {
    e.preventDefault();
    if (!selectedPlan || !token) {
      setError('Please select a plan and ensure you are logged in');
      return;
    }

    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          plan: selectedPlan.id,
          autoRenewal: true
        })
      });

      if (response.ok) {
        alert('Subscription created successfully! Proceed to payment.');
        setSelectedPlan(null);
        setActiveTab('my-subscriptions');
        fetchUserSubscriptions();
      } else {
        const error = await response.json();
        setError(error.message || 'Failed to create subscription');
      }
    } catch (err) {
      console.error('Error creating subscription:', err);
      setError('Failed to create subscription');
    }
  };

  const handlePauseSubscription = async (subscriptionId) => {
    try {
      const response = await fetch(`/api/subscriptions/${subscriptionId}/pause`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Subscription paused successfully');
        fetchUserSubscriptions();
      } else {
        setError('Failed to pause subscription');
      }
    } catch (err) {
      console.error('Error pausing subscription:', err);
      setError('Failed to pause subscription');
    }
  };

  const handleResumeSubscription = async (subscriptionId) => {
    try {
      const response = await fetch(`/api/subscriptions/${subscriptionId}/resume`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Subscription resumed successfully');
        fetchUserSubscriptions();
      } else {
        setError('Failed to resume subscription');
      }
    } catch (err) {
      console.error('Error resuming subscription:', err);
      setError('Failed to resume subscription');
    }
  };

  const handleCancelSubscription = async (subscriptionId) => {
    if (!window.confirm('Are you sure you want to cancel this subscription?')) {
      return;
    }

    try {
      const response = await fetch(`/api/subscriptions/${subscriptionId}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          reason: 'User requested cancellation'
        })
      });

      if (response.ok) {
        alert('Subscription cancelled successfully');
        fetchUserSubscriptions();
      } else {
        setError('Failed to cancel subscription');
      }
    } catch (err) {
      console.error('Error cancelling subscription:', err);
      setError('Failed to cancel subscription');
    }
  };

  return (
    <div className="subscription-page">
      <div className="subscription-page-bg-top" />
      <div className="subscription-page-bg-bottom" />

      {/* Header Section */}
      <div className="subscription-header">
        <div className="header-content">
          <h1 className="subscription-title">Premium Organic Plans</h1>
          <p className="subscription-subtitle">Choose the perfect subscription plan for your organic lifestyle</p>
        </div>
      </div>

      {error && (
        <div className="sub-error-alert">
          <AiOutlineClose size={18} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="close-error-btn">✕</button>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="subscription-tabs">
        <button className={`sub-tab-btn ${activeTab === 'plans' ? 'active' : ''}`} onClick={() => setActiveTab('plans')}>
          📋 Browse Plans
        </button>
        <button className={`sub-tab-btn ${activeTab === 'my-subscriptions' ? 'active' : ''}`} onClick={() => setActiveTab('my-subscriptions')}>
          ✓ My Subscriptions
        </button>
      </div>

      {/* Content Section */}
      <div className="subscription-content">
        {/* Plans Tab */}
        {activeTab === 'plans' && !loading && (
          <div className="plans-container">
            <div className="plans-grid">
              {plans.length > 0 ? plans.map((plan, idx) => (
                <div key={plan.id} className="subscription-card" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="card-header-section">
                    <h3 className="plan-name">{plan.name}</h3>
                    {plan.savings && <span className="savings-badge">Save {plan.savings}</span>}
                  </div>

                  <div className="price-section">
                    <div className="price-amount">₹{plan.price}</div>
                    <div className="price-period">for {plan.duration} {plan.durationUnit}</div>
                  </div>

                  <p className="plan-description">{plan.description}</p>

                  <ul className="features-list">
                    <li className="feature-item">
                      <AiOutlineCheckCircle size={18} className="feature-icon" />
                      <span>Fresh organic products</span>
                    </li>
                    <li className="feature-item">
                      <AiOutlineCheckCircle size={18} className="feature-icon" />
                      <span>Free delivery</span>
                    </li>
                    <li className="feature-item">
                      <AiOutlineCheckCircle size={18} className="feature-icon" />
                      <span>Flexible schedule</span>
                    </li>
                    <li className="feature-item">
                      <AiOutlineCheckCircle size={18} className="feature-icon" />
                      <span>Cancel anytime</span>
                    </li>
                  </ul>

                  <button onClick={() => handleSelectPlan(plan)} className="choose-plan-btn">
                    Choose Plan
                  </button>
                </div>
              )) : (
                <div className="empty-state">
                  <p>📦</p>
                  <p>No plans available</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Checkout Tab */}
        {activeTab === 'checkout' && selectedPlan && (
          <div className="checkout-container">
            <div className="checkout-card">
              <h2>Confirm Your Subscription</h2>

              <div className="plan-summary">
                <div className="summary-row">
                  <span>Selected Plan:</span>
                  <strong className="summary-value">{selectedPlan.name}</strong>
                </div>
                <div className="summary-row">
                  <span>Duration:</span>
                  <strong className="summary-value">{selectedPlan.duration} {selectedPlan.durationUnit}</strong>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-row total">
                  <span>Total Price:</span>
                  <strong className="summary-value">₹{selectedPlan.price}</strong>
                </div>
              </div>

              <form onSubmit={handleCreateSubscription} className="checkout-form">
                <button type="submit" className="btn-proceed">
                  Proceed to Payment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan(null);
                    setActiveTab('plans');
                  }}
                  className="btn-back"
                >
                  Back to Plans
                </button>
              </form>
            </div>
          </div>
        )}

        {/* My Subscriptions Tab */}
        {activeTab === 'my-subscriptions' && (
          <div className="my-subscriptions-container">
            {subscriptions.length === 0 ? (
              <div className="empty-subscriptions">
                <p className="empty-emoji">📭</p>
                <p className="empty-title">No Active Subscriptions</p>
                <p className="empty-desc">Start your organic journey with a subscription plan</p>
                <button onClick={() => setActiveTab('plans')} className="btn-browse-plans">
                  Browse Plans
                </button>
              </div>
            ) : (
              <div className="subscriptions-grid">
                {subscriptions.map((subscription, idx) => (
                  <div key={subscription._id} className="active-subscription-card" style={{ animationDelay: `${idx * 0.1}s` }}>
                    <div className="sub-card-header">
                      <div>
                        <h3 className="sub-plan-name">{subscription.planName}</h3>
                        <p className="sub-price">₹{subscription.price}</p>
                      </div>
                      <span className={`status-badge status-${subscription.status}`}>
                        {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                      </span>
                    </div>

                    <div className="sub-details">
                      <p className="detail-row">Next Billing: <strong>{new Date(subscription.nextBillingDate).toLocaleDateString()}</strong></p>
                      {subscription.pauseUntil && (
                        <p className="detail-row">Paused Until: <strong>{new Date(subscription.pauseUntil).toLocaleDateString()}</strong></p>
                      )}
                    </div>

                    <div className="sub-actions">
                      {subscription.status === 'active' && (
                        <>
                          <button onClick={() => handlePauseSubscription(subscription._id)} className="action-btn pause-btn">
                            <AiOutlinePause size={16} />
                            Pause
                          </button>
                          <button onClick={() => handleCancelSubscription(subscription._id)} className="action-btn cancel-btn">
                            <AiOutlineStop size={16} />
                            Cancel
                          </button>
                        </>
                      )}

                      {subscription.status === 'paused' && (
                        <>
                          <button onClick={() => handleResumeSubscription(subscription._id)} className="action-btn resume-btn">
                            <AiOutlinePlayCircle size={16} />
                            Resume
                          </button>
                          <button onClick={() => handleCancelSubscription(subscription._id)} className="action-btn cancel-btn">
                            <AiOutlineStop size={16} />
                            Cancel
                          </button>
                        </>
                      )}

                      {subscription.status === 'cancelled' && (
                        <p className="cancelled-msg">Cancelled on {new Date(subscription.cancelledAt).toLocaleDateString()}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Subscription;
