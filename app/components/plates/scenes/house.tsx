import React, { useId } from "react";
import { DeodarTree, MistBand } from "../shared";

export function HouseScene({ className = "w-full h-full" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 400 300"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4A7396" />
          <stop offset="65%" stopColor="#DCE7DC" />
          <stop offset="100%" stopColor="#EFE7D4" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#sky-${uid})`} />

      {/* Distant ridges */}
      <path
        d="M0 150 C90 112 180 134 275 104 C330 88 370 110 400 102 L400 300 L0 300 Z"
        fill="#5F7050"
        opacity="0.45"
      />
      <MistBand id={`mist-${uid}`} y={136} height={24} opacity={0.35} />
      <path
        d="M0 198 C120 176 260 184 400 172 L400 300 L0 300 Z"
        fill="#7C8B6F"
        opacity="0.55"
      />

      {/* Chimney + smoke curls */}
      <rect x="258" y="80" width="16" height="38" fill="#5F7050" stroke="#20261F" strokeWidth="1.5" />
      <path
        d="M266 76 C262 66 274 60 268 48 C264 40 272 34 270 26"
        fill="none"
        stroke="#F6F1E6"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Stone plinth (3 rows alternating-tone rounded rects) */}
      <g fill="#E4D9C2" stroke="#20261F" strokeWidth="1">
        <rect x="92" y="232" width="44" height="12" rx="3" fill="#EFE7D4" />
        <rect x="138" y="232" width="52" height="12" rx="3" fill="#D9D4C8" />
        <rect x="192" y="232" width="48" height="12" rx="3" fill="#EFE7D4" />
        <rect x="242" y="232" width="66" height="12" rx="3" fill="#D9D4C8" />
        <rect x="98" y="245" width="56" height="12" rx="3" fill="#D9D4C8" />
        <rect x="156" y="245" width="46" height="12" rx="3" fill="#EFE7D4" />
        <rect x="204" y="245" width="54" height="12" rx="3" fill="#D9D4C8" />
        <rect x="260" y="245" width="44" height="12" rx="3" fill="#EFE7D4" />
      </g>

      {/* Main Kath-Kuni timber-and-stone facade */}
      <rect x="98" y="138" width="204" height="94" fill="#FBF8F0" stroke="#20261F" strokeWidth="1.8" />
      {/* 4 horizontal wood courses + dark seams */}
      <rect x="98" y="144" width="204" height="11" fill="#9C431D" />
      <line x1="98" y1="155" x2="302" y2="155" stroke="#20261F" strokeWidth="1.5" />
      <rect x="98" y="170" width="204" height="9" fill="#5F7050" opacity="0.55" />
      <rect x="98" y="192" width="204" height="11" fill="#9C431D" />
      <line x1="98" y1="203" x2="302" y2="203" stroke="#20261F" strokeWidth="1.5" />
      <rect x="98" y="216" width="204" height="9" fill="#5F7050" opacity="0.55" />

      {/* 2 gold-lit mullioned windows */}
      {[124, 240].map((wx) => (
        <g key={wx}>
          <rect x={wx} y="158" width="36" height="32" fill="#163022" stroke="#20261F" strokeWidth="1.5" />
          <rect x={wx + 4} y="162" width="28" height="24" fill="#E7BC63" opacity="0.88" />
          <line x1={wx + 18} y1="162" x2={wx + 18} y2="186" stroke="#163022" strokeWidth="2" />
          <line x1={wx + 4} y1="174" x2={wx + 32} y2="174" stroke="#163022" strokeWidth="2" />
        </g>
      ))}

      {/* Wood door + dashed-gold marigold arc */}
      <rect x="184" y="196" width="32" height="36" fill="#1F3D2B" stroke="#20261F" strokeWidth="1.5" />
      <path
        d="M180 202 Q200 186 220 202"
        fill="none"
        stroke="#D9A441"
        strokeWidth="2.4"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />

      {/* Slate gable roof */}
      <polygon points="74,138 200,74 326,138" fill="#20261F" />
      <polygon points="88,138 200,82 312,138" fill="#33566F" opacity="0.55" />
      <line x1="74" y1="138" x2="326" y2="138" stroke="#9C431D" strokeWidth="3" />

      {/* Flanking deodars */}
      <DeodarTree x={46} y={266} scale={1.15} color="#163022" />
      <DeodarTree x={354} y={264} scale={1.08} color="#163022" />
      <path d="M24 258 L376 258" stroke="#20261F" strokeWidth="1.5" opacity="0.45" />
    </svg>
  );
}
