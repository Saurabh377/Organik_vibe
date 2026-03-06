import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AiOutlineHeart, AiFillHeart } from 'react-icons/ai';
import { useAuth } from '../context/AuthContext';

function ProductCard({ product, onAddToCart = undefined, addToCart = undefined }) {
  const navigate = useNavigate();
  const { isAuthenticated, token } = useAuth();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const handleAddToCart = () => {
    setIsAddingToCart(true);
    const handler = onAddToCart || addToCart;
    if (handler) {
      handler(product);
    }
    setTimeout(() => setIsAddingToCart(false), 600);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setLoadingWishlist(true);
    try {
      const method = isWishlisted ? 'DELETE' : 'POST';
      const response = await fetch(`${API_URL}/wishlist/${product._id}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        setIsWishlisted(!isWishlisted);
      }
    } catch (err) {
      console.error('Error updating wishlist:', err);
    } finally {
      setLoadingWishlist(false);
    }
  };

  const discountPercent = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  // Get image URL
  const getImageUrl = () => {
    if (product.image && typeof product.image === 'string') {
      return product.image;
    }
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      return product.images[0];
    }
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f5f5f5" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" font-size="18" fill="%23999" text-anchor="middle" dy=".3em" font-family="sans-serif"%3ENo Image Available%3C/text%3E%3C/svg%3E';
  };

  const imageUrl = getImageUrl();

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };

  return (
    <div className="group card-lg h-full flex flex-col animate-fade-in hover:shadow-soft-xl transition-all">
      {/* Product Image */}
      <Link to={`/product/${product._id}`} className="overflow-hidden flex-1 relative bg-neutral-50 group-hover:bg-neutral-100 transition-colors">
        <div className="relative w-full h-64 overflow-hidden bg-neutral-100">
          {/* Skeleton Loader */}
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 animate-shimmer z-10" />
          )}

          {/* Main Product Image */}
          <img
            src={imageUrl}
            alt={product.name}
            onLoad={() => setImageLoaded(true)}
            onError={handleImageError}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />

          {/* Discount Badge */}
          {discountPercent > 0 && (
            <div className="absolute top-3 right-3 badge-discount animate-scale-in">
              {discountPercent}% OFF
            </div>
          )}

          {/* Organic Badge */}
          {product.organic && (
            <div className="absolute top-3 left-3 flex items-center gap-1 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
              <span>🌿</span>
              <span>Organic</span>
            </div>
          )}

          {/* Wishlist Button */}
          <button
            onClick={handleWishlist}
            disabled={loadingWishlist}
            className="absolute top-3 right-3 w-10 h-10 bg-white hover:bg-neutral-50 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all disabled:opacity-50"
            title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {isWishlisted ? (
              <AiFillHeart size={20} className="text-danger-500" />
            ) : (
              <AiOutlineHeart size={20} className="text-neutral-600" />
            )}
          </button>

          {/* Overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300" />
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1">
        {/* Product Badge */}
        {product.badge && (
          <div className="mb-2">
            <span className="inline-block badge bg-success-100 text-success-700 text-xs px-2 py-1 rounded-full font-semibold">
              {product.badge}
            </span>
          </div>
        )}

        {/* Product Name */}
        <Link to={`/product/${product._id}`} className="group/name">
          <h3 className="text-base font-semibold text-neutral-900 line-clamp-2 
                       group-hover/name:text-primary-600 transition-colors mb-2">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => (
              <span
                key={i}
                className={`text-lg ${
                  i < Math.floor(product.rating || 0)
                    ? 'text-yellow-400'
                    : 'text-neutral-300'
                }`}
              >
                ★
              </span>
            ))}
          </div>
          <span className="text-xs text-neutral-500">
            ({product.reviews?.length || 0} reviews)
          </span>
        </div>

        {/* Pricing */}
        <div className="flex items-baseline gap-3 mb-4">
          <span className="text-xl font-bold text-primary-600">₹{product.price}</span>
          {product.originalPrice && (
            <span className="text-sm text-neutral-500 line-through">
              ₹{product.originalPrice}
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={isAddingToCart}
          className={`w-full btn-primary mt-auto ${
            isAddingToCart ? 'scale-95 opacity-75' : ''
          } font-semibold py-2.5 transition-all duration-300`}
        >
          {isAddingToCart ? '✓ Added!' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;
