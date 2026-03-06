import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/NotificationPreferences.css';

function NotificationPreferences() {
  const { token } = useAuth();
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const notificationTypes = [
    { key: 'orderConfirmation', label: 'Order Confirmation' },
    { key: 'orderShipped', label: 'Order Shipped' },
    { key: 'orderDelivered', label: 'Order Delivered' },
    { key: 'orderCancelled', label: 'Order Cancelled' },
    { key: 'paymentFailed', label: 'Payment Failed' },
    { key: 'promotions', label: 'Promotions & Offers' },
    { key: 'newsletter', label: 'Newsletter' },
    { key: 'productRestock', label: 'Product Restock Alerts' },
    { key: 'reviewRequest', label: 'Review Requests' }
  ];

  const channels = ['email', 'sms', 'whatsapp', 'push'];

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/notification-preferences/my-preferences`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setPreferences(data.preferences);
      } else {
        setMessage('Failed to load preferences');
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChannelToggle = async (channel) => {
    const updated = {
      ...preferences,
      channels: {
        ...preferences.channels,
        [channel]: {
          ...preferences.channels[channel],
          enabled: !preferences.channels[channel].enabled
        }
      }
    };
    setPreferences(updated);
    await saveChannelPreference(channel, !preferences.channels[channel].enabled);
  };

  const handleNotificationTypeToggle = async (type, channel) => {
    const updated = {
      ...preferences,
      notificationTypes: {
        ...preferences.notificationTypes,
        [type]: {
          ...preferences.notificationTypes[type],
          [channel]: !preferences.notificationTypes[type][channel]
        }
      }
    };
    setPreferences(updated);
    await saveNotificationTypePreference(type, channel, !preferences.notificationTypes[type][channel]);
  };

  const saveChannelPreference = async (channel, enabled) => {
    try {
      setSaving(true);
      const res = await fetch(`${API_URL}/notification-preferences/channels`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          channels: { [channel]: { enabled } }
        })
      });
      const data = await res.json();
      if (data.success) {
        setMessage('Preference updated');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage('Error saving preference');
    } finally {
      setSaving(false);
    }
  };

  const saveNotificationTypePreference = async (type, channel, value) => {
    try {
      const res = await fetch(`${API_URL}/notification-preferences/${type}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          channels: { [channel]: value }
        })
      });
      const data = await res.json();
      if (data.success) {
        setMessage('Preference updated');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage('Error saving preference');
    }
  };

  const handleDisableAll = async () => {
    if (!window.confirm('Disable all notifications?')) return;
    try {
      setSaving(true);
      const res = await fetch(`${API_URL}/notification-preferences/disable-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setPreferences(data.preferences);
        setMessage('All notifications disabled');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage('Error disabling notifications');
    } finally {
      setSaving(false);
    }
  };

  const handleEnableAll = async () => {
    try {
      setSaving(true);
      const res = await fetch(`${API_URL}/notification-preferences/enable-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setPreferences(data.preferences);
        setMessage('All notifications enabled');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage('Error enabling notifications');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="preferences-page"><p>Loading preferences...</p></div>;

  return (
    <div className="notification-preferences-page">
      <div className="preferences-container">
        <h2>Notification Preferences</h2>

        {message && <p className={message.includes('Error') ? 'error-message' : 'success-message'}>{message}</p>}

        <div className="quick-actions">
          <button className="btn btn-success" onClick={handleEnableAll} disabled={saving}>
            Enable All
          </button>
          <button className="btn btn-danger" onClick={handleDisableAll} disabled={saving}>
            Disable All
          </button>
        </div>

        {preferences && (
          <>
            <div className="channels-section">
              <h3>Notification Channels</h3>
              <div className="channels-grid">
                {channels.map(channel => (
                  <div key={channel} className="channel-toggle">
                    <label>
                      <input
                        type="checkbox"
                        checked={preferences.channels[channel]?.enabled || false}
                        onChange={() => handleChannelToggle(channel)}
                        disabled={saving}
                      />
                      <span className="channel-name">{channel.charAt(0).toUpperCase() + channel.slice(1)}</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="notification-types-section">
              <h3>Notification Types</h3>
              <div className="notification-types-list">
                {notificationTypes.map(notifType => (
                  <div key={notifType.key} className="notification-type-card">
                    <h4>{notifType.label}</h4>
                    <div className="channel-preferences">
                      {channels.map(channel => (
                        <div key={`${notifType.key}-${channel}`} className="channel-pref">
                          <label>
                            <input
                              type="checkbox"
                              checked={preferences.notificationTypes[notifType.key]?.[channel] || false}
                              onChange={() => handleNotificationTypeToggle(notifType.key, channel)}
                              disabled={saving || !preferences.channels[channel]?.enabled}
                            />
                            <span>{channel.charAt(0).toUpperCase() + channel.slice(1)}</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default NotificationPreferences;
