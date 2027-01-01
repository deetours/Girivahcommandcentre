import React from "react";

export function RouteMap({ stamp }: { stamp: string }) {
  return (
    <div className="relative overflow-hidden rounded-card border hairline bg-paper-light p-5 shadow-card">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-soft">
          SAINJ ROUTE SKETCH
        </span>
        <span className="inline-block -rotate-2 rounded-control border border-terra-700/40 bg-terra-100 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-terra-700">
          {stamp}
        </span>
      </div>

      <svg
        viewBox="0 0 560 210"
        className="w-full h-auto"
        role="img"
        aria-label="Aut से सैंज होते हुए Shangarh मार्ग"
      >
        <rect width="560" height="210" rx="8" fill="#FBF8F0" />

        {/* 6 Moss contour curves */}
        <g fill="none" stroke="#7C8B6F" strokeWidth="1" strokeOpacity="0.28">
          <path d="M10 42 Q140 16 280 48 T550 28" />
          <path d="M10 74 Q160 48 300 76 T550 58" />
          <path d="M10 108 Q150 86 290 112 T550 92" />
          <path d="M10 142 Q170 118 320 148 T550 128" />
          <path d="M10 176 Q160 154 310 180 T550 164" />
          <path d="M180 18 Q260 40 360 14" />
        </g>

        {/* Haze river band (Sainj Khad) */}
        <path
          d="M12 162 C110 148 180 118 265 128 C350 138 440 112 548 120"
          fill="none"
          stroke="#4A7396"
          strokeOpacity="0.24"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Dashed ink route */}
        <path
          d="M54 146 C115 142 150 96 212 96 C276 96 306 132 368 126 C428 120 456 66 500 62"
          fill="none"
          stroke="#20261F"
          strokeWidth="2.4"
          strokeDasharray="6 5"
          strokeLinecap="round"
        />

        {/* Node 1: Aut (circle-haze) */}
        <circle cx="54" cy="146" r="8" fill="#4A7396" stroke="#FBF8F0" strokeWidth="2.5" />
        <text x="54" y="172" textAnchor="middle" fill="#20261F" fontSize="11" fontFamily="monospace">
          AUT TUNNEL
        </text>

        {/* Node 2: Sainj (square-gold) */}
        <rect x="204" y="88" width="16" height="16" rx="2" fill="#D9A441" stroke="#FBF8F0" strokeWidth="2" />
        <text x="212" y="76" textAnchor="middle" fill="#20261F" fontSize="11" fontFamily="sans-serif">
          सैंज बाज़ार
        </text>

        {/* Node 3: Shangarh (triangle-moss) */}
        <polygon points="368,115 378,133 358,133" fill="#5F7050" stroke="#FBF8F0" strokeWidth="2" />
        <text x="368" y="152" textAnchor="middle" fill="#20261F" fontSize="11" fontFamily="sans-serif">
          Shangarh मोड़
        </text>

        {/* Node 4: Home (star-terra) */}
        <polygon
          points="500,49 504,58 514,58 506,64 509,73 500,67 491,73 494,64 486,58 496,58"
          fill="#B34E22"
          stroke="#FBF8F0"
          strokeWidth="1.5"
        />
        <text x="492" y="38" textAnchor="end" fill="#9C431D" fontSize="12" fontWeight="600" fontFamily="sans-serif">
          Bird Heritage घर
        </text>

        {/* Minimal compass */}
        <g transform="translate(520, 174)" stroke="#4A5244" strokeWidth="1.2">
          <circle cx="0" cy="0" r="13" fill="#F6F1E6" fillOpacity="0.8" />
          <path d="M0 -9 L0 9 M-6 0 L6 0" />
          <polygon points="0,-9 -2.5,-3 2.5,-3" fill="#9C431D" stroke="none" />
          <text x="0" y="-15" textAnchor="middle" fill="#4A5244" stroke="none" fontSize="8" fontFamily="monospace">
            N
          </text>
        </g>
      </svg>
    </div>
  );
}
