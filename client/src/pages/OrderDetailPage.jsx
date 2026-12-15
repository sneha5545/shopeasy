import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin, CreditCard } from 'lucide-react';
import API from '../api/axios';

const STATUS_BADGES = {
  Processing: 'bg-blue-100 text-blue-800',
  Shipped: 'bg-purple-100 text-purple-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-red-100 text-red-800',
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await API.get(`/orders/${id}`);
        setOrder(data.order);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load order');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-500">
        Loading order receipt...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-red-600 font-semibold mb-4">{error || 'Order not found'}</p>
        <Link to="/orders" className="text-blue-600 hover:underline text-sm">
          ← Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Orders
      </Link>

      {/* Order Confirmation Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <p className="text-sm text-slate-600">
              Placed on{' '}
              {new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        <span
          className={`px-4 py-1.5 rounded-full text-sm font-bold ${
            STATUS_BADGES[order.orderStatus] || 'bg-slate-100 text-slate-800'
          }`}
        >
          {order.orderStatus}
        </span>
      </div>

      {/* Address & Payment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-3 text-sm">
            <MapPin className="w-4 h-4 text-amber-500" /> Delivery Address
          </h2>
          <div className="text-sm text-slate-600 space-y-1">
            <p className="font-semibold text-slate-900">
              {order.shippingAddress.fullName}
            </p>
            <p>{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
              {order.shippingAddress.postalCode}
            </p>
            <p>Phone: {order.shippingAddress.phone}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-3 text-sm">
            <CreditCard className="w-4 h-4 text-amber-500" /> Payment Info
          </h2>
          <div className="text-sm text-slate-600 space-y-2">
            <p>
              Method: <strong className="text-slate-900">{order.paymentMethod}</strong>
            </p>
            <p>
              Status:{' '}
              <span
                className={`font-semibold ${
                  order.isPaid ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {order.isPaid ? 'Paid' : 'Pending (Pay on Delivery)'}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Items Snapshot + Bill Breakdown */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="font-bold text-slate-900 mb-4">Items Ordered</h2>

        <div className="divide-y divide-slate-100 mb-4">
          {order.orderItems.map((item, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={item.image || 'https://via.placeholder.com/80?text=Item'}
                  alt={item.name}
                  className="w-14 h-14 object-cover rounded-lg bg-slate-100"
                />
                <div>
                  <Link
                    to={`/products/${item.product}`}
                    className="font-semibold text-slate-900 hover:text-blue-600 text-sm"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500">
                    ₹{item.price.toLocaleString('en-IN')} × {item.quantity}
                  </p>
                </div>
              </div>

              <span className="font-bold text-slate-900 text-sm">
                ₹{(item.price * item.quantity).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 pt-4 space-y-2 text-sm max-w-xs ml-auto">
          <div className="flex justify-between text-slate-600">
            <span>Items Subtotal</span>
            <span>₹{order.itemsPrice.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Delivery Fee</span>
            <span>{order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice}`}</span>
          </div>
          {order.discountPrice > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Discount</span>
              <span>-₹{order.discountPrice.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base text-slate-900 pt-2 border-t border-slate-100">
            <span>Grand Total</span>
            <span>₹{order.totalPrice.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;