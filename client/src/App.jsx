import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import API from './api/axios';

// Temporary Home placeholder while we test Backend <-> Frontend connection
function TempHome() {
  const [status, setStatus] = useState('Connecting to ShopEasy backend...');
  const [count, setCount] = useState(null);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const { data } = await API.get('/products');
        setStatus('Connected to ShopEasy Backend & MongoDB!');
        setCount(data.totalProducts);
      } catch (error) {
        setStatus('Could not reach backend. Make sure server is running on port 5000.');
      }
    };
    checkBackend();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 text-center">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">
          Welcome to Shop<span className="text-amber-500">Easy</span>
        </h1>
        <p className="text-slate-600 mb-4">{status}</p>
        {count !== null && (
          <span className="inline-block bg-emerald-100 text-emerald-800 font-semibold px-4 py-2 rounded-full text-sm">
            {count} products live in MongoDB!
          </span>
        )}
      </div>
    </div>
  );
}

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<TempHome />} />
          <Route
            path="*"
            element={
              <div className="text-center py-20 text-slate-600">
                Page coming soon in Phase 6!
              </div>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;