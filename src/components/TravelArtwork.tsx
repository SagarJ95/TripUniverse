import React from 'react';
import type { ArtworkKey } from '../data/travelCatalog';

interface TravelArtworkProps {
  variant: ArtworkKey;
  className?: string;
  label?: string;
}

export const TravelArtwork: React.FC<TravelArtworkProps> = ({
  variant,
  className = 'w-full h-full',
  label,
}) => {
  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
      >
        {variant === 'beach' && (
          <>
            <defs>
              <linearGradient id="sky-beach" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1D9BF0" />
                <stop offset="100%" stopColor="#A5E7FF" />
              </linearGradient>
              <linearGradient id="sea-beach" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0891B2" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
            <rect width="320" height="200" fill="url(#sky-beach)" />
            <circle cx="242" cy="52" r="24" fill="#FEF08A" opacity="0.92" />
            <ellipse cx="95" cy="48" rx="34" ry="10" fill="#FFFFFF" opacity="0.72" />
            <ellipse cx="122" cy="44" rx="22" ry="8" fill="#FFFFFF" opacity="0.82" />
            <rect y="106" width="320" height="54" fill="url(#sea-beach)" />
            <path d="M0 144 Q85 128 175 148 T320 140 L320 200 L0 200 Z" fill="#FDE68A" />
            <path d="M0 156 Q95 138 190 158 T320 148 L320 166 Q190 172 95 154 T0 170 Z" fill="#E0F2FE" opacity="0.8" />
            <path d="M40 198 Q56 125 90 66" stroke="#78350F" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M90 66 Q52 44 26 68 M90 66 Q66 30 98 22 M90 66 Q128 42 146 66 M90 66 Q122 68 134 94" stroke="#15803D" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M278 198 Q264 134 242 84" stroke="#78350F" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M242 84 Q212 68 198 88 M242 84 Q234 52 262 46 M242 84 Q276 62 292 84" stroke="#166534" strokeWidth="6" fill="none" strokeLinecap="round" />
          </>
        )}

        {variant === 'mountains' && (
          <>
            <defs>
              <linearGradient id="sky-mtn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#DBEAFE" />
              </linearGradient>
            </defs>
            <rect width="320" height="200" fill="url(#sky-mtn)" />
            <circle cx="70" cy="46" r="18" fill="#FEF9C3" opacity="0.9" />
            <polygon points="0,200 72,76 156,200" fill="#475569" />
            <polygon points="72,76 48,118 68,112 78,124 96,112" fill="#F8FAFC" />
            <polygon points="88,200 184,42 290,200" fill="#334155" />
            <polygon points="184,42 146,105 170,96 188,114 212,98 228,108" fill="#FFFFFF" />
            <polygon points="184,42 228,108 212,98 188,114" fill="#CBD5E1" />
            <polygon points="196,200 264,96 320,178 320,200" fill="#1E293B" />
            <polygon points="264,96 244,126 266,120 282,126" fill="#E2E8F0" />
            <path d="M0 162 Q80 144 160 168 T320 156 L320 200 L0 200 Z" fill="#1E3A2F" />
          </>
        )}

        {variant === 'skyline' && (
          <>
            <defs>
              <linearGradient id="sky-city" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="65%" stopColor="#312E81" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
            <rect width="320" height="200" fill="url(#sky-city)" />
            <circle cx="268" cy="40" r="14" fill="#E0E7FF" opacity="0.88" />
            <rect x="18" y="88" width="28" height="72" fill="#1E1B4B" />
            <rect x="52" y="64" width="32" height="96" fill="#0F172A" />
            <rect x="92" y="96" width="24" height="64" fill="#1E1B4B" />
            <path d="M148 160 L156 32 L162 12 L168 32 L176 160 Z" fill="#312E81" />
            <rect x="186" y="72" width="30" height="88" fill="#1E1B4B" />
            <rect x="224" y="54" width="34" height="106" fill="#0F172A" />
            <rect x="266" y="92" width="36" height="68" fill="#1E1B4B" />
            <rect x="0" y="156" width="320" height="44" fill="#17143A" />
            <path d="M18 166 H46 M54 172 H84 M150 170 H176 M186 166 H216 M224 174 H258" stroke="#A78BFA" strokeWidth="2" opacity="0.6" />
            <rect x="60" y="74" width="4" height="4" fill="#FDE047" />
            <rect x="70" y="86" width="4" height="4" fill="#38BDF8" />
            <rect x="194" y="82" width="4" height="4" fill="#F472B6" />
            <rect x="234" y="66" width="4" height="4" fill="#FDE047" />
            <rect x="246" y="80" width="4" height="4" fill="#38BDF8" />
          </>
        )}

        {variant === 'desert' && (
          <>
            <defs>
              <linearGradient id="sky-desert" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EA580C" />
                <stop offset="55%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#FEF08A" />
              </linearGradient>
            </defs>
            <rect width="320" height="200" fill="url(#sky-desert)" />
            <circle cx="195" cy="96" r="30" fill="#FEF9C3" opacity="0.92" />
            <path d="M0 132 Q80 96 170 132 T320 120 L320 200 L0 200 Z" fill="#D97706" />
            <path d="M0 154 Q96 112 204 156 T320 138 L320 200 L0 200 Z" fill="#B45309" />
            <path d="M0 176 Q110 144 235 178 T320 162 L320 200 L0 200 Z" fill="#78350F" />
          </>
        )}

        {variant === 'paris' && (
          <>
            <defs>
              <linearGradient id="sky-paris" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E0E7FF" />
                <stop offset="100%" stopColor="#F8FAFC" />
              </linearGradient>
            </defs>
            <rect width="320" height="200" fill="url(#sky-paris)" />
            <circle cx="238" cy="54" r="24" fill="#DDD6FE" opacity="0.8" />
            <path d="M160 18 L156 54 L148 106 L130 156 L108 190 L132 190 Q160 142 188 190 L212 190 L190 156 L172 106 L164 54 Z" fill="#312E81" />
            <rect x="136" y="132" width="48" height="6" fill="#4338CA" rx="2" />
            <rect x="144" y="88" width="32" height="5" fill="#4338CA" rx="2" />
            <line x1="160" y1="10" x2="160" y2="24" stroke="#312E81" strokeWidth="3" />
          </>
        )}

        {variant === 'goa' && (
          <>
            <defs>
              <linearGradient id="sky-goa" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#BAE6FD" />
              </linearGradient>
            </defs>
            <rect width="320" height="200" fill="url(#sky-goa)" />
            <circle cx="160" cy="108" r="28" fill="#FDE047" />
            <rect y="114" width="320" height="44" fill="#0EA5E9" />
            <path d="M0 152 Q120 138 320 158 L320 200 L0 200 Z" fill="#FCD34D" />
            <path d="M58 198 Q72 132 98 86" stroke="#713F12" strokeWidth="8" fill="none" />
            <path d="M98 86 Q64 68 42 88 M98 86 Q86 52 118 48 M98 86 Q132 68 148 90" stroke="#15803D" strokeWidth="6" fill="none" strokeLinecap="round" />
          </>
        )}

        {(variant === 'the-lodhi' || variant === 'taj-palace' || variant === 'itc-maurya' || variant === 'lemon-tree') && (
          <>
            <defs>
              <linearGradient id="sky-htl" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={variant === 'taj-palace' ? '#C7D2FE' : variant === 'itc-maurya' ? '#BAE6FD' : '#DBEAFE'} />
                <stop offset="100%" stopColor="#F8FAFC" />
              </linearGradient>
            </defs>
            <rect width="320" height="200" fill="url(#sky-htl)" />
            <rect x="0" y="138" width="320" height="62" fill={variant === 'the-lodhi' ? '#0284C7' : variant === 'itc-maurya' ? '#166534' : '#64748B'} opacity="0.22" />
            {variant === 'the-lodhi' && (
              <>
                <rect x="44" y="48" width="232" height="90" fill="#E7D8C9" rx="4" />
                {[64, 108, 152, 196, 240].map((x) => (
                  <rect key={x} x={x} y="62" width="24" height="58" fill="#1E3A8A" opacity="0.65" rx="2" />
                ))}
                <rect x="86" y="148" width="148" height="44" fill="#0EA5E9" rx="4" />
                <path d="M98 164 H222 M110 176 H204" stroke="#E0F2FE" strokeWidth="2" opacity="0.7" />
              </>
            )}
            {variant === 'taj-palace' && (
              <>
                <rect x="34" y="84" width="252" height="68" fill="#EFE4D2" rx="3" />
                <path d="M128 84 Q160 32 192 84 Z" fill="#D6C3A5" />
                <rect x="156" y="28" width="8" height="16" fill="#B89B72" />
                {[52, 86, 120, 174, 208, 242].map((x) => (
                  <path key={x} d={`M${x} 136 V108 Q${x + 11} 96 ${x + 22} 108 V136 Z`} fill="#78350F" opacity="0.45" />
                ))}
                <rect x="0" y="152" width="320" height="48" fill="#A7F3D0" opacity="0.5" />
              </>
            )}
            {variant === 'itc-maurya' && (
              <>
                <rect x="52" y="54" width="216" height="86" fill="#E5E0D5" rx="4" />
                <rect x="130" y="140" width="60" height="60" fill="#0EA5E9" opacity="0.8" />
                <rect x="32" y="140" width="98" height="60" fill="#15803D" opacity="0.35" />
                <rect x="190" y="140" width="98" height="60" fill="#15803D" opacity="0.35" />
                {[74, 114, 154, 194, 234].map((x) => (
                  <rect key={x} x={x} y="68" width="16" height="16" fill="#475569" opacity="0.5" rx="1" />
                ))}
              </>
            )}
            {variant === 'lemon-tree' && (
              <>
                <rect x="78" y="34" width="164" height="122" fill="#CBD5E1" rx="6" />
                {[92, 128, 164, 200].map((x) =>
                  [50, 78, 106].map((y) => (
                    <rect key={`${x}-${y}`} x={x} y={y} width="24" height="18" fill="#3B82F6" opacity="0.55" rx="2" />
                  )),
                )}
                <rect x="78" y="138" width="164" height="18" fill="#1E293B" opacity="0.7" />
              </>
            )}
          </>
        )}

        {variant === 'india-gate' && (
          <>
            <rect width="320" height="200" fill="#E8F1FA" />
            <circle cx="248" cy="52" r="22" fill="#FDE68A" opacity="0.7" />
            <rect y="156" width="320" height="44" fill="#86EFAC" opacity="0.45" />
            <rect x="92" y="42" width="136" height="122" fill="#D4A373" rx="3" />
            <rect x="84" y="34" width="152" height="14" fill="#B07D52" rx="2" />
            <path d="M132 164 V104 Q160 66 188 104 V164 Z" fill="#E8F1FA" />
            <rect x="108" y="64" width="104" height="10" fill="#A46B3E" opacity="0.5" />
          </>
        )}

        {variant === 'red-fort' && (
          <>
            <rect width="320" height="200" fill="#E2EEFA" />
            <rect y="152" width="320" height="48" fill="#65A30D" opacity="0.35" />
            <rect x="34" y="96" width="252" height="62" fill="#B45349" rx="2" />
            <rect x="122" y="64" width="76" height="94" fill="#9E3F35" rx="2" />
            <path d="M138 64 Q160 36 182 64 Z" fill="#F8FAFC" />
            <path d="M68 96 Q82 76 96 96 Z" fill="#F8FAFC" />
            <path d="M224 96 Q238 76 252 96 Z" fill="#F8FAFC" />
            <path d="M142 158 V126 Q160 108 178 126 V158 Z" fill="#451A1A" />
          </>
        )}

        {variant === 'qutub-minar' && (
          <>
            <rect width="320" height="200" fill="#DCEBFB" />
            <rect y="154" width="320" height="46" fill="#4D7C0F" opacity="0.35" />
            <polygon points="140,164 152,24 168,24 180,164" fill="#B96548" />
            {[56, 86, 116, 142].map((y, idx) => (
              <rect
                key={y}
                x={149 - idx * 3}
                y={y}
                width={22 + idx * 6}
                height="6"
                fill="#7C2D12"
                rx="2"
              />
            ))}
          </>
        )}

        {variant === 'lotus-temple' && (
          <>
            <rect width="320" height="200" fill="#DBEAFE" />
            <rect y="152" width="320" height="48" fill="#38BDF8" opacity="0.35" />
            <path d="M160 44 Q130 98 118 156 L202 156 Q190 98 160 44 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M116 86 Q88 120 74 156 L142 156 Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M204 86 Q232 120 246 156 L178 156 Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M160 72 Q144 114 136 156 L184 156 Q176 114 160 72 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          </>
        )}

        {variant === 'humayun-tomb' && (
          <>
            <rect width="320" height="200" fill="#E6EEF7" />
            <rect y="150" width="320" height="50" fill="#4ADE80" opacity="0.28" />
            <rect x="64" y="96" width="192" height="62" fill="#B55D4C" rx="3" />
            <path d="M124 96 Q160 28 196 96 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M140 158 V124 Q160 104 180 124 V158 Z" fill="#451A1A" />
            <rect x="82" y="114" width="26" height="32" fill="#FFFFFF" opacity="0.82" rx="12" />
            <rect x="212" y="114" width="26" height="32" fill="#FFFFFF" opacity="0.82" rx="12" />
          </>
        )}

        {variant === 'chandni-chowk' && (
          <>
            <rect width="320" height="200" fill="#FEF3C7" />
            <rect x="0" y="34" width="84" height="166" fill="#B45309" opacity="0.72" />
            <rect x="236" y="34" width="84" height="166" fill="#9A3412" opacity="0.72" />
            <polygon points="84,180 132,120 188,120 236,180" fill="#D6D3D1" />
            <path d="M84 52 Q160 92 236 52 M84 78 Q160 112 236 78" stroke="#78350F" strokeWidth="3" fill="none" />
            <circle cx="136" cy="70" r="5" fill="#EF4444" />
            <circle cx="160" cy="78" r="5" fill="#F59E0B" />
            <circle cx="186" cy="70" r="5" fill="#22C55E" />
          </>
        )}

        {variant === 'akshardham' && (
          <>
            <rect width="320" height="200" fill="#E0F2FE" />
            <rect y="152" width="320" height="48" fill="#0EA5E9" opacity="0.3" />
            <rect x="58" y="96" width="204" height="60" fill="#D6A984" rx="2" />
            <path d="M126 96 Q160 36 194 96 Z" fill="#C49168" />
            <path d="M74 96 Q94 64 114 96 Z" fill="#C49168" />
            <path d="M206 96 Q226 64 246 96 Z" fill="#C49168" />
            <rect x="148" y="120" width="24" height="36" fill="#78350F" opacity="0.45" rx="10" />
          </>
        )}

        {variant === 'lodhi-garden' && (
          <>
            <rect width="320" height="200" fill="#DCFCE7" />
            <rect y="132" width="320" height="68" fill="#15803D" opacity="0.35" />
            <polygon points="130,200 152,120 168,120 190,200" fill="#0EA5E9" opacity="0.65" />
            <rect x="116" y="76" width="88" height="44" fill="#A89F91" rx="2" />
            <path d="M132 76 Q160 40 188 76 Z" fill="#78716C" />
            <circle cx="52" cy="96" r="28" fill="#166534" />
            <circle cx="268" cy="96" r="28" fill="#15803D" />
          </>
        )}

        {variant === 'jama-masjid' && (
          <>
            <rect width="320" height="200" fill="#FCE7F3" />
            <rect y="152" width="320" height="48" fill="#BE123C" opacity="0.16" />
            <rect x="78" y="96" width="164" height="60" fill="#B45349" rx="2" />
            <rect x="64" y="42" width="16" height="114" fill="#9A3412" />
            <rect x="240" y="42" width="16" height="114" fill="#9A3412" />
            <path d="M130 96 Q160 46 190 96 Z" fill="#FFFFFF" />
            <path d="M98 96 Q114 70 130 96 Z" fill="#FFFFFF" />
            <path d="M190 96 Q206 70 222 96 Z" fill="#FFFFFF" />
          </>
        )}

        {variant === 'connaught-place' && (
          <>
            <rect width="320" height="200" fill="#E0E7FF" />
            <rect y="150" width="320" height="50" fill="#475569" opacity="0.22" />
            <path d="M40 156 Q160 116 280 156 L280 86 Q160 54 40 86 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            {[64, 96, 128, 160, 192, 224, 256].map((x) => (
              <rect key={x} x={x} y="92" width="12" height="52" fill="#334155" opacity="0.28" rx="1" />
            ))}
          </>
        )}
      </svg>
    </div>
  );
};
