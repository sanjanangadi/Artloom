// components/ArtloomLogo.jsx
// Circular ARTLOOM emblem styled for dark midnight glassmorphism & light surfaces

export default function ArtloomLogo({ size = 42, showTagline = false }) {
  return (
    <div className="inline-flex items-center gap-3 select-none group">
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="flex-shrink-0 drop-shadow-[0_0_14px_rgba(249,115,22,0.35)] transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <linearGradient id="artloomRingGrad" x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#F43F5E" />
          </linearGradient>
        </defs>
        <circle
          cx="60"
          cy="60"
          r="56"
          fill="rgba(15, 23, 42, 0.85)"
          stroke="url(#artloomRingGrad)"
          strokeWidth="4"
        />
        <circle
          cx="60"
          cy="60"
          r="46"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <path d="M60 19 C72 34, 72 48, 60 60 C48 48, 48 34, 60 19 Z" fill="#F97316" opacity="0.92" />
        <path d="M60 101 C72 86, 72 72, 60 60 C48 72, 48 86, 60 101 Z" fill="#FBBF24" opacity="0.88" />
        <path d="M19 60 C34 48, 48 48, 60 60 C48 72, 34 72, 19 60 Z" fill="#FB7185" opacity="0.88" />
        <path d="M101 60 C86 48, 72 48, 60 60 C72 72, 86 72, 101 60 Z" fill="#F59E0B" opacity="0.85" />
        <path d="M32 32 L88 88 M88 32 L32 88" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.28" />
        <circle cx="60" cy="60" r="10.5" fill="#0B122E" stroke="url(#artloomRingGrad)" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="4.2" fill="#FBBF24" />
      </svg>

      <div className="leading-tight">
        <span className="text-xl sm:text-2xl font-display font-bold tracking-wider block accent-gradient-text">
          ARTLOOM
        </span>
        {showTagline ? (
          <span className="text-[11px] font-body block tracking-wide text-slate-300">
            Where Tradition Meets Creativity.
          </span>
        ) : (
          <span className="hidden sm:block text-[10px] font-body tracking-wide text-slate-400">
            Where Tradition Meets Creativity
          </span>
        )}
      </div>
    </div>
  );
}
