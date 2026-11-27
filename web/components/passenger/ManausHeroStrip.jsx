export default function ManausHeroStrip() {
  return (
    <div className="manaus-hero-strip" aria-hidden="true">
      <svg
        className="manaus-strip-svg"
        viewBox="0 0 420 85"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="skyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1677FF" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#2EC5FF" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#EAF3FF" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2EC5FF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1677FF" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="waveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1677FF" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0F4CBE" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="teatroGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0878D1" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0F4CBE" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* Soft Background Sky */}
        <rect width="420" height="85" fill="url(#skyGradient)" />

        {/* Distant River Waves & Hills */}
        <path
          d="M0 65 Q 110 50, 210 62 T 420 54 L 420 85 L 0 85 Z"
          fill="url(#waveGrad1)"
        />

        {/* Teatro Amazonas Silhouette (Left-Center) */}
        <g transform="translate(95, 12) scale(0.65)" opacity="0.85">
          {/* Cúpula característica com escamas */}
          <ellipse cx="60" cy="22" rx="20" ry="14" fill="#0878D1" opacity="0.75" />
          <path d="M 40 22 C 40 6 80 6 80 22 Z" fill="#0F4CBE" opacity="0.8" />
          <line x1="60" y1="2" x2="60" y2="8" stroke="#2EC5FF" strokeWidth="2" />
          <circle cx="60" cy="2" r="2" fill="#22E1E6" />
          
          {/* Frontão Triangular Neoclássico */}
          <polygon points="25,32 60,18 95,32" fill="#1677FF" opacity="0.9" />
          
          {/* Corpo do Teatro com Colunatas */}
          <rect x="25" y="32" width="70" height="38" rx="2" fill="#FFFFFF" opacity="0.85" />
          <line x1="33" y1="34" x2="33" y2="68" stroke="#0878D1" strokeWidth="2.5" />
          <line x1="42" y1="34" x2="42" y2="68" stroke="#0878D1" strokeWidth="2.5" />
          <line x1="51" y1="34" x2="51" y2="68" stroke="#0878D1" strokeWidth="2.5" />
          <line x1="60" y1="34" x2="60" y2="68" stroke="#0878D1" strokeWidth="2.5" />
          <line x1="69" y1="34" x2="69" y2="68" stroke="#0878D1" strokeWidth="2.5" />
          <line x1="78" y1="34" x2="78" y2="68" stroke="#0878D1" strokeWidth="2.5" />
          <line x1="87" y1="34" x2="87" y2="68" stroke="#0878D1" strokeWidth="2.5" />

          {/* Janelas em Arco do Teatro */}
          <path d="M47 48 A4 4 0 0 1 55 48 V56 H47 Z" fill="#0A2138" opacity="0.6" />
          <path d="M65 48 A4 4 0 0 1 73 48 V56 H65 Z" fill="#0A2138" opacity="0.6" />
        </g>

        {/* Ponte Rio Negro Cable-stayed Silhouette (Right) */}
        <g transform="translate(230, 16) scale(0.68)" opacity="0.75">
          {/* Mastro Central da Ponte */}
          <polygon points="120,4 117,66 123,66" fill="#0F4CBE" />
          <polygon points="120,4 125,66 127,66" fill="#1677FF" />

          {/* Cabos Estaiados (Stay cables) */}
          <line x1="120" y1="12" x2="60" y2="66" stroke="#2EC5FF" strokeWidth="1" strokeDasharray="2 1" />
          <line x1="120" y1="18" x2="75" y2="66" stroke="#2EC5FF" strokeWidth="1" strokeDasharray="2 1" />
          <line x1="120" y1="26" x2="90" y2="66" stroke="#2EC5FF" strokeWidth="1" strokeDasharray="2 1" />
          <line x1="120" y1="36" x2="105" y2="66" stroke="#2EC5FF" strokeWidth="1" />

          <line x1="120" y1="12" x2="180" y2="66" stroke="#2EC5FF" strokeWidth="1" strokeDasharray="2 1" />
          <line x1="120" y1="18" x2="165" y2="66" stroke="#2EC5FF" strokeWidth="1" strokeDasharray="2 1" />
          <line x1="120" y1="26" x2="150" y2="66" stroke="#2EC5FF" strokeWidth="1" strokeDasharray="2 1" />
          <line x1="120" y1="36" x2="135" y2="66" stroke="#2EC5FF" strokeWidth="1" />

          {/* Tabuleiro da Ponte e Pilares */}
          <line x1="20" y1="66" x2="220" y2="66" stroke="#0878D1" strokeWidth="3" />
          <line x1="60" y1="66" x2="60" y2="80" stroke="#0878D1" strokeWidth="2.5" />
          <line x1="90" y1="66" x2="90" y2="80" stroke="#0878D1" strokeWidth="2.5" />
          <line x1="120" y1="66" x2="120" y2="82" stroke="#0878D1" strokeWidth="3.5" />
          <line x1="150" y1="66" x2="150" y2="80" stroke="#0878D1" strokeWidth="2.5" />
          <line x1="180" y1="66" x2="180" y2="80" stroke="#0878D1" strokeWidth="2.5" />
        </g>

        {/* Foreground Elegant River Swell Curve */}
        <path
          d="M0 68 C 140 78, 260 58, 420 74 L 420 85 L 0 85 Z"
          fill="url(#waveGrad2)"
        />
      </svg>
    </div>
  )
}
