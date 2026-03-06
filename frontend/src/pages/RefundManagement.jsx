import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/RefundManagement.css';

function RefundManagement() {
  const { token, user } = useAuth();
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [formData, setFormData] = useState({
    orderId: '',
    reason: 'damaged',
    amount: ''
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const refundReasons = [
    { value: 'damaged', label: 'Product Damaged' },
    { value: 'invalid', label: 'Product Invalid/Defective' },
    { value: 'wrong', label: 'Wrong Product Received' },
    { value: 'customer', label: 'Customer Request' },
    { value: 'other', label: 'Other Reason' }
  ];

  useEffect(() => {
    if (user?.role === 'admin') {
      setIsAdmin(true);
      fetchAdminRefunds();
    } else {
      fetchUserRefunds();
    }
  }, []);

  const fetchUserRefunds = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/refunds/user/my-refunds`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setRefunds(data.refunds);
      else setError(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminRefunds = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/refunds/admin/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setRefunds(data.refunds || []);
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

  const handleSubmitRefund = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/refunds`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (data.success) {
        alert('Refund request submitted successfully!');
        setShowForm(false);
        setFormData({ orderId: '', reason: 'damaged', amount: '' });
        fetchUserRefunds();
      } else {
        alert(data.message || 'Failed to submit refund request');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleApproveRefund = async (refundId) => {
    try {
      const res = await fetch(`${API_URL}/refunds/admin/${refundId}/approve`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (data.success) {
        fetchAdminRefunds();
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleRejectRefund = async (refundId) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      const res = await fetch(`${API_URL}/refunds/admin/${refundId}/reject`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reason })
      });

      const data = await res.json();
      if (data.success) {
        fetchAdminRefunds();
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      requested: '#fff9c4',
      approved: '#c8e6c9',
      processing: '#bbdefb',
      completed: '#4CAF50',
      rejected: '#ffcccc'
    };
    return colors[status] || '#f0f0f0';
  };

  return (
    <div className="refund-management-page">
      <div className="refunds-container">
        <div className="page-header">
          <h2>{isAdmin ? 'Manage Refunds' : 'My Refunds'}</h2>
          {!isAdmin && (
            <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Request Refund'}
            </button>
          )}
        </div>

        {error && <p className="error-message">{error}</p>}

        {showForm && !isAdmin && (
          <div className="form-container">
            <form onSubmit={handleSubmitRefund}>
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
                <label>Reason *</label>
                <select name="reason" value={formData.reason} onChange={handleInputChange}>
                  {refundReasons.map(r => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Refund Amount (optional)</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="Leave blank for full refund"
                />
              </div>

              <button type="submit" className="btn-success">Request Refund</button>
            </form>
          </div>
        )}

        {loading && <p>Loading refunds...</p>}

        {!loading && refunds.length === 0 && (
          <p className="no-refunds">{isAdmin ? 'No refunds' : 'You haven\'t requested any refunds'}</p>
        )}

        {!loading && refunds.length > 0 && (
          <div className="refunds-grid">
            {refunds.map(refund => (
              <div key={refund._id} className="refund-card">
                <div className="refund-header">
                  <h4>Order: {refund.order?.orderId || refund.order?._id}</h4>
                  <span className="status-badge" style={{ backgroundColor: getStatusColor(refund.status) }}>
                    {refund.status.toUpperCase()}
                  </span>
                </div>

                <div className="refund-details">
                  <div className="detail-row">
                    <span className="label">Amount:</span>
                    <span className="value">₹{refund.amount}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Reason:</span>
                    <span className="value">{refund.reason}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Method:</span>
                    <span className="value">{refund.refundMethod}</span>
                  </div>
                  {refund.razorpayRefundId && (
                    <div className="detail-row">
                      <span className="label">Refund ID:</span>
                      <span className="value">{refund.razorpayRefundId}</span>
                    </div>
                  )}
                  <div className="detail-row">
                    <span className="label">Requested:</span>
                    <span className="value">{new Date(refund.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {isAdmin && (refund.status === 'requested' || refund.status === 'approved') && (
                  <div className="admin-actions">
                    <button className="btn-approve" onClick={() => handleApproveRefund(refund._id)}>
                      ✓ Approve
                    </button>
                    <button className="btn-reject" onClick={() => handleRejectRefund(refund._id)}>
                      ✗ Reject
                    </button>
                  </div>
                )}

                {isAdmin && refund.status === 'completed' && (
                  <div className="completed-badge">✓ Refund Completed</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default RefundManagement;
