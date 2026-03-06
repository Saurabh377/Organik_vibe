import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/EmailVerification.css';

function EmailVerification() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  const verificationToken = searchParams.get('token');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        if (!verificationToken) {
          setStatus('error');
          setMessage('No verification token provided');
          return;
        }

        const res = await fetch(`${API_URL}/email-verification/verify-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: verificationToken })
        });

        const data = await res.json();
        if (data.success) {
          setStatus('success');
          setMessage('Email verified successfully! Redirecting...');
          setTimeout(() => navigate('/profile'), 3000);
        } else {
          setStatus('error');
          setMessage(data.message || 'Verification failed');
        }
      } catch (error) {
        setStatus('error');
        setMessage(error.message);
      }
    };

    verifyEmail();
  }, [verificationToken, API_URL, navigate]);

  return (
    <div className="email-verification-page">
      <div className="verification-container">
        <div className={`verification-card ${status}`}>
          {status === 'loading' && (
            <>
              <div className="spinner"></div>
              <h2>Verifying Email...</h2>
              <p>Please wait while we verify your email address.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="success-icon">✓</div>
              <h2>Email Verified!</h2>
              <p>{message}</p>
              <button className="btn-continue" onClick={() => navigate('/profile')}>
                Go to Profile
              </button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="error-icon">✗</div>
              <h2>Verification Failed</h2>
              <p>{message}</p>
              <button className="btn-retry" onClick={() => navigate('/profile')}>
                Go Back
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmailVerification;
