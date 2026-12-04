// controllers/cartController.js
// MongoDB-backed shopping cart for authenticated customers

const Cart = require('../models/Cart');
const Product = require('../models/Product');

async function getPopulatedCart(userId) {
  const cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    select: 'name price images stock category location artisanId status',
    populate: { path: 'artisanId', select: 'name location' },
  });

  if (!cart) return [];

  // Filter out deleted or inactive products cleanly
  const validItems = cart.items.filter((item) => item.productId && item.productId.status === 'active');
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((i) => ({ productId: i.productId._id, quantity: i.quantity }));
    await cart.save();
  }

  return validItems.map((item) => ({
    ...item.productId.toObject(),
    quantity: item.quantity,
  }));
}

// GET /api/cart (customer)
const getCart = async (req, res) => {
  try {
    const items = await getPopulatedCart(req.user.id);
    res.json({ success: true, items });
  } catch (err) {
    console.error('GetCart error:', err);
    res.status(500).json({ success: false, message: 'Error fetching cart.' });
  }
};

// POST /api/cart (customer)
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    if (product.stock < qty) {
      return res.status(400).json({ success: false, message: 'Insufficient product stock.' });
    }

    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [{ productId, quantity: qty }] });
    } else {
      const existing = cart.items.find((i) => i.productId.toString() === productId);
      if (existing) {
        const nextQty = existing.quantity + qty;
        if (nextQty > product.stock) {
          return res.status(400).json({ success: false, message: `Only ${product.stock} in stock.` });
        }
        existing.quantity = nextQty;
      } else {
        cart.items.push({ productId, quantity: qty });
      }
      await cart.save();
    }

    const items = await getPopulatedCart(req.user.id);
    res.json({ success: true, message: `${product.name} added to cart!`, items });
  } catch (err) {
    console.error('AddToCart error:', err);
    res.status(500).json({ success: false, message: 'Error adding to cart.' });
  }
};

// PUT /api/cart/:productId (customer)
const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const qty = Number(req.body.quantity);

    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found.' });

    if (qty < 1) {
      cart.items = cart.items.filter((i) => i.productId.toString() !== productId);
    } else {
      const product = await Product.findById(productId);
      if (product && qty > product.stock) {
        return res.status(400).json({ success: false, message: `Only ${product.stock} in stock.` });
      }
      const item = cart.items.find((i) => i.productId.toString() === productId);
      if (!item) return res.status(404).json({ success: false, message: 'Item not in cart.' });
      item.quantity = qty;
    }

    await cart.save();
    const items = await getPopulatedCart(req.user.id);
    res.json({ success: true, items });
  } catch (err) {
    console.error('UpdateCart error:', err);
    res.status(500).json({ success: false, message: 'Error updating cart.' });
  }
};

// DELETE /api/cart/:productId (customer)
const removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (cart) {
      cart.items = cart.items.filter((i) => i.productId.toString() !== req.params.productId);
      await cart.save();
    }
    const items = await getPopulatedCart(req.user.id);
    res.json({ success: true, message: 'Item removed from cart.', items });
  } catch (err) {
    console.error('RemoveFromCart error:', err);
    res.status(500).json({ success: false, message: 'Error removing item.' });
  }
};

// DELETE /api/cart (customer)
const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ userId: req.user.id }, { items: [] });
    res.json({ success: true, items: [] });
  } catch (err) {
    console.error('ClearCart error:', err);
    res.status(500).json({ success: false, message: 'Error clearing cart.' });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
