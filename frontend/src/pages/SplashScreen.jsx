import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/SplashScreen.css';

function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    // Auto-navigate to home after 3.5 seconds
    const timer = setTimeout(() => {
      navigate('/home', { replace: true });
    }, 3500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="splash-container">
      <div className="splash-content">
        {/* Logo */}
        <div className="splash-logo-wrapper">
          <svg 
            viewBox="0 0 500 500" 
            width="140" 
            height="140" 
            xmlns="http://www.w3.org/2000/svg"
            className="splash-logo"
          >
            <defs>
              <linearGradient id="greenGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{stopColor:"#2ecc71", stopOpacity:1}} />
                <stop offset="50%" style={{stopColor:"#27ae60", stopOpacity:1}} />
                <stop offset="100%" style={{stopColor:"#229954", stopOpacity:1}} />
              </linearGradient>
              <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodOpacity="0.3"/>
              </filter>
            </defs>
            
            <circle cx="250" cy="250" r="240" fill="url(#greenGradient)" filter="url(#shadow)"/>
            
            <g transform="translate(250, 250) rotate(-30)">
              <ellipse cx="0" cy="-80" rx="35" ry="70" fill="#fff" opacity="0.95"/>
              <path d="M 0,-80 Q 12,-50 0,20" stroke="#2ecc71" strokeWidth="2" fill="none"/>
            </g>
            
            <g transform="translate(250, 250) rotate(30)">
              <ellipse cx="0" cy="-80" rx="35" ry="70" fill="#fff" opacity="0.95"/>
              <path d="M 0,-80 Q -12,-50 0,20" stroke="#27ae60" strokeWidth="2" fill="none"/>
            </g>
            
            <g transform="translate(250, 250) rotate(90)">
              <ellipse cx="0" cy="-80" rx="35" ry="70" fill="#f39c12" opacity="0.9"/>
              <path d="M 0,-80 Q 12,-50 0,20" stroke="#e67e22" strokeWidth="2" fill="none"/>
            </g>
            
            <circle cx="250" cy="250" r="80" fill="#fff"/>
            
            <text x="250" y="270" fontFamily="Arial, sans-serif" fontSize="60" fontWeight="bold" textAnchor="middle" fill="url(#greenGradient)">OV</text>
            
            <circle cx="250" cy="140" r="8" fill="#f39c12" opacity="0.8"/>
            <circle cx="360" cy="250" r="8" fill="#f39c12" opacity="0.8"/>
            <circle cx="250" cy="360" r="8" fill="#f39c12" opacity="0.8"/>
            <circle cx="140" cy="250" r="8" fill="#f39c12" opacity="0.8"/>
          </svg>
        </div>

        {/* Loading Dots */}
        <div className="splash-loader">
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
        </div>

        {/* Tagline */}
        <div className="splash-text">
          <h1 className="splash-title">Organik Vibes</h1>
          <p className="splash-subtitle">Fresh Organic Goodness</p>
        </div>
      </div>

      {/* Animated Background */}
      <div className="splash-bg-blur-1"></div>
      <div className="splash-bg-blur-2"></div>
    </div>
  );
}

export default SplashScreen;
