import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import { useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import SplashScreen from './pages/SplashScreen';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profile';
import Wishlist from './pages/Wishlist';
import Subscription from './pages/Subscription';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminOrders from './pages/AdminOrders';
import OrderTracking from './pages/OrderTracking';
import AdminCoupons from './pages/AdminCoupons';
import AdminCategories from './pages/AdminCategories';
import EmailVerification from './pages/EmailVerification';
import NotificationPreferences from './pages/NotificationPreferences';
import ReviewManagement from './pages/ReviewManagement';
import RefundManagement from './pages/RefundManagement';

function ConditionalHeader({ cartCount }) {
  const location = useLocation();
  // Hide header on splash screen and product detail pages
  if (location.pathname === '/' || location.pathname.startsWith('/product/')) return null;
  return <Header cartCount={cartCount} />;
}

function ConditionalFooter() {
  const location = useLocation();
  // Hide footer on splash screen
  if (location.pathname === '/') return null;
  return <Footer />;
}

function App() {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    const existingItem = cart.find(item => item._id === product._id);
    if (existingItem) {
      setCart(cart.map(item =>
        item._id === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item._id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item =>
        item._id === productId
          ? { ...item, quantity }
          : item
      ));
    }
  };

  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <div className="flex flex-col min-h-screen bg-neutral-50">
            <ConditionalHeader cartCount={cart.length} />
            <main className="flex-1 w-full">
              <Routes>
              <Route path="/" element={<SplashScreen />} />
              <Route path="/home" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/product/:id" element={<ProductDetail addToCart={addToCart} />} />
              <Route path="/cart" element={<Cart cart={cart} removeFromCart={removeFromCart} updateQuantity={updateQuantity} />} />
              <Route 
                path="/checkout" 
                element={
                  <ProtectedRoute>
                    <Checkout cart={cart} />
                  </ProtectedRoute>
                } 
              />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/wishlist" 
                element={
                  <ProtectedRoute>
                    <Wishlist addToCart={addToCart} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/subscriptions" 
                element={
                  <ProtectedRoute>
                    <Subscription />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/products" 
                element={
                  <ProtectedRoute>
                    <AdminProducts />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/admin/orders" 
                element={
                  <ProtectedRoute>
                    <AdminOrders />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/admin/coupons" 
                element={
                  <ProtectedRoute>
                    <AdminCoupons />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/admin/categories" 
                element={
                  <ProtectedRoute>
                    <AdminCategories />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/orders" 
                element={
                  <ProtectedRoute>
                    <OrderTracking />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/verify-email" 
                element={<EmailVerification />}
              />
              <Route 
                path="/notification-preferences" 
                element={
                  <ProtectedRoute>
                    <NotificationPreferences />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/reviews" 
                element={
                  <ProtectedRoute>
                    <ReviewManagement />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/refunds" 
                element={
                  <ProtectedRoute>
                    <RefundManagement />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>
          <ConditionalFooter />
        </div>
      </Router>
    </AuthProvider>
  );
}
export default App;
