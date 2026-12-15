import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import API from '../api/axios';

const STATUS_BADGES = {
  Processing: 'bg-blue-100 text-blue-800',
  Shipped: 'bg-purple-100 text-purple-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-red-100 text-red-800',
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await API.get('/orders/my');
        setOrders(data.orders);
      } catch (err) {
        console.error('Failed to load orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-slate-500">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
        <Package className="w-6 h-6 text-amber-500" /> My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900 mb-2">No orders yet</h2>
          <p className="text-sm text-slate-500 mb-5">
            Once you place an order, you can track its status here.
          </p>
          <Link
            to="/products"
            className="inline-block bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold px-5 py-2.5 rounded-lg text-sm"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4 text-sm">
                <div>
                  <span className="text-slate-500">Order ID: </span>
                  <span className="font-mono font-semibold text-slate-900">
                    #{order._id.slice(-8).toUpperCase()}
                  </span>
                  <span className="text-slate-400 mx-2">•</span>
                  <span className="text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      STATUS_BADGES[order.orderStatus] || 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                  <span className="font-bold text-slate-900">
                    ₹{order.totalPrice.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-wrap">
                  {order.orderItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-slate-50 pr-3 rounded-lg border border-slate-100">
                      <img
                        src={item.image || 'https://via.placeholder.com/60?text=Item'}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded-l-lg"
                      />
                      <div className="text-xs">
                        <p className="font-medium text-slate-900 line-clamp-1 max-w-[160px]">
                          {item.name}
                        </p>
                        <p className="text-slate-500">Qty: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  to={`/orders/${order._id}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
                >
                  View Receipt <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;