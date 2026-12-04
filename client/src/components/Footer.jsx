// components/Footer.jsx
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Heart } from 'lucide-react';
import ArtloomLogo from './ArtloomLogo';

export default function Footer() {
  return (
    <footer className="bg-forest text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="mb-4">
              <ArtloomLogo size={44} showTagline light />
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-4">
              A VTU Community-Based Project connecting rural Indian artisans with appreciative customers while preserving traditional handicrafts.
            </p>
            <div className="flex gap-3">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"
                className="w-8 h-8 bg-white/10 hover:bg-terracotta rounded-full flex items-center justify-center transition-colors text-xs font-bold">f</a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"
                className="w-8 h-8 bg-white/10 hover:bg-terracotta rounded-full flex items-center justify-center transition-colors text-xs font-bold">ig</a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn"
                className="w-8 h-8 bg-white/10 hover:bg-terracotta rounded-full flex items-center justify-center transition-colors text-xs font-bold">in</a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-gold mb-4 text-lg">Quick Links</h4>
            <ul className="space-y-2 text-sm text-white/75">
              <li><Link to="/" className="hover:text-gold transition-colors">Home</Link></li>
              <li><Link to="/explore" className="hover:text-gold transition-colors">Explore Crafts</Link></li>
              <li><Link to="/artisans" className="hover:text-gold transition-colors">Artisan Directory</Link></li>
              <li><Link to="/about" className="hover:text-gold transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-gold transition-colors">Contact Us</Link></li>
              <li><Link to="/register?role=artisan" className="hover:text-gold transition-colors">Become an Artisan</Link></li>
            </ul>
          </div>

          {/* Traditional Craft Categories */}
          <div>
            <h4 className="font-display font-bold text-gold mb-4 text-lg">Craft Heritage</h4>
            <ul className="space-y-2 text-sm text-white/75">
              {[
                'Madhubani Paintings',
                'Blue Pottery',
                'Traditional Textiles',
                'Wooden Handicrafts',
                'Jewellery',
                'Bamboo Crafts',
              ].map((cat) => (
                <li key={cat}>
                  <Link to={`/explore?category=${encodeURIComponent(cat)}`} className="hover:text-gold transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-bold text-gold mb-4 text-lg">Contact Us</h4>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2">
                <MapPin size={16} className="text-terracotta-light mt-0.5 flex-shrink-0" />
                <span>ARTLOOM Community Hub, MG Road, Bengaluru, Karnataka 560001</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-terracotta-light flex-shrink-0" />
                <span>+91 80 4567 8900</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-terracotta-light flex-shrink-0" />
                <span>hello@artloom.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-white/60">
          <p>© {new Date().getFullYear()} ARTLOOM – Where Tradition Meets Creativity.</p>
          <p className="flex items-center gap-1">
            Built with <Heart size={14} className="text-terracotta-light fill-terracotta-light" /> for Indian Artisans (VTU CBP)
          </p>
        </div>
      </div>
    </footer>
  );
}
