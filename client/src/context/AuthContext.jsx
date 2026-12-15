import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('shopeasy_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await API.get('/auth/me');
        setUser(data.user);
      } catch (error) {
        localStorage.removeItem('shopeasy_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  // Load wishlist IDs whenever user logs in or logs out
  useEffect(() => {
    const loadWishlist = async () => {
      if (!user) {
        setWishlistIds([]);
        return;
      }
      try {
        const { data } = await API.get('/wishlist');
        setWishlistIds((data.products || []).map((p) => p._id));
      } catch (err) {
        console.error('Failed to load wishlist:', err);
      }
    };
    loadWishlist();
  }, [user]);

  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    localStorage.setItem('shopeasy_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const { data } = await API.post('/auth/register', { name, email, password });
    localStorage.setItem('shopeasy_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('shopeasy_token');
    setUser(null);
    setWishlistIds([]);
  };

  const toggleWishlist = async (productId) => {
    const { data } = await API.post(`/wishlist/${productId}`);
    setWishlistIds(data.wishlistIds.map((id) => id.toString()));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        wishlistIds,
        toggleWishlist,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);