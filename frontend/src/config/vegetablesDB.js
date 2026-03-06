/**
 * Detailed Vegetables Database with Images
 * Includes farming information, nutritional benefits, and beautiful images
 */

import { VEGETABLE_IMAGES } from '../config/imageConfig.js';

export const VEGETABLES_DB = {
  tomato: {
    id: 'tomato',
    name: 'Fresh Organic Tomatoes',
    scientificName: 'Solanum lycopersicum',
    price: 60,
    originalPrice: 80,
    category: 'vegetables',
    subcategory: 'fruits-vegetables',
    image: VEGETABLE_IMAGES.tomato.local,
    images: [
      VEGETABLE_IMAGES.tomato.local,
      VEGETABLE_IMAGES.tomato.pexels
    ],
    description: 'Ripe, juicy, pesticide-free tomatoes from certified organic farms. Hand-picked for perfect ripeness.',
    longDescription: `Our organic tomatoes are grown without synthetic pesticides or fertilizers, using traditional farming methods combined with modern sustainable practices. Each tomato is carefully harvested at optimal ripeness to ensure maximum flavor and nutritional content.

Key Features:
- 100% organic cultivation
- No synthetic chemicals
- Rich in lycopene and antioxidants
- Hand-picked for quality
- Fresh from farm to table within 24-48 hours`,
    
    stock: 45,
    rating: 4.8,
    reviews: 245,
    organic: true,
    certifications: ['APEDA', 'Organic Certified', 'NPOP'],
    origin: 'Nashik, Maharashtra',
    farmingInfo: {
      season: 'Year-round',
      soilType: 'Well-drained loamy soil',
      waterRequirement: 'Regular, drip irrigation',
      growthPeriod: '60-85 days',
      harvestMethod: 'Hand-picked at full ripeness'
    },
    nutrition: {
      per100g: {
        calories: 18,
        protein: '0.9g',
        carbs: '3.9g',
        fiber: '1.2g',
        vitaminC: '10%',
        potassium: '7%',
        lycopene: 'High'
      }
    },
    benefits: [
      'Rich in lycopene - powerful antioxidant',
      'Supports heart health',
      'Good source of vitamins A, C, K',
      'Contains potassium for blood pressure',
      'Anti-inflammatory properties'
    ],
    storage: 'Store at room temperature away from sunlight. Once ripe, can be refrigerated for 5-7 days.',
    recipes: [
      'Fresh salad',
      'Pasta sauce',
      'Tomato soup',
      'Gazpacho',
      'Pizza topping'
    ],
    tags: ['red', 'juicy', 'round', 'summer', 'versatile'],
    bestUsedBy: '7 days',
    weight: '150-200g per piece',
    minOrder: 1
  },

  spinach: {
    id: 'spinach',
    name: 'Organic Spinach (Palak)',
    scientificName: 'Spinacia oleracea',
    price: 40,
    category: 'vegetables',
    subcategory: 'leafy-greens',
    image: VEGETABLE_IMAGES.spinach.local,
    images: [
      VEGETABLE_IMAGES.spinach.local,
      VEGETABLE_IMAGES.spinach.unsplash
    ],
    description: 'Fresh, nutrient-rich spinach leaves. Rich in iron and vitamins. Perfect for salads, smoothies, and cooking.',
    longDescription: `Premium organic spinach packed with essential nutrients. Grown using regenerative farming practices that enhance soil health and ecosystem sustainability. Our spinach is harvested at peak tenderness for optimal taste and nutrition.

Highlights:
- High in iron and calcium
- Rich in antioxidants
- Fresh and tender leaves
- No pesticide residues
- Sustainably grown`,
    
    stock: 30,
    rating: 4.7,
    reviews: 182,
    organic: true,
    certifications: ['APEDA', 'NPOP'],
    origin: 'Punjab',
    farmingInfo: {
      season: 'October to March',
      soilType: 'Rich loamy soil with compost',
      waterRequirement: 'Regular watering, well-drained',
      growthPeriod: '50-70 days',
      harvestMethod: 'Hand-picked leaves'
    },
    nutrition: {
      per100g: {
        calories: 23,
        protein: '2.7g',
        carbs: '3.6g',
        fiber: '2.2g',
        iron: '16%',
        calcium: '9%',
        vitaminK: '270%'
      }
    },
    benefits: [
      'Excellent source of Iron',
      'Rich in Vitamin K',
      'Supports bone health',
      'High in antioxidants',
      'Good for eye health',
      'Aids digestion'
    ],
    storage: 'Keep in refrigerator in plastic bag. Best used within 3-5 days.',
    recipes: [
      'Spinach curry',
      'Green smoothie',
      'Salad base',
      'Pasta filling',
      'Soup'
    ],
    tags: ['green', 'leafy', 'healthy', 'iron-rich', 'superfood'],
    bestUsedBy: '5 days',
    weight: 'Bunch 200g',
    minOrder: 1
  },

  carrot: {
    id: 'carrot',
    name: 'Orange Carrots',
    scientificName: 'Daucus carota subsp. sativus',
    price: 35,
    originalPrice: 50,
    category: 'vegetables',
    subcategory: 'root-vegetables',
    image: VEGETABLE_IMAGES.carrot.local,
    images: [
      VEGETABLE_IMAGES.carrot.local,
      VEGETABLE_IMAGES.carrot.unsplash
    ],
    description: 'Sweet, crunchy organic carrots. Perfect for salads and cooking. Rich in beta-carotene.',
    longDescription: `Organically grown carrots with superior taste and nutrition. Our carrots are grown in mineral-rich soil without chemical pesticides. The natural sweetness develops fully under the warm sun, making them perfect for raw consumption or cooking.

Why Choose Our Carrots:
- No artificial preservatives
- High in beta-carotene
- Sweet and tender
- Perfect for juicing
- Long shelf life`,
    
    stock: 60,
    rating: 4.6,
    reviews: 198,
    organic: true,
    certifications: ['APEDA', 'Organic Certified'],
    origin: 'Himachal Pradesh',
    farmingInfo: {
      season: 'Year-round',
      soilType: 'Deep, well-drained soil',
      waterRequirement: 'Moderate watering',
      growthPeriod: '70-80 days',
      harvestMethod: 'Machine-assisted, hand-sorted'
    },
    nutrition: {
      per100g: {
        calories: 41,
        protein: '0.9g',
        carbs: '10g',
        fiber: '2.8g',
        betaCarotene: 'Very High',
        vitaminA: '184%',
        potassium: '6%'
      }
    },
    benefits: [
      'Excellent source of beta-carotene',
      'Supports eye health',
      'Good for skin',
      'Aids digestion',
      'Natural sweetness',
      'Immune support'
    ],
    storage: 'Keep in cool, dark place. Remove greens before storing. Lasts 3-4 weeks in cool storage.',
    recipes: [
      'Fresh juice',
      'Carrot cake',
      'Stir-fry',
      'Vegetable soup',
      'Raw snack'
    ],
    tags: ['orange', 'sweet', 'crunchy', 'beta-carotene', 'root-vegetable'],
    bestUsedBy: '3 weeks',
    weight: '150-200g per piece',
    minOrder: 1
  },

  broccoli: {
    id: 'broccoli',
    name: 'Fresh Green Broccoli',
    scientificName: 'Brassica oleracea italica',
    price: 85,
    category: 'vegetables',
    subcategory: 'cruciferous',
    image: VEGETABLE_IMAGES.broccoli.local,
    images: [
      VEGETABLE_IMAGES.broccoli.local,
      VEGETABLE_IMAGES.broccoli.unsplash
    ],
    description: 'Calcium-rich broccoli florets. Excellent for healthy meals. Fresh from high-altitude farms.',
    longDescription: `Premium organic broccoli cultivated in the cool, clean air of hill stations. The natural conditions produce dense, richly colored florets packed with nutrients. Each head is carefully inspected for quality before harvesting.

Special Features:
- Grown at high altitude
- Dense, compact florets
- Bright green color
- No chemical residues
- High nutritional value`,
    
    stock: 25,
    rating: 4.9,
    reviews: 156,
    organic: true,
    certifications: ['APEDA', 'Organic Certified'],
    origin: 'Ooty, Tamil Nadu',
    farmingInfo: {
      season: 'October to March',
      soilType: 'Rich, well-fertilized soil',
      waterRequirement: 'Regular irrigation',
      growthPeriod: '60-90 days',
      harvestMethod: 'Hand-cut at peak maturity'
    },
    nutrition: {
      per100g: {
        calories: 34,
        protein: '2.8g',
        carbs: '7g',
        fiber: '2.4g',
        calcium: '4%',
        vitaminC: '89%',
        vitaminK: '101%'
      }
    },
    benefits: [
      'Rich in calcium and vitamin K',
      'Supports bone health',
      'High in antioxidants',
      'Aids detoxification',
      'Supports immune system',
      'Anti-cancer properties'
    ],
    storage: 'Keep in refrigerator in plastic bag. Use within 5-7 days for best quality.',
    recipes: [
      'Steamed broccoli',
      'Broccoli curry',
      'Stir-fry',
      'Steam and roast',
      'Soup'
    ],
    tags: ['green', 'cruciferous', 'calcium', 'healthy', 'superfood'],
    bestUsedBy: '7 days',
    weight: '300-400g per head',
    minOrder: 1
  },

  lettuce: {
    id: 'lettuce',
    name: 'Crispy Lettuce',
    scientificName: 'Lactuca sativa',
    price: 50,
    category: 'vegetables',
    subcategory: 'leafy-greens',
    image: VEGETABLE_IMAGES.lettuce.local,
    images: [
      VEGETABLE_IMAGES.lettuce.local
    ],
    description: 'Tender, fresh lettuce leaves. Perfect for salads and wraps. Pesticide-free.',
    longDescription: `Crisp, sweet lettuce grown in clean, protected environments. Our lettuce is harvested early in the morning when water content is highest, ensuring maximum crispness. The natural sweetness pairs perfectly with any salad dressing.

Quality Assurance:
- Picked fresh daily
- No pesticides
- No GMOs
- Perfect crispness
- Ready to eat`,
    
    stock: 35,
    rating: 4.5,
    reviews: 128,
    organic: true,
    certifications: ['APEDA'],
    origin: 'Himachal Pradesh',
    farmingInfo: {
      season: 'October to April',
      soilType: 'Rich loamy soil',
      waterRequirement: 'Daily misting',
      growthPeriod: '60-75 days',
      harvestMethod: 'Hand-harvested outer leaves'
    },
    nutrition: {
      per100g: {
        calories: 15,
        protein: '1.2g',
        carbs: '2.9g',
        fiber: '1.2g',
        calcium: '2%',
        vitaminA: '7%'
      }
    },
    benefits: [
      'Low in calories',
      'High water content',
      'Good for digestion',
      'Hydrating',
      'Contains folate',
      'Supports eye health'
    ],
    storage: 'Keep in refrigerator crisper drawer. Use within 3-5 days.',
    recipes: [
      'Caesar salad',
      'Garden salad',
      'Wraps',
      'Sandwich base',
      'Juice'
    ],
    tags: ['green', 'leafy', 'crisp', 'salad', 'fresh'],
    bestUsedBy: '5 days',
    weight: 'Bunch 200g',
    minOrder: 1
  },

  cucumber: {
    id: 'cucumber',
    name: 'Fresh Cucumbers',
    scientificName: 'Cucumis sativus',
    price: 30,
    category: 'vegetables',
    subcategory: 'fruits-vegetables',
    image: VEGETABLE_IMAGES.cucumber.local,
    description: 'Fresh, crisp cucumbers from greenhouse. Perfect for salads and pickling.',
    stock: 50,
    rating: 4.4,
    organic: true,
    origin: 'Karnataka',
    tags: ['green', 'crisp', 'hydrating', 'summer']
  },

  capsicum: {
    id: 'capsicum',
    name: 'Colorful Capsicum Bell Peppers',
    scientificName: 'Capsicum annuum',
    price: 70,
    category: 'vegetables',
    subcategory: 'fruits-vegetables',
    image: VEGETABLE_IMAGES.capsicum.local,
    description: 'Mix of red, yellow, and green organic capsicum. Sweet and crunchy.',
    stock: 40,
    rating: 4.7,
    organic: true,
    origin: 'Nashik',
    tags: ['colorful', 'sweet', 'vitamin-c', 'bell-pepper']
  },

  onion: {
    id: 'onion',
    name: 'Fresh Golden Onions',
    scientificName: 'Allium cepa',
    price: 25,
    category: 'vegetables',
    subcategory: 'root-vegetables',
    image: VEGETABLE_IMAGES.onion.local,
    description: 'Golden, fresh organic onions. Essential kitchen ingredient.',
    stock: 100,
    rating: 4.3,
    organic: true,
    origin: 'Nashik, Maharashtra',
    tags: ['golden', 'round', 'aromatic', 'staple']
  },

  potato: {
    id: 'potato',
    name: 'Organic Potatoes',
    scientificName: 'Solanum tuberosum',
    price: 40,
    category: 'vegetables',
    subcategory: 'root-vegetables',
    image: VEGETABLE_IMAGES.potato.local,
    description: 'Fresh harvested organic potatoes. Versatile and nutritious.',
    stock: 80,
    rating: 4.5,
    organic: true,
    origin: 'Himachal Pradesh',
    tags: ['brown', 'starchy', 'earthy', 'versatile']
  }
};

export default VEGETABLES_DB;
