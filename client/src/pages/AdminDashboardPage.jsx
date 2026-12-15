import { useEffect, useState } from 'react';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import API from '../api/axios';
import AdminProducts from '../components/admin/AdminProducts';
import AdminOrders from '../components/admin/AdminOrders';
import AdminUsers from '../components/admin/AdminUsers';
import AdminCoupons from '../components/admin/AdminCoupons';

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [ordersRes, productsRes, categoriesRes, usersRes] = await Promise.all([
        API.get('/orders'),
        API.get('/products?limit=100'),
        API.get('/categories'),
        API.get('/users'),
      ]);

      setOrders(ordersRes.data.orders || []);
      setTotalRevenue(ordersRes.data.totalRevenue || 0);
      setProducts(productsRes.data.products || []);
      setCategories(categoriesRes.data.categories || []);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const lowStockProducts = products.filter((p) => p.stock <= 5);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'products', label: `Products (${products.length})` },
    { id: 'orders', label: `Orders (${orders.length})` },
    { id: 'users', label: `Users (${users.length})` },
    { id: 'coupons', label: 'Coupons' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-amber-500" /> Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Manage ShopEasy products, customer orders, users, and coupons
          </p>
        </div>

        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-amber-400'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-white h-28 rounded-xl border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-amber-100 text-amber-700">
                    <IndianRupee className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase">
                      Total Revenue
                    </p>
                    <p className="text-2xl font-bold text-slate-900">
                      ₹{totalRevenue.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-slate-100 text-slate-800">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase">
                      Total Orders
                    </p>
                    <p className="text-2xl font-bold text-slate-900">{orders.length}</p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-amber-100 text-amber-700">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase">
                      Products
                    </p>
                    <p className="text-2xl font-bold text-slate-900">
                      {products.length}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-slate-100 text-slate-800">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase">
                      Users
                    </p>
                    <p className="text-2xl font-bold text-slate-900">{users.length}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
                  <h2 className="font-bold text-slate-900 mb-4">Recent Orders</h2>
                  {orders.length === 0 ? (
                    <p className="text-sm text-slate-500">No orders placed yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {orders.slice(0, 5).map((o) => (
                        <div
                          key={o._id}
                          className="flex items-center justify-between text-sm border-b border-slate-100 pb-2.5 last:border-0"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              #{o._id.slice(-8).toUpperCase()} — {o.user?.name || 'Customer'}
                            </p>
                            <p className="text-xs text-slate-500">{o.orderStatus}</p>
                          </div>
                          <span className="font-bold text-slate-900">
                            ₹{o.totalPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
                  <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-amber-500" /> Low Stock Alerts (≤ 5 left)
                  </h2>
                  {lowStockProducts.length === 0 ? (
                    <p className="text-sm text-emerald-600 font-medium">
                      All products have healthy stock!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {lowStockProducts.map((p) => (
                        <div
                          key={p._id}
                          className="flex items-center justify-between text-sm border-b border-slate-100 pb-2.5 last:border-0"
                        >
                          <span className="font-medium text-slate-900">{p.name}</span>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-700">
                            {p.stock} left
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <AdminProducts
              products={products}
              categories={categories}
              onRefresh={loadDashboardData}
            />
          )}

          {activeTab === 'orders' && (
            <AdminOrders orders={orders} onRefresh={loadDashboardData} />
          )}

          {activeTab === 'users' && (
            <AdminUsers users={users} onRefresh={loadDashboardData} />
          )}

          {activeTab === 'coupons' && <AdminCoupons />}
        </>
      )}
    </div>
  );
};

export default AdminDashboardPage;