// pages/AboutPage.jsx
// About ARTLOOM - Project objective, mission & vision, community impact, and heritage preservation

import { Link } from 'react-router-dom';
import { Compass, HeartHandshake, Sparkles, Globe2, Award, Users, ArrowRight } from 'lucide-react';
import ArtloomLogo from '../components/ArtloomLogo';

export default function AboutPage() {
  const pillars = [
    {
      icon: <HeartHandshake size={28} />,
      title: 'Empower Rural Livelihoods',
      desc: 'Eliminate unfair middlemen by giving rural and semi-urban craftspeople a direct digital storefront to reach conscious buyers nationwide.',
    },
    {
      icon: <Sparkles size={28} />,
      title: 'Preserve Dying Art Forms',
      desc: 'Celebrate and document GI-tagged and heritage crafts such as Madhubani, Warli, Pattachitra, Blue Pottery, Dhokra, and Channapatna toys.',
    },
    {
      icon: <Globe2 size={28} />,
      title: 'Inclusive Multilingual Access',
      desc: 'Designed with English, Kannada, and Hindi language support so regional artisans and customers can navigate effortlessly without language barriers.',
    },
    {
      icon: <Award size={28} />,
      title: 'Fair & Transparent Pricing',
      desc: 'Make genuine handcrafted goods affordable for everyday homes while ensuring artisans receive fair compensation for their skill and time.',
    },
  ];

  const milestones = [
    { label: 'Traditional Art Categories', value: '11+' },
    { label: 'Indian Craft Regions Represented', value: '8+ States' },
    { label: 'Direct-to-Artisan Model', value: '100%' },
    { label: 'Language Support', value: 'EN / ಕನ್ನಡ / हिंदी' },
  ];

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-ivory via-beige to-ivory py-16 border-b border-beige">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-6">
            <ArtloomLogo size={64} showTagline />
          </div>
          <span className="badge bg-terracotta/10 text-terracotta px-4 py-1.5 mb-4 inline-block">
            VTU Community-Based Project (CBP)
          </span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-forest mb-4">
            Bridging Heritage Craftsmanship & Modern Digital Commerce
          </h1>
          <p className="text-gray-600 text-lg leading-relaxed max-w-3xl mx-auto">
            ARTLOOM is a community-driven marketplace created to uplift local Indian artisans, protect centuries-old craft
            traditions, and bring authentic handmade products directly from artisan workshops to customers.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="card p-8 border-t-4 border-terracotta">
            <div className="w-12 h-12 rounded-xl bg-terracotta/10 text-terracotta flex items-center justify-center mb-4">
              <Compass size={26} />
            </div>
            <h2 className="text-2xl font-display font-bold text-forest mb-3">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed">
              To provide a simple, inclusive, and dignified digital marketplace where rural artisans can showcase their
              handmade creations, receive customer enquiries and orders directly, and earn sustainable livelihoods without
              geographical or linguistic barriers.
            </p>
          </div>

          <div className="card p-8 border-t-4 border-forest">
            <div className="w-12 h-12 rounded-xl bg-forest/10 text-forest flex items-center justify-center mb-4">
              <Users size={26} />
            </div>
            <h2 className="text-2xl font-display font-bold text-forest mb-3">Our Vision</h2>
            <p className="text-gray-600 leading-relaxed">
              A future where India’s rich traditional arts—from Bihar’s Madhubani and Odisha’s Pattachitra to Karnataka’s
              Channapatna lacquerware—thrive in modern households, inspiring the next generation of craft makers to carry
              forward their cultural legacy.
            </p>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="bg-forest text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {milestones.map((m) => (
              <div key={m.label} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-2xl sm:text-3xl font-display font-bold text-gold mb-1">{m.value}</p>
                <p className="text-xs sm:text-sm text-white/75">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community Impact Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="section-title">Project Objectives & Community Impact</h2>
          <p className="section-subtitle">Built to solve real-world challenges faced by traditional craftspeople</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((item) => (
            <div key={item.title} className="card p-6">
              <div className="w-12 h-12 rounded-xl bg-beige text-terracotta flex items-center justify-center mb-4">
                {item.icon}
              </div>
              <h3 className="font-display font-bold text-forest text-lg mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-beige/60 rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-display font-bold text-forest mb-2">
              Want to explore handmade crafts or partner as an artisan?
            </h3>
            <p className="text-gray-600 text-sm">
              Browse verified artisan creations or register your craft workshop in just a few minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 flex-shrink-0">
            <Link to="/explore" className="btn-primary flex items-center gap-2">
              Explore Marketplace <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
