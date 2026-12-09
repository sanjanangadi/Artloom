// components/VerifiedArtisanBadge.jsx
import { ShieldCheck } from 'lucide-react';

export default function VerifiedArtisanBadge({ size = 'sm', className = '' }) {
  const sizeClasses =
    size === 'lg'
      ? 'text-xs px-3.5 py-1.5 gap-1.5'
      : 'text-[11px] px-2.5 py-1 gap-1';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 backdrop-blur-md ${sizeClasses} ${className}`}
      title="Aadhaar & Craft Proof Verified by ARTLOOM"
    >
      <ShieldCheck size={size === 'lg' ? 15 : 13} className="text-emerald-400 flex-shrink-0" />
      Verified Local Artisan
    </span>
  );
}
