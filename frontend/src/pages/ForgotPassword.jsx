import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AiOutlineMail, AiOutlineArrowLeft, AiOutlineCheckCircle } from 'react-icons/ai';
import '../styles/Auth.css';
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: email, 2: verification, 3: password reset, 4: success
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const validateEmail = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
    return newErrors;
  };

  const validatePassword = () => {
    const newErrors = {};
    if (!newPassword) newErrors.password = 'New password is required';
    if (newPassword.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(newPassword)) newErrors.password = 'Password must contain uppercase letter';
    if (!/[0-9]/.test(newPassword)) newErrors.password = 'Password must contain a number';
    if (!confirmPassword) newErrors.confirmPassword = 'Please confirm password';
    if (newPassword !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    return newErrors;
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateEmail();
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/auth/forgot`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await response.json();
        if (data.success) {
          setStep(2);
        } else {
          setErrors({ email: data.message || 'Error sending code' });
        }
      } catch (err) {
        setErrors({ email: err.message });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleVerificationSubmit = async (e) => {
    e.preventDefault();
    if (!verificationCode.trim()) {
      setErrors({ verification: 'Verification code is required' });
      return;
    }

    // in our new flow the code is sent in link so we may skip this step or simply advance
    setStep(3);
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    const newErrors = validatePassword();
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/auth/reset`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, token: verificationCode, newPassword, confirmPassword })
        });
        const data = await response.json();
        if (data.success) {
          setStep(4);
          setSuccessMessage('Password reset successfully!');
        } else {
          setErrors({ submit: data.message || 'Reset failed' });
        }
      } catch (err) {
        setErrors({ submit: err.message });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen auth-gradient-bg flex items-center justify-center py-12 px-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-success-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4s" />
      <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-accent-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-8s" />

      <div className="w-full max-w-md relative z-10">
        {/* Back Button */}
        <button
          onClick={handleBackToLogin}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold mb-6 transition-colors group"
        >
          <AiOutlineArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to Login
        </button>

        {/* Step 1: Email */}
        {step === 1 && (
          <>
            <div className="text-center mb-10 animate-fade-in">
              <div className="inline-block p-3 bg-gradient-to-br from-primary-100 to-success-100 rounded-full mb-4">
                <span className="text-4xl">🔐</span>
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent mb-3">
                Reset Password
              </h1>
              <p className="text-neutral-600 text-lg">Enter your email address to receive a verification code</p>
            </div>

            <div className="auth-card backdrop-blur-xl bg-white/80 border border-white/20 rounded-3xl shadow-2xl p-8 space-y-6">
              <form onSubmit={handleEmailSubmit} className="space-y-5">
                <div className="space-y-3">
                  <label className="flex text-sm font-bold text-neutral-700 items-center gap-2">
                    <AiOutlineMail className="text-primary-600" size={18} />
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-success-600 rounded-2xl blur opacity-0 group-hover:opacity-50 transition duration-300" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                      }}
                      className={`relative w-full px-5 py-3.5 bg-white/60 text-neutral-900 backdrop-blur border-2 rounded-2xl font-medium transition-all duration-300 ${
                        errors.email 
                          ? 'border-danger-400 focus:border-danger-600 focus:ring-2 focus:ring-danger-200' 
                          : 'border-neutral-200 focus:border-primary-600 focus:ring-2 focus:ring-primary-200'
                      } focus:outline-none hover:bg-white/80 placeholder:text-transparent placeholder:font-semibold`}
                      placeholder="your@email.com"
                    />
                  </div>
                  {errors.email && <p className="text-danger-600 text-sm font-medium flex items-center gap-1">
                    <span>✗</span> {errors.email}
                  </p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-8 relative px-6 py-4 bg-gradient-to-r from-primary-600 to-success-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:from-primary-700 hover:to-success-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group"
                >
                  <span className="relative z-10">{loading ? 'Sending Code...' : 'Send Verification Code'}</span>
                </button>
              </form>
            </div>
          </>
        )}

        {/* Step 2: Verification Code */}
        {step === 2 && (
          <>
            <div className="text-center mb-10 animate-fade-in">
              <div className="inline-block p-3 bg-gradient-to-br from-primary-100 to-success-100 rounded-full mb-4">
                <span className="text-4xl">📧</span>
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent mb-3">
                Verify Email
              </h1>
              <p className="text-neutral-600 text-lg">Enter the verification code sent to {email}</p>
            </div>

            <div className="auth-card backdrop-blur-xl bg-white/80 border border-white/20 rounded-3xl shadow-2xl p-8 space-y-6">
              <form onSubmit={handleVerificationSubmit} className="space-y-5">
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-700">Verification Code</label>
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => {
                      setVerificationCode(e.target.value.toUpperCase());
                      if (errors.verification) setErrors(prev => ({ ...prev, verification: '' }));
                    }}
                    maxLength="6"
                    className="w-full px-5 py-3.5 bg-white/60 text-neutral-900 backdrop-blur border-2 border-neutral-200 focus:border-primary-600 focus:ring-2 focus:ring-primary-200 rounded-2xl font-bold text-center text-2xl tracking-widest transition-all duration-300 focus:outline-none hover:bg-white/80 placeholder:text-transparent placeholder:font-semibold"
                    placeholder="000000"
                  />
                  {errors.verification && <p className="text-danger-600 text-sm font-medium text-center">
                    <span>✗</span> {errors.verification}
                  </p>}
                </div>

                <p className="text-center text-neutral-600 text-sm">
                  Didn't receive code? <button type="button" className="text-primary-600 font-bold hover:text-primary-700">Resend</button>
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-8 relative px-6 py-4 bg-gradient-to-r from-primary-600 to-success-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:from-primary-700 hover:to-success-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>{loading ? 'Verifying...' : 'Verify Code'}</span>
                </button>
              </form>
            </div>
          </>
        )}

        {/* Step 3: New Password */}
        {step === 3 && (
          <>
            <div className="text-center mb-10 animate-fade-in">
              <div className="inline-block p-3 bg-gradient-to-br from-primary-100 to-success-100 rounded-full mb-4">
                <span className="text-4xl">🔑</span>
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent mb-3">
                New Password
              </h1>
              <p className="text-neutral-600 text-lg">Create a strong password for your account</p>
            </div>

            <div className="auth-card backdrop-blur-xl bg-white/80 border border-white/20 rounded-3xl shadow-2xl p-8 space-y-6">
              <form onSubmit={handlePasswordReset} className="space-y-5">
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-700">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
                    }}
                    className={`w-full px-5 py-3.5 bg-white/60 text-neutral-900 backdrop-blur border-2 rounded-2xl font-medium transition-all duration-300 ${
                      errors.password 
                        ? 'border-danger-400 focus:border-danger-600 focus:ring-2 focus:ring-danger-200' 
                        : 'border-neutral-200 focus:border-primary-600 focus:ring-2 focus:ring-primary-200'
                    } focus:outline-none hover:bg-white/80 placeholder:text-transparent placeholder:font-semibold`}
                    placeholder="Enter new password"
                  />
                  {errors.password && <p className="text-danger-600 text-sm font-medium">
                    <span>✗</span> {errors.password}
                  </p>}
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-bold text-neutral-700">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' }));
                    }}
                    className={`w-full px-5 py-3.5 bg-white/60 text-neutral-900 backdrop-blur border-2 rounded-2xl font-medium transition-all duration-300 ${
                      errors.confirmPassword 
                        ? 'border-danger-400 focus:border-danger-600 focus:ring-2 focus:ring-danger-200' 
                        : 'border-neutral-200 focus:border-primary-600 focus:ring-2 focus:ring-primary-200'
                    } focus:outline-none hover:bg-white/80 placeholder:text-transparent placeholder:font-semibold`}
                    placeholder="Confirm password"
                  />
                  {errors.confirmPassword && <p className="text-danger-600 text-sm font-medium">
                    <span>✗</span> {errors.confirmPassword}
                  </p>}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
                  <p className="font-semibold mb-2">Password requirements:</p>
                  <ul className="space-y-1 text-xs">
                    <li className={newPassword.length >= 8 ? 'text-green-600' : 'text-neutral-600'}>✓ At least 8 characters</li>
                    <li className={/[A-Z]/.test(newPassword) ? 'text-green-600' : 'text-neutral-600'}>✓ One uppercase letter</li>
                    <li className={/[0-9]/.test(newPassword) ? 'text-green-600' : 'text-neutral-600'}>✓ One number</li>
                  </ul>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-8 relative px-6 py-4 bg-gradient-to-r from-primary-600 to-success-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:from-primary-700 hover:to-success-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>{loading ? 'Resetting Password...' : 'Reset Password'}</span>
                </button>
              </form>
            </div>
          </>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <>
            <div className="text-center mb-10 animate-fade-in">
              <div className="inline-block p-3 bg-gradient-to-br from-success-100 to-green-100 rounded-full mb-4 animate-bounce">
                <AiOutlineCheckCircle size={60} className="text-success-600" />
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-success-600 to-green-600 bg-clip-text text-transparent mb-3">
                Password Reset!
              </h1>
              <p className="text-neutral-600 text-lg">Your password has been successfully reset</p>
            </div>

            <div className="auth-card backdrop-blur-xl bg-white/80 border border-white/20 rounded-3xl shadow-2xl p-8 space-y-6">
              <div className="bg-success-50 border border-success-200 rounded-xl p-4 text-center">
                <p className="text-success-700 font-semibold">✓ {successMessage}</p>
              </div>

              <p className="text-center text-neutral-600">
                You can now log in with your new password
              </p>

              <button
                onClick={handleBackToLogin}
                className="w-full px-6 py-4 bg-gradient-to-r from-primary-600 to-success-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:from-primary-700 hover:to-success-700 transition-all duration-300"
              >
                Back to Login
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ForgotPassword;
