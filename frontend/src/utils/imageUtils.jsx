/**
 * Image Loading Utilities for OrganiK Vibes
 * Handles image loading, fallbacks, and optimization
 */

/**
 * Get appropriate image URL with fallback logic
 * @param {string} localPath - Local image path
 * @param {string} remoteUrl - Remote image URL (from Pexels, Unsplash, etc.)
 * @param {string} fallback - Fallback URL
 * @returns {string} Image URL to use
 */
export const getImageUrl = (localPath, remoteUrl, fallback = '/images/placeholder.jpg') => {
  // Prefer local images if they exist
  if (localPath && localPath.startsWith('/')) {
    return localPath;
  }
  
  // Fall back to remote URL
  if (remoteUrl && remoteUrl.startsWith('http')) {
    return remoteUrl;
  }
  
  // Final fallback
  return fallback;
};

/**
 * Handle image load error with fallback
 * @param {Event} event - Image load error event
 * @param {string} fallbackUrl - Fallback image URL
 */
export const handleImageError = (event, fallbackUrl = '') => {
  if (fallbackUrl) {
    event.target.src = fallbackUrl;
  } else {
    // Inline SVG placeholder
    event.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f5f5f5" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" font-size="18" fill="%23999" text-anchor="middle" dy=".3em" font-family="sans-serif"%3EImage Not Available%3C/text%3E%3C/svg%3E';
  }
};

/**
 * Preload image for better UX
 * @param {string} src - Image source URL
 * @returns {Promise} Promise that resolves when image is loaded
 */
export const preloadImage = (src) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(src);
    img.onerror = reject;
    img.src = src;
  });
};

/**
 * Create responsive image srcset for better performance
 * @param {string} imagePath - Base image path
 * @returns {string} Srcset string
 */
export const createImageSrcSet = (imagePath) => {
  if (!imagePath.startsWith('http')) {
    return imagePath;
  }
  
  // For external URLs, add size parameter if supported
  const separator = imagePath.includes('?') ? '&' : '?';
  return `${imagePath}${separator}w=300 300w, ${imagePath}${separator}w=600 600w, ${imagePath}${separator}w=1200 1200w`;
};

/**
 * Generate optimization URL for image service
 * @param {string} url - Original image URL
 * @param {number} width - Desired width
 * @param {number} height - Desired height
 * @returns {string} Optimized URL
 */
export const optimizeImageUrl = (url, width = 800, height = 600) => {
  if (url.includes('pexels.com')) {
    return `${url}?auto=compress&cs=tinysrgb&w=${width}&h=${height}&fit=crop`;
  }
  
  if (url.includes('unsplash.com')) {
    return `${url}?auto=format&fit=crop&w=${width}&h=${height}&q=80`;
  }
  
  if (url.includes('pixabay.com')) {
    return url; // Pixabay doesn't support URL parameters
  }
  
  return url;
};

/**
 * Get best image source from array of sources
 * @param {Array} sources - Array of image URLs
 * @returns {string} Best available image source
 */
export const getBestImageSource = (sources = []) => {
  if (!Array.isArray(sources) || sources.length === 0) {
    return '/images/placeholder.jpg';
  }
  
  // Prefer local images first
  const localImage = sources.find(src => src && src.startsWith('/'));
  if (localImage) return localImage;
  
  // Then prefer HTTPS URLs
  const httpsImage = sources.find(src => src && src.startsWith('https'));
  if (httpsImage) return httpsImage;
  
  // Fallback to first available
  return sources.find(src => src) || '/images/placeholder.jpg';
};

/**
 * Create image component props with all optimizations
 * @param {Object} config - Image configuration object
 * @returns {Object} Props for img element
 */
export const createImageProps = (config = {}) => {
  const {
    src,
    alt = 'OrganiK Vibes Product',
    title = '',
    width = 'auto',
    height = 'auto',
    className = '',
    loading = 'lazy',
    onError,
    onLoad
  } = config;
  
  return {
    src: src || '/images/placeholder.jpg',
    alt,
    title,
    width,
    height,
    className,
    loading,
    onError: onError || ((e) => handleImageError(e)),
    onLoad
  };
};

/**
 * Image cache manager to avoid redundant loads
 */
export const ImageCache = {
  cache: new Map(),
  
  set: (key, value) => {
    ImageCache.cache.set(key, value);
  },
  
  get: (key) => {
    return ImageCache.cache.get(key);
  },
  
  has: (key) => {
    return ImageCache.cache.has(key);
  },
  
  clear: () => {
    ImageCache.cache.clear();
  }
};
/* eslint import/no-anonymous-default-export: [2, {"allowObject": true}] */

export default {
  getImageUrl,
  handleImageError,
  preloadImage,
  createImageSrcSet,
  optimizeImageUrl,
  getBestImageSource,
  createImageProps,
  ImageCache
};
