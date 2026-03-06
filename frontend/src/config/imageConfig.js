/**
 * Image Configuration for OrganiK Vibes
 * Contains image URLs from free sources (Pexels, Unsplash, Pixabay)
 * Download URLs - save images locally then reference them
 */


export const IMAGE_SOURCES = {
  PEXELS: 'https://www.pexels.com',
  UNSPLASH: 'https://unsplash.com',
  PIXABAY: 'https://pixabay.com'
};

// Logo options - use one or create custom
export const LOGO_CONFIG = {
 
  // human-readable text used for alt attributes and fallback
  colors: {
    primary: '#2D5016',
    accent: '#4CAF50',
    light: '#A8D5BA'
  },
  // desired display dimensions for the logo (pixels)
  // components can read these values and adjust the container size accordingly
  dimensions: {
    width: 50,
    height: 50
  },
  // this path must be relative to the \"public\" folder in your React app
  // place the logo file (PNG/SVG) under public/images/logo/ and update name below
  localPath: '/images/logo/OrganicV.png',
};

// Vegetable Images - High-quality realistic vegetables
export const VEGETABLE_IMAGES = {
  tomato: {
    name: 'Fresh Tomatoes',
    local: '/images/vegetables/tomato-vine.jpg',
      pexels: 'https://images.pexels.com/photos/5561355/pexels-photo-5561355.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Fresh, ripe, organic tomatoes',
    tags: ['red', 'juicy', 'round']
  },
  radish: {
    name: 'Organic Radishes',
    local: '/images/vegetables/radish-fresh.jpg',
      pexels: 'https://images.pexels.com/photos/9301/healthy-vegetables-restaurant-nature.jpg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Fresh radishes with soil',
    tags: ['red', 'peppery', 'crisp']
  },
  lettuce: {
    name: 'Fresh Green Lettuce',
    local: '/images/vegetables/lettuce-field.jpg',
      pexels: 'https://images.pexels.com/photos/89267/pexels-photo-89267.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Leafy green lettuce rows',
    tags: ['green', 'leafy', 'crisp']
  },
  spinach: {
    name: 'Organic Spinach',
    local: '/images/vegetables/spinach-green.jpg',
      unsplash: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd94837?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Nutrient-rich green spinach',
    tags: ['green', 'leafy', 'healthy']
  },
  carrot: {
    name: 'Orange Carrots',
    local: '/images/vegetables/carrot-fresh.jpg',
      unsplash: 'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Sweet, crunchy organic carrots',
    tags: ['orange', 'sweet', 'beta-carotene']
  },
  broccoli: {
    name: 'Fresh Broccoli',
    local: '/images/vegetables/broccoli-green.jpg',
      unsplash: 'https://images.unsplash.com/photo-1584868600529-0a30c4c1af59?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh green broccoli florets',
    tags: ['green', 'cruciferous', 'calcium']
  },
  cucumber: {
    name: 'Fresh Cucumbers',
    local: '/images/vegetables/cucumber-fresh.jpg',
      pexels: 'https://images.pexels.com/photos/3407854/pexels-photo-3407854.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Fresh, crisp cucumbers from greenhouse',
    tags: ['green', 'crisp', 'hydrating']
  },
  capsicum: {
    name: 'Colorful Capsicum',
    local: '/images/vegetables/capsicum-colors.jpg',
      unsplash: 'https://images.unsplash.com/photo-1599599810471-cc4e440f7d4f?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Mix of red, yellow, and green capsicum',
    tags: ['colorful', 'sweet', 'vitamin-c']
  },
  onion: {
    name: 'Fresh Onions',
    local: '/images/vegetables/onion-bunch.jpg',
      pexels: 'https://images.pexels.com/photos/2324045/pexels-photo-2324045.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Golden, fresh organic onions',
    tags: ['golden', 'round', 'aromatic']
  },
  potato: {
    name: 'Organic Potatoes',
    local: '/images/vegetables/potato-harvest.jpg',
      unsplash: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh harvested organic potatoes',
    tags: ['brown', 'starchy', 'earthy']
  },
  cauliflower: {
    name: 'Fresh Cauliflower',
    local: '/images/vegetables/cauliflower-white.jpg',
      unsplash: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh white cauliflower florets',
    tags: ['white', 'cruciferous', 'nutritious']
  },
  peas: {
    name: 'Organic Green Peas',
    local: '/images/vegetables/peas-green.jpg',
      unsplash: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd94837?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh organic green peas',
    tags: ['green', 'sweet', 'protein-rich']
  },
  beans: {
    name: 'Fresh Green Beans',
    local: '/images/vegetables/beans-green.jpg',
      unsplash: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh green beans from farm',
    tags: ['green', 'tender', 'vegetable']
  },
  cabbage: {
    name: 'Organic Cabbage',
    local: '/images/vegetables/cabbage-purple.jpg',
      unsplash: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd94837?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh organic purple/green cabbage',
    tags: ['purple', 'crunchy', 'coleslaw']
  },
  beetroot: {
    name: 'Organic Beetroot',
    local: '/images/vegetables/beetroot-red.jpg',
      unsplash: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh organic beetroots with greens',
    tags: ['red', 'earthy', 'nutritious']
  },
  pumpkin: {
    name: 'Organic Pumpkin',
    local: '/images/vegetables/pumpkin-orange.jpg',
      unsplash: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh organic pumpkins',
    tags: ['orange', 'seasonal', 'versatile']
  },
  zucchini: {
    name: 'Fresh Zucchini',
    local: '/images/vegetables/zucchini-green.jpg',
      unsplash: 'https://images.unsplash.com/photo-1584868600529-0a30c4c1af59?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh green zucchini squash',
    tags: ['green', 'tender', 'low-carb']
  },
  eggplant: {
    name: 'Fresh Eggplant',
    local: '/images/vegetables/eggplant-purple.jpg',
      unsplash: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh organic eggplants/brinjal',
    tags: ['purple', 'tender', 'versatile']
  },
  mushroom: {
    name: 'Organic Mushrooms',
    local: '/images/vegetables/mushroom-white.jpg',
      unsplash: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80',
    description: 'Fresh organic white button mushrooms',
    tags: ['white', 'earthy', 'umami']
  }
};

// Farming & Agriculture Images - Realistic farm scenes
export const FARMING_IMAGES = {
  farm_landscape: {
    name: 'Crop Field Landscape',
    local: '/images/farming/field-landscape.jpg',
    pexels: 'https://images.pexels.com/photos/1443867/pexels-photo-1443867.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop',
    description: 'Wide view of farmland with rows of crops under sunset',
    category: 'landscape'
  },
  farmer_harvesting: {
    name: 'Farmer Harvesting Vegetables',
    local: '/images/farming/farmer-harvest.jpg',
    pexels: 'https://images.pexels.com/photos/5529604/pexels-photo-5529604.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Farmers picking vegetables during harvest season',
    category: 'harvest'
  },
  greenhouse_interior: {
    name: 'Greenhouse with Plants',
    local: '/images/farming/greenhouse-plants.jpg',
    pexels: 'https://images.pexels.com/photos/2886937/pexels-photo-2886937.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Vibrant interior of greenhouse filled with fresh plants',
    category: 'greenhouse'
  },
  farmer_working: {
    name: 'Farmer in Field',
    local: '/images/farming/farmer-working-field.jpg',
    pexels: 'https://images.pexels.com/photos/1084540/pexels-photo-1084540.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Farmer tending to vegetables in lush plantation',
    category: 'farming'
  },
  aerial_crops: {
    name: 'Aerial View of Crops',
    local: '/images/farming/aerial-field.jpg',
    pexels: 'https://images.pexels.com/photos/1081912/pexels-photo-1081912.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop',
    description: 'Aerial photography of green field with organized patterns',
    category: 'landscape'
  },
  planting_soil: {
    name: 'Planting in Soil',
    local: '/images/farming/hands-planting.jpg',
    pexels: 'https://images.pexels.com/photos/169523/pexels-photo-169523.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Close-up of person planting seeds in soil',
    category: 'planting'
  },
  tomato_greenhouse: {
    name: 'Tomatoes in Greenhouse',
    local: '/images/farming/tomato-greenhouse.jpg',
    pexels: 'https://images.pexels.com/photos/2818573/pexels-photo-2818573.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Rows of ripe cherry tomatoes in greenhouse',
    category: 'greenhouse'
  },
  organic_farming: {
    name: 'Organic Farm Field',
    local: '/images/farming/organic-field.jpg',
    pexels: 'https://images.pexels.com/photos/1517195/pexels-photo-1517195.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Lush organic cropland showcasing agricultural beauty',
    category: 'landscape'
  },
  woman_gardening: {
    name: 'Woman Gardening',
    local: '/images/farming/woman-gardening.jpg',
    pexels: 'https://images.pexels.com/photos/1023397/pexels-photo-1023397.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Young woman harvesting greens in her garden',
    category: 'harvest'
  },
  corn_field: {
    name: 'Vibrant Cornfield',
    local: '/images/farming/corn-field.jpg',
    pexels: 'https://images.pexels.com/photos/1112080/pexels-photo-1112080.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    description: 'Lush corn plants growing in field under sunny day',
    category: 'crops'
  }
};

// Hero/Banner Images - Large promotional images
export const HERO_IMAGES = {
  organic_banner: {
    local: '/images/hero/organic-banner.jpg',
    unsplash: 'https://images.unsplash.com/photo-1540426551206-8c5bffc6f5b3?auto=format&fit=crop&w=1920&h=600&q=80',
    description: 'Organic farming banner'
  },
  farm_to_table: {
    local: '/images/hero/farm-to-table.jpg',
    unsplash: 'https://images.unsplash.com/photo-1488622446900-95aa5aaf0bdc?auto=format&fit=crop&w=1920&h=600&q=80',
    description: 'Farm to table sustainability'
  },
  sustainability: {
    local: '/images/hero/sustainability.jpg',
    unsplash: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1920&h=600&q=80',
    description: 'Food sustainability'
  }
};

/**
 * Helper function to get image URL with fallback
 * @param {Object} imageConfig - Image configuration object
 * @param {boolean} preferLocal - Prefer local images if available
 * @returns {string} Image URL
 */
export const getImageUrl = (imageConfig, preferLocal = true) => {
  if (!imageConfig) return '';
  
  // If preferLocal and local path exists, use it
  if (preferLocal && imageConfig.local) {
    return imageConfig.local;
  }
  
  // Try sources in order: local, pexels, unsplash, pixabay
  return imageConfig.local || 
         imageConfig.pexels || 
         imageConfig.unsplash || 
         imageConfig.pixabay || 
         '/images/placeholder.jpg';
};

/**
 * Get all vegetable images
 * @returns {Array} Array of vegetable image objects
 */
export const getAllVegetableImages = () => {
  return Object.values(VEGETABLE_IMAGES);
};

/**
 * Get all farming images
 * @returns {Array} Array of farming image objects
 */
export const getAllFarmingImages = () => {
  return Object.values(FARMING_IMAGES);
};

/**
 * Get random image from category
 * @param {string} category - 'vegetables', 'farming', or 'hero'
 * @returns {Object} Random image object
 */
export const getRandomImage = (category) => {
  let images = [];
  
  switch(category.toLowerCase()) {
    case 'vegetables':
      images = getAllVegetableImages();
      break;
    case 'farming':
      images = getAllFarmingImages();
      break;
    case 'hero':
      images = Object.values(HERO_IMAGES);
      break;
    default:
      return null;
  }
  
  return images[Math.floor(Math.random() * images.length)];
};
/* eslint import/no-anonymous-default-export: [2, {"allowObject": true}] */

export default {
  IMAGE_SOURCES,
  LOGO_CONFIG,
  VEGETABLE_IMAGES,
  FARMING_IMAGES,
  HERO_IMAGES,
  getImageUrl,
  getAllVegetableImages,
  getAllFarmingImages,
  getRandomImage
};
