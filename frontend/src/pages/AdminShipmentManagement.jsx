/* eslint-disable no-undef */
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { AiOutlineArrowUp, AiOutlineArrowDown, AiOutlineSync, AiOutlineDownload, AiOutlineClose, AiOutlineTruck } from 'react-icons/ai';
import '../styles/AdminShipmentManagement.css';

function AdminShipmentManagement() {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, pending, in-transit, delivered, failed
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inTransit: 0,
    delivered: 0,
    failed: 0,
    deliveryRate: '0%'
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  // Check admin access
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchShipmentStats();
    fetchShipments();
  // eslint-disable-next-line no-use-before-define
  }, [isAuthenticated, user, filter, fetchShipmentStats, fetchShipments, navigate]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchShipmentStats = async () => {
    try {
      const response = await fetch(`${API_URL}/tracking/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchShipments = useCallback(async () => {
    setLoading(true);
    try {
      let endpoint = `${API_URL}/tracking/admin/`;
      
      if (filter === 'pending') {
        endpoint += 'pending';
      } else if (filter === 'failed') {
        endpoint += 'undelivered';
      } else if (filter !== 'all') {
        endpoint += 'pending'; // default
      }

      const response = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setShipments(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching shipments:', err);
    } finally {
      setLoading(false);
    }
  });

  const handleSyncTracking = async (trackingId) => {
    try {
      const response = await fetch(`${API_URL}/tracking/${trackingId}/update`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedShipment(data.data);
        // Refresh list
        fetchShipments();
        fetchShipmentStats();
      }
    } catch (err) {
      console.error('Error syncing tracking:', err);
    }
  };

  const handleDownloadLabel = async (trackingId) => {
    try {
      const response = await fetch(`${API_URL}/tracking/${trackingId}/label`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        // Open label in new window
        window.open(data.data.labelUrl, '_blank');
      }
    } catch (err) {
      console.error('Error downloading label:', err);
    }
  };

  const handleCancelShipment = async (trackingId, reason) => {
    try {
      const response = await fetch(`${API_URL}/tracking/${trackingId}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason })
      });

      if (response.ok) {
        setShowModal(false);
        setSelectedShipment(null);
        fetchShipments();
        fetchShipmentStats();
      }
    } catch (err) {
      console.error('Error cancelling shipment:', err);
    }
  };

  const StatCard = ({ label, value, trend = null, color }) => (
    <div className={`shipment-stat-card shipment-stat-${color}`}>
      <div className="stat-header">
        <p className="stat-label">{label}</p>
        {trend && (
          <div className={`stat-trend ${trend > 0 ? 'positive' : 'negative'}`}>
            {trend > 0 ? <AiOutlineArrowUp size={14} /> : <AiOutlineArrowDown size={14} />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <p className="stat-value">{value}</p>
    </div>
  );

  const ShipmentRow = ({ shipment }) => (
    <tr className="shipment-table-row">
      <td className="shipment-table-cell">
        <span className="shipment-order-id">#{shipment.orderId?.substring(0, 8).toUpperCase() || 'N/A'}</span>
      </td>
      <td className="shipment-table-cell">
        <span className="shipment-awb-code">{shipment.awbCode}</span>
      </td>
      <td className="shipment-table-cell">
        <span className={`shipment-status shipment-status-${shipment.status}`}>
          {shipment.status?.replace('_', ' ').charAt(0).toUpperCase() + shipment.status?.replace('_', ' ').slice(1) || 'Pending'}
        </span>
      </td>
      <td className="shipment-table-cell">
        <span className="shipment-location">{shipment.currentLocation || '-'}</span>
      </td>
      <td className="shipment-table-cell">
        <span className="shipment-date">{shipment.createdAt ? new Date(shipment.createdAt).toLocaleDateString() : '-'}</span>
      </td>
      <td className="shipment-table-cell">
        <div className="shipment-actions">
          <button
            onClick={() => {
              setSelectedShipment(shipment);
              setShowModal(true);
            }}
            className="shipment-action-btn view-btn"
            title="View details"
          >
            View
          </button>
          <button
            onClick={() => handleSyncTracking(shipment._id)}
            className="shipment-action-btn sync-btn"
            title="Sync from Shiprocket"
          >
            <AiOutlineSync size={16} />
          </button>
          <button
            onClick={() => handleDownloadLabel(shipment._id)}
            className="shipment-action-btn download-btn"
            title="Download label"
          >
            <AiOutlineDownload size={16} />
          </button>
        </div>
      </td>
    </tr>
  );

  const ShipmentModal = ({ shipment }) => {
    if (!shipment) return null;

    return (
      <>
        <div className="shipment-modal-overlay" onClick={() => { setShowModal(false); setSelectedShipment(null); }} />
        <div className="shipment-modal">
          {/* Header */}
          <div className="shipment-modal-header">
            <div className="modal-title-section">
              <AiOutlineTruck className="modal-title-icon" />
              <h2 className="modal-title">Shipment Details</h2>
            </div>
            <button
              onClick={() => {
                setShowModal(false);
                setSelectedShipment(null);
              }}
              className="modal-close-btn"
            >
              <AiOutlineClose size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="shipment-modal-content">
            {/* Shipment Info */}
            <div className="modal-section">
              <h3 className="modal-section-title">Shipment Information</h3>
              <div className="modal-grid">
                <div className="modal-field">
                  <p className="modal-field-label">Order ID</p>
                  <p className="modal-field-value">{shipment.orderId}</p>
                </div>
                <div className="modal-field">
                  <p className="modal-field-label">AWB Code</p>
                  <p className="modal-field-value">{shipment.awbCode}</p>
                </div>
                <div className="modal-field">
                  <p className="modal-field-label">Status</p>
                  <p className="modal-field-value capitalize">
                    {shipment.status?.replace(/_/g, ' ')}
                  </p>
                </div>
                <div className="modal-field">
                  <p className="modal-field-label">Current Location</p>
                  <p className="modal-field-value">{shipment.currentLocation || '-'}</p>
                </div>
              </div>
            </div>

            {/* Tracking Timeline */}
            {shipment.trackingEvents && shipment.trackingEvents.length > 0 && (
              <div className="modal-section">
                <h3 className="modal-section-title">Tracking Events</h3>
                <div className="modal-timeline">
                  {shipment.trackingEvents.map((event, idx) => (
                    <div key={idx} className="timeline-event">
                      <div className="event-marker" />
                      <div className="event-content">
                        <p className="event-status capitalize">
                          {event.status?.replace(/_/g, ' ')}
                        </p>
                        <p className="event-location">{event.location}</p>
                        <p className="event-timestamp">
                          {new Date(event.timestamp).toLocaleString()}
                        </p>
                        {event.description && (
                          <p className="event-description">{event.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Delivery Address */}
            {shipment.shippingAddress && (
              <div className="modal-section">
                <h3 className="modal-section-title">Delivery Address</h3>
                <div className="modal-address-box">
                  <p className="address-name">{shipment.shippingAddress.fullName}</p>
                  <p className="address-street">{shipment.shippingAddress.street}</p>
                  <p className="address-city">
                    {shipment.shippingAddress.city}, {shipment.shippingAddress.state} {shipment.shippingAddress.zipCode}
                  </p>
                </div>
              </div>
            )}

            {/* Estimated Delivery */}
            {shipment.estimatedDelivery && (
              <div className="modal-section">
                <h3 className="modal-section-title">Estimated Delivery</h3>
                <p className="modal-estimated-date">
                  {new Date(shipment.estimatedDelivery).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="shipment-modal-footer">
            <button
              onClick={() => handleSyncTracking(shipment._id)}
              className="modal-action-btn sync-action"
            >
              <AiOutlineSync />
              <span>Sync from Shiprocket</span>
            </button>
            <button
              onClick={() => handleDownloadLabel(shipment._id)}
              className="modal-action-btn download-action"
            >
              <AiOutlineDownload />
              <span>Download Label</span>
            </button>
            {shipment.status !== 'cancelled' && shipment.status !== 'delivered' && (
              <button
                onClick={() => {
                  const reason = prompt('Enter cancellation reason:');
                  if (reason) handleCancelShipment(shipment._id, reason);
                }}
                className="modal-action-btn cancel-action"
              >
                <AiOutlineClose />
                <span>Cancel Shipment</span>
              </button>
            )}
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="shipment-management-page">
      <div className="shipment-bg-top" />
      <div className="shipment-bg-bottom" />

      <div className="shipment-container">
        {/* Header */}
        <div className="shipment-header">
          <h1 className="shipment-page-title">🚚 Shipment Management</h1>
          <p className="shipment-page-subtitle">Track and manage all customer shipments in real-time</p>
        </div>

        {/* Stats Cards */}
        <div className="shipment-stats-grid">
          <StatCard
            label="Total Shipments"
            value={stats.total}
            color="primary"
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            color="warning"
          />
          <StatCard
            label="In Transit"
            value={stats.inTransit}
            color="info"
          />
          <StatCard
            label="Delivered"
            value={stats.delivered}
            color="success"
          />
          <StatCard
            label="Delivery Rate"
            value={stats.deliveryRate}
            color="accent"
          />
        </div>

        {/* Filters */}
        <div className="shipment-filters">
          {['all', 'pending', 'in-transit', 'delivered', 'failed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`shipment-filter-btn ${filter === f ? 'active' : ''}`}
            >
              {f === 'in-transit' ? 'In Transit' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="shipment-table-wrapper">
          {loading ? (
            <div className="shipment-loading">
              <div className="loading-spinner" />
              <p>Loading shipments...</p>
            </div>
          ) : shipments.length === 0 ? (
            <div className="shipment-empty-state">
              <div className="empty-icon">📦</div>
              <p className="empty-title">No Shipments Found</p>
              <p className="empty-desc">No shipments match your current filter</p>
            </div>
          ) : (
            <table className="shipment-table">
              <thead className="shipment-table-head">
                <tr>
                  <th className="shipment-table-header">Order ID</th>
                  <th className="shipment-table-header">AWB Code</th>
                  <th className="shipment-table-header">Status</th>
                  <th className="shipment-table-header">Location</th>
                  <th className="shipment-table-header">Created</th>
                  <th className="shipment-table-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((shipment, index) => (
                  <ShipmentRow key={shipment._id} shipment={shipment} />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && <ShipmentModal shipment={selectedShipment} />}
    </div>
  );
}

export default AdminShipmentManagement;
