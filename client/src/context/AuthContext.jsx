import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

// 1. Create the empty Context ("Wi-Fi Router")
const AuthContext = createContext();

// 2. Provider component that wraps the whole app and shares auth data
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // True while checking saved login on refresh

  // Runs ONCE when the app first loads (checks if user was already logged in)
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('shopeasy_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        // Axios interceptor automatically attaches the token!
        const { data } = await API.get('/auth/me');
        setUser(data.user);
      } catch (error) {
        // Token expired or invalid -> clean it up
        localStorage.removeItem('shopeasy_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []); // Empty array [] means "run ONLY once on startup"

  // Login function
  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    localStorage.setItem('shopeasy_token', data.token);
    setUser(data.user);
    return data.user;
  };

  // Register function
  const register = async (name, email, password) => {
    const { data } = await API.post('/auth/register', { name, email, password });
    localStorage.setItem('shopeasy_token', data.token);
    setUser(data.user);
    return data.user;
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('shopeasy_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Custom Hook so any component can simply write: const { user, logout } = useAuth();
export const useAuth = () => useContext(AuthContext);