import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { AiOutlineShop, AiOutlineHome, AiOutlineShoppingCart, AiOutlineUser, AiOutlineLogout, AiOutlineMenu, AiOutlineClose } from 'react-icons/ai';
import '../styles/AdminDashboard.css';

function AdminDashboard() {
  const { user, logout, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalUsers: 0,
    totalProducts: 0,
    totalRevenue: 0
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const fetchDashboardStats = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/admin/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats || {});
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    }
  }, [token]);

  // Check if user is admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchDashboardStats();
  }, [isAuthenticated, user, navigate, fetchDashboardStats]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const StatCard = ({ label, value, icon, color }) => (
    <div className={`admin-stat-card admin-stat-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  );

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: <AiOutlineHome size={20} /> },
    { id: 'products', label: 'Products', icon: <AiOutlineShop size={20} /> },
    { id: 'orders', label: 'Orders', icon: <AiOutlineShoppingCart size={20} /> },
    { id: 'users', label: 'Users', icon: <AiOutlineUser size={20} /> }
  ];

  return (
    <div className="admin-dashboard-page">
      <div className="admin-bg-top" />
      <div className="admin-bg-bottom" />

      {/* Sidebar */}
      <aside className={`admin-sidebar ${isSidebarOpen ? 'active' : ''}`}>
        {/* Sidebar Header */}
        <div className="admin-sidebar-header">
          <div className="admin-logo">🛡️</div>
          <h2 className="admin-sidebar-title">Admin Panel</h2>
          <p className="admin-sidebar-subtitle">Manage your store</p>
        </div>

        {/* Menu */}
        <nav className="admin-sidebar-menu">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={`admin-menu-item ${activeTab === item.id ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* User Info */}
        <div className="admin-user-section">
          <div className="admin-user-info">
            <div className="admin-user-avatar">{user?.fullName?.[0] || 'A'}</div>
            <div className="admin-user-details">
              <p className="admin-user-name">{user?.fullName}</p>
              <p className="admin-user-email">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="admin-logout-btn"
          >
            <AiOutlineLogout size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main-content">
        {/* Top Bar */}
        <header className="admin-header">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="admin-menu-toggle"
          >
            {isSidebarOpen ? <AiOutlineClose size={24} /> : <AiOutlineMenu size={24} />}
          </button>
          <h1 className="admin-page-title">
            {menuItems.find(m => m.id === activeTab)?.label || 'Dashboard'}
          </h1>
          <div className="admin-header-avatar">
            {user?.fullName?.[0] || 'A'}
          </div>
        </header>

        {/* Content */}
        <div className="admin-content">
          {activeTab === 'overview' && (
            <div className="admin-overview">
              {/* Stats Grid */}
              <div className="admin-stats-grid">
                <StatCard
                  label="Total Orders"
                  value={stats.totalOrders || 0}
                  icon={<AiOutlineShoppingCart size={28} />}
                  color="primary"
                />
                <StatCard
                  label="Total Users"
                  value={stats.totalUsers || 0}
                  icon={<AiOutlineUser size={28} />}
                  color="success"
                />
                <StatCard
                  label="Total Products"
                  value={stats.totalProducts || 0}
                  icon={<AiOutlineShop size={28} />}
                  color="info"
                />
                <StatCard
                  label="Total Revenue"
                  value={`₹${(stats.totalRevenue || 0).toLocaleString('en-IN')}`}
                  icon={<span className="text-2xl">💰</span>}
                  color="warning"
                />
              </div>

              {/* Welcome Message */}
              <div className="admin-welcome-card">
                <div className="welcome-icon">👋</div>
                <div className="welcome-content">
                  <h2 className="welcome-title">Welcome back, {user?.fullName}!</h2>
                  <p className="welcome-desc">You're logged in as <strong>Administrator</strong>. Use the menu to manage your store.</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="admin-quick-actions">
                <button className="admin-action-card" onClick={() => navigate('/admin/products')}>
                  <div className="action-icon">📦</div>
                  <h3 className="action-title">Manage Products</h3>
                  <p className="action-desc">Add, edit, or remove products from your catalog</p>
                </button>
                <button className="admin-action-card" onClick={() => navigate('/admin/orders')}>
                  <div className="action-icon">📋</div>
                  <h3 className="action-title">View Orders</h3>
                  <p className="action-desc">Check all customer orders and update status</p>
                </button>
                <button className="admin-action-card">
                  <div className="action-icon">👥</div>
                  <h3 className="action-title">Manage Users</h3>
                  <p className="action-desc">View and manage customer accounts</p>
                </button>
                <button className="admin-action-card">
                  <div className="action-icon">🎟️</div>
                  <h3 className="action-title">Manage Coupons</h3>
                  <p className="action-desc">Create and manage discount coupons</p>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="admin-section-placeholder">
              <div className="placeholder-icon">📦</div>
              <p className="placeholder-title">Product Management</p>
              <p className="placeholder-desc">Add, edit, and manage your product catalog here</p>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="admin-section-placeholder">
              <div className="placeholder-icon">📋</div>
              <p className="placeholder-title">Order Management</p>
              <p className="placeholder-desc">View and manage all customer orders here</p>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="admin-section-placeholder">
              <div className="placeholder-icon">👥</div>
              <p className="placeholder-title">User Management</p>
              <p className="placeholder-desc">Manage customer accounts and permissions here</p>
            </div>
          )}
        </div>
      </main>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="admin-sidebar-overlay" 
          onClick={() => setIsSidebarOpen(false)} 
        />
      )}
    </div>
  );
}

export default AdminDashboard;
