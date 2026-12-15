import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Tag, Truck, ShieldCheck, CreditCard } from 'lucide-react';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        // Fetch products and categories in parallel
        const [prodRes, catRes] = await Promise.all([
          API.get('/products?limit=8'),
          API.get('/categories'),
        ]);
        setProducts(prodRes.data.products);
        setCategories(catRes.data.categories);
      } catch (error) {
        console.error('Error loading home page:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-14 sm:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <span className="inline-block bg-amber-400 text-slate-900 text-xs font-bold uppercase px-3 py-1 rounded-full mb-4">
              Mega Deals Live Now
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">
              Smart Shopping Starts at <span className="text-amber-400">ShopEasy</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg mb-6">
              Discover top brands in Mobiles, Electronics, Fashion &amp; Footwear with fast delivery across India.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-6 py-3 rounded-lg transition"
            >
              Shop All Products <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-3 w-full md:w-72">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl flex items-center gap-3">
              <Truck className="w-6 h-6 text-amber-400 shrink-0" />
              <div className="text-xs">
                <p className="font-semibold text-sm">Free Delivery</p>
                <p className="text-slate-300">On orders above ₹499</p>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-amber-400 shrink-0" />
              <div className="text-xs">
                <p className="font-semibold text-sm">100% Genuine</p>
                <p className="text-slate-300">Verified top brands</p>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl flex items-center gap-3">
              <CreditCard className="w-6 h-6 text-amber-400 shrink-0" />
              <div className="text-xs">
                <p className="font-semibold text-sm">Easy Checkout</p>
                <p className="text-slate-300">COD &amp; Online Pay</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Tag className="w-5 h-5 text-amber-500" /> Shop by Category
        </h2>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/products"
            className="px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
          >
            All Categories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat.slug}`}
              className="px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:border-amber-400 hover:bg-amber-50 transition shadow-xs"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
          <Link
            to="/products"
            className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white h-80 rounded-xl border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="text-slate-500">No products available yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;