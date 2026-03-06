/**
 * Sample Product Data with Image References
 * Images organized by category with realistic farm and agricultural imagery
 * Download URLs provided from free sources (Pexels, Unsplash)
 */

// IMAGE REFERENCES FROM FREE SOURCES:
// VEGETABLES:
//   https://images.pexels.com/photos/5561355/pexels-photo-5561355.jpeg (Tomatoes)
//   https://images.pexels.com/photos/89267/pexels-photo-89267.jpeg (Lettuce)
//   https://images.pexels.com/photos/1112080/pexels-photo-1112080.jpeg (Corn field)
//   https://images.unsplash.com/photo-1586348943529-0a30c4c1af59 (Broccoli)
//   https://images.unsplash.com/photo-1586348943529-0a30c4c1af59 (Spinach)

// FARMING:
//   https://images.pexels.com/photos/1443867/pexels-photo-1443867.jpeg (Field landscape)
//   https://images.pexels.com/photos/5529604/pexels-photo-5529604.jpeg (Harvest)
//   https://images.pexels.com/photos/1084540/pexels-photo-1084540.jpeg (Farmer in field)

const sampleProducts = [
  // VEGETABLES - REALISTIC FARM PRODUCE
  {
    _id: "1",
    name: "Tomatoes",
    description: "Ripe, juicy, pesticide-free tomatoes from certified organic farms. Hand-picked at peak ripeness.",
    longDescription: "Our tomatoes are grown using traditional farming methods combined with modern sustainable practices. Cultivated in rich, organic soil without synthetic chemicals. Each tomato is carefully harvested when fully ripe to ensure maximum flavor and nutritional content.",
    price: 60,
    originalPrice: 80,
    category: "vegetables",
    subcategory: "fruits-vegetables",
    image: "/images/vegetables/tomato-vine.jpg",
    images: [
      "/images/vegetables/tomato-vine.jpg",
      "https://images.pexels.com/photos/5561355/pexels-photo-5561355.jpeg"
    ],
    stock: 45,
    rating: 4.8,
    reviews: 245,
    organic: true,
    certifications: ["APEDA", "Organic Certified", "NPOP"],
    origin: "Nashik, Maharashtra",
    farmingInfo: {
      season: "Year-round",
      soilType: "Well-drained loamy soil",
      waterRequirement: "Drip irrigation",
      growthPeriod: "60-85 days",
      harvestMethod: "Hand-picked at full ripeness"
    },
    nutrition: {
      calcium: "High",
      iron: "Moderate",
      vitamins: ["A", "C", "K"],
      lycopene: "High"
    },
    benefits: ["Rich in lycopene", "Heart health", "Antioxidants", "Anti-inflammatory"],
    tags: ["fresh", "juicy", "summer", "round-red", "hand-picked"],
    weight: "150-200g per piece",
    bestUsedBy: "7 days",
    minOrder: 1
  },
  {
    _id: "2",
    name: "Organic Spinach (Palak)",
    description: "Fresh, nutrient-rich spinach leaves. Rich in iron and vitamins. Perfect for salads, smoothies, and cooking.",
    price: 40,
    category: "vegetables",
    subcategory: "leafy-greens",
    image: "/images/vegetables/spinach-green.jpg",
    images: [
      "/images/vegetables/spinach-green.jpg",
      "https://images.pexels.com/photos/89267/pexels-photo-89267.jpeg"
    ],
    stock: 30,
    rating: 4.7,
    reviews: 182,
    organic: true,
    certifications: ["APEDA", "NPOP"],
    origin: "Punjab",
    farmingInfo: {
      season: "October to March",
      soilType: "Rich loamy soil with compost",
      waterRequirement: "Regular watering",
      harvestMethod: "Hand-picked leaves"
    },
    nutrition: {
      iron: "Very High",
      calcium: "High",
      vitaminK: "Very High",
      antioxidants: "High"
    },
    benefits: ["Iron-rich", "Supports bone health", "Eye health", "Aids digestion"],
    tags: ["leafy", "healthy", "greens", "iron-rich", "superfood"],
    weight: "Bunch 200g",
    bestUsedBy: "5 days",
    minOrder: 1
  },
  {
    _id: "3",
    name: "Orange Carrots",
    description: "Sweet, crunchy organic carrots. Perfect for salads and cooking. Rich in beta-carotene.",
    price: 35,
    originalPrice: 50,
    category: "vegetables",
    subcategory: "root-vegetables",
    image: "/images/vegetables/carrot-fresh.jpg",
    images: [
      "/images/vegetables/carrot-fresh.jpg",
      "https://images.unsplash.com/photo-1586348943529-0a30c4c1af59"
    ],
    stock: 60,
    rating: 4.6,
    reviews: 198,
    organic: true,
    certifications: ["APEDA", "Organic Certified"],
    origin: "Himachal Pradesh",
    farmingInfo: {
      season: "Year-round",
      harvestMethod: "Machine-assisted, hand-sorted"
    },
    nutrition: {
      betaCarotene: "Very High",
      vitaminA: "Very High",
      fiber: "High"
    },
    benefits: ["Eye health", "Skin health", "Digestion", "Immunity"],
    tags: ["sweet", "crunchy", "beta-carotene", "orange", "natural"],
    weight: "150-200g per piece",
    bestUsedBy: "3 weeks",
    minOrder: 1
  },
  {
    _id: "4",
    name: "Broccoli - Fresh Green",
    description: "Calcium-rich broccoli florets. Excellent for healthy meals. Fresh from high-altitude farms.",
    price: 85,
    category: "vegetables",
    subcategory: "cruciferous",
    image: "/images/vegetables/broccoli-green.jpg",
    images: [
      "/images/vegetables/broccoli-green.jpg",
      "https://images.unsplash.com/photo-1584868600529-0a30c4c1af59"
    ],
    stock: 25,
    rating: 4.9,
    reviews: 156,
    organic: true,
    certifications: ["APEDA", "Organic Certified"],
    origin: "Ooty, Tamil Nadu",
    farmingInfo: {
      season: "October to March",
      altitude: "High altitude cultivation",
      harvestMethod: "Hand-cut at peak maturity"
    },
    nutrition: {
      calcium: "Very High",
      vitaminK: "Very High",
      vitaminC: "High"
    },
    benefits: ["Bone health", "Antioxidants", "Detoxification", "Immunity"],
    tags: ["cruciferous", "healthy", "green", "calcium-rich", "superfood"],
    weight: "300-400g per head",
    bestUsedBy: "7 days",
    minOrder: 1
  },
  {
    _id: "5",
    name: "Crispy Lettuce",
    description: "Tender, fresh lettuce leaves. Perfect for salads and wraps. Pesticide-free.",
    price: 50,
    category: "vegetables",
    subcategory: "leafy-greens",
    image: "/images/vegetables/lettuce-field.jpg",
    images: [
      "/images/vegetables/lettuce-field.jpg",
      "https://images.pexels.com/photos/89267/pexels-photo-89267.jpeg"
    ],
    stock: 35,
    rating: 4.5,
    reviews: 128,
    organic: true,
    certifications: ["APEDA"],
    origin: "Himachal Pradesh",
    farmingInfo: {
      season: "October to April",
      harvestMethod: "Hand-harvested in early morning"
    },
    nutrition: {
      hydration: "Very High",
      fiber: "Moderate"
    },
    benefits: ["Low calorie", "Hydrating", "Digestion", "Folate"],
    tags: ["leafy", "crisp", "salad", "fresh", "tender"],
    weight: "Bunch 200g",
    bestUsedBy: "5 days",
    minOrder: 1
  },

  // MORE VEGETABLES
  {
    _id: "6",
    name: "Fresh Cucumbers",
    description: "Fresh, crisp cucumbers from greenhouse. Perfect for salads and pickling.",
    price: 30,
    category: "vegetables",
    subcategory: "fruits-vegetables",
    image: "/images/vegetables/cucumber-fresh.jpg",
    images: [
      "/images/vegetables/cucumber-fresh.jpg",
      "https://images.pexels.com/photos/3407854/pexels-photo-3407854.jpeg"
    ],
    stock: 50,
    rating: 4.4,
    organic: true,
    origin: "Karnataka",
    farmingInfo: {
      season: "Year-round",
      harvestMethod: "Hand-picked fresh"
    },
    tags: ["green", "crisp", "hydrating", "refresh"],
    weight: "200-250g per piece",
    minOrder: 1
  },
  {
    _id: "7",
    name: "Colorful Capsicum Bell Peppers",
    description: "Mix of red, yellow, and green organic capsicum. Sweet and crunchy.",
    price: 70,
    category: "vegetables",
    subcategory: "fruits-vegetables",
    image: "/images/vegetables/capsicum-colors.jpg",
    images: [
      "/images/vegetables/capsicum-colors.jpg",
      "https://images.unsplash.com/photo-1599599810471-cc4e440f7d4f"
    ],
    stock: 40,
    rating: 4.7,
    organic: true,
    origin: "Nashik",
    certification: ["APEDA"],
    tags: ["colorful", "sweet", "vitamin-c", "bell-pepper"],
    weight: "150-180g per piece",
    minOrder: 1
  },

  // FARMING FEATURED ITEMS
  {
    _id: "8",
    name: "Farm Fresh Vegetable Basket",
    description: "Curated basket of seasonal fresh vegetables from organic farms. Includes variety of seasonal produce.",
    longDescription: "Our premium vegetable basket features hand-picked seasonal vegetables from certified organic farms. Each basket contains a fresh assortment of vegetables harvested the same day for maximum freshness. Perfect for families seeking variety and nutrition.",
    price: 450,
    originalPrice: 600,
    category: "combine",
    subcategory: "baskets",
    image: "/images/farming/farm-harvest.jpg",
    images: [
      "/images/farming/farm-harvest.jpg",
      "https://images.pexels.com/photos/5529604/pexels-photo-5529604.jpeg",
      "/images/farming/farmer-working-field.jpg",
      "https://images.pexels.com/photos/1084540/pexels-photo-1084540.jpeg"
    ],
    stock: 30,
    rating: 4.9,
    reviews: 342,
    organic: true,
    certifications: ["APEDA", "Organic Certified"],
    origin: "Multi-farm sourced",
    includes: ["Seasonal vegetables", "Farm-fresh", "Pesticide-free"],
    farmingInfo: {
      sourced: "Multiple organic farms",
      harvestMethod: "Daily hand-picked harvest",
      delivery: "Within 24 hours of harvest"
    },
    tags: ["assorted", "seasonal", "farm-basket", "fresh-harvest", "bulk"],
    weight: "5-6 kg mixed vegetables",
    bestUsedBy: "7-10 days",
    minOrder: 1
  },

  // GRAINS & DRY GOODS
  {
    _id: "9",
    name: "Organic Basmati Rice",
    description: "Premium long-grain basmati rice. Aged to perfection. Non-GMO. Grown in organic fields.",
    price: 180,
    category: "grains",
    image: "/images/products/grains/rice.jpg",
    stock: 200,
    rating: 4.9,
    reviews: 287,
    organic: true,
    certifications: ["APEDA", "Organic Certified"],
    origin: "Haryana",
    farmingInfo: {
      region: "Geographical indication certified",
      processingMethod: "Traditional stone milling"
    },
    tags: ["premium", "aged", "aromatic", "long-grain"],
    weight: "1 kg",
    minOrder: 1
  },
  {
    _id: "10",
    name: "Whole Wheat Flour",
    description: "Stone-ground whole wheat flour. Rich in fiber and nutrients. No white flour added.",
    price: 60,
    category: "grains",
    image: "/images/products/grains/wheat.jpg",
    stock: 120,
    rating: 4.7,
    reviews: 165,
    organic: true,
    certifications: ["APEDA"],
    origin: "Punjab",
    tags: ["whole-grain", "fiber-rich", "healthy", "stone-ground"],
    weight: "1 kg",
    minOrder: 1
  },
  {
    _id: "11",
    name: "Organic Quinoa",
    description: "Complete protein superfood. Perfect for health-conscious eaters. Gluten-free.",
    price: 280,
    category: "grains",
    image: "/images/products/grains/quinoa.jpg",
    stock: 40,
    rating: 4.8,
    reviews: 89,
    organic: true,
    certifications: ["APEDA", "Organic Certified"],
    origin: "Himachal Pradesh",
    tags: ["superfood", "protein", "vegan", "gluten-free"],
    weight: "500g",
    minOrder: 1
  },

  // ORGANIC PRODUCTS
  {
    _id: "12",
    name: "Organic Honey - Raw",
    description: "Raw, unfiltered honey. Crystallized naturally. Rich in enzymes and minerals.",
    price: 280,
    category: "organic",
    image: "/images/products/organic/honey.jpg",
    stock: 75,
    rating: 4.8,
    reviews: 201,
    organic: true,
    certifications: ["APEDA", "Organic Certified"],
    origin: "Western Ghats",
    tags: ["raw", "unfiltered", "antibacterial", "enzymes"],
    weight: "500g",
    minOrder: 1
  },
  {
    _id: "13",
    name: "Organic Coconut Oil",
    description: "Cold-pressed coconut oil. Virgin and unrefined. Excellent for cooking and skincare.",
    price: 240,
    category: "organic",
    image: "/images/products/organic/coconut-oil.jpg",
    stock: 90,
    rating: 4.7,
    reviews: 178,
    organic: true,
    certifications: ["APEDA"],
    origin: "Kerala",
    tags: ["cold-pressed", "virgin", "unrefined", "versatile"],
    weight: "500ml",
    minOrder: 1
  },

  // DAIRY - IF AVAILABLE
  {
    _id: "14",
    name: "Organic Paneer - 250g",
    description: "Fresh homemade paneer. Excellent source of protein and calcium. No preservatives.",
    price: 140,
    category: "dairy",
    image: "/images/products/dairy/paneer.jpg",
    stock: 60,
    rating: 4.9,
    reviews: 224,
    organic: true,
    certifications: ["APEDA"],
    origin: "Punjab",
    tags: ["protein-rich", "fresh", "cottage-cheese", "calcium"],
    weight: "250g",
    bestUsedBy: "3 days",
    minOrder: 1
  },

  // SPICES
  {
    _id: "15",
    name: "Organic Turmeric Powder",
    description: "Golden turmeric with high curcumin content. Anti-inflammatory. Traditional processing.",
    price: 180,
    category: "spices",
    image: "/images/products/spices/turmeric.jpg",
    stock: 100,
    rating: 4.8,
    reviews: 267,
    organic: true,
    certifications: ["APEDA", "Organic Certified"],
    origin: "Telangana",
    tags: ["medicinal", "anti-inflammatory", "golden", "curcumin"],
    weight: "500g",
    minOrder: 1
  },
  {
    _id: "16",
    name: "Organic Cumin Seeds",
    description: "Aromatic cumin seeds. Perfect for authentic Indian cooking. Hand-roasted.",
    price: 240,
    category: "spices",
    image: "/images/products/spices/cumin.jpg",
    stock: 75,
    rating: 4.7,
    reviews: 143,
    organic: true,
    certifications: ["APEDA"],
    origin: "Rajasthan",
    tags: ["aromatic", "digestive", "cooking", "traditional"],
    weight: "500g",
    minOrder: 1
  },
  {
    _id: "17",
    name: "Black Pepper - Whole",
    description: "Premium black pepper from Kerala. King of spices. Bold, authentic flavor.",
    price: 320,
    category: "spices",
    image: "/images/products/spices/pepper.jpg",
    stock: 50,
    rating: 4.9,
    reviews: 195,
    organic: true,
    certifications: ["APEDA", "Organic Certified"],
    origin: "Kerala",
    tags: ["premium", "peppercorn", "aromatic", "authentic"],
    weight: "250g",
    minOrder: 1
  }
];

module.exports = sampleProducts;
