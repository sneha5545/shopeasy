import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Search,
  LogOut,
  ShieldCheck,
  Package,
  Store,
  Heart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, logout, wishlistIds } = useAuth();
  const { cart } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchTerm.trim();
    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Store className="w-7 h-7 text-amber-400" />
          <span>
            Shop<span className="text-amber-400">Easy</span>
          </span>
        </Link>

        <form
          onSubmit={handleSearch}
          className="flex flex-1 max-w-xl bg-white rounded-lg overflow-hidden text-slate-900"
        >
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for mobiles, headphones, shoes..."
            className="w-full px-4 py-2 text-sm outline-none"
          />
          <button
            type="submit"
            className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-4 flex items-center justify-center transition cursor-pointer"
            aria-label="Search products"
          >
            <Search className="w-5 h-5" />
          </button>
        </form>

        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link to="/products" className="hover:text-amber-400 transition">
            Products
          </Link>

          {user && (
            <Link
              to="/wishlist"
              className="relative flex items-center gap-1 hover:text-amber-400 transition"
              title="Wishlist"
            >
              <Heart className="w-4 h-4" />
              <span className="hidden sm:inline">Wishlist</span>
              {wishlistIds.length > 0 && (
                <span className="bg-amber-400 text-slate-900 text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
          )}

          <Link
            to="/cart"
            className="relative flex items-center gap-1 hover:text-amber-400 transition"
          >
            <ShoppingCart className="w-5 h-5" />
            <span>Cart</span>
            {cart.totalItems > 0 && (
              <span className="ml-0.5 bg-amber-400 text-slate-900 text-xs font-bold px-1.5 py-0.5 rounded-full">
                {cart.totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <>
              <Link
                to="/orders"
                className="flex items-center gap-1 hover:text-amber-400 transition"
              >
                <Package className="w-4 h-4" />
                <span className="hidden sm:inline">Orders</span>
              </Link>

              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1 bg-amber-400/20 text-amber-300 px-2.5 py-1 rounded-md hover:bg-amber-400/30 transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin</span>
                </Link>
              )}

              <span className="hidden md:inline text-slate-300">
                Hi, <strong className="text-white">{user.name.split(' ')[0]}</strong>
              </span>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-slate-300 hover:text-red-400 transition cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3 py-1.5 rounded-md hover:bg-slate-800 transition">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold px-3 py-1.5 rounded-md transition"
              >
                Sign Up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;