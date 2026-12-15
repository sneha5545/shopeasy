import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import API from '../../api/axios';

const STATUS_BADGES = {
  Processing: 'bg-blue-100 text-blue-800',
  Shipped: 'bg-purple-100 text-purple-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-red-100 text-red-800',
};

const AdminOrders = ({ orders, onRefresh }) => {
  const [updatingId, setUpdatingId] = useState(null);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await API.put(`/orders/${orderId}/status`, { orderStatus: newStatus });
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-slate-500">
        No customer orders yet.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase">
          <tr>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Total &amp; Pay</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Update Status</th>
            <th className="px-4 py-3 text-right">Receipt</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((order) => (
            <tr key={order._id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <p className="font-mono font-semibold text-slate-900">
                  #{order._id.slice(-8).toUpperCase()}
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </td>

              <td className="px-4 py-3">
                <p className="font-medium text-slate-900">
                  {order.user?.name || order.shippingAddress?.fullName}
                </p>
                <p className="text-xs text-slate-500">
                  {order.shippingAddress?.city} • {order.orderItems.length} item(s)
                </p>
              </td>

              <td className="px-4 py-3">
                <p className="font-bold text-slate-900">
                  ₹{order.totalPrice.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-slate-500">
                  {order.paymentMethod} • {order.isPaid ? 'Paid' : 'Unpaid'}
                </p>
              </td>

              <td className="px-4 py-3">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    STATUS_BADGES[order.orderStatus] || 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {order.orderStatus}
                </span>
              </td>

              <td className="px-4 py-3">
                <select
                  value={order.orderStatus}
                  disabled={
                    order.orderStatus === 'Cancelled' || updatingId === order._id
                  }
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white font-medium disabled:opacity-50"
                >
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </td>

              <td className="px-4 py-3 text-right">
                <Link
                  to={`/orders/${order._id}`}
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-semibold"
                >
                  <Eye className="w-4 h-4" /> View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminOrders;