// Be Local Travel logo, inlined as SVG so it stays crisp at any size.
// `mark` = the sunrise "B" monogram only (for the compact header lockup).
// `full` = the complete logo with wordmark + tagline (for the footer).

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="78 46 148 148" className={className} role="img" aria-label="Be Local Travel">
      <defs>
        <linearGradient id="belocal-sun-mark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F2A07B" />
          <stop offset="100%" stopColor="#C9A961" />
        </linearGradient>
      </defs>
      <g transform="translate(120, 120)">
        <circle cx="32" cy="0" r="68" fill="url(#belocal-sun-mark)" />
        <g fill="#0E2A47">
          <rect x="0" y="-50" width="18" height="100" rx="2" />
          <path d="M 18,-50 Q 78,-50 78,-22 Q 78,2 50,5 Q 78,8 78,32 Q 78,50 18,50 L 18,30 Q 50,30 50,18 Q 50,8 22,8 L 22,-8 Q 50,-8 50,-18 Q 50,-30 18,-30 Z" />
        </g>
        <circle cx="86" cy="-50" r="5.5" fill="#C9A961" />
      </g>
    </svg>
  );
}

export function LogoFull({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 240" className={className} role="img" aria-label="Be Local Travel — Vietnam">
      <defs>
        <linearGradient id="belocal-sun-full" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F2A07B" />
          <stop offset="100%" stopColor="#C9A961" />
        </linearGradient>
      </defs>
      <g transform="translate(120, 120)">
        <circle cx="32" cy="0" r="68" fill="url(#belocal-sun-full)" />
        <g fill="#0E2A47">
          <rect x="0" y="-50" width="18" height="100" rx="2" />
          <path d="M 18,-50 Q 78,-50 78,-22 Q 78,2 50,5 Q 78,8 78,32 Q 78,50 18,50 L 18,30 Q 50,30 50,18 Q 50,8 22,8 L 22,-8 Q 50,-8 50,-18 Q 50,-30 18,-30 Z" />
        </g>
        <circle cx="86" cy="-50" r="5.5" fill="#C9A961" />
      </g>
      <text x="260" y="135" fontFamily="Georgia, 'Playfair Display', serif" fontSize="74" fontWeight="500" fill="#0E2A47" letterSpacing="-1.5">
        belocal
      </text>
      <text x="264" y="165" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="500" fill="#E8845F" letterSpacing="8">
        — VIETNAM —
      </text>
      <text x="260" y="190" fontFamily="Georgia, serif" fontSize="13" fill="#7A8794" fontStyle="italic" textLength="260" lengthAdjust="spacingAndGlyphs">
        everywhere you go
      </text>
    </svg>
  );
}
