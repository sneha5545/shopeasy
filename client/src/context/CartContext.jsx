import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth(); // Listen to who is logged in
  const [cart, setCart] = useState({ items: [], totalItems: 0, subtotal: 0 });
  const [cartLoading, setCartLoading] = useState(false);

  // Helper to update state cleanly from backend response
  const updateCartState = (data) => {
    setCart({
      items: data.items || [],
      totalItems: data.totalItems || 0,
      subtotal: data.subtotal || 0,
    });
  };

  // Fetch cart from MongoDB
  const fetchCart = async () => {
    if (!user) {
      setCart({ items: [], totalItems: 0, subtotal: 0 });
      return;
    }
    try {
      setCartLoading(true);
      const { data } = await API.get('/cart');
      updateCartState(data);
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setCartLoading(false);
    }
  };

  // Automatically fetch cart whenever user logs in or logs out
  useEffect(() => {
    fetchCart();
  }, [user]);

  // Add item to cart
  const addToCart = async (productId, quantity = 1) => {
    const { data } = await API.post('/cart', { productId, quantity });
    updateCartState(data);
    return data;
  };

  // Update item quantity
  const updateQuantity = async (productId, quantity) => {
    const { data } = await API.put(`/cart/${productId}`, { quantity });
    updateCartState(data);
    return data;
  };

  // Remove one item from cart
  const removeFromCart = async (productId) => {
    const { data } = await API.delete(`/cart/${productId}`);
    updateCartState(data);
    return data;
  };

  // Clear entire cart on backend & frontend
  const clearCart = async () => {
    await API.delete('/cart');
    setCart({ items: [], totalItems: 0, subtotal: 0 });
  };

  // Reset only local state (used right after placing an order, since backend already cleared it)
  const resetLocalCart = () => {
    setCart({ items: [], totalItems: 0, subtotal: 0 });
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        resetLocalCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);