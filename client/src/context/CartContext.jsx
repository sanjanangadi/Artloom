// context/CartContext.jsx
// Manages shopping cart backed by MongoDB (/api/cart) for authenticated customers

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user || user.role !== 'customer') {
      setCartItems([]);
      return;
    }
    setCartLoading(true);
    try {
      const res = await api.get('/cart');
      setCartItems(res.data.items || []);
    } catch {
      setCartItems([]);
    } finally {
      setCartLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (product, quantity = 1) => {
    if (!user || user.role !== 'customer') {
      toast.error('Please log in as a customer to add items to cart.');
      return;
    }
    try {
      const res = await api.post('/cart', { productId: product._id, quantity });
      setCartItems(res.data.items || []);
      toast.success(res.data.message || `${product.name} added to cart!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add item to cart.');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await api.delete(`/cart/${productId}`);
      setCartItems(res.data.items || []);
      toast.success('Item removed from cart.');
    } catch {
      toast.error('Could not remove item.');
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return removeFromCart(productId);
    try {
      const res = await api.put(`/cart/${productId}`, { quantity });
      setCartItems(res.data.items || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update quantity.');
    }
  };

  const clearCart = async () => {
    setCartItems([]);
    if (user?.role === 'customer') {
      await api.delete('/cart').catch(() => {});
    }
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartTotal,
        cartCount,
        cartOpen,
        cartLoading,
        fetchCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
