import React from "react";

export function DeodarTree({
  x,
  y,
  scale = 1,
  color = "#10231A",
}: {
  x: number;
  y: number;
  scale?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} fill={color}>
      {/* Trunk */}
      <rect x="-2.5" y="-58" width="5" height="60" rx="1.5" />
      {/* 4 overlapping branch tiers with drooping curved tips */}
      <path d="M0 -84 C-6 -76 -12 -72 -18 -73 C-10 -69 -4 -68 0 -69 C4 -68 10 -69 18 -73 C12 -72 6 -76 0 -84 Z" />
      <path d="M0 -68 C-9 -58 -18 -53 -26 -54 C-16 -49 -6 -48 0 -49 C6 -48 16 -49 26 -54 C18 -53 9 -58 0 -68 Z" />
      <path d="M0 -50 C-12 -39 -23 -33 -33 -35 C-20 -29 -8 -28 0 -29 C8 -28 20 -29 33 -35 C23 -33 12 -39 0 -50 Z" />
      <path d="M0 -32 C-14 -20 -27 -14 -38 -16 C-22 -10 -10 -9 0 -10 C10 -9 22 -10 38 -16 C27 -14 14 -20 0 -32 Z" />
    </g>
  );
}

export function MistBand({
  id,
  y,
  height = 24,
  width = 400,
  opacity = 0.42,
}: {
  id: string;
  y: number;
  height?: number;
  width?: number;
  opacity?: number;
}) {
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6F1E6" stopOpacity="0" />
          <stop offset="50%" stopColor="#F6F1E6" stopOpacity={opacity} />
          <stop offset="100%" stopColor="#F6F1E6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y={y} width={width} height={height} fill={`url(#${id})`} />
    </g>
  );
}

export function SunGlow({
  id,
  cx,
  cy,
  r,
  coreColor = "#E7BC63",
}: {
  id: string;
  cx: number;
  cy: number;
  r: number;
  coreColor?: string;
}) {
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={coreColor} stopOpacity="0.92" />
          <stop offset="38%" stopColor={coreColor} stopOpacity="0.45" />
          <stop offset="100%" stopColor={coreColor} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r * 2.5} fill={`url(#${id})`} />
      <circle cx={cx} cy={cy} r={r * 0.55} fill={coreColor} opacity="0.95" />
    </g>
  );
}
