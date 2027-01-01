import React, { useId } from "react";

export function RoomScene({ className = "w-full h-full" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 400 300"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`win-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#33566F" />
          <stop offset="60%" stopColor="#4A7396" />
          <stop offset="100%" stopColor="#F6F1E6" />
        </linearGradient>
        <radialGradient id={`lamp-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E7BC63" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#E7BC63" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Plaster wall + top wood beam */}
      <rect width="400" height="232" fill="#EFE7D4" />
      <rect x="0" y="0" width="400" height="18" fill="#9C431D" />
      <line x1="0" y1="18" x2="400" y2="18" stroke="#20261F" strokeWidth="1.5" />

      {/* Wood floor bands */}
      <rect x="0" y="232" width="400" height="68" fill="#E4D9C2" />
      <line x1="0" y1="232" x2="400" y2="232" stroke="#20261F" strokeWidth="1.5" />
      <line x1="0" y1="256" x2="400" y2="256" stroke="#9C431D" strokeOpacity="0.25" strokeWidth="1" />
      <line x1="0" y1="280" x2="400" y2="280" stroke="#9C431D" strokeOpacity="0.25" strokeWidth="1" />

      {/* Mountain window with valley gradient + ridges + mullions */}
      <rect x="108" y="34" width="184" height="132" rx="3" fill={`url(#win-${uid})`} stroke="#1F3D2B" strokeWidth="7" />
      <path d="M112 132 C148 104 186 122 222 98 C252 82 274 106 288 96 L288 162 L112 162 Z" fill="#1F3D2B" />
      <path d="M112 146 C158 130 218 144 288 128 L288 162 L112 162 Z" fill="#10231A" />
      <line x1="200" y1="34" x2="200" y2="166" stroke="#1F3D2B" strokeWidth="4" />
      <line x1="108" y1="100" x2="292" y2="100" stroke="#1F3D2B" strokeWidth="3" />

      {/* Warm bedside lamp glow */}
      <circle cx="336" cy="148" r="46" fill={`url(#lamp-${uid})`} />

      {/* Bed: headboard, mattress, terra blanket + gold stripes, 2 pillows */}
      <rect x="44" y="164" width="232" height="22" rx="4" fill="#9C431D" stroke="#20261F" strokeWidth="1.5" />
      <rect x="44" y="182" width="232" height="58" rx="5" fill="#FBF8F0" stroke="#20261F" strokeWidth="1.5" />
      <rect x="44" y="202" width="232" height="38" rx="4" fill="#B34E22" />
      <line x1="46" y1="214" x2="274" y2="214" stroke="#E7BC63" strokeWidth="2.5" />
      <line x1="46" y1="222" x2="274" y2="222" stroke="#E7BC63" strokeWidth="1.5" />
      <rect x="60" y="172" width="64" height="22" rx="6" fill="#FBF8F0" stroke="#20261F" strokeWidth="1.2" />
      <rect x="134" y="172" width="64" height="22" rx="6" fill="#FBF8F0" stroke="#20261F" strokeWidth="1.2" />

      {/* Side table + chai cup + steam curls */}
      <rect x="302" y="192" width="64" height="48" rx="3" fill="#9C431D" stroke="#20261F" strokeWidth="1.4" />
      <rect x="318" y="176" width="16" height="16" rx="2" fill="#FBF8F0" stroke="#20261F" strokeWidth="1.2" />
      <path d="M324 172 C322 166 328 164 326 158 M330 172 C328 166 334 164 332 158" fill="none" stroke="#FBF8F0" strokeWidth="1.4" strokeLinecap="round" />

      {/* Moss rug with gold diamonds */}
      <rect x="86" y="254" width="228" height="32" rx="4" fill="#5F7050" />
      <polygon points="150,270 162,262 174,270 162,278" fill="#E7BC63" opacity="0.85" />
      <polygon points="200,270 212,262 224,270 212,278" fill="#E7BC63" opacity="0.85" />
      <polygon points="250,270 262,262 274,270 262,278" fill="#E7BC63" opacity="0.85" />
    </svg>
  );
}
