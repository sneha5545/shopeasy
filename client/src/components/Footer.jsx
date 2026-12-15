import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <div>
          <p className="text-white font-bold text-lg">
            Shop<span className="text-amber-400">Easy</span>
          </p>
          <p className="text-slate-400 text-xs mt-1">
            Mini Amazon-style E-Commerce Store built with the MERN Stack.
          </p>
        </div>

        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-amber-400 transition">
            Home
          </Link>
          <Link to="/products" className="hover:text-amber-400 transition">
            All Products
          </Link>
          <Link to="/cart" className="hover:text-amber-400 transition">
            Cart
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} ShopEasy. Built for Portfolio.
        </p>
      </div>
    </footer>
  );
};

export default Footer;