import React, { useId } from "react";
import { DeodarTree, MistBand, SunGlow } from "../shared";

export function DawnScene({ className = "w-full h-full" }: { className?: string }) {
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
          <stop offset="0%" stopColor="#33566F" />
          <stop offset="45%" stopColor="#4A7396" />
          <stop offset="72%" stopColor="#D9A441" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#F6F1E6" />
        </linearGradient>
      </defs>

      <rect width="400" height="250" fill={`url(#sky-${uid})`} />
      <SunGlow id={`sun-${uid}`} cx={286} cy={128} r={22} />

      {/* 4 organic curved mountain ridges */}
      <path
        d="M0 156 C62 126 118 112 178 134 C236 154 294 108 400 124 L400 250 L0 250 Z"
        fill="#4A7396"
        opacity="0.72"
      />
      <path
        d="M0 174 C76 144 142 152 206 130 C268 110 332 146 400 138 L400 250 L0 250 Z"
        fill="#2A5038"
      />
      <MistBand id={`mist1-${uid}`} y={152} height={26} opacity={0.38} />
      <path
        d="M0 192 C84 170 154 186 228 166 C298 148 348 176 400 168 L400 250 L0 250 Z"
        fill="#1F3D2B"
      />
      <MistBand id={`mist2-${uid}`} y={178} height={22} opacity={0.32} />
      <path
        d="M0 214 C96 196 188 216 286 196 C338 186 374 198 400 194 L400 250 L0 250 Z"
        fill="#10231A"
      />

      {/* Foreground deodar silhouettes */}
      <DeodarTree x={36} y={248} scale={1.05} color="#10231A" />
      <DeodarTree x={68} y={252} scale={0.78} color="#163022" />
      <DeodarTree x={358} y={248} scale={1.12} color="#10231A" />
      <DeodarTree x={324} y={254} scale={0.72} color="#163022" />

      {/* Distant bird strokes */}
      <path
        d="M142 84 Q147 80 152 84 Q157 80 162 84 M168 74 Q172 71 176 74 Q180 71 184 74"
        fill="none"
        stroke="#20261F"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  );
}
