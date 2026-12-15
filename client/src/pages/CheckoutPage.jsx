import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Truck, ShieldCheck, ShoppingBag } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, resetLocalCart } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
  });
  const [paymentMethod] = useState('COD');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setShippingAddress((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  if (cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-10 rounded-2xl border border-slate-200">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            No items to checkout
          </h2>
          <Link
            to="/products"
            className="inline-block mt-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold px-5 py-2.5 rounded-lg text-sm"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const shippingFee = cart.subtotal >= 499 ? 0 : 49;
  const grandTotal = cart.subtotal + shippingFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);

    try {
      const { data } = await API.post('/orders', {
        shippingAddress,
        paymentMethod,
      });
      resetLocalCart();
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Checkout</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Delivery Address & Payment Method */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address Card */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-amber-500" /> Delivery Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={shippingAddress.fullName}
                  onChange={handleChange}
                  placeholder="Sneha Shetti"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={shippingAddress.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  House / Flat / Street Address
                </label>
                <input
                  type="text"
                  name="addressLine"
                  required
                  value={shippingAddress.addressLine}
                  onChange={handleChange}
                  placeholder="12 MG Road, Indiranagar"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={shippingAddress.city}
                  onChange={handleChange}
                  placeholder="Bengaluru"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  required
                  value={shippingAddress.state}
                  onChange={handleChange}
                  placeholder="Karnataka"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  PIN Code
                </label>
                <input
                  type="text"
                  name="postalCode"
                  required
                  value={shippingAddress.postalCode}
                  onChange={handleChange}
                  placeholder="560038"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Card */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Truck className="w-5 h-5 text-amber-500" /> Payment Method
            </h2>
            <label className="flex items-center gap-3 p-3.5 border-2 border-amber-400 bg-amber-50/50 rounded-xl cursor-pointer">
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={paymentMethod === 'COD'}
                readOnly
                className="accent-amber-500"
              />
              <div>
                <p className="font-semibold text-slate-900 text-sm">
                  Cash on Delivery (COD)
                </p>
                <p className="text-xs text-slate-500">
                  Pay with cash or UPI when your order arrives. (Razorpay online pay will be added in Phase 8!)
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs sticky top-24">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Order Summary</h2>

            <div className="space-y-3 max-h-60 overflow-y-auto border-b border-slate-100 pb-4 mb-4">
              {cart.items.map(({ product, quantity }) => (
                <div key={product._id} className="flex justify-between text-sm gap-2">
                  <span className="text-slate-700 line-clamp-1">
                    {product.name} × <strong>{quantity}</strong>
                  </span>
                  <span className="font-medium text-slate-900 shrink-0">
                    ₹{(product.price * quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm border-b border-slate-100 pb-4 mb-4">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>₹{cart.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className={shippingFee === 0 ? 'text-emerald-600 font-semibold' : ''}>
                  {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                </span>
              </div>
            </div>

            <div className="flex justify-between text-lg font-bold text-slate-900 mb-6">
              <span>Total</span>
              <span>₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="w-full bg-amber-400 hover:bg-amber-500 disabled:opacity-60 text-slate-900 font-bold py-3 rounded-xl transition cursor-pointer"
            >
              {placing ? 'Placing Order...' : 'Place Order'}
            </button>

            <p className="text-xs text-slate-400 flex items-center justify-center gap-1 mt-3">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Safe &amp; Secure Checkout
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;