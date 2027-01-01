import React, { useId } from "react";
import { DeodarTree, MistBand } from "../shared";

export function ForestScene({ className = "w-full h-full" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 400 250"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DCE7DC" />
          <stop offset="100%" stopColor="#F6F1E6" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="48%" r="42%">
          <stop offset="0%" stopColor="#E7BC63" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#E7BC63" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="250" fill={`url(#sky-${uid})`} />
      <circle cx="204" cy="112" r="95" fill={`url(#glow-${uid})`} />

      {/* Forest floor */}
      <path d="M0 162 C120 150 280 152 400 160 L400 250 L0 250 Z" fill="#5F7050" />

      {/* Curving trail */}
      <path
        d="M168 250 C160 212 222 198 214 170 C206 146 184 142 196 126"
        fill="none"
        stroke="#EFE7D4"
        strokeWidth="30"
        strokeLinecap="round"
      />
      {/* Step strokes on path */}
      <path
        d="M164 234 L182 232 M186 212 L204 210 M194 188 L210 187 M196 164 L208 163"
        stroke="#7C8B6F"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Far small trees */}
      <DeodarTree x={136} y={168} scale={0.48} color="#5F7050" />
      <DeodarTree x={264} y={166} scale={0.46} color="#5F7050" />

      <MistBand id={`mist1-${uid}`} y={142} height={24} opacity={0.45} />

      {/* Mid trees */}
      <DeodarTree x={98} y={196} scale={0.82} color="#1F3D2B" />
      <DeodarTree x={302} y={194} scale={0.85} color="#1F3D2B" />

      <MistBand id={`mist2-${uid}`} y={176} height={22} opacity={0.32} />

      {/* Near large dark trees */}
      <DeodarTree x={42} y={244} scale={1.32} color="#10231A" />
      <DeodarTree x={356} y={244} scale={1.35} color="#10231A" />

      {/* Foreground ferns */}
      <path
        d="M12 250 C20 226 36 222 48 232 M18 250 C30 232 46 234 56 244 M388 250 C376 228 360 224 348 234"
        fill="none"
        stroke="#1F3D2B"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
