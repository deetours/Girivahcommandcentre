import React from "react";

export function MealScene({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 250"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {/* Wood-band table */}
      <rect width="400" height="250" fill="#EFE7D4" />
      <rect x="0" y="0" width="400" height="62" fill="#E4D9C2" opacity="0.55" />
      <rect x="0" y="188" width="400" height="62" fill="#E4D9C2" opacity="0.55" />
      <line x1="0" y1="62" x2="400" y2="62" stroke="#9C431D" strokeOpacity="0.2" strokeWidth="1.5" />
      <line x1="0" y1="188" x2="400" y2="188" stroke="#9C431D" strokeOpacity="0.2" strokeWidth="1.5" />

      {/* Main steel thali */}
      <circle cx="176" cy="126" r="96" fill="#D9D4C8" stroke="#20261F" strokeWidth="1.4" strokeOpacity="0.35" />
      <circle cx="176" cy="126" r="87" fill="#EFEBE0" stroke="#20261F" strokeWidth="0.9" strokeOpacity="0.22" />

      {/* Steamed rice mound with grain strokes */}
      <ellipse cx="164" cy="158" rx="34" ry="26" fill="#FBF8F0" stroke="#D9D4C8" strokeWidth="1.2" />
      <path
        d="M150 152 l4 -2 M162 146 l5 1 M174 155 l-4 2 M156 164 l5 -1 M168 166 l4 2"
        stroke="#7C8B6F"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.5"
      />

      {/* 5 Katoris: metal rim + food fill + lighter swirl stroke */}
      {/* 1. Rajma (terra-700) */}
      <g>
        <circle cx="122" cy="96" r="22" fill="#D9D4C8" stroke="#20261F" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="122" cy="96" r="18" fill="#9C431D" />
        <path d="M114 94 C118 89 126 90 128 96 C126 101 119 101 117 97" fill="none" stroke="#F3DFD2" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* 2. Sabzi (moss-600) */}
      <g>
        <circle cx="172" cy="74" r="21" fill="#D9D4C8" stroke="#20261F" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="172" cy="74" r="17" fill="#5F7050" />
        <path d="M165 72 Q172 68 179 73 M168 78 Q174 80 178 76" fill="none" stroke="#DCE7DC" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* 3. Chutney (gold) */}
      <g>
        <circle cx="220" cy="92" r="18" fill="#D9D4C8" stroke="#20261F" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="220" cy="92" r="14.5" fill="#D9A441" />
        <circle cx="220" cy="92" r="3" fill="#2A5038" />
      </g>

      {/* 4. Dahi (paper-light) */}
      <g>
        <circle cx="232" cy="138" r="19" fill="#D9D4C8" stroke="#20261F" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="232" cy="138" r="15.5" fill="#FBF8F0" />
        <circle cx="232" cy="138" r="2.2" fill="#B34E22" />
      </g>

      {/* 5. Dal (gold-700) */}
      <g>
        <circle cx="110" cy="146" r="20" fill="#D9D4C8" stroke="#20261F" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="110" cy="146" r="16.5" fill="#8A6414" />
        <path d="M104 144 Q111 140 116 146" fill="none" stroke="#E7BC63" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* Stacked Rotis on right-bottom of thali */}
      <ellipse cx="212" cy="176" rx="22" ry="15" fill="#EFE7D4" stroke="#8A6414" strokeWidth="1.1" />
      <ellipse cx="210" cy="172" rx="21" ry="14" fill="#F6EAD2" stroke="#8A6414" strokeWidth="1.1" />
      <circle cx="204" cy="170" r="1.4" fill="#9C431D" opacity="0.6" />
      <circle cx="216" cy="174" r="1.6" fill="#9C431D" opacity="0.55" />

      {/* Side Plate: Siddu bun + fold lines + ghee dot + steam */}
      <circle cx="326" cy="116" r="46" fill="#D9D4C8" stroke="#20261F" strokeOpacity="0.3" strokeWidth="1.1" />
      <circle cx="326" cy="116" r="40" fill="#EFEBE0" />
      <ellipse cx="326" cy="118" rx="26" ry="18" fill="#F6EAD2" stroke="#8A6414" strokeWidth="1.3" />
      <path d="M306 116 Q326 108 346 116 M312 122 Q326 116 340 122" fill="none" stroke="#9C431D" strokeWidth="1.2" opacity="0.7" />
      <circle cx="326" cy="113" r="4.5" fill="#D9A441" />
      {/* Steam curls */}
      <path
        d="M318 94 C315 86 322 82 319 74 M332 92 C329 84 336 80 333 72"
        fill="none"
        stroke="#FBF8F0"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}
