// controllers/enquiryController.js
// Customer enquiries about products

const Enquiry = require('../models/Enquiry');
const Product = require('../models/Product');

// POST /api/enquiries  (authenticated)
const createEnquiry = async (req, res) => {
  try {
    const { productId, message, contactName, contactEmail, contactPhone } = req.body;

    if (!productId || !message) {
      return res.status(400).json({ success: false, message: 'Product and message are required.' });
    }

    // Get product to find artisan
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const enquiry = await Enquiry.create({
      customerId: req.user.id,
      artisanId: product.artisanId,
      productId,
      message,
      contactDetails: {
        name: contactName || '',
        email: contactEmail || '',
        phone: contactPhone || '',
      },
    });

    await enquiry.populate([
      { path: 'productId', select: 'name images price' },
      { path: 'artisanId', select: 'name email phone' },
      { path: 'customerId', select: 'name email phone' },
    ]);

    res.status(201).json({ success: true, message: 'Enquiry sent successfully!', enquiry });
  } catch (err) {
    console.error('CreateEnquiry error:', err);
    res.status(500).json({ success: false, message: 'Error sending enquiry.' });
  }
};

// GET /api/enquiries/my-enquiries  (customer sees sent, artisan sees received)
const getMyEnquiries = async (req, res) => {
  try {
    let query;
    if (['artisan_unverified', 'artisan_verified'].includes(req.user.role)) {
      query = { artisanId: req.user.id };
    } else {
      query = { customerId: req.user.id };
    }

    const enquiries = await Enquiry.find(query)
      .populate('productId', 'name images price')
      .populate('artisanId', 'name email phone location')
      .populate('customerId', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, enquiries });
  } catch (err) {
    console.error('GetMyEnquiries error:', err);
    res.status(500).json({ success: false, message: 'Error fetching enquiries.' });
  }
};

// PUT /api/enquiries/:id/status  (artisan only - mark as read/replied)
const updateEnquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['read', 'replied'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be read or replied.' });
    }

    const enquiry = await Enquiry.findOne({ _id: req.params.id, artisanId: req.user.id });
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found.' });

    enquiry.status = status;
    await enquiry.save();

    res.json({ success: true, message: 'Enquiry status updated.', enquiry });
  } catch (err) {
    console.error('UpdateEnquiryStatus error:', err);
    res.status(500).json({ success: false, message: 'Error updating enquiry.' });
  }
};

module.exports = { createEnquiry, getMyEnquiries, updateEnquiryStatus };
