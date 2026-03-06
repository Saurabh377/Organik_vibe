import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AiOutlineShoppingCart, AiOutlineUser, AiOutlineSearch, AiOutlineMenu, AiOutlineClose, AiOutlineHeart } from 'react-icons/ai';
import { useAuth } from '../context/AuthContext';
import { LOGO_CONFIG } from '../config/imageConfig';

function Header({ cartCount }) {
  const { isAuthenticated } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const location = useLocation();

  // initialize theme from localStorage
  React.useEffect(() => {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') document.documentElement.classList.add('dark');
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top Banner */}
      <div className="bg-primary-600 text-white py-2 text-center text-sm font-medium">
        <p className="animate-fade-in">🌿 Free shipping on orders over ₹500</p>
      </div>

      {/* Main Header */}
      <div className="bg-white dark:bg-neutral-800 backdrop-blur-sm bg-opacity-95 shadow-soft">
        <div className="container">
          <div className="flex justify-between items-center gap-6 py-2">
            {/* Logo - Enhanced with image support */}
            <Link to="/home" className="flex-shrink-0 group">
              <div className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                {/* Logo Image - if available */}
                <div
                  style={{
                    width: LOGO_CONFIG.dimensions.width,
                    height: LOGO_CONFIG.dimensions.height
                  }}
                >
                  <img
                    src={LOGO_CONFIG.localPath}
                    alt={LOGO_CONFIG.text}
                    className="logo-svg object-contain w-full h-full"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
                {/* Logo Text */}
                <div className="flex flex-col">
                  <h1 className="text-2xl logo-font font-bold text-primary-600 group-hover:text-primary-700 transition-colors">
                    {LOGO_CONFIG.text}
                  </h1>
                  <p className="text-xs text-neutral-500 font-medium">{LOGO_CONFIG.description}</p>
                </div>
              </div>
            </Link>

            {/* Search Bar - Desktop */}
            <div className="hidden md:flex flex-1 max-w-md">
              <div className="w-full relative">
                <input
                  type="text"
                  placeholder="Search organic products..."
                  className="w-full px-5 py-3 bg-neutral-100 rounded-full text-sm 
                           placeholder-neutral-500 focus:outline-none focus:ring-2 
                           focus:ring-primary-500 focus:bg-white transition-all"
                />
                <button className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-600 hover:text-primary-700">
                  <AiOutlineSearch size={20} />
                </button>
              </div>
            </div>

            {/* Icons - Desktop (including dark mode toggle) */}
            <div className="hidden md:flex items-center gap-6">
              <button
                onClick={() => {
                  const html = document.documentElement;
                  html.classList.toggle('dark');
                  localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
                }}
                className="p-2 rounded-full transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-700"
                aria-label="Toggle dark mode"
              >
                {/* simple moon/sun icon switch */}
                <span className="text-xl text-neutral-700 dark:text-neutral-200">
                  🌙
                </span>
              </button>

              {isAuthenticated && (
                <Link to="/wishlist" className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-full transition-colors">
                  <AiOutlineHeart size={24} className="text-neutral-700 dark:text-neutral-200 hover:text-danger-600" />
                </Link>
              )}

              <Link to="/profile" className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-full transition-colors">
                <AiOutlineUser size={24} className="text-neutral-700 dark:text-neutral-200 hover:text-primary-600" />
              </Link>
              <Link to="/cart" className="relative p-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-full transition-colors">
                <AiOutlineShoppingCart size={24} className="text-neutral-700 dark:text-neutral-200 hover:text-primary-600" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-danger-500 text-white text-xs font-bold 
                               rounded-full w-6 h-6 flex items-center justify-center animate-bounce-subtle">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              {isMenuOpen ? (
                <AiOutlineClose size={24} />
              ) : (
                <AiOutlineMenu size={24} />
              )}
            </button>
          </div>

          {/* Mobile Search */}
          <div className="md:hidden pb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search..."
                className="w-full px-4 py-2 bg-neutral-100 rounded-full text-sm 
                         placeholder-neutral-500 focus:outline-none focus:ring-2 
                         focus:ring-primary-500"
              />
              <AiOutlineSearch className="absolute right-3 top-2.5 text-neutral-500" size={18} />
            </div>
          </div>
        </div>
      </div>


      {/* Mobile Icons */}
      <div className="md:hidden bg-white border-t border-neutral-200 px-4 py-3 flex items-center gap-4">
        <Link to="/profile" className="flex-1 p-3 hover:bg-neutral-100 rounded-lg text-center transition-colors">
          <AiOutlineUser size={20} className="mx-auto mb-1" />
          <span className="text-xs">Profile</span>
        </Link>
        {isAuthenticated && (
          <Link to="/wishlist" className="flex-1 p-3 hover:bg-neutral-100 rounded-lg text-center transition-colors">
            <AiOutlineHeart size={20} className="mx-auto mb-1" />
            <span className="text-xs">Wishlist</span>
          </Link>
        )}
        <Link to="/cart" className="flex-1 p-3 hover:bg-neutral-100 rounded-lg text-center transition-colors relative">
          <AiOutlineShoppingCart size={20} className="mx-auto mb-1" />
          {cartCount > 0 && (
            <span className="absolute top-1 right-1 bg-danger-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {cartCount > 9 ? '9+' : cartCount}
            </span>
          )}
          <span className="text-xs">Cart</span>
        </Link>
      </div>
    </header>
  );
}

export default Header;
