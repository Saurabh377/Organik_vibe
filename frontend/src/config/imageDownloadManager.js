/**
 * Image Download Manager
 * Provides organized image URLs and download instructions
 * All images are from FREE sources (no subscription required)
 */

// VEGETABLE IMAGES - From FREE sources
export const VEGETABLE_DOWNLOAD_URLS = {
  // TOMATOES
  tomato_vine: {
    name: 'Tomato Vine - Fresh',
    pexels: 'https://images.pexels.com/photos/5561355/pexels-photo-5561355.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    unsplash: 'https://images.unsplash.com/photo-1361512527437-d8d36a85fc54?auto=format&fit=crop&w=1200&h=800&q=80',
    filename: 'tomato-vine.jpg',
    folder: 'vegetables',
    source: 'Pexels',
    sourceUrl: 'https://www.pexels.com/photo/person-holding-a-tomato-5561355/',
    attribution: 'Free to use with no attribution required'
  },

  // LEAFY GREENS
  spinach_green: {
    name: 'Green Spinach Field',
    pexels: 'https://images.pexels.com/photos/89267/pexels-photo-89267.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'spinach-green.jpg',
    folder: 'vegetables',
    source: 'Pexels',
    sourceUrl: 'https://www.pexels.com/photo/green-plants-field-89267/'
  },

  lettuce_field: {
    name: 'Lettuce Field Row',
    pexels: 'https://images.pexels.com/photos/1443867/pexels-photo-1443867.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'lettuce-field.jpg',
    folder: 'vegetables',
    source: 'Pexels',
    sourceUrl: 'https://www.pexels.com/photo/lettuce-field-near-cornfield-1443867/'
  },

  // ORANGE VEGETABLES
  carrot_fresh: {
    name: 'Fresh Orange Carrots',
    unsplash: 'https://images.unsplash.com/photo-1586348943529-0a30c4c1af59?auto=format&fit=crop&w=1200&h=800&q=80',
    pexels: 'https://images.pexels.com/photos/121629/pexels-photo-121629.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'carrot-fresh.jpg',
    folder: 'vegetables',
    source: 'Unsplash'
  },

  // GREEN CRUCIFEROUS
  broccoli_green: {
    name: 'Fresh Green Broccoli',
    unsplash: 'https://images.unsplash.com/photo-1584868600529-0a30c4c1af59?auto=format&fit=crop&w=1200&h=800&q=80',
    filename: 'broccoli-green.jpg',
    folder: 'vegetables',
    source: 'Unsplash'
  },

  // CUCUMBERS
  cucumber_fresh: {
    name: 'Fresh Green Cucumbers',
    pexels: 'https://images.pexels.com/photos/3407854/pexels-photo-3407854.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'cucumber-fresh.jpg',
    folder: 'vegetables',
    source: 'Pexels'
  },

  // COLORFUL PEPPERS
  capsicum_colors: {
    name: 'Colorful Capsicum Peppers',
    unsplash: 'https://images.unsplash.com/photo-1599599810471-cc4e440f7d4f?auto=format&fit=crop&w=1200&h=800&q=80',
    filename: 'capsicum-colors.jpg',
    folder: 'vegetables',
    source: 'Unsplash'
  },

  // ONIONS
  onion_bunch: {
    name: 'Fresh Golden Onions',
    pexels: 'https://images.pexels.com/photos/2324045/pexels-photo-2324045.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'onion-bunch.jpg',
    folder: 'vegetables',
    source: 'Pexels'
  },

  // POTATOES
  potato_harvest: {
    name: 'Potatoes Harvest',
    unsplash: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&h=800&q=80',
    filename: 'potato-harvest.jpg',
    folder: 'vegetables',
    source: 'Unsplash'
  },

  // RADISHES
  radish_fresh: {
    name: 'Fresh Radishes with Soil',
    pexels: 'https://images.pexels.com/photos/9301/healthy-vegetables-restaurant-nature.jpg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'radish-fresh.jpg',
    folder: 'vegetables',
    source: 'Pexels'
  }
};

// FARMING & AGRICULTURE IMAGES
export const FARMING_DOWNLOAD_URLS = {
  // FIELD LANDSCAPE
  field_landscape: {
    name: 'Crop Field Landscape with Sunset',
    pexels: 'https://images.pexels.com/photos/1443867/pexels-photo-1443867.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop',
    filename: 'field-landscape.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'landscape'
  },

  // HARVEST
  farm_harvest: {
    name: 'Farmers Harvesting Vegetables',
    pexels: 'https://images.pexels.com/photos/5529604/pexels-photo-5529604.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'farm-harvest.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'harvest'
  },

  // GREENHOUSE
  greenhouse_plants: {
    name: 'Greenhouse with Fresh Plants',
    pexels: 'https://images.pexels.com/photos/2886937/pexels-photo-2886937.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'greenhouse-plants.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'greenhouse'
  },

  // FARMER WORKING
  farmer_working_field: {
    name: 'Farmer Tending to Plants',
    pexels: 'https://images.pexels.com/photos/1084540/pexels-photo-1084540.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'farmer-working-field.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'farming'
  },

  // AERIAL VIEW
  aerial_field: {
    name: 'Aerial View of Crop Field',
    pexels: 'https://images.pexels.com/photos/1081912/pexels-photo-1081912.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop',
    filename: 'aerial-field.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'landscape'
  },

  // PLANTING
  hands_planting: {
    name: 'Hands Planting in Soil',
    pexels: 'https://images.pexels.com/photos/169523/pexels-photo-169523.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'hands-planting.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'planting'
  },

  // TOMATO GREENHOUSE
  tomato_greenhouse: {
    name: 'Tomatoes in Greenhouse',
    pexels: 'https://images.pexels.com/photos/2818573/pexels-photo-2818573.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'tomato-greenhouse.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'greenhouse'
  },

  // ORGANIC FIELD
  organic_field: {
    name: 'Organic Farm Cropland',
    pexels: 'https://images.pexels.com/photos/1517195/pexels-photo-1517195.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'organic-field.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'landscape'
  },

  // WOMAN GARDENING
  woman_gardening: {
    name: 'Woman Harvesting Greens',
    pexels: 'https://images.pexels.com/photos/1023397/pexels-photo-1023397.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'woman-gardening.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'harvest'
  },

  // CORN FIELD
  corn_field: {
    name: 'Vibrant Cornfield',
    pexels: 'https://images.pexels.com/photos/1112080/pexels-photo-1112080.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop',
    filename: 'corn-field.jpg',
    folder: 'farming',
    source: 'Pexels',
    type: 'crops'
  }
};

// HERO/BANNER IMAGES
export const HERO_DOWNLOAD_URLS = {
  organic_banner: {
    name: 'Organic Farming Banner',
    unsplash: 'https://images.unsplash.com/photo-1540426551206-8c5bffc6f5b3?auto=format&fit=crop&w=1920&h=600&q=80',
    filename: 'organic-banner.jpg',
    folder: 'hero',
    source: 'Unsplash',
    type: 'banner'
  },

  farm_to_table: {
    name: 'Farm to Table Sustainability',
    unsplash: 'https://images.unsplash.com/photo-1488622446900-95aa5aaf0bdc?auto=format&fit=crop&w=1920&h=600&q=80',
    filename: 'farm-to-table.jpg',
    folder: 'hero',
    source: 'Unsplash',
    type: 'banner'
  },

  sustainability: {
    name: 'Food Sustainability',
    unsplash: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1920&h=600&q=80',
    filename: 'sustainability.jpg',
    folder: 'hero',
    source: 'Unsplash',
    type: 'banner'
  }
};

/**
 * Get all downloadable images
 */
export const getAllDownloadableImages = () => {
  return {
    vegetables: Object.values(VEGETABLE_DOWNLOAD_URLS),
    farming: Object.values(FARMING_DOWNLOAD_URLS),
    hero: Object.values(HERO_DOWNLOAD_URLS)
  };
};

/**
 * Get download instructions in markdown format
 */
export const getDownloadInstructions = () => {
  const allImages = getAllDownloadableImages();
  const totalImages = 
    allImages.vegetables.length + 
    allImages.farming.length + 
    allImages.hero.length;

  return `
# OrganiK Vibes - Image Download Instructions

## Total Images to Download: ${totalImages}

### VEGETABLES (${allImages.vegetables.length} images)
${allImages.vegetables.map(img => 
  `- **${img.name}**
  - URL: ${img.pexels || img.unsplash}
  - Save as: \`frontend/public/images/vegetables/${img.filename}\`
`).join('\n')}

### FARMING & AGRICULTURE (${allImages.farming.length} images)
${allImages.farming.map(img => 
  `- **${img.name}**
  - URL: ${img.pexels || img.unsplash}
  - Save as: \`frontend/public/images/farming/${img.filename}\`
`).join('\n')}

### HERO/BANNER (${allImages.hero.length} images)
${allImages.hero.map(img => 
  `- **${img.name}**
  - URL: ${img.unsplash}
  - Save as: \`frontend/public/images/hero/${img.filename}\`
`).join('\n')}

### Download Method 1: Manual (Recommended for verification)
1. Right-click on each URL above
2. Select "Save image as..."
3. Choose the specified folder and filename
4. Repeat for all images

### Download Method 2: Using Browser Console
Paste this into browser console to copy all URLs:
\`\`\`javascript
const images = ${JSON.stringify(allImages, null, 2)};
images.vegetables.forEach(img => console.log(img.pexels || img.unsplash));
images.farming.forEach(img => console.log(img.pexels || img.unsplash));
images.hero.forEach(img => console.log(img.unsplash));
\`\`\`

### Download Method 3: Using Command Line (PowerShell)
\`\`\`powershell
# Download vegetables
$vegetableUrls = @(
${allImages.vegetables.map(img => `  "${img.pexels || img.unsplash}"`).join(',\n')}
)

$vegetableUrls | ForEach-Object {
  $filename = $_ -split '/' | Select-Object -Last 1
  Invoke-WebRequest -Uri $_ -OutFile "frontend\\public\\images\\vegetables\\$filename"
}
\`\`\`

## All images are FREE and require NO attribution!
`;
};
/* eslint import/no-anonymous-default-export: [2, {"allowObject": true}] */

export default {
  VEGETABLE_DOWNLOAD_URLS,
  FARMING_DOWNLOAD_URLS,
  HERO_DOWNLOAD_URLS,
  getAllDownloadableImages,
  getDownloadInstructions
};
