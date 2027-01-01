"use client";

import React, { useEffect, useId, useRef } from "react";
import { DeodarTree, MistBand, SunGlow } from "./shared";

export function HeroArt() {
  const uid = useId().replace(/:/g, "");
  const layer1Ref = useRef<SVGGElement>(null);
  const layer2Ref = useRef<SVGGElement>(null);
  const layer3Ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 900);
        if (layer1Ref.current) {
          layer1Ref.current.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
        }
        if (layer2Ref.current) {
          layer2Ref.current.style.transform = `translate3d(0, ${y * 0.28}px, 0)`;
        }
        if (layer3Ref.current) {
          layer3Ref.current.style.transform = `translate3d(0, ${y * 0.5}px, 0)`;
        }
        rafId = 0;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg
        viewBox="0 0 1200 680"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={`hero-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#163022" />
            <stop offset="40%" stopColor="#33566F" />
            <stop offset="72%" stopColor="#4A7396" />
            <stop offset="100%" stopColor="#10231A" />
          </linearGradient>
        </defs>

        <rect width="1200" height="680" fill={`url(#hero-sky-${uid})`} />

        {/* Layer 1: Sky, sun glow & distant birds */}
        <g ref={layer1Ref}>
          <SunGlow id={`hero-sun-${uid}`} cx={930} cy={176} r={46} />
          <path
            d="M720 142 Q728 136 736 142 Q744 136 752 142 M772 126 Q778 121 784 126 Q790 121 796 126"
            fill="none"
            stroke="#F6F1E6"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M0 330 C180 250 360 288 540 238 C720 190 920 264 1200 220 L1200 680 L0 680 Z"
            fill="#33566F"
            opacity="0.72"
          />
        </g>

        {/* Layer 2: Mid ridges & mist */}
        <g ref={layer2Ref}>
          <path
            d="M0 390 C210 318 420 366 640 302 C860 242 1040 332 1200 292 L1200 680 L0 680 Z"
            fill="#1F3D2B"
          />
          <MistBand id={`hero-mist1-${uid}`} y={336} width={1200} height={44} opacity={0.38} />
        </g>

        {/* Layer 3: Front ridge, deodars, mist & pine-950 foreground band */}
        <g ref={layer3Ref}>
          <path
            d="M0 456 C260 398 520 448 790 384 C980 342 1100 398 1200 378 L1200 680 L0 680 Z"
            fill="#163022"
          />
          <MistBand id={`hero-mist2-${uid}`} y={412} width={1200} height={38} opacity={0.32} />
          <DeodarTree x={840} y={468} scale={1.3} color="#10231A" />
          <DeodarTree x={910} y={482} scale={1.6} color="#10231A" />
          <DeodarTree x={1010} y={462} scale={1.4} color="#10231A" />
          <DeodarTree x={1115} y={474} scale={1.75} color="#10231A" />
        </g>

        {/* Solid pine-950 foreground band for guaranteed text contrast */}
        <path
          d="M0 480 C340 462 720 492 1200 472 L1200 680 L0 680 Z"
          fill="#10231A"
        />
      </svg>

      {/* Subtle animated mist bands */}
      <div className="animate-mist-a absolute inset-x-0 bottom-44 h-10 bg-paper/10" />
      <div className="animate-mist-b absolute inset-x-0 bottom-28 h-8 bg-paper/10" />
    </div>
  );
}
