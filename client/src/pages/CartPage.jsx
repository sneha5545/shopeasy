import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartPage = () => {
  const { cart, cartLoading, updateQuantity, removeFromCart, clearCart } = useCart();
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const navigate = useNavigate();

  const handleQtyChange = async (productId, newQty) => {
    if (newQty < 1) return;
    setError('');
    setBusyId(productId);
    try {
      await updateQuantity(productId, newQty);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update quantity');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (productId) => {
    setError('');
    setBusyId(productId);
    try {
      await removeFromCart(productId);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove item');
    } finally {
      setBusyId(null);
    }
  };

  if (cartLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-slate-500">
        Loading your cart...
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-10 rounded-2xl border border-slate-200 shadow-xs">
          <ShoppingBag className="w-14 h-14 text-slate-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Your ShopEasy Cart is Empty
          </h1>
          <p className="text-slate-500 text-sm mb-6">
            Looks like you haven&apos;t added anything to your cart yet.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-6 py-3 rounded-xl transition"
          >
            Start Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const shippingFee = cart.subtotal >= 499 ? 0 : 49;
  const grandTotal = cart.subtotal + shippingFee;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Shopping Cart ({cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'})
        </h1>
        <button
          onClick={clearCart}
          className="text-sm text-red-600 hover:underline cursor-pointer"
        >
          Clear Cart
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map(({ product, quantity }) => {
            const imgUrl =
              product.images?.[0]?.url ||
              'https://via.placeholder.com/150?text=No+Image';

            return (
              <div
                key={product._id}
                className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                <Link
                  to={`/products/${product._id}`}
                  className="w-24 h-24 rounded-lg overflow-hidden bg-slate-100 shrink-0"
                >
                  <img
                    src={imgUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-500 uppercase font-medium">
                    {product.brand}
                  </p>
                  <Link
                    to={`/products/${product._id}`}
                    className="font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="text-lg font-bold text-slate-900 mt-1">
                    ₹{product.price.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-slate-500">
                    {product.stock} available in stock
                  </p>
                </div>

                {/* Quantity Controls & Remove */}
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="flex items-center border border-slate-300 rounded-lg">
                    <button
                      onClick={() => handleQtyChange(product._id, quantity - 1)}
                      disabled={quantity <= 1 || busyId === product._id}
                      className="p-2 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-3 text-sm font-semibold">{quantity}</span>
                    <button
                      onClick={() => handleQtyChange(product._id, quantity + 1)}
                      disabled={quantity >= product.stock || busyId === product._id}
                      className="p-2 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="font-bold text-slate-900 w-24 text-right">
                    ₹{(product.price * quantity).toLocaleString('en-IN')}
                  </p>

                  <button
                    onClick={() => handleRemove(product._id)}
                    disabled={busyId === product._id}
                    className="p-2 text-slate-400 hover:text-red-600 transition cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Order Summary Card */}
        <div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs sticky top-24">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Order Summary</h2>

            <div className="space-y-3 text-sm border-b border-slate-100 pb-4 mb-4">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({cart.totalItems} items)</span>
                <span className="font-medium text-slate-900">
                  ₹{cart.subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charges</span>
                {shippingFee === 0 ? (
                  <span className="font-semibold text-emerald-600">FREE</span>
                ) : (
                  <span className="font-medium text-slate-900">₹{shippingFee}</span>
                )}
              </div>
              {shippingFee > 0 && (
                <p className="text-xs text-amber-700 bg-amber-50 px-3 py-2 rounded-lg">
                  Add ₹{(499 - cart.subtotal).toLocaleString('en-IN')} more for FREE delivery!
                </p>
              )}
            </div>

            <div className="flex justify-between text-lg font-bold text-slate-900 mb-6">
              <span>Total Amount</span>
              <span>₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold py-3 rounded-xl transition cursor-pointer"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;