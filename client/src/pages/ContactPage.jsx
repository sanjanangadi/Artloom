// pages/ContactPage.jsx
// Contact Us page with validated form saved to MongoDB

import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, Clock } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Please enter a valid email address.';
    if (form.phone && !/^[0-9+\-\s]{7,15}$/.test(form.phone)) errs.phone = 'Enter a valid phone number.';
    if (!form.subject.trim() || form.subject.trim().length < 3) errs.subject = 'Please enter a subject.';
    if (!form.message.trim() || form.message.trim().length < 10) errs.message = 'Message must be at least 10 characters.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.post('/contact', form);
      toast.success(res.data.message || 'Message sent successfully!');
      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      setErrors({});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="badge bg-terracotta/10 text-terracotta px-4 py-1.5 mb-3 inline-block">Get In Touch</span>
        <h1 className="section-title">Contact ARTLOOM</h1>
        <p className="text-gray-600">
          Have questions about artisan onboarding, custom craft orders, or our VTU Community-Based Project? Send us a message below.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Contact Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-8 bg-forest text-white">
            <h2 className="font-display text-2xl font-bold text-gold mb-6">Community Support Desk</h2>
            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin size={20} className="text-terracotta-light flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">ARTLOOM Craft Hub</p>
                  <p className="text-white/75">MG Road, Bengaluru, Karnataka 560001, India</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone size={20} className="text-terracotta-light flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Artisan Helpline</p>
                  <p className="text-white/75">+91 80 4567 8900</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={20} className="text-terracotta-light flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Email</p>
                  <p className="text-white/75">hello@artloom.in</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={20} className="text-terracotta-light flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Support Hours</p>
                  <p className="text-white/75">Mon – Sat: 9:30 AM – 6:30 PM IST</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-3">
          <div className="card p-8">
            {submitted && (
              <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 flex items-center gap-3 text-sm">
                <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" />
                <span>Your message has been saved in our database! Our community coordinator will get back to you shortly.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-forest mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Ananya Rao"
                    className="input-field"
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-forest mb-1">Email Address *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="input-field"
                  />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-forest mb-1">Phone Number (Optional)</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="input-field"
                  />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-forest mb-1">Subject *</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Artisan onboarding / Craft query"
                    className="input-field"
                  />
                  {errors.subject && <p className="text-xs text-red-500 mt-1">{errors.subject}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-forest mb-1">Message *</label>
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write your message here (minimum 10 characters)..."
                  className="input-field"
                />
                {errors.message && <p className="text-xs text-red-500 mt-1">{errors.message}</p>}
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full flex items-center justify-center gap-2">
                <Send size={18} />
                {submitting ? 'Sending Message...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
