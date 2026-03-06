import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AiOutlineArrowDown } from 'react-icons/ai';
import { MdExpandMore } from 'react-icons/md';
import { productService, fallbackProducts, fallbackCategories } from '../services/productService';
import '../styles/Home.css';

function Home() {
  const [categories, setCategories] = useState(fallbackCategories);
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [categoryProducts, setCategoryProducts] = useState({});

  useEffect(() => {
    // fetch categories from backend
    const fetchCategories = async () => {
      try {
        const cats = await productService.getCategories();
        // Ensure cats is an array before setting
        if (Array.isArray(cats)) {
          setCategories(cats);
        } else {
          console.error('Categories data is not an array:', cats);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
        // Keep using fallback categories on error
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    // load one page of products for each category to display
    const loadProducts = async () => {
      const map = {};
      if (!Array.isArray(categories) || categories.length === 0) {
        setCategoryProducts(map);
        return;
      }
      for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        try {
          const products = await productService.getProductsByCategory(cat.slug || cat.name?.toLowerCase());
          // products is now an array directly
          map[i] = (Array.isArray(products) ? products : []).slice(0, 6);
        } catch (e) {
          map[i] = fallbackProducts.slice(i * 6, i * 6 + 6);
        }
      }
      setCategoryProducts(map);
    };
    loadProducts();
  }, [categories]);

  const faqs = [
    {
      question: 'How do subscriptions work?',
      answer: 'Select your preferred subscription plan, choose delivery frequency, and we deliver fresh organic produce to your doorstep every week or month based on your plan.'
    },
    {
      question: 'Can I customize my subscription?',
      answer: 'Yes! You can fully customize your subscription. Choose which vegetables you want, adjust quantities, skip deliveries, or pause anytime.'
    },
    {
      question: 'How fresh are the products?',
      answer: 'Our vegetables are harvested in the early morning and delivered the same day. We guarantee maximum freshness and nutritional value.'
    },
    {
      question: 'What if I want to pause or cancel?',
      answer: 'You can pause or cancel your subscription anytime with just one click. No penalties, no hidden charges. Complete control in your hands.'
    },
    {
      question: 'How is delivery managed?',
      answer: 'We deliver based on your selected subscription plan. Free shipping on all subscription orders. Delivery happens within 24 hours of order.'
    },
    {
      question: 'Are all products organic certified?',
      answer: 'Yes, 100% of our products are certified organic. We work with verified organic farms across India.'
    }
  ];

  return (
    <div className="home-page relative">
      {/* Background Blobs */}
      <div className="home-bg-top" />
      <div className="home-bg-bottom" />

      {/* Hero Section */}
      <section className="home-hero">
        <div className="hero-image-container">
          <img 
            src="https://images.unsplash.com/photo-1488459716781-6c1bb5cf87b7?auto=format&fit=crop&w=1920&h=1080&q=80"
            alt="Fresh Organic Produce"
            className="hero-image"
          />
          <div className="hero-overlay" />
        </div>

        <div className="hero-content">
          <h1 className="hero-title">Freshly Harvested Organic Goodness</h1>
          <p className="hero-subtitle">
            Get 100% organic & fresh vegetables delivered to your doorstep. Farm fresh produce harvested from our certified organic farms.
          </p>
          <div className="hero-buttons">
            <Link to="/subscriptions" className="btn-hero btn-primary-gradient">
              Subscribe Now
            </Link>
            <Link to="/products" className="btn-hero btn-secondary-glass">
              Shop All Products
            </Link>
          </div>
        </div>

        <div className="hero-scroll-indicator">
          <AiOutlineArrowDown />
        </div>
      </section>

      {/* What's in Your Bag Section */}
      <section className="home-section">
        <div className="whats-in-bag" style={{ padding: '50px' }}>
          <div className="section-header">
            <h2 className="section-title">What's in Your Bag?</h2>
            <p className="section-subtitle">
              Discover the nutritious variety of fresh, 100% organic produce. Each delivery is carefully curated based on your preferences and seasonal availability.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="category-tabs">
            {categories.map((category, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedCategory(idx)}
                className={`category-tab ${selectedCategory === idx ? 'active' : ''}`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="products-grid">
            {categoryProducts[selectedCategory]?.slice(0, 6).map((product, idx) => (
              <div key={idx} className="home-product-card">
                <div className="card-image-container">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="card-image"
                  />
                </div>
                <div className="card-content">
                  <h3 className="card-name">{product.name}</h3>
                  <p className="card-category">{product.category}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="section-cta">
            <Link to="/products" className="btn-cta">
              Show More Products →
            </Link>
          </div>
        </div>
      </section>

      {/* Subscription Plans Section */}
      <section className="home-section subscription-plans">
        <div className="section-header">
          <h2 className="section-title">Subscription Plans</h2>
          <p className="section-subtitle">
            Choose the perfect plan for your family's fresh organic vegetable needs. The longer you subscribe, the more you save!
          </p>
        </div>

        <div className="plans-grid">
          {[
            {
              id: 'monthly',
              name: 'Monthly',
              price: '₹299/mo',
              duration: '1 Month',
              features: ['4 Organic Vegetable Bags', 'Dedicated Wellness Advisor', 'Recipe Support', 'Bag Customisation', 'Complimentary Farm Visit'],
              badge: 'POPULAR',
              badge_type: 'popular'
            },
            {
              id: 'quarterly',
              name: 'Quarterly',
              price: '₹799/mo',
              duration: '3 Months',
              features: ['12 Organic Vegetable Bags', 'Dedicated Wellness Advisor', 'Recipe Support', 'Bag Customisation', 'Farm Visit + Honey'],
              badge: 'RECOMMENDED',
              badge_type: 'recommended'
            },
            {
              id: 'semi-annual',
              name: 'Semi-Annual',
              price: '₹1,499/mo',
              duration: '6 Months',
              features: ['24 Organic Vegetable Bags', 'Dedicated Wellness Advisor', 'Recipe Support', 'Bag Customisation', 'Farm Visit + Premium'],
              badge: null
            },
            {
              id: 'annual',
              name: 'Annual',
              price: '₹2,799/mo',
              duration: '12 Months',
              features: ['48 Organic Vegetable Bags', 'Dedicated Wellness Advisor', 'Recipe Support', 'Bag Customisation', 'VIP Farm Visit + All'],
              badge: 'BEST VALUE',
              badge_type: 'best'
            }
          ].map((plan) => (
            <div key={plan.id} className={`plan-card ${plan.badge_type || ''}`}>
              {plan.badge && <div className="plan-badge">{plan.badge}</div>}
              
              <h3 className="plan-name">{plan.name}</h3>
              <p className="plan-duration">{plan.duration}</p>
              
              <div className="plan-pricing">
                <span className="plan-price">{plan.price}</span>
              </div>

              <ul className="plan-features">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="feature-item">
                    <span className="feature-icon">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link to="/subscriptions" className="plan-button">
                Order Now
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Premium Offerings Section */}
      <section className="home-section">
        <div className="premium-offerings" style={{ padding: '50px' }}>
          <div className="section-header">
            <h2 className="section-title">Premium Offerings</h2>
            <p className="section-subtitle">
              Enhance your healthy lifestyle with our carefully curated premium products sourced directly from organic farms.
            </p>
          </div>

          <div className="premium-grid">
            {[
              {
                name: 'A2 Pure Cow Ghee',
                price: '₹2,800',
                size: '1 kg',
                image: 'https://agrinests.com/cdn/shop/files/A2vedicGhee_2024-05-17T17_17_44.400Z.png?v=1715966268',
                features: ['Nutrient-Rich', 'Hand-churned', 'No Additives']
              },
              {
                name: 'Pure Raw Honey',
                price: '₹649',
                size: '300 gms',
                image: 'https://cdn-prod.medicalnewstoday.com/content/images/articles/324/324966/raw-honey-vs-regular-honey-on-table.jpg',
                features: ['100% Pure', 'Rich in Enzymes', 'No Sugar Added']
              },
              {
                name: 'DIY Microgreens Kit',
                price: '₹999',
                size: '1 Kit',
                image: 'https://integrishealth.org/-/media/blog/21-q3/oyh_microgreens.ashx?revision=7d364ff0-7c9a-4508-935d-6f49f4f7aa97',
                features: ['Easy DIY Kit', '7-10 Days Harvest', 'Packed with Nutrients']
              }
            ].map((product, idx) => (
              <div key={idx} className="premium-card">
                <div className="premium-image-container">
                  <img 
                    src={product.image}
                    alt={product.name}
                    className="premium-image"
                  />
                </div>
                <div className="premium-content">
                  <h3 className="premium-name">{product.name}</h3>
                  <div className="premium-pricing">
                    <span className="premium-price">{product.price}</span>
                    <span className="premium-size">for {product.size}</span>
                  </div>
                  <ul className="premium-features">
                    {product.features.map((feature, i) => (
                      <li key={i} className="premium-feature-item">
                        <span className="check-icon">✓</span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button className="premium-button">
                    Order Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="home-section">
        <div className="faq-section" style={{ padding: '50px' }}>
          <div className="section-header">
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="section-subtitle">
              Got questions? We've got answers! Find everything you need to know about our organic veggie baskets.
            </p>
          </div>

          <div className="faq-container">
            <div className="faqs-list">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className={`faq-item ${expandedFaq === idx ? 'expanded' : ''}`}
                >
                  <button
                    onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                    className="faq-button"
                  >
                    <p className="faq-question">{faq.question}</p>
                    <span className={`faq-icon ${expandedFaq === idx ? 'rotated' : ''}`}>
                      <MdExpandMore />
                    </span>
                  </button>
                  {expandedFaq === idx && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="home-section">
        <div className="home-cta">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Go Organic?</h2>
            <p className="cta-subtitle">
              Join thousands of happy customers enjoying fresh, healthy organic products delivered to their doorstep.
            </p>
            <Link to="/subscriptions" className="btn-cta-primary">
              Start Subscription Now →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
