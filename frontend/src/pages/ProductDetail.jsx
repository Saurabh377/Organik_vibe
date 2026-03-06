/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { AiOutlineHeart, AiOutlinePlus, AiOutlineMinus, AiOutlineShoppingCart } from 'react-icons/ai';
import '../styles/ProductDetail.css';
import { productService } from '../services/productService';

function ProductDetail({ addToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('description');
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const data = await productService.getProductById(id);
      setProduct(data.product || data);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      addToCart({ ...product, quantity });
    }
  };

  const incrementQuantity = () => setQuantity(q => q + 1);
  const decrementQuantity = () => setQuantity(q => (q > 1 ? q - 1 : 1));

  if (loading) {
    return (
      <div className="product-detail-container">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="inline-block bg-gradient-to-r from-primary-600 to-success-600 rounded-full p-1 mb-4 animate-spin">
              <div className="bg-white rounded-full w-8 h-8"></div>
            </div>
            <p className="text-neutral-600 font-semibold">Loading product details...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail-container">
      {product ? (
        <div className="product-detail-wrapper animate-fade-in">
          {/* Product Gallery - Left Section */}
          <div className="product-gallery-section">
            <div className="product-gallery">
              <div className="gallery-main">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-cover rounded-3xl"
                />
              </div>
              
              {/* Wishlist Button */}
              <button 
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
              >
                <AiOutlineHeart size={24} />
              </button>
            </div>
          </div>

          {/* Product Info - Right Section */}
          <div className="product-info-section">
            <div className="product-info-card">
              {/* Badges */}
              <div className="badge-container">
                {product.organic && (
                  <span className="badge organic">🌱 Certified Organic</span>
                )}
                {product.originalPrice && (
                  <span className="badge discount">🎉 Sale</span>
                )}
              </div>

              {/* Product Title */}
              <h1 className="product-title">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="rating-section">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={i < Math.floor(product.rating) ? 'filled' : 'empty'}>
                      ⭐
                    </span>
                  ))}
                </div>
                <p className="review-count">
                  {product.rating} rating • {product.reviews?.length || 0} reviews
                </p>
              </div>

              {/* Pricing */}
              <div className="pricing-section">
                <div className="price-container">
                  <span className="current-price">₹{product.price}</span>
                  {product.originalPrice && (
                    <>
                      <span className="original-price">₹{product.originalPrice}</span>
                      <span className="discount-percent">
                        {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Divider */}
              <div className="divider"></div>

              {/* Product Meta */}
              <div className="product-meta">
                {product.origin && (
                  <div className="meta-item">
                    <span className="meta-label">📍 Origin:</span>
                    <span className="meta-value">{product.origin}</span>
                  </div>
                )}
                {product.category && (
                  <div className="meta-item">
                    <span className="meta-label">📦 Category:</span>
                    <span className="meta-value">{product.category}</span>
                  </div>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="quantity-section">
                <label className="quantity-label">Quantity</label>
                <div className="quantity-selector">
                  <button onClick={decrementQuantity} className="qty-btn">
                    <AiOutlineMinus size={18} />
                  </button>
                  <input 
                    type="number" 
                    min="1" 
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="qty-input"
                  />
                  <button onClick={incrementQuantity} className="qty-btn">
                    <AiOutlinePlus size={18} />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="actions-section">
                <button 
                  className="add-to-cart-btn group" 
                  onClick={handleAddToCart}
                >
                  <AiOutlineShoppingCart size={20} className="group-hover:scale-110 transition-transform" />
                  <span>Add to Cart</span>
                </button>
              </div>

              {/* Delivery Info */}
              <div className="delivery-info">
                <div className="info-item">
                  <span className="info-icon">🚚</span>
                  <span className="info-text">Free delivery on orders above ₹500</span>
                </div>
                <div className="info-item">
                  <span className="info-icon">✅</span>
                  <span className="info-text">Fresh guarantee or money back</span>
                </div>
              </div>
            </div>

            {/* Tabs Section */}
            <div className="tabs-section">
              <div className="tabs-header">
                <button 
                  className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`}
                  onClick={() => setActiveTab('description')}
                >
                  Description
                </button>
                <button 
                  className={`tab-btn ${activeTab === 'benefits' ? 'active' : ''}`}
                  onClick={() => setActiveTab('benefits')}
                >
                  Benefits
                </button>
                <button 
                  className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
                  onClick={() => setActiveTab('reviews')}
                >
                  Reviews
                </button>
              </div>

              <div className="tab-content">
                {activeTab === 'description' && (
                  <div className="content-item">
                    <p>{product.description || 'No description available'}</p>
                  </div>
                )}
                {activeTab === 'benefits' && (
                  <div className="content-item">
                    <ul className="benefits-list">
                      <li>✓ Hand-picked from trusted organic farms</li>
                      <li>✓ Pesticide-free and chemical-free</li>
                      <li>✓ Rich in natural nutrients</li>
                      <li>✓ Sustainably grown with care</li>
                    </ul>
                  </div>
                )}
                {activeTab === 'reviews' && (
                  <div className="content-item">
                    {product.reviews?.length > 0 ? (
                      <div className="reviews-list">
                        {product.reviews.map((review, idx) => (
                          <div key={idx} className="review-item">
                            <p className="reviewer-name">{review.author}</p>
                            <p className="review-text">{review.text}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-neutral-500">No reviews yet. Be the first to review!</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-96">
          <div className="text-7xl mb-6">🔍</div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent mb-3">
            Product Not Found
          </h2>
          <p className="text-neutral-600 text-center max-w-sm">
            The product you're looking for doesn't exist or has been removed.
          </p>
        </div>
      )}
    </div>
  );
}

export default ProductDetail;
