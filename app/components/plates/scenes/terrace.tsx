import React, { useId } from "react";

export function TerraceScene({ className = "w-full h-full" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const stringLights = [
    { x: 42, y: 26 },
    { x: 88, y: 38 },
    { x: 138, y: 46 },
    { x: 190, y: 49 },
    { x: 242, y: 46 },
    { x: 294, y: 39 },
    { x: 346, y: 28 },
  ];

  return (
    <svg
      viewBox="0 0 400 300"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`dusk-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#33566F" />
          <stop offset="55%" stopColor="#4A7396" />
          <stop offset="100%" stopColor="#B34E22" stopOpacity="0.82" />
        </linearGradient>
        <radialGradient id={`bulb-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E7BC63" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#E7BC63" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#E7BC63" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#dusk-${uid})`} />

      {/* Small paper moon */}
      <circle cx="330" cy="64" r="11" fill="#F6F1E6" opacity="0.92" />

      {/* Valley silhouettes */}
      <path
        d="M0 156 C78 124 148 144 226 116 C296 92 346 122 400 112 L400 300 L0 300 Z"
        fill="#1F3D2B"
        opacity="0.72"
      />
      <path
        d="M0 184 C110 158 210 176 310 148 C356 138 380 150 400 146 L400 300 L0 300 Z"
        fill="#10231A"
      />

      {/* Catenary string lights */}
      <path
        d="M12 14 Q200 66 388 14"
        fill="none"
        stroke="#20261F"
        strokeWidth="1.5"
      />
      {stringLights.map((pt, i) => (
        <g key={i}>
          <circle cx={pt.x} cy={pt.y} r="14" fill={`url(#bulb-${uid})`} />
          <circle cx={pt.x} cy={pt.y} r="3.2" fill="#E7BC63" />
        </g>
      ))}

      {/* Balcony deck + railing */}
      <rect x="0" y="216" width="400" height="84" fill="#20261F" />
      <line x1="0" y1="238" x2="400" y2="238" stroke="#9C431D" strokeOpacity="0.35" strokeWidth="1.5" />
      <line x1="0" y1="264" x2="400" y2="264" stroke="#9C431D" strokeOpacity="0.35" strokeWidth="1.5" />
      <line x1="0" y1="184" x2="400" y2="184" stroke="#9C431D" strokeWidth="5" />
      {[36, 96, 156, 216, 276, 336, 386].map((rx) => (
        <rect key={rx} x={rx} y="184" width="5" height="32" fill="#9C431D" />
      ))}

      {/* 2 ink chair silhouettes */}
      <path
        d="M116 200 L124 252 M150 200 L146 252 M118 224 L152 224"
        stroke="#10231A"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M284 200 L276 252 M250 200 L254 252 M248 224 L282 224"
        stroke="#10231A"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Table + terra teapot + cups */}
      <rect x="172" y="220" width="56" height="6" rx="2" fill="#9C431D" />
      <rect x="197" y="226" width="6" height="30" fill="#9C431D" />
      <ellipse cx="192" cy="214" rx="10" ry="7" fill="#B34E22" />
      <rect x="208" y="211" width="8" height="9" rx="1.5" fill="#F6F1E6" />
      <rect x="219" y="211" width="8" height="9" rx="1.5" fill="#F6F1E6" />

      {/* Planter */}
      <rect x="34" y="230" width="26" height="24" rx="3" fill="#9C431D" />
      <path d="M47 230 C40 214 32 214 28 206 M47 230 C47 212 49 206 50 198 M47 230 C56 216 62 214 66 208" stroke="#5F7050" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
