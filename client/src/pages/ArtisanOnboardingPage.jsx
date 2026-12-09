// pages/ArtisanOnboardingPage.jsx
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ArtisanVerificationWizard from '../components/ArtisanVerificationWizard';

export default function ArtisanOnboardingPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="badge bg-white/[0.08] border border-orange-400/35 text-amber-300 mb-2 inline-block">
            Artisan Onboarding & e-KYC
          </span>
          <h1 className="section-title">Verify Your Artisan Identity</h1>
          <p className="text-slate-400 text-sm md:text-base">
            Complete Aadhaar Sandbox Verification and Craft Proof upload to earn your Verified Local Artisan badge.
          </p>
        </div>

        <Link to="/dashboard/artisan" className="btn-secondary text-sm py-2.5 px-5 inline-flex items-center gap-2 self-start">
          {user?.role === 'artisan_verified' ? 'Open Seller Dashboard' : 'Go to Dashboard'}
          <ArrowRight size={15} />
        </Link>
      </div>

      <ArtisanVerificationWizard />
    </div>
  );
}
