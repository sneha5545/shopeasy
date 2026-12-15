import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingCart,
  Star,
  Check,
  ShieldCheck,
  Truck,
  Trash2,
} from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState('');

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProductAndReviews = async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, revRes] = await Promise.all([
        API.get(`/products/${id}`),
        API.get(`/reviews/${id}`),
      ]);
      setProduct(prodRes.data.product);
      setReviews(revRes.data.reviews || []);
      setSelectedImage(0);
      setQuantity(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Product not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductAndReviews();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setCartError('');
    setAdding(true);
    try {
      await addToCart(product._id, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch (err) {
      setCartError(err.response?.data?.message || 'Could not add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);
    try {
      await API.post(`/reviews/${id}`, { rating, comment });
      setComment('');
      setRating(5);
      await loadProductAndReviews();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await API.delete(`/reviews/${reviewId}`);
      await loadProductAndReviews();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete review');
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="bg-white h-96 rounded-2xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-3">Product Not Found</h2>
        <p className="text-slate-500 mb-6">{error}</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold px-5 py-2.5 rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>
      </div>
    );
  }

  const images =
    product.images?.length > 0
      ? product.images
      : [{ url: 'https://via.placeholder.com/600x500?text=No+Image' }];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      {/* Main Product Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="bg-slate-100 rounded-xl overflow-hidden h-80 sm:h-96 mb-3 border border-slate-200">
            <img
              src={images[selectedImage]?.url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 cursor-pointer ${
                    selectedImage === idx ? 'border-amber-400' : 'border-slate-200'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="font-semibold uppercase tracking-wider text-blue-600">
              {product.brand}
            </span>
            <span>•</span>
            <span>{product.category?.name || 'General'}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            {product.name}
          </h1>

          <div className="flex items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2.5 py-1 rounded">
              {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
              <Star className="w-3.5 h-3.5 fill-current" />
            </span>
            <span className="text-sm text-slate-500">
              {product.numReviews} {product.numReviews === 1 ? 'Rating & Review' : 'Ratings & Reviews'}
            </span>
          </div>

          <div className="border-t border-b border-slate-100 py-4 mb-4">
            <p className="text-3xl font-extrabold text-slate-900">
              ₹{product.price.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1">Inclusive of all taxes</p>
          </div>

          <p className="text-slate-600 text-sm leading-relaxed mb-6">
            {product.description}
          </p>

          <p
            className={`text-sm font-semibold mb-4 ${
              product.stock > 0 ? 'text-emerald-600' : 'text-red-600'
            }`}
          >
            {product.stock > 0
              ? `In Stock (${product.stock} units available)`
              : 'Currently Out of Stock'}
          </p>

          {product.stock > 0 && (
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <div className="flex items-center border border-slate-300 rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2 text-lg font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  −
                </button>
                <span className="px-4 py-2 font-semibold text-slate-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-3.5 py-2 text-lg font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={adding}
                className={`flex-1 min-w-[180px] flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold transition cursor-pointer ${
                  added
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-400 hover:bg-amber-500 text-slate-900'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-5 h-5" /> Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    {adding ? 'Adding...' : 'Add to Cart'}
                  </>
                )}
              </button>
            </div>
          )}

          {cartError && (
            <p className="text-sm text-red-600 mb-3">{cartError}</p>
          )}

          <div className="mt-auto pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-amber-500" />
              <span>Free delivery over ₹499</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span>Genuine Product Guarantee</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Reviews Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 md:p-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Write a Review Form */}
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-3">Write a Review</h2>
          {!user ? (
            <p className="text-sm text-slate-600">
              Please{' '}
              <Link to="/login" className="text-blue-600 font-semibold hover:underline">
                sign in
              </Link>{' '}
              to leave a rating and review.
            </p>
          ) : (
            <form onSubmit={handleSubmitReview} className="space-y-4">
              {reviewError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-lg">
                  {reviewError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Your Rating
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating
                            ? 'text-amber-500 fill-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Your Review
                </label>
                <textarea
                  rows="3"
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-900 font-bold text-sm py-2.5 rounded-lg transition cursor-pointer"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>

        {/* Customer Reviews List */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500">
              No reviews yet. Be the first to review this product!
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => {
                const canDelete =
                  user && (user._id === rev.user?._id || user.role === 'admin');

                return (
                  <div
                    key={rev._id}
                    className="border border-slate-100 bg-slate-50/70 p-4 rounded-xl"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded">
                          {rev.rating} <Star className="w-3 h-3 fill-current" />
                        </span>
                        <span className="font-semibold text-sm text-slate-900">
                          {rev.user?.name || 'Customer'}
                        </span>
                        <span className="text-xs text-slate-400">
                          •{' '}
                          {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      {canDelete && (
                        <button
                          onClick={() => handleDeleteReview(rev._id)}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Delete review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-slate-700">{rev.comment}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;