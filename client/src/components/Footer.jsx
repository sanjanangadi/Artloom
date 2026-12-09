// components/Footer.jsx
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Heart } from 'lucide-react';
import ArtloomLogo from './ArtloomLogo';

export default function Footer() {
  return (
    <footer className="relative z-10 mt-20 border-t border-white/[0.1] bg-[#040713]/80 backdrop-blur-2xl text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="mb-4">
              <ArtloomLogo size={44} showTagline />
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-5">
              A VTU Community-Based Project connecting rural Indian artisans with appreciative customers while preserving traditional handicrafts.
            </p>
            <div className="flex gap-3">
              {[
                { label: 'Facebook', short: 'f', href: 'https://facebook.com' },
                { label: 'Instagram', short: 'ig', href: 'https://instagram.com' },
                { label: 'LinkedIn', short: 'in', href: 'https://linkedin.com' },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="w-9 h-9 bg-white/[0.06] border border-white/[0.12] hover:border-orange-400/60 hover:bg-gradient-to-r hover:from-amber-500 hover:to-rose-500 text-slate-200 hover:text-white rounded-full flex items-center justify-center transition-all text-xs font-bold"
                >
                  {social.short}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-white mb-4 text-lg">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/" className="hover:text-amber-300 transition-colors">Home</Link></li>
              <li><Link to="/explore" className="hover:text-amber-300 transition-colors">Explore Crafts</Link></li>
              <li><Link to="/artisans" className="hover:text-amber-300 transition-colors">Artisan Directory</Link></li>
              <li><Link to="/about" className="hover:text-amber-300 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-amber-300 transition-colors">Contact Us</Link></li>
              <li><Link to="/register?role=artisan" className="hover:text-amber-300 transition-colors">Become an Artisan</Link></li>
            </ul>
          </div>

          {/* Traditional Craft Categories */}
          <div>
            <h4 className="font-display font-bold text-white mb-4 text-lg">Craft Heritage</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {[
                'Madhubani Paintings',
                'Blue Pottery',
                'Traditional Textiles',
                'Wooden Handicrafts',
                'Jewellery',
                'Bamboo Crafts',
              ].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/explore?category=${encodeURIComponent(cat)}`}
                    className="hover:text-amber-300 transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-bold text-white mb-4 text-lg">Contact Us</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-orange-400 mt-0.5 flex-shrink-0" />
                <span>ARTLOOM Community Hub, MG Road, Bengaluru, Karnataka 560001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-orange-400 flex-shrink-0" />
                <span>+91 80 4567 8900</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-orange-400 flex-shrink-0" />
                <span>hello@artloom.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-slate-400">
          <p>© {new Date().getFullYear()} ARTLOOM – Where Tradition Meets Creativity.</p>
          <p className="flex items-center gap-1.5">
            Built with <Heart size={14} className="text-rose-400 fill-rose-400" /> for Indian Artisans (VTU CBP)
          </p>
        </div>
      </div>
    </footer>
  );
}
