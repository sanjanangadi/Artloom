// controllers/orderController.js
// Demo orders - stored in MongoDB, no real payment processing

const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Cart = require('../models/Cart');

// POST /api/orders (customer only)
const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMode } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order.' });
    }
    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.pincode) {
      return res.status(400).json({ success: false, message: 'Complete shipping address is required.' });
    }

    const customer = await User.findById(req.user.id).select('name phone');
    const normalizedAddress = {
      fullName: (shippingAddress.fullName || customer?.name || 'Customer').trim(),
      phone: (shippingAddress.phone || customer?.phone || '9999999999').trim(),
      street: shippingAddress.street.trim(),
      city: shippingAddress.city.trim(),
      state: shippingAddress.state.trim(),
      pincode: shippingAddress.pincode.trim(),
    };

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || product.status !== 'active') {
        return res.status(400).json({ success: false, message: `Product "${item.productId}" not found or unavailable.` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for "${product.name}".` });
      }

      orderItems.push({
        productId: product._id,
        artisanId: product.artisanId,
        name: product.name,
        image: product.images?.[0] || '/images/craft-placeholder.svg',
        quantity: item.quantity,
        price: product.price,
      });
      totalAmount += product.price * item.quantity;

      product.stock -= item.quantity;
      await product.save();
    }

    const order = await Order.create({
      customerId: req.user.id,
      items: orderItems,
      totalAmount,
      shippingAddress: normalizedAddress,
      paymentMode: paymentMode || 'Demo Checkout (Academic Demonstration - No Real Payment)',
    });

    await Cart.findOneAndUpdate({ userId: req.user.id }, { items: [] });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! (Demo checkout - no real payment)',
      order,
    });
  } catch (err) {
    console.error('CreateOrder error:', err);
    res.status(500).json({ success: false, message: err.message || 'Error placing order.' });
  }
};

// GET /api/orders/my-orders (customer only)
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    console.error('GetMyOrders error:', err);
    res.status(500).json({ success: false, message: 'Error fetching orders.' });
  }
};

// GET /api/orders/artisan-orders (artisan only)
const getArtisanOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 'items.artisanId': req.user.id })
      .populate('customerId', 'name email phone')
      .sort({ createdAt: -1 });

    const filtered = orders.map((order) => {
      const obj = order.toObject();
      obj.artisanItems = obj.items.filter((i) => i.artisanId?.toString() === req.user.id);
      return obj;
    });

    res.json({ success: true, orders: filtered });
  } catch (err) {
    console.error('GetArtisanOrders error:', err);
    res.status(500).json({ success: false, message: 'Error fetching artisan orders.' });
  }
};

// PUT /api/orders/:id/artisan-status (artisan only)
const updateArtisanOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    if (!['confirmed', 'shipped', 'delivered'].includes(orderStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid status update.' });
    }

    const order = await Order.findOne({ _id: req.params.id, 'items.artisanId': req.user.id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (order.orderStatus === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Cancelled orders cannot be updated.' });
    }

    order.orderStatus = orderStatus;
    await order.save();

    res.json({ success: true, message: 'Order status updated.', order });
  } catch (err) {
    console.error('UpdateArtisanOrderStatus error:', err);
    res.status(500).json({ success: false, message: 'Error updating order status.' });
  }
};

// GET /api/orders/:id (customer who owns it)
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customerId: req.user.id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, order });
  } catch (err) {
    console.error('GetOrderById error:', err);
    res.status(500).json({ success: false, message: 'Error fetching order.' });
  }
};

// PUT /api/orders/:id/cancel (customer, only if pending)
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customerId: req.user.id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    if (order.orderStatus !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending orders can be cancelled.' });
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
    }

    order.orderStatus = 'cancelled';
    await order.save();

    res.json({ success: true, message: 'Order cancelled successfully.', order });
  } catch (err) {
    console.error('CancelOrder error:', err);
    res.status(500).json({ success: false, message: 'Error cancelling order.' });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getArtisanOrders,
  updateArtisanOrderStatus,
  getOrderById,
  cancelOrder,
};
