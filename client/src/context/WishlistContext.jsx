// context/WishlistContext.jsx
// Manages customer wishlist backed by MongoDB (/api/wishlist)

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);

  const fetchWishlist = useCallback(async () => {
    if (!user || user.role !== 'customer') {
      setWishlistItems([]);
      return;
    }
    try {
      const res = await api.get('/wishlist');
      setWishlistItems(res.data.wishlist?.productIds || []);
    } catch {
      setWishlistItems([]);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = (productId) =>
    wishlistItems.some((item) => (item._id || item) === productId);

  const toggleWishlist = async (productId) => {
    if (!user) {
      toast.error('Please log in as a customer to save items to your wishlist.');
      return;
    }
    if (user.role !== 'customer') {
      toast.error('Only customer accounts have a wishlist.');
      return;
    }
    try {
      const res = await api.post('/wishlist/toggle', { productId });
      toast.success(res.data.message);
      await fetchWishlist();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update wishlist.');
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistItems, isInWishlist, toggleWishlist, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
