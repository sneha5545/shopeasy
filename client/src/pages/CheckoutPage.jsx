import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Truck,
  ShieldCheck,
  ShoppingBag,
  Ticket,
  CreditCard,
} from 'lucide-react';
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
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');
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
  const discountAmount = appliedCoupon?.discountPrice || 0;
  const grandTotal = Math.max(0, cart.subtotal + shippingFee - discountAmount);

  const handleApplyCoupon = async () => {
    setCouponMsg('');
    if (!couponInput.trim()) return;
    try {
      const { data } = await API.post('/coupons/apply', {
        code: couponInput.trim(),
        itemsPrice: cart.subtotal,
      });
      setAppliedCoupon(data);
      setCouponMsg(`Applied ${data.code}! You save ₹${data.discountPrice}`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponMsg(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const handleRazorpayPayment = async () => {
    if (!window.Razorpay) {
      setError('Razorpay SDK failed to load. Check internet connection.');
      setPlacing(false);
      return;
    }

    const { data } = await API.post('/payment/create-order', {
      couponCode: appliedCoupon?.code || '',
    });

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: data.razorpayOrder.amount,
      currency: data.razorpayOrder.currency,
      name: 'ShopEasy',
      description: 'Order Payment (Test Mode)',
      order_id: data.razorpayOrder.id,
      handler: async (response) => {
        try {
          const verifyRes = await API.post('/payment/verify', {
            ...response,
            shippingAddress,
            couponCode: appliedCoupon?.code || '',
          });
          resetLocalCart();
          navigate(`/orders/${verifyRes.data.order._id}`);
        } catch (err) {
          setError(err.response?.data?.message || 'Payment verification failed');
          setPlacing(false);
        }
      },
      prefill: {
        name: shippingAddress.fullName,
        email: user?.email || '',
        contact: shippingAddress.phone,
      },
      theme: { color: '#ec4899' },
      modal: {
        ondismiss: () => setPlacing(false),
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);

    try {
      if (paymentMethod === 'Razorpay') {
        await handleRazorpayPayment();
      } else {
        const { data } = await API.post('/orders', {
          shippingAddress,
          paymentMethod: 'COD',
          couponCode: appliedCoupon?.code || '',
        });
        resetLocalCart();
        navigate(`/orders/${data.order._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order.');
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
        <div className="lg:col-span-2 space-y-6">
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
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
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
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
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
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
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
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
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
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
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
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-2">
              <CreditCard className="w-5 h-5 text-amber-500" /> Payment Method
            </h2>

            <label
              className={`flex items-center gap-3 p-3.5 border-2 rounded-xl cursor-pointer ${
                paymentMethod === 'COD'
                  ? 'border-amber-400 bg-amber-50/50'
                  : 'border-slate-200'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={paymentMethod === 'COD'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div>
                <p className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-slate-600" /> Cash on Delivery (COD)
                </p>
                <p className="text-xs text-slate-500">Pay cash or UPI on delivery.</p>
              </div>
            </label>

            <label
              className={`flex items-center gap-3 p-3.5 border-2 rounded-xl cursor-pointer ${
                paymentMethod === 'Razorpay'
                  ? 'border-amber-400 bg-amber-50/50'
                  : 'border-slate-200'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="Razorpay"
                checked={paymentMethod === 'Razorpay'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div>
                <p className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-amber-500" /> Pay Online via Razorpay (Test Mode)
                </p>
                <p className="text-xs text-slate-500">
                  UPI, Cards, Netbanking in safe Razorpay Test Mode (no real money!).
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs sticky top-24">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Order Summary</h2>

            <div className="space-y-3 max-h-52 overflow-y-auto border-b border-slate-100 pb-4 mb-4">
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

            <div className="mb-4 pb-4 border-b border-slate-100">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1 mb-1.5">
                <Ticket className="w-3.5 h-3.5 text-amber-500" /> Have a Coupon Code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter SAVE10"
                  className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {couponMsg && (
                <p
                  className={`text-xs mt-1.5 ${
                    appliedCoupon ? 'text-emerald-600 font-medium' : 'text-red-600'
                  }`}
                >
                  {couponMsg}
                </p>
              )}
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
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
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
              {placing
                ? 'Processing...'
                : paymentMethod === 'Razorpay'
                ? 'Pay Now with Razorpay'
                : 'Place Order'}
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