import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, Check, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isWishlisted = wishlistIds.includes(product._id);

  const imageUrl =
    product.images?.[0]?.url ||
    'https://via.placeholder.com/400x300?text=No+Image';

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setErrorMsg('');
    setAdding(true);
    try {
      await addToCart(product._id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not add');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await toggleWishlist(product._id);
    } catch (err) {
      console.error('Wishlist toggle failed:', err);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col">
      {/* Product Image + Heart Wishlist Toggle */}
      <div className="relative bg-slate-100 h-52 overflow-hidden">
        <Link to={`/products/${product._id}`} className="block w-full h-full">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-105 transition duration-300"
          />
        </Link>
        <button
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-2.5 right-2.5 bg-white/90 hover:bg-white p-2 rounded-full shadow-sm transition cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? 'text-amber-500 fill-amber-500' : 'text-slate-500'
            }`}
          />
        </button>
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
          <span className="font-medium uppercase tracking-wide">{product.brand}</span>
          {product.category?.name && (
            <span className="bg-slate-100 px-2 py-0.5 rounded-full">
              {product.category.name}
            </span>
          )}
        </div>

        <Link
          to={`/products/${product._id}`}
          className="font-semibold text-slate-900 hover:text-blue-600 line-clamp-2 mb-2"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-1.5 mb-3">
          <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-semibold px-2 py-0.5 rounded">
            {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
            <Star className="w-3 h-3 fill-current" />
          </span>
          <span className="text-xs text-slate-500">
            ({product.numReviews} {product.numReviews === 1 ? 'review' : 'reviews'})
          </span>
        </div>

        <div className="mt-auto">
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-xl font-bold text-slate-900">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <span
              className={`text-xs font-medium ${
                product.stock > 0 ? 'text-emerald-600' : 'text-red-600'
              }`}
            >
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
            </span>
          </div>

          {errorMsg && <p className="text-xs text-red-600 mb-2">{errorMsg}</p>}

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || adding}
            className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              product.stock === 0
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : added
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-400 hover:bg-amber-500 text-slate-900'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" /> Added to Cart
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                {adding ? 'Adding...' : product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;