import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/ReviewManagement.css';

function ReviewManagement() {
  const { token, user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [status, setStatus] = useState('all');
  const [formData, setFormData] = useState({
    productId: '',
    orderId: '',
    rating: 5,
    title: '',
    comment: ''
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (user?.role === 'admin') {
      setIsAdmin(true);
      fetchAdminReviews();
    } else {
      fetchUserReviews();
    }
  }, []);

  const fetchUserReviews = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/reviews/user/my-reviews`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setReviews(data.reviews);
      else setError(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminReviews = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/reviews/admin/pending`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setReviews(data.reviews);
      else setError(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (data.success) {
        alert('Review submitted! It will appear after admin approval.');
        setShowForm(false);
        setFormData({ productId: '', orderId: '', rating: 5, title: '', comment: '' });
        fetchUserReviews();
      } else {
        alert(data.message || 'Failed to submit review');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleApproveReview = async (reviewId) => {
    try {
      const res = await fetch(`${API_URL}/reviews/admin/${reviewId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'approved' })
      });

      const data = await res.json();
      if (data.success) {
        fetchAdminReviews();
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleRejectReview = async (reviewId) => {
    try {
      const res = await fetch(`${API_URL}/reviews/admin/${reviewId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'rejected' })
      });

      const data = await res.json();
      if (data.success) {
        fetchAdminReviews();
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  return (
    <div className="review-management-page">
      <div className="reviews-container">
        <div className="page-header">
          <h2>{isAdmin ? 'Moderate Reviews' : 'My Reviews'}</h2>
          {!isAdmin && (
            <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Write A Review'}
            </button>
          )}
        </div>

        {error && <p className="error-message">{error}</p>}

        {showForm && !isAdmin && (
          <div className="form-container">
            <form onSubmit={handleSubmitReview}>
              <div className="form-group">
                <label>Product ID *</label>
                <input
                  type="text"
                  name="productId"
                  value={formData.productId}
                  onChange={handleInputChange}
                  placeholder="Enter product ID"
                  required
                />
              </div>

              <div className="form-group">
                <label>Order ID *</label>
                <input
                  type="text"
                  name="orderId"
                  value={formData.orderId}
                  onChange={handleInputChange}
                  placeholder="Enter order ID"
                  required
                />
              </div>

              <div className="form-group">
                <label>Rating *</label>
                <select name="rating" value={formData.rating} onChange={handleInputChange}>
                  <option value="5">5 Stars - Excellent</option>
                  <option value="4">4 Stars - Good</option>
                  <option value="3">3 Stars - Average</option>
                  <option value="2">2 Stars - Poor</option>
                  <option value="1">1 Star - Very Poor</option>
                </select>
              </div>

              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="E.g., Great quality product"
                  required
                />
              </div>

              <div className="form-group">
                <label>Comment</label>
                <textarea
                  name="comment"
                  value={formData.comment}
                  onChange={handleInputChange}
                  placeholder="Share your experience with this product..."
                  rows="4"
                />
              </div>

              <button type="submit" className="btn-success">Submit Review</button>
            </form>
          </div>
        )}

        {loading && <p>Loading reviews...</p>}

        {!loading && reviews.length === 0 && (
          <p className="no-reviews">{isAdmin ? 'No pending reviews' : 'You haven\'t written any reviews yet'}</p>
        )}

        {!loading && reviews.length > 0 && (
          <div className="reviews-list">
            {reviews.map(review => (
              <div key={review._id} className="review-card">
                <div className="review-header">
                  <div className="rating-display">
                    <span className="rating-stars">{'⭐'.repeat(review.rating)}</span>
                    <span className="rating-text">{review.rating}/5</span>
                  </div>
                  <h4>{review.title}</h4>
                </div>

                {review.comment && <p className="review-comment">{review.comment}</p>}

                <div className="review-meta">
                  {review.user?.name && <span className="reviewer">By: {review.user.name}</span>}
                  {review.product?.name && <span className="product">Product: {review.product.name}</span>}
                  <span className="date">{new Date(review.createdAt).toLocaleDateString()}</span>
                  {isAdmin && <span className={`status ${review.status}`}>{review.status}</span>}
                </div>

                {isAdmin && review.status === 'pending' && (
                  <div className="admin-actions">
                    <button className="btn-approve" onClick={() => handleApproveReview(review._id)}>
                      ✓ Approve
                    </button>
                    <button className="btn-reject" onClick={() => handleRejectReview(review._id)}>
                      ✗ Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ReviewManagement;
