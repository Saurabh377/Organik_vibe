import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-neutral-900 text-white pt-16 pb-8">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* About Section */}
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-xl font-display font-bold text-white">
              🌿 Organik Vibes
            </h3>
            <p className="text-neutral-400 leading-relaxed text-sm">
              Fresh, organic, and certified products delivered directly to your doorstep. We believe in sustainable farming and healthy living.
            </p>
            <div className="pt-4">
              <p className="text-xs text-neutral-500 mb-2">Certified by:</p>
              <div className="flex gap-2 text-2xl">
                <span>✓</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4 animate-fade-in" style={{ animationDelay: '50ms' }}>
            <h4 className="text-lg font-display font-bold text-white">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { name: 'Home', to: '/home' },
                { name: 'Products', to: '/products' },
                { name: 'About Us', to: '/about' },
                { name: 'Contact', to: '/contact' }
              ].map((link) => (
                <li key={link.to}>
                  <Link 
                    to={link.to}
                    className="text-neutral-400 hover:text-primary-400 transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
            <h4 className="text-lg font-display font-bold text-white">Customer Service</h4>
            <ul className="space-y-2">
              {[
                { name: 'Help Center', href: '#help' },
                { name: 'Shipping Info', href: '#shipping' },
                { name: 'Returns & Refunds', href: '#returns' },
                { name: 'FAQ', href: '#faq' }
              ].map((link) => (
                <li key={link.href}>
                  <a 
                    href={link.href}
                    className="text-neutral-400 hover:text-primary-400 transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect With Us */}
          <div className="space-y-4 animate-fade-in" style={{ animationDelay: '150ms' }}>
            <h4 className="text-lg font-display font-bold text-white">Connect With Us</h4>
            <p className="text-neutral-400 text-sm">Follow us for updates and exclusive offers</p>
            <div className="flex gap-4 pt-2">
              {[
                { icon: FaFacebook, href: '#facebook', label: 'Facebook' },
                { icon: FaTwitter, href: '#twitter', label: 'Twitter' },
                { icon: FaInstagram, href: '#instagram', label: 'Instagram' },
                { icon: FaLinkedin, href: '#linkedin', label: 'LinkedIn' }
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="p-3 bg-neutral-800 rounded-lg hover:bg-primary-600 transition-all duration-300 
                           hover:scale-110 transform"
                  aria-label={social.label}
                >
                  <social.icon size={20} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-8 my-12 animate-scale-in">
          <h3 className="text-2xl font-display font-bold text-white mb-4">
            Subscribe to Our Newsletter
          </h3>
          <p className="text-white opacity-90 mb-6">
            Get exclusive offers, farming tips, and fresh product updates delivered to your inbox!
          </p>
          <form className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-5 py-3 rounded-lg bg-white text-neutral-900 placeholder-neutral-500 
                       focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-primary-600 focus:ring-white"
            />
            <button
              type="submit"
              className="px-8 py-3 bg-white text-primary-600 font-bold rounded-lg hover:bg-neutral-100 
                       transition-colors duration-300"
            >
              Subscribe
            </button>
          </form>
        </div>

        {/* Divider */}
        <div className="border-t border-neutral-800 pt-8" />

        {/* Footer Bottom */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-neutral-500 text-sm">
            &copy; {currentYear} Organik Vibes. All rights reserved. 🌱
          </p>
          <div className="flex gap-6 text-sm text-neutral-500">
            <a href="#privacy" className="hover:text-primary-400 transition-colors">Privacy Policy</a>
            <a href="#terms" className="hover:text-primary-400 transition-colors">Terms of Service</a>
            <a href="#cookies" className="hover:text-primary-400 transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="fixed bottom-4 right-4 z-40 space-y-2">
        <button className="p-4 bg-primary-600 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300">
          💬
        </button>
      </div>
    </footer>
  );
}

export default Footer;
