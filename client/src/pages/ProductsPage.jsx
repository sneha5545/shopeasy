import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read current filter values directly from URL query string
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;

  // Local inputs for price range so user clicks "Apply" when ready
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Sync local price inputs if URL clears
  useEffect(() => {
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }, [minPrice, maxPrice]);

  // Fetch category list once for the sidebar
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const { data } = await API.get('/categories');
        setCategories(data.categories);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    loadCategories();
  }, []);

  // Fetch filtered products whenever URL query params change
  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (category) params.set('category', category);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (minRating) params.set('minRating', minRating);
        if (sort) params.set('sort', sort);
        params.set('page', page);
        params.set('limit', 8);

        const { data } = await API.get(`/products?${params.toString()}`);
        setProducts(data.products);
        setTotalProducts(data.totalProducts);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [search, category, minPrice, maxPrice, minRating, sort, page]);

  // Helper to update one filter in URL and reset page to 1
  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const applyPriceFilter = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (minInput) next.set('minPrice', minInput);
    else next.delete('minPrice');
    if (maxInput) next.set('maxPrice', maxInput);
    else next.delete('maxPrice');
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setMinInput('');
    setMaxInput('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Filter Sidebar */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-amber-500" /> Filters
              </h2>
              <button
                onClick={clearAllFilters}
                className="text-xs text-blue-600 hover:underline cursor-pointer"
              >
                Clear All
              </button>
            </div>

            {/* Category Filter */}
            <div>
              <h3 className="text-sm font-semibold text-slate-800 mb-2">Category</h3>
              <div className="space-y-1.5 text-sm">
                <button
                  onClick={() => updateFilter('category', '')}
                  className={`block w-full text-left px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                    !category
                      ? 'bg-amber-400 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => updateFilter('category', cat.slug)}
                    className={`block w-full text-left px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                      category === cat.slug
                        ? 'bg-amber-400 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range Filter */}
            <div>
              <h3 className="text-sm font-semibold text-slate-800 mb-2">Price (₹)</h3>
              <form onSubmit={applyPriceFilter} className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min"
                    value={minInput}
                    onChange={(e) => setMinInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-sm"
                  />
                  <span className="text-slate-400">-</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="Max"
                    value={maxInput}
                    onChange={(e) => setMaxInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2 rounded-lg transition cursor-pointer"
                >
                  Apply Price
                </button>
              </form>
            </div>

            {/* Rating Filter */}
            <div>
              <h3 className="text-sm font-semibold text-slate-800 mb-2">Customer Rating</h3>
              <div className="space-y-1.5 text-sm">
                {[
                  { label: 'All Ratings', value: '' },
                  { label: '4★ & above', value: '4' },
                  { label: '3★ & above', value: '3' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => updateFilter('minRating', opt.value)}
                    className={`block w-full text-left px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                      minRating === opt.value
                        ? 'bg-amber-400 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Product Grid & Sort Bar */}
        <div className="flex-1">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-600 flex items-center gap-2 flex-wrap">
              <span>
                Showing <strong className="text-slate-900">{totalProducts}</strong>{' '}
                {totalProducts === 1 ? 'product' : 'products'}
              </span>
              {search && (
                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 text-xs font-medium px-2.5 py-1 rounded-full">
                  Search: &ldquo;{search}&rdquo;
                  <button
                    onClick={() => updateFilter('search', '')}
                    className="hover:text-red-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm">
              <label htmlFor="sortSelect" className="text-slate-600">
                Sort by:
              </label>
              <select
                id="sortSelect"
                value={sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-1.5 bg-white text-slate-800 font-medium"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-white h-80 rounded-xl border border-slate-200 animate-pulse"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center">
              <p className="text-slate-700 font-semibold text-lg mb-2">
                No matching products found
              </p>
              <p className="text-slate-500 text-sm mb-4">
                Try clearing some filters or searching a different keyword.
              </p>
              <button
                onClick={clearAllFilters}
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold px-5 py-2 rounded-lg text-sm cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-10">
                  <button
                    onClick={() => updateFilter('page', String(page - 1))}
                    disabled={page <= 1}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-slate-700 font-medium">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => updateFilter('page', String(page + 1))}
                    disabled={page >= totalPages}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;