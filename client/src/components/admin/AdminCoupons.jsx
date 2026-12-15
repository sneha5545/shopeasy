import { useEffect, useState } from 'react';
import { Ticket, Trash2 } from 'lucide-react';
import API from '../../api/axios';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [code, setCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState('10');
  const [minOrderAmount, setMinOrderAmount] = useState('500');
  const [maxDiscount, setMaxDiscount] = useState('1000');
  const [expiryDate, setExpiryDate] = useState('2027-12-31');
  const [saving, setSaving] = useState(false);

  const loadCoupons = async () => {
    try {
      const { data } = await API.get('/coupons');
      setCoupons(data.coupons || []);
    } catch (err) {
      console.error('Failed to load coupons:', err);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.post('/coupons', {
        code,
        discountPercent,
        minOrderAmount,
        maxDiscount,
        expiryDate,
      });
      setCode('');
      loadCoupons();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    await API.delete(`/coupons/${id}`);
    loadCoupons();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Code</label>
          <input
            type="text"
            required
            placeholder="SAVE10"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm uppercase"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Discount (%)
          </label>
          <input
            type="number"
            required
            min="1"
            max="90"
            value={discountPercent}
            onChange={(e) => setDiscountPercent(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Min Order (₹)
          </label>
          <input
            type="number"
            min="0"
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Max Off (₹)
          </label>
          <input
            type="number"
            min="0"
            value={maxDiscount}
            onChange={(e) => setMaxDiscount(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Expiry Date
          </label>
          <input
            type="date"
            required
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold text-sm py-2 px-4 rounded-lg cursor-pointer"
        >
          {saving ? 'Adding...' : 'Create Coupon'}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Max Cap</th>
              <th className="px-4 py-3">Expires</th>
              <th className="px-4 py-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {coupons.map((c) => (
              <tr key={c._id}>
                <td className="px-4 py-3 font-mono font-bold text-slate-900 flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-amber-500" /> {c.code}
                </td>
                <td className="px-4 py-3 font-semibold text-emerald-600">
                  {c.discountPercent}% OFF
                </td>
                <td className="px-4 py-3">₹{c.minOrderAmount}</td>
                <td className="px-4 py-3">₹{c.maxDiscount}</td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {new Date(c.expiryDate).toLocaleDateString('en-IN')}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleDelete(c._id)}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCoupons;