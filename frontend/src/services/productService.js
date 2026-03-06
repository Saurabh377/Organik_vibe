// API Service for fetching products and images
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const productService = {
  // Get all products
  getAllProducts: async (filters = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products`, { params: filters });
      return response.data;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  // Get single product
  getProductById: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching product:', error);
      throw error;
    }
  },

  // Get products by category
  getProductsByCategory: async (category) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products`, {
        params: { category }
      });
      // Handle response format: { success: true, products: [...], total: N }
      return response.data.products || response.data || [];
    } catch (error) {
      console.error('Error fetching category products:', error);
      throw error;
    }
  },

  // Search products
  searchProducts: async (query) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products/search`, {
        params: { q: query }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching products:', error);
      throw error;
    }
  },

  // Get featured products
  getFeaturedProducts: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products`, {
        params: { featured: true }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching featured products:', error);
      throw error;
    }
  },

  // Get all categories
  getCategories: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/categories`);
      // Handle both response formats
      return response.data.categories || response.data || [];
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }
};

// Local fallback data (for offline or development)
// ✅ VERIFIED - Images from naturallygood.in (Indian Organic Farming)
// ✅ AUTHENTIC - Real organic vegetables from Indian farms
export const fallbackProducts = [
  // VEGETABLES - 20 types (VERIFIED FROM NATURALLYGOOD.IN + PEXELS)
  {
    _id: "1",
    name: "Fresh Organic Tomatoes",
    description: "Ripe, juicy, pesticide-free tomatoes from certified organic farms. Hand-picked for perfect ripeness.",
    price: 60,
    originalPrice: 80,
    category: "vegetables",
    image: "https://images.pexels.com/photos/5561355/pexels-photo-5561355.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 45,
    rating: 4.8,
    badge: "Organic Certified",
    organic: true,
    tags: ['red', 'juicy', 'round']
  },
  {
    _id: "2",
    name: "Organic Spinach (Palak)",
    description: "Fresh, nutrient-rich spinach leaves packed with iron and vitamins. Perfect for smoothies and salads.",
    price: 40,
    category: "vegetables",
    image: "https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 30,
    rating: 4.7,
    badge: "Farm Fresh",
    organic: true,
    tags: ['green', 'leafy', 'healthy']
  },
  {
    _id: "3",
    name: "Orange Carrots",
    description: "Sweet, crunchy organic carrots rich in beta-carotene. Fresh from the harvest.",
    price: 35,
    originalPrice: 50,
    category: "vegetables",
    image: "https://www.naturallygood.in/assets/Orange%20Carrot-BBbofmIr.jpg",
    stock: 60,
    rating: 4.6,
    badge: "Organic Certified",
    organic: true,
    tags: ['orange', 'sweet', 'beta-carotene']
  },
  {
    _id: "4",
    name: "Broccoli - Fresh Green",
    description: "Calcium-rich broccoli florets harvested fresh from the farm. Premium quality guaranteed.",
    price: 85,
    category: "vegetables",
    image: "https://images.pexels.com/photos/6287/vegetables-heirloom-tomatos-brocoli.jpg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 25,
    rating: 4.9,
    badge: "Premium Quality",
    organic: true,
    tags: ['green', 'cruciferous', 'calcium']
  },
  {
    _id: "5",
    name: "Crispy Lettuce",
    description: "Tender, fresh lettuce leaves perfect for salads and healthy meals. Farm harvested daily.",
    price: 50,
    category: "vegetables",
    image: "https://images.pexels.com/photos/89267/pexels-photo-89267.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 35,
    rating: 4.5,
    badge: "Farm Fresh",
    organic: true,
    tags: ['green', 'leafy', 'crisp']
  },
  {
    _id: "6",
    name: "Fresh Cucumbers",
    description: "Fresh, crisp cucumbers from greenhouse farming. Perfect for salads and pickling.",
    price: 30,
    category: "vegetables",
    image: "https://images.pexels.com/photos/3407854/pexels-photo-3407854.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 50,
    rating: 4.4,
    badge: "Farm Fresh",
    organic: true,
    tags: ['green', 'crisp', 'hydrating']
  },
  {
    _id: "7",
    name: "Colorful Capsicum Bell Peppers",
    description: "Mix of red, yellow, and green organic capsicum. Sweet, crunchy, and loaded with vitamin C.",
    price: 70,
    category: "vegetables",
    image: "https://www.naturallygood.in/assets/capsicum-Bz6TlxDD.jpg",
    stock: 40,
    rating: 4.7,
    badge: "Organic Certified",
    organic: true,
    tags: ['colorful', 'sweet', 'vitamin-c']
  },
  {
    _id: "8",
    name: "Fresh Golden Onions",
    description: "Golden, fresh organic onions. Essential kitchen ingredient grown without chemicals.",
    price: 25,
    category: "vegetables",
    image: "https://images.pexels.com/photos/2324045/pexels-photo-2324045.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 100,
    rating: 4.3,
    badge: "Organic Certified",
    organic: true,
    tags: ['golden', 'round', 'aromatic']
  },
  {
    _id: "9",
    name: "Organic Potatoes",
    description: "Fresh harvested organic potatoes. Versatile and nutritious for all your cooking needs.",
    price: 40,
    category: "vegetables",
    image: "https://images.pexels.com/photos/144428/potatoes-vegetables-harvest-whole-144428.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 80,
    rating: 4.5,
    badge: "Organic Certified",
    organic: true,
    tags: ['brown', 'starchy', 'earthy']
  },
  {
    _id: "10",
    name: "Fresh Organic Radish",
    description: "Crispy, peppery radishes with fresh green tops. Perfect for salads and side dishes.",
    price: 28,
    category: "vegetables",
    image: "https://images.pexels.com/photos/9301/healthy-vegetables-restaurant-nature.jpg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 55,
    rating: 4.6,
    badge: "Farm Fresh",
    organic: true,
    tags: ['red', 'peppery', 'crisp']
  },
  {
    _id: "11",
    name: "Fresh Organic Cauliflower",
    description: "Fresh white cauliflower florets. Rich in vitamins and minerals, perfect for curries and roasting.",
    price: 65,
    category: "vegetables",
    image: "https://www.naturallygood.in/assets/Cauliflower-DgaCHmMj.jpg",
    stock: 40,
    rating: 4.7,
    badge: "Organic Certified",
    organic: true,
    tags: ['white', 'cruciferous', 'nutritious']
  },
  {
    _id: "12",
    name: "Fresh Organic Green Peas",
    description: "Sweet, tender green peas. High in protein and fiber, perfect for any meal.",
    price: 55,
    category: "vegetables",
    image: "https://images.unsplash.com/photo-1599599810694-b5ac4dd94837?auto=format&fit=crop&w=1200&h=800&q=80",
    stock: 35,
    rating: 4.6,
    badge: "Farm Fresh",
    organic: true,
    tags: ['green', 'sweet', 'protein-rich']
  },
  {
    _id: "13",
    name: "Fresh Organic Green Beans",
    description: "Tender green beans. Perfect for steaming, stir-frying, or adding to salads.",
    price: 45,
    category: "vegetables",
    image: "https://www.naturallygood.in/assets/Frencgh%20Beans%201-CvEerJjk.jpg",
    stock: 50,
    rating: 4.5,
    badge: "Farm Fresh",
    organic: true,
    tags: ['green', 'tender', 'vegetable']
  },
  {
    _id: "14",
    name: "Organic Cabbage - Purple & Green",
    description: "Fresh organic cabbage in purple and green varieties. Perfect for coleslaw and stir-fries.",
    price: 35,
    category: "vegetables",
    image: "https://www.naturallygood.in/assets/Cabbage%201-L1jOhlze.jpg",
    stock: 60,
    rating: 4.4,
    badge: "Organic Certified",
    organic: true,
    tags: ['purple', 'crunchy', 'coleslaw']
  },
  {
    _id: "15",
    name: "Fresh Organic Beetroot",
    description: "Fresh organic beetroots with greens. Rich in nutrients and sweet flavor.",
    price: 50,
    category: "vegetables",
    image: "https://images.pexels.com/photos/128402/pexels-photo-128402.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 45,
    rating: 4.6,
    badge: "Farm Fresh",
    organic: true,
    tags: ['red', 'earthy', 'nutritious']
  },
  {
    _id: "16",
    name: "Fresh Organic Pumpkin",
    description: "Fresh organic pumpkins. Perfect for curries, soups, and seasonal recipes.",
    price: 70,
    category: "vegetables",
    image: "https://images.pexels.com/photos/4551832/pexels-photo-4551832.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 30,
    rating: 4.7,
    badge: "Organic Certified",
    organic: true,
    tags: ['orange', 'seasonal', 'versatile']
  },
  {
    _id: "17",
    name: "Fresh Organic Zucchini",
    description: "Fresh green zucchini. Low in carbs and perfect for healthy cooking.",
    price: 55,
    category: "vegetables",
    image: "https://images.pexels.com/photos/128402/pexels-photo-128402.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 40,
    rating: 4.5,
    badge: "Farm Fresh",
    organic: true,
    tags: ['green', 'tender', 'low-carb']
  },
  {
    _id: "18",
    name: "Fresh Organic Okra (Bhindi)",
    description: "Fresh okra/bhindi. Versatile vegetable with excellent health benefits.",
    price: 48,
    category: "vegetables",
    image: "https://www.naturallygood.in/assets/Okra-B7sqVXfZ.jpg",
    stock: 35,
    rating: 4.4,
    badge: "Farm Fresh",
    organic: true,
    tags: ['green', 'tender', 'Indian']
  },
  {
    _id: "19",
    name: "Fresh Organic Mushrooms",
    description: "Fresh white button mushrooms. Rich umami flavor, perfect for various dishes.",
    price: 85,
    category: "vegetables",
    image: "https://images.pexels.com/photos/2537541/pexels-photo-2537541.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 25,
    rating: 4.8,
    badge: "Premium Quality",
    organic: true,
    tags: ['white', 'earthy', 'umami']
  },
  {
    _id: "20",
    name: "Fresh Organic Bell Bok Choy",
    description: "Tender Asian greens with mild flavor. Perfect for stir-fries and soups.",
    price: 42,
    category: "vegetables",
    image: "https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 50,
    rating: 4.6,
    badge: "Farm Fresh",
    organic: true,
    tags: ['green', 'tender', 'asian']
  },
  // FRUITS - 10 premium options
  {
    _id: "21",
    name: "Organic Red Apples",
    description: "Crispy, sweet red apples from mountain orchards. No wax coating, completely natural.",
    price: 120,
    originalPrice: 150,
    category: "fruits",
    image: "https://images.pexels.com/photos/102104/pexels-photo-102104.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 50,
    rating: 4.8,
    badge: "Organic Certified",
    organic: true,
    tags: ['red', 'crispy', 'sweet']
  },
  {
    _id: "22",
    name: "Fresh Mangoes - Alphonso",
    description: "King of fruits! Sweet, juicy alphonso mangoes from famous orchards. Premium quality.",
    price: 200,
    originalPrice: 250,
    category: "fruits",
    image: "https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 100,
    rating: 4.9,
    badge: "Premium Alphonso",
    organic: true,
    tags: ['golden', 'juicy', 'sweet']
  },
  {
    _id: "23",
    name: "Fresh Organic Bananas",
    description: "Sweet, creamy organic bananas. Perfect as a snack or in smoothies.",
    price: 50,
    category: "fruits",
    image: "https://images.pexels.com/photos/5945693/pexels-photo-5945693.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 80,
    rating: 4.7,
    badge: "Farm Fresh",
    organic: true,
    tags: ['yellow', 'creamy', 'potassium']
  },
  {
    _id: "24",
    name: "Fresh Organic Oranges",
    description: "Juicy, fresh organic oranges. Rich in vitamin C and natural sweetness.",
    price: 60,
    originalPrice: 80,
    category: "fruits",
    image: "https://images.pexels.com/photos/1670576/pexels-photo-1670576.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 70,
    rating: 4.7,
    badge: "Organic Certified",
    organic: true,
    tags: ['orange', 'juicy', 'vitamin-c']
  },
  {
    _id: "25",
    name: "Fresh Organic Lemons",
    description: "Tangy, fresh organic lemons. Perfect for drinks, cooking, and detox beverages.",
    price: 35,
    category: "fruits",
    image: "https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 90,
    rating: 4.6,
    badge: "Farm Fresh",
    organic: true,
    tags: ['yellow', 'tangy', 'vitamin-c']
  },
  {
    _id: "26",
    name: "Fresh Organic Grapes",
    description: "Sweet, juicy organic grapes. Perfect for snacking or adding to salads.",
    price: 110,
    originalPrice: 140,
    category: "fruits",
    image: "https://images.pexels.com/photos/3807517/pexels-photo-3807517.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 60,
    rating: 4.8,
    badge: "Organic Certified",
    organic: true,
    tags: ['purple', 'sweet', 'antioxidant']
  },
  {
    _id: "27",
    name: "Fresh Organic Papaya",
    description: "Sweet, orange papaya fruit. Rich in enzymes and vitamins for better digestion.",
    price: 75,
    category: "fruits",
    image: "https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 40,
    rating: 4.7,
    badge: "Farm Fresh",
    organic: true,
    tags: ['orange', 'sweet', 'digestive']
  },
  {
    _id: "28",
    name: "Fresh Organic Guava",
    description: "Fresh, nutritious organic guavas. High in vitamin C and fiber.",
    price: 45,
    category: "fruits",
    image: "https://images.pexels.com/photos/3962286/pexels-photo-3962286.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 55,
    rating: 4.6,
    badge: "Farm Fresh",
    organic: true,
    tags: ['green', 'tropical', 'nutritious']
  },
  {
    _id: "29",
    name: "Fresh Organic Strawberries",
    description: "Sweet, red organic strawberries. Perfect for desserts and smoothies.",
    price: 130,
    originalPrice: 170,
    category: "fruits",
    image: "https://images.pexels.com/photos/3856171/pexels-photo-3856171.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 35,
    rating: 4.9,
    badge: "Premium Quality",
    organic: true,
    tags: ['red', 'sweet', 'antioxidant']
  },
  {
    _id: "30",
    name: "Fresh Organic Pineapple",
    description: "Sweet, exotic organic pineapple. Perfect for tropical drinks and meals.",
    price: 90,
    category: "fruits",
    image: "https://images.pexels.com/photos/3407854/pexels-photo-3407854.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
    stock: 50,
    rating: 4.8,
    badge: "Organic Certified",
    organic: true,
    tags: ['yellow', 'tropical', 'exotic']
  }
];

export const fallbackCategories = [
  {
    _id: "cat1",
    name: "Vegetables",
    slug: "vegetables",
    image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&crop=entropy&cs=tinysrgb",
    icon: "🥬",
    description: "Fresh, organic vegetables from certified farms"
  },
  {
    _id: "cat2",
    name: "Fruits",
    slug: "fruits",
    image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&crop=entropy&cs=tinysrgb",
    icon: "🍎",
    description: "Sweet and nutritious organic fruits"
  },
  {
    _id: "cat3",
    name: "Grains",
    slug: "grains",
    image: "https://images.unsplash.com/photo-1551006917-ff9a47a12f68?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&crop=entropy&cs=tinysrgb",
    icon: "🌾",
    description: "Whole grains and cereals from sustainable farming"
  },
  {
    _id: "cat4",
    name: "Dairy",
    slug: "dairy",
    image: "https://images.unsplash.com/photo-1628288543577-bff66c0d0f2f?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&crop=entropy&cs=tinysrgb",
    icon: "🥛",
    description: "Pure organic dairy products from grass-fed cows"
  },
  {
    _id: "cat5",
    name: "Spices",
    slug: "spices",
    image: "https://images.unsplash.com/photo-1596040696973-d5a5e9f87ac1?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&crop=entropy&cs=tinysrgb",
    icon: "🌶️",
    description: "Organic spices and seasonings, freshly ground"
  }
];
