// controllers/contactController.js
// Handles Contact Us form submissions stored in MongoDB

const ContactMessage = require('../models/ContactMessage');

// POST /api/contact (public)
const submitContactMessage = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, subject, and message are required.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (message.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Message must be at least 10 characters.' });
    }

    const contact = await ContactMessage.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: (phone || '').trim(),
      subject: subject.trim(),
      message: message.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Our team will respond shortly.',
      contact,
    });
  } catch (err) {
    console.error('SubmitContact error:', err);
    res.status(500).json({ success: false, message: 'Error submitting message.' });
  }
};

// GET /api/contact (admin)
const getAllContactMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching contact messages.' });
  }
};

// PUT /api/contact/:id/resolve (admin)
const resolveContactMessage = async (req, res) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    );
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found.' });
    res.json({ success: true, message: 'Marked as resolved.', contact: msg });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating message.' });
  }
};

module.exports = { submitContactMessage, getAllContactMessages, resolveContactMessage };
