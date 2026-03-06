import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/AdminCoupons.css';

function AdminCoupons() {
  const { token, user } = useAuth();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'flat',
    discountValue: 0,
    minOrderAmount: 0,
    maxDiscountAmount: null,
    applicableOn: 'all_products',
    validFrom: '',
    validUntil: '',
    usageLimit: null,
    perUserLimit: 1,
    isActive: true
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/coupons`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setCoupons(data.coupons);
      else setError(data.message || 'Unable to load coupons');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `${API_URL}/coupons/${editingId}` : `${API_URL}/coupons`;

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (data.success) {
        await fetchCoupons();
        setShowForm(false);
        setEditingId(null);
        setFormData({
          code: '',
          description: '',
          discountType: 'flat',
          discountValue: 0,
          minOrderAmount: 0,
          maxDiscountAmount: null,
          applicableOn: 'all_products',
          validFrom: '',
          validUntil: '',
          usageLimit: null,
          perUserLimit: 1,
          isActive: true
        });
      } else {
        alert(data.message || 'Failed to save coupon');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleEdit = (coupon) => {
    setFormData({
      code: coupon.code,
      description: coupon.description || '',
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount || 0,
      maxDiscountAmount: coupon.maxDiscountAmount || null,
      applicableOn: coupon.applicableOn,
      validFrom: coupon.validFrom ? coupon.validFrom.split('T')[0] : '',
      validUntil: coupon.validUntil ? coupon.validUntil.split('T')[0] : '',
      usageLimit: coupon.usageLimit || null,
      perUserLimit: coupon.perUserLimit || 1,
      isActive: coupon.isActive
    });
    setEditingId(coupon._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      const res = await fetch(`${API_URL}/coupons/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        await fetchCoupons();
      } else {
        alert(data.message || 'Failed to delete');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  if (user?.role !== 'admin') {
    return <div className="error-message">Admin access required</div>;
  }

  return (
    <div className="admin-coupons-page">
      <div className="page-header">
        <h2>Coupon Management</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Coupon'}
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Coupon Code *</label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  placeholder="E.g., SAVE10"
                  disabled={editingId ? true : false}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="E.g., 10% off on all products"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Discount Type *</label>
                <select name="discountType" value={formData.discountType} onChange={handleInputChange}>
                  <option value="flat">Flat Amount (₹)</option>
                  <option value="percentage">Percentage (%)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Discount Value *</label>
                <input
                  type="number"
                  name="discountValue"
                  value={formData.discountValue}
                  onChange={handleInputChange}
                  placeholder="0"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Min Order Amount</label>
                <input
                  type="number"
                  name="minOrderAmount"
                  value={formData.minOrderAmount}
                  onChange={handleInputChange}
                  placeholder="0"
                />
              </div>
              <div className="form-group">
                <label>Max Discount Amount</label>
                <input
                  type="number"
                  name="maxDiscountAmount"
                  value={formData.maxDiscountAmount || ''}
                  onChange={handleInputChange}
                  placeholder="Leave blank for unlimited"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Valid From *</label>
                <input
                  type="date"
                  name="validFrom"
                  value={formData.validFrom}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Valid Until *</label>
                <input
                  type="date"
                  name="validUntil"
                  value={formData.validUntil}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Usage Limit</label>
                <input
                  type="number"
                  name="usageLimit"
                  value={formData.usageLimit || ''}
                  onChange={handleInputChange}
                  placeholder="Leave blank for unlimited"
                />
              </div>
              <div className="form-group">
                <label>Per User Limit</label>
                <input
                  type="number"
                  name="perUserLimit"
                  value={formData.perUserLimit}
                  onChange={handleInputChange}
                  min="1"
                />
              </div>
            </div>

            <div className="form-group checkbox">
              <label>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                />
                Active
              </label>
            </div>

            <button type="submit" className="btn-success">
              {editingId ? 'Update Coupon' : 'Create Coupon'}
            </button>
          </form>
        </div>
      )}

      {loading && <p>Loading coupons...</p>}

      {!loading && coupons.length === 0 && <p>No coupons found</p>}

      {!loading && coupons.length > 0 && (
        <div className="coupons-grid">
          {coupons.map(coupon => (
            <div key={coupon._id} className="coupon-card">
              <div className="coupon-header">
                <h3>{coupon.code}</h3>
                <span className={`status ${coupon.isActive ? 'active' : 'inactive'}`}>
                  {coupon.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="description">{coupon.description || 'No description'}</p>
              <div className="discount-info">
                <strong>
                  {coupon.discountType === 'percentage' ? coupon.discountValue + '%' : '₹' + coupon.discountValue}
                  {coupon.discountType === 'percentage' && coupon.maxDiscountAmount && ` (Max ₹${coupon.maxDiscountAmount})`}
                </strong>
              </div>
              <div className="coupon-details">
                <p>Min Order: ₹{coupon.minOrderAmount || 0}</p>
                <p>Valid: {new Date(coupon.validFrom).toLocaleDateString()} to {new Date(coupon.validUntil).toLocaleDateString()}</p>
                <p>Used: {coupon.usageCount || 0} / {coupon.usageLimit || '∞'}</p>
              </div>
              <div className="coupon-actions">
                <button className="btn-edit" onClick={() => handleEdit(coupon)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(coupon._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminCoupons;
