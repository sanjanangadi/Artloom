// components/ArtloomLogo.jsx
// Circular ARTLOOM emblem inspired by Indian handloom & mandala crafts

export default function ArtloomLogo({ size = 42, showTagline = false, light = false }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="flex-shrink-0 drop-shadow-sm"
      >
        <circle
          cx="60"
          cy="60"
          r="56"
          fill={light ? '#1B4332' : '#FDFAF5'}
          stroke={light ? '#D4B05A' : '#C85A32'}
          strokeWidth="4"
        />
        <circle
          cx="60"
          cy="60"
          r="47"
          stroke={light ? '#E07550' : '#B8973A'}
          strokeWidth="1.8"
          strokeDasharray="4 4"
        />
        {/* Handloom & lotus petal motif */}
        <path d="M60 19 C72 34, 72 48, 60 60 C48 48, 48 34, 60 19 Z" fill="#C85A32" opacity="0.92" />
        <path d="M60 101 C72 86, 72 72, 60 60 C48 72, 48 86, 60 101 Z" fill={light ? '#D4B05A' : '#1B4332'} opacity="0.92" />
        <path d="M19 60 C34 48, 48 48, 60 60 C48 72, 34 72, 19 60 Z" fill="#B8973A" opacity="0.9" />
        <path d="M101 60 C86 48, 72 48, 60 60 C72 72, 86 72, 101 60 Z" fill="#E07550" opacity="0.85" />
        {/* Diagonal woven threads */}
        <path d="M32 32 L88 88 M88 32 L32 88" stroke={light ? '#FDFAF5' : '#1B4332'} strokeWidth="1.5" strokeOpacity="0.35" />
        {/* Center terracotta loom spindle */}
        <circle cx="60" cy="60" r="10.5" fill={light ? '#1B4332' : '#FDFAF5'} stroke={light ? '#D4B05A' : '#1B4332'} strokeWidth="2.5" />
        <circle cx="60" cy="60" r="4.2" fill="#C85A32" />
      </svg>

      <div className="leading-tight">
        <span
          className={`text-xl sm:text-2xl font-display font-bold tracking-wider block ${
            light ? 'text-gold' : 'text-terracotta'
          }`}
        >
          ARTLOOM
        </span>
        {showTagline ? (
          <span className={`text-[11px] font-body block tracking-wide ${light ? 'text-white/75' : 'text-forest/70'}`}>
            Where Tradition Meets Creativity.
          </span>
        ) : (
          <span className={`hidden sm:block text-[10px] font-body tracking-wide ${light ? 'text-white/70' : 'text-forest/65'}`}>
            Where Tradition Meets Creativity
          </span>
        )}
      </div>
    </div>
  );
}
