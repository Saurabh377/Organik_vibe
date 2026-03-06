/* eslint-disable jsx-a11y/anchor-is-valid */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AiOutlineMail, AiOutlineLock, AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

function Login() {
  const navigate = useNavigate();
  const { login, loading, error: authError } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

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
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const result = await login(formData.email, formData.password);

    if (result.success) {
      navigate('/');
    }
  };

  const handleDemoLogin = async (e) => {
    e.preventDefault();
    const result = await login('demo@organikvibes.com', 'demo123456');
    if (result.success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8">
        {/* Logo/Header */}
        <div className="text-center mb-6">
          <img src="/logo.png" alt="Organik Vibes" className="mx-auto h-12" />
          <h1 className="mt-2 text-2xl font-bold text-primary-600">Welcome Back</h1>
          <p className="text-neutral-600 text-sm">Sign in to your OrganikVibes account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-700 items-center gap-2">
                <AiOutlineMail className="text-primary-600" size={18} />
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-success-600 rounded-2xl blur opacity-0 group-hover:opacity-50 transition duration-300" />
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

            {/* Password Field */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-700 items-center gap-2">
                <AiOutlineLock className="text-primary-600" size={18} />
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-success-600 rounded-2xl blur opacity-0 group-hover:opacity-50 transition duration-300" />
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

            {/* Remember & Forgot */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm">
            <Link to="/forgot-password" className="text-primary-600 hover:underline">
              Forgot your password?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
