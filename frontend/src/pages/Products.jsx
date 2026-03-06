import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { productService, fallbackProducts } from '../services/productService';
import { AiOutlineClear, AiOutlineFilter } from 'react-icons/ai';
import { MdClose } from 'react-icons/md';
import '../styles/Products.css';

function Products() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    priceRange: [0, 500],
    organic: true,
    searchTerm: ''
  });

  useEffect(() => {
    // load products from backend when component mounts
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const resp = await productService.getAllProducts({
          category: filters.category,
          search: filters.searchTerm
        });
        setProducts(resp.products || []);
      } catch (err) {
        console.error('Failed to fetch products', err);
        setProducts(fallbackProducts);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // whenever filter state changes, refetch from backend rather than filtering clientside
    const applyFilters = async () => {
      try {
        setLoading(true);
        const params = {
          category: filters.category || undefined,
          search: filters.searchTerm || undefined,
          featured: undefined
        };
        const resp = await productService.getAllProducts(params);
        let items = resp.products || [];
        // price range and organic filtering clientside – the backend doesn't support organic flag currently
        if (filters.organic) {
          items = items.filter(p => p.organic === true);
        }
        items = items.filter(p => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]);
        setFilteredProducts(items);
      } catch (err) {
        console.error('Failed to apply filters', err);
      } finally {
        setLoading(false);
      }
    };
    applyFilters();
  }, [filters]);

  const handleAddToCart = (product) => {
    console.log('Added to cart:', product);
  };

  const handleResetFilters = () => {
    setFilters({
      category: '',
      priceRange: [0, 500],
      organic: true,
      searchTerm: ''
    });
  };

  const categories = [
    { value: 'vegetables', label: '🥬 Vegetables' },
    { value: 'fruits', label: '🍎 Fruits' },
    { value: 'grains', label: '🌾 Grains' },
    { value: 'dairy', label: '🥛 Dairy' },
    { value: 'spices', label: '🌶️ Spices' }
  ];

  return (
    <div className="min-h-screen bg-neutral-50 pt-8 pb-16">
      <div className="container mx-auto px-4">
        {/* Page Header */}
        <div className="mb-12 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-neutral-900 mb-3">
            🌾 Our Organic Products
          </h1>
          <p className="text-lg text-neutral-600">
            Discover our handpicked selection of certified organic products
          </p>
        </div>

        {/* Mobile Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="lg:hidden mb-6 w-full flex items-center justify-center gap-2 px-4 py-3 
                   bg-gradient-to-r from-primary-600 to-success-600 text-white rounded-2xl 
                   font-semibold transition-transform duration-300 hover:scale-105 active:scale-95"
        >
          <AiOutlineFilter size={20} />
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>

        <div className="flex gap-8 lg:gap-10">
          {/* Sidebar Filters - Glassmorphic */}
          <aside className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-80 sticky top-24`}>
            <div className="products-filter-card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent">
                  Filters
                </h3>
                {(filters.category || filters.searchTerm || !filters.organic || filters.priceRange[1] < 500) && (
                  <button
                    onClick={handleResetFilters}
                    className="text-sm text-neutral-600 hover:text-primary-600 font-semibold 
                             flex items-center gap-1 transition-colors group"
                  >
                    <AiOutlineClear size={16} className="group-hover:rotate-180 transition-transform duration-300" /> 
                    Reset
                  </button>
                )}
              </div>

              {/* Search Filter */}
              <div className="space-y-2 mb-6 group">
                <label className="block text-sm font-semibold text-neutral-700">Search Products</label>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-success-600 rounded-2xl blur opacity-0 group-hover:opacity-40 transition-opacity" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={filters.searchTerm}
                    onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
                    className="relative w-full px-4 py-3 bg-white/80 border-2 border-white/40 rounded-2xl 
                             focus:outline-none focus:ring-2 focus:ring-primary-500 
                             focus:border-transparent transition-all backdrop-blur-sm text-neutral-900"
                  />
                </div>
              </div>

              {/* Organic Filter */}
              <div className="space-y-3 mb-6">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={filters.organic}
                    onChange={(e) => setFilters({ ...filters, organic: e.target.checked })}
                    className="w-5 h-5 accent-primary-600 cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-neutral-700 group-hover:text-primary-600 transition-colors">
                    🌱 Certified Organic Only
                  </span>
                </label>
              </div>

              {/* Price Range Filter */}
              <div className="space-y-3 mb-6">
                <label className="block text-sm font-semibold text-neutral-700">💰 Price Range</label>
                <input
                  type="range"
                  min="0"
                  max="500"
                  value={filters.priceRange[1]}
                  onChange={(e) => setFilters({
                    ...filters,
                    priceRange: [0, parseInt(e.target.value)]
                  })}
                  className="w-full h-2 bg-gradient-to-r from-primary-300 to-success-300 rounded-lg appearance-none cursor-pointer 
                           accent-primary-600"
                />
                <div className="flex justify-between items-center bg-gradient-to-r from-primary-50 to-success-50 backdrop-blur-sm 
                              rounded-2xl px-4 py-3 border border-primary-100">
                  <span className="text-lg font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent">₹0</span>
                  <span className="text-lg font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent">₹{filters.priceRange[1]}</span>
                </div>
              </div>

              {/* Category Filter */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-neutral-700">📦 Category</label>
                <div className="space-y-2">
                  <button
                    onClick={() => setFilters({ ...filters, category: '' })}
                    className={`w-full text-left px-4 py-3 rounded-2xl font-semibold transition-all duration-300 ${
                      filters.category === ''
                        ? 'bg-gradient-to-r from-primary-600 to-success-600 text-white shadow-lg scale-105'
                        : 'bg-white/60 text-neutral-700 hover:bg-white/80 border border-neutral-200/50'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map(cat => (
                    <button
                      key={cat.value}
                      onClick={() => setFilters({ ...filters, category: cat.value })}
                      className={`w-full text-left px-4 py-3 rounded-2xl font-semibold transition-all duration-300 ${
                        filters.category === cat.value
                          ? 'bg-gradient-to-r from-primary-600 to-success-600 text-white shadow-lg scale-105'
                          : 'bg-white/60 text-neutral-700 hover:bg-white/80 border border-neutral-200/50 hover:border-primary-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="bg-white/60 backdrop-blur-sm rounded-3xl h-96 animate-pulse border border-white/50">
                    <div className="h-64 bg-gradient-to-br from-neutral-200 to-neutral-100 rounded-t-3xl" />
                    <div className="p-6 space-y-4">
                      <div className="h-4 bg-gradient-to-r from-neutral-200 to-neutral-100 rounded-full w-3/4" />
                      <div className="h-4 bg-gradient-to-r from-neutral-200 to-neutral-100 rounded-full w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/60 backdrop-blur-sm rounded-3xl p-6 border border-white/50 shadow-lg">
                  <p className="text-neutral-700 font-bold text-lg">
                    Found <span className="bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent text-2xl font-bold">{filteredProducts.length}</span> 
                    <span className="text-neutral-600"> product{filteredProducts.length !== 1 ? 's' : ''}</span>
                  </p>
                  {filters.searchTerm && (
                    <span className="bg-gradient-to-r from-primary-100 to-success-100 text-primary-700 px-4 py-2 rounded-2xl font-semibold border border-primary-200 text-sm flex items-center gap-2">
                      🔍 "{filters.searchTerm}"
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product, index) => (
                    <div 
                      key={product._id} 
                      className="animate-slide-up" 
                      style={{ animationDelay: `${index * 75}ms` }}
                    >
                      <ProductCard
                        product={product}
                        onAddToCart={handleAddToCart}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center min-h-96 bg-gradient-to-br from-white/60 to-white/40 backdrop-blur-sm rounded-3xl border border-white/50 shadow-lg p-8 animate-fade-in">
                <div className="text-7xl mb-6 animate-bounce">🔍</div>
                <h3 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent mb-3">
                  No Products Found
                </h3>
                <p className="text-neutral-600 mb-8 text-center max-w-sm">
                  We couldn't find any products matching your criteria. Try adjusting your filters!
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-8 py-3 bg-gradient-to-r from-primary-600 to-success-600 text-white rounded-2xl font-bold 
                           hover:shadow-lg hover:scale-105 transition-all duration-300 active:scale-95"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default Products;
