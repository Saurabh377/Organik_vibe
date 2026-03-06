import React, { useState, useEffect } from 'react';
import { AiOutlineUser, AiOutlineLogout, AiOutlineEdit, AiOutlineCheck, AiOutlineClose, AiOutlineShoppingCart, AiOutlineHome, AiOutlinePhone, AiOutlineMail } from 'react-icons/ai';
import { useAuth } from '../context/AuthContext';
import '../styles/Profile.css';

function Profile() {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]); // optional future feature

  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    joinDate: ''
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  // sync with auth context
  useEffect(() => {
    if (user) {
      setUserProfile({
        name: user.fullName || user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setUserProfile({
      ...userProfile,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    setIsEditing(false);
    try {
      const response = await fetch(`${API_URL}/users/${user?._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userProfile)
      });
      if (response.ok) {
        const data = await response.json();
        setUserProfile(data.user);
      } else {
        console.error('Failed to save profile');
      }
    } catch (err) {
      console.error('Error saving profile', err);
    }
  };

  const validatePasswordForm = () => {
    const newErrors = {};
    if (!passwordData.currentPassword) newErrors.currentPassword = 'Current password is required';
    if (!passwordData.newPassword) newErrors.newPassword = 'New password is required';
    if (passwordData.newPassword.length < 8) newErrors.newPassword = 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(passwordData.newPassword)) newErrors.newPassword = 'Password must contain uppercase letter';
    if (!/[0-9]/.test(passwordData.newPassword)) newErrors.newPassword = 'Password must contain a number';
    if (!passwordData.confirmPassword) newErrors.confirmPassword = 'Please confirm password';
    if (passwordData.newPassword !== passwordData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    return newErrors;
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
    if (passwordErrors[e.target.name]) {
      setPasswordErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    const newErrors = validatePasswordForm();
    setPasswordErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setPasswordLoading(true);
      try {
        const response = await fetch(`${API_URL}/auth/change-password`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(passwordData)
        });
        const data = await response.json();
        if (data.success) {
          setPasswordSuccess('✓ Password changed successfully!');
          setPasswordData({
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          });
          setTimeout(() => {
            setShowChangePassword(false);
            setPasswordSuccess('');
          }, 2000);
        } else {
          setPasswordErrors({ submit: data.message });
        }
      } catch (err) {
        console.error('Password change error', err);
        setPasswordErrors({ submit: err.message });
      } finally {
        setPasswordLoading(false);
      }
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-page::before" />
      <div className="profile-page::after" />

      {/* Header Section */}
      <div className="profile-header">
        <div className="header-bg" />
        <div className="profile-header-content">
          <div className="profile-avatar">
            <AiOutlineUser size={60} />
          </div>
          <div className="header-info">
            <h1 className="profile-name">{userProfile.name}</h1>
            <p className="profile-email">{userProfile.email}</p>
            <p className="join-date">Member since {userProfile.joinDate}</p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="profile-tabs">
        <button className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
          <AiOutlineUser size={18} />
          <span>Profile</span>
        </button>
        <button className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
          <AiOutlineShoppingCart size={18} />
          <span>Orders</span>
        </button>
        <button className={`tab-btn ${activeTab === 'addresses' ? 'active' : ''}`} onClick={() => setActiveTab('addresses')}>
          <AiOutlineHome size={18} />
          <span>Addresses</span>
        </button>
        <button className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
          <AiOutlineUser size={18} />
          <span>Settings</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="profile-content">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="tab-panel">
            <div className="profile-card">
              <div className="card-header">
                <h2>Personal Information</h2>
                {!isEditing && <button className="edit-btn" onClick={() => setIsEditing(true)}><AiOutlineEdit size={18} />Edit</button>}
              </div>

              {isEditing ? (
                <form className="profile-form">
                  <div className="form-section">
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input
                        type="text"
                        name="name"
                        className="form-input"
                        value={userProfile.name}
                        onChange={handleChange}
                        placeholder="Enter full name"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        className="form-input"
                        value={userProfile.email}
                        onChange={handleChange}
                        placeholder="Enter email"
                      />
                    </div>
                  </div>

                  <div className="form-section">
                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        className="form-input"
                        value={userProfile.phone}
                        onChange={handleChange}
                        placeholder="Enter phone"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Address</label>
                      <textarea
                        name="address"
                        className="form-input"
                        rows="3"
                        value={userProfile.address}
                        onChange={handleChange}
                        placeholder="Enter address"
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn-save" onClick={handleSave}>
                      <AiOutlineCheck size={18} />
                      Save Changes
                    </button>
                    <button type="button" className="btn-cancel" onClick={() => setIsEditing(false)}>
                      <AiOutlineClose size={18} />
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-info-display">
                  <div className="info-item">
                    <div className="info-icon">
                      <AiOutlineUser size={20} />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Name</span>
                      <p className="info-value">{userProfile.name}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <AiOutlineMail size={20} />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Email</span>
                      <p className="info-value">{userProfile.email}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <AiOutlinePhone size={20} />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Phone</span>
                      <p className="info-value">{userProfile.phone}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <AiOutlineHome size={20} />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Address</span>
                      <p className="info-value">{userProfile.address}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="tab-panel">
            <div className="orders-container">
              <h2>My Orders</h2>
              {orders.length > 0 ? (
                <div className="orders-list">
                  {orders.map((order, idx) => (
                    <div key={idx} className="order-card" style={{ animationDelay: `${idx * 0.1}s` }}>
                      <div className="order-header">
                        <div className="order-id">
                          <h3>{order.id}</h3>
                          <p>{order.date}</p>
                        </div>
                        <div className={`order-status order-status-${order.status.toLowerCase()}`}>
                          {order.status}
                        </div>
                      </div>
                      <div className="order-body">
                        <div className="order-detail">
                          <span className="detail-label">Items</span>
                          <span className="detail-value">{order.items}</span>
                        </div>
                        <div className="order-detail">
                          <span className="detail-label">Total</span>
                          <span className="detail-value">{order.total}</span>
                        </div>
                      </div>
                      <button className="order-button">View Details →</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>📦</p>
                  <p className="empty-title">No Orders Yet</p>
                  <p className="empty-desc">Start shopping to see your orders here</p>
                  <button className="btn-primary">Browse Products</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Addresses Tab */}
        {activeTab === 'addresses' && (
          <div className="tab-panel">
            <div className="addresses-container">
              <div className="addresses-header">
                <h2>Saved Addresses</h2>
                <button className="btn-add-address">+ Add Address</button>
              </div>
              <div className="addresses-list">
                {addresses.map((addr, idx) => (
                  <div key={idx} className="address-card" style={{ animationDelay: `${idx * 0.1}s` }}>
                    <div className="address-header-section">
                      <div className="address-name">
                        <h3>{addr.name}</h3>
                        {addr.isDefault && <span className="default-badge">Default</span>}
                      </div>
                      <div className="address-actions">
                        <button className="icon-btn">Edit</button>
                        <button className="icon-btn">Delete</button>
                      </div>
                    </div>
                    <div className="address-content">
                      <p className="address-text">{addr.address}</p>
                      <p className="address-phone">
                        <AiOutlinePhone size={14} /> {addr.phone}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="tab-panel">
            <div className="settings-container">
              <h2>Account Settings</h2>
              <div className="settings-list">
                <div className="setting-item">
                  <div className="setting-info">
                    <h3>Email Notifications</h3>
                    <p>Receive notifications about orders and offers</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="setting-item">
                  <div className="setting-info">
                    <h3>Newsletter</h3>
                    <p>Subscribe to our weekly newsletter</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="setting-item">
                  <div className="setting-info">
                    <h3>Two-Factor Authentication</h3>
                    <p>Add extra security to your account</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="setting-item">
                  <div className="setting-info">
                    <h3>WhatsApp Updates</h3>
                    <p>Receive order updates and notifications via WhatsApp</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="setting-item danger">
                  <div className="setting-info">
                    <h3>Change Password</h3>
                    <p>Update your password regularly for better security</p>
                  </div>
                  <button className="btn-change-password" onClick={() => setShowChangePassword(true)}>Change</button>
                </div>
                <div className="setting-item danger">
                  <div className="setting-info">
                    <h3>Delete Account</h3>
                    <p>Permanently delete your account and all data</p>
                  </div>
                  <button className="btn-delete-account">Delete</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Logout Button */}
      <div className="profile-footer">
        <button className="logout-btn">
          <AiOutlineLogout size={18} />
          Logout
        </button>
      </div>

      {/* Change Password Modal */}
      {showChangePassword && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 space-y-6 border border-white/20 animate-slide-up">
            {/* Header */}
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-neutral-900">Change Password</h2>
              <p className="text-neutral-600 text-sm">Update your password to keep your account secure</p>
            </div>

            {/* Success Message */}
            {passwordSuccess && (
              <div className="bg-success-50 border border-success-200 rounded-xl p-4 text-center">
                <p className="text-success-700 font-semibold text-sm">{passwordSuccess}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handlePasswordSave} className="space-y-4">
              {/* Current Password */}
              <div className="space-y-2">
                <label className="block text-sm font-bold text-neutral-700">Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  style={{ color: '#000000', fontWeight: '600' }}
                  className={`w-full px-4 py-2.5 bg-gradient-to-br from-blue-50 to-white backdrop-blur border-2 rounded-xl font-medium transition-all duration-300 ${
                    passwordErrors.currentPassword
                      ? 'border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                      : 'border-blue-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-200'
                  } focus:outline-none hover:from-blue-100 placeholder:text-gray-800 placeholder:font-semibold`}
                  placeholder="Enter current password"
                />
                {passwordErrors.currentPassword && (
                  <p className="text-danger-600 text-xs font-medium">✗ {passwordErrors.currentPassword}</p>
                )}
              </div>

              {/* New Password */}
              <div className="space-y-2">
                <label className="block text-sm font-bold text-neutral-700">New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  style={{ color: '#000000', fontWeight: '600' }}
                  className={`w-full px-4 py-2.5 bg-gradient-to-br from-green-50 to-white backdrop-blur border-2 rounded-xl font-medium transition-all duration-300 ${
                    passwordErrors.newPassword
                      ? 'border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                      : 'border-green-300 focus:border-green-600 focus:ring-2 focus:ring-green-200'
                  } focus:outline-none hover:from-green-100 placeholder:text-gray-800 placeholder:font-semibold`}
                  placeholder="Enter new password"
                />
                {passwordErrors.newPassword && (
                  <p className="text-danger-600 text-xs font-medium">✗ {passwordErrors.newPassword}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <label className="block text-sm font-bold text-neutral-700">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  style={{ color: '#000000', fontWeight: '600' }}
                  className={`w-full px-4 py-2.5 bg-gradient-to-br from-purple-50 to-white backdrop-blur border-2 rounded-xl font-medium transition-all duration-300 ${
                    passwordErrors.confirmPassword
                      ? 'border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                      : 'border-purple-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200'
                  } focus:outline-none hover:from-purple-100 placeholder:text-gray-800 placeholder:font-semibold`}
                  placeholder="Confirm password"
                />
                {passwordErrors.confirmPassword && (
                  <p className="text-danger-600 text-xs font-medium">✗ {passwordErrors.confirmPassword}</p>
                )}
              </div>

              {/* Password Requirements */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-800">
                <p className="font-semibold mb-2">Password requirements:</p>
                <ul className="space-y-1">
                  <li className={passwordData.newPassword.length >= 8 ? 'text-success-600' : 'text-neutral-600'}>✓ At least 8 characters</li>
                  <li className={/[A-Z]/.test(passwordData.newPassword) ? 'text-success-600' : 'text-neutral-600'}>✓ One uppercase letter</li>
                  <li className={/[0-9]/.test(passwordData.newPassword) ? 'text-success-600' : 'text-neutral-600'}>✓ One number</li>
                </ul>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-success-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:from-primary-700 hover:to-success-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {passwordLoading ? 'Updating...' : 'Update Password'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowChangePassword(false);
                    setPasswordErrors({});
                    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  }}
                  className="flex-1 px-4 py-2.5 bg-neutral-100 text-neutral-700 font-bold rounded-xl hover:bg-neutral-200 transition-all duration-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
