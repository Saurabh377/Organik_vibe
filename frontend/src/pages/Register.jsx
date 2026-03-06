/* eslint-disable jsx-a11y/anchor-is-valid */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AiOutlineMail, AiOutlinePhone, AiOutlineLock, AiOutlineUser, AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

function Register() {
  const navigate = useNavigate();
  const { register, loading, error: authError } = useAuth();
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!/^[0-9]{10}$/.test(formData.phone.replace(/\D/g, ''))) newErrors.phone = 'Phone must be 10 digits';
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm password';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const result = await register(
      formData.fullName,
      formData.email,
      formData.phone,
      formData.password,
      formData.confirmPassword
    );

    if (result.success) {
      // Navigate to home or profile
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen auth-gradient-bg flex items-center justify-center py-12 px-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-secondary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4s" />
      <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-success-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-8s" />

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-6 animate-fade-in">
          <div className="inline-block p-2 bg-gradient-to-br from-secondary-100 to-primary-100 rounded-full mb-2">
            <span className="text-3xl">🌱</span>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-secondary-600 to-primary-600 bg-clip-text text-transparent mb-1">
            Join OV
          </h1>
          <p className="text-neutral-600 text-sm">Create your account to get started</p>
        </div>

        {/* Glassmorphism Card */}
        <div className="auth-card backdrop-blur-xl bg-white/80 border border-white/20 rounded-3xl shadow-2xl p-5 space-y-3">
          {/* Error Alert */}
          {authError && (
            <div className="glass-alert bg-danger-50/80 border border-danger-200/80 backdrop-blur text-danger-700 px-5 py-4 rounded-2xl flex items-start gap-3 animate-shake">
              <span className="text-xl flex-shrink-0">⚠️</span>
              <span className="font-medium">{authError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Full Name */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-700 flex items-center gap-2">
                <AiOutlineUser className="text-primary-600" size={18} />
                Full Name
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl blur opacity-0 group-hover:opacity-50 transition duration-300" />
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={`relative w-full px-4 py-2.5 bg-white/20 text-neutral-900 backdrop-blur border-2 rounded-2xl font-medium transition-all duration-300 ${
                    errors.fullName 
                      ? 'border-danger-400 focus:border-danger-600 focus:ring-2 focus:ring-danger-200' 
                      : 'border-neutral-200 focus:border-primary-600 focus:ring-2 focus:ring-primary-200'
                  } focus:outline-none hover:bg-white/30 placeholder:text-transparent placeholder:font-semibold`}
                  placeholder="Enter your full name"
                />
              </div>
              {errors.fullName && <p className="text-danger-600 text-sm font-medium flex items-center gap-1">
                <span>✗</span> {errors.fullName}
              </p>}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-700 flex items-center gap-2">
                <AiOutlineMail className="text-primary-600" size={18} />
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl blur opacity-0 group-hover:opacity-50 transition duration-300" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`relative w-full px-4 py-2.5 bg-white/20 text-neutral-900 backdrop-blur border-2 rounded-2xl font-medium transition-all duration-300 ${
                    errors.email 
                      ? 'border-danger-400 focus:border-danger-600 focus:ring-2 focus:ring-danger-200' 
                      : 'border-neutral-200 focus:border-primary-600 focus:ring-2 focus:ring-primary-200'
                  } focus:outline-none hover:bg-white/30 placeholder:text-transparent placeholder:font-semibold`}
                  placeholder="Enter your email address"
                />
              </div>
              {errors.email && <p className="text-danger-600 text-sm font-medium flex items-center gap-1">
                <span>✗</span> {errors.email}
              </p>}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-700 flex items-center gap-2">
                <AiOutlinePhone className="text-primary-600" size={18} />
                Phone Number
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl blur opacity-0 group-hover:opacity-50 transition duration-300" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`relative w-full px-4 py-2.5 bg-white/20 text-neutral-900 backdrop-blur border-2 rounded-2xl font-medium transition-all duration-300 ${
                    errors.phone 
                      ? 'border-danger-400 focus:border-danger-600 focus:ring-2 focus:ring-danger-200' 
                      : 'border-neutral-200 focus:border-primary-600 focus:ring-2 focus:ring-primary-200'
                  } focus:outline-none hover:bg-white/30 placeholder:text-transparent placeholder:font-semibold`}
                  placeholder="Enter your phone number"
                />
              </div>
              {errors.phone && <p className="text-danger-600 text-sm font-medium flex items-center gap-1">
                <span>✗</span> {errors.phone}
              </p>}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-700 flex items-center gap-2">
                <AiOutlineLock className="text-primary-600" size={18} />
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl blur opacity-0 group-hover:opacity-50 transition duration-300" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`relative w-full px-4 py-2.5 bg-white/20 text-neutral-900 backdrop-blur border-2 rounded-2xl font-medium transition-all duration-300 ${
                    errors.password 
                      ? 'border-danger-400 focus:border-danger-600 focus:ring-2 focus:ring-danger-200' 
                      : 'border-neutral-200 focus:border-primary-600 focus:ring-2 focus:ring-primary-200'
                  } focus:outline-none hover:bg-white/30 pr-10 placeholder:text-transparent placeholder:font-semibold`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-neutral-600 hover:text-primary-600 transition-colors"
                >
                  {showPassword ? <AiOutlineEyeInvisible size={22} /> : <AiOutlineEye size={22} />}
                </button>
              </div>
              {errors.password && <p className="text-danger-600 text-sm font-medium flex items-center gap-1">
                <span>✗</span> {errors.password}
              </p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-700 flex items-center gap-2">
                <AiOutlineLock className="text-primary-600" size={18} />
                Confirm Password
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl blur opacity-0 group-hover:opacity-50 transition duration-300" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`relative w-full px-4 py-2.5 bg-white/20 text-neutral-900 backdrop-blur border-2 rounded-2xl font-medium transition-all duration-300 ${
                    errors.confirmPassword 
                      ? 'border-danger-400 focus:border-danger-600 focus:ring-2 focus:ring-danger-200' 
                      : 'border-neutral-200 focus:border-primary-600 focus:ring-2 focus:ring-primary-200'
                  } focus:outline-none hover:bg-white/30 pr-10 placeholder:text-transparent placeholder:font-semibold`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-neutral-600 hover:text-primary-600 transition-colors"
                >
                  {showConfirmPassword ? <AiOutlineEyeInvisible size={22} /> : <AiOutlineEye size={22} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-danger-600 text-sm font-medium flex items-center gap-1">
                <span>✗</span> {errors.confirmPassword}
              </p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 relative px-6 py-3 bg-gradient-to-r from-secondary-600 to-primary-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:from-secondary-700 hover:to-primary-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group text-sm"
            >
              <span className="relative z-10">{loading ? 'Creating Account...' : 'Create Account'}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-secondary-700 to-primary-700 rounded-2xl scale-0 group-hover:scale-100 transition-transform duration-300 origin-center" />
            </button>
          </form>

          {/* Divider */}
          <div className="relative py-2">
            <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-neutral-300 to-transparent" />
            <div className="relative flex justify-center">
              <span className="bg-white/80 px-2 text-xs font-medium text-neutral-600">Already have an account?</span>
            </div>
          </div>

          {/* Login Link */}
          <Link
            to="/login"
            className="block text-center w-full px-6 py-2.5 border-2 border-primary-600/50 bg-primary-50/50 hover:bg-primary-100 text-primary-700 font-bold rounded-2xl transition-all duration-300 hover:border-primary-600 hover:shadow-lg group transform hover:scale-105 text-sm"
          >
            Sign In
          </Link>
        </div>

        {/* Terms */}
        <p className="text-center text-xs text-neutral-600 mt-4 px-4 leading-relaxed">
          By registering, you agree to our{' '}
          <a href="#" className="text-primary-600 hover:text-primary-700 font-bold hover:underline transition-colors">
            Terms of Service
          </a>
          {' '}and{' '}
          <a href="#" className="text-primary-600 hover:text-primary-700 font-bold hover:underline transition-colors">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  );
}

export default Register;
