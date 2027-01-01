"use client";

import React, { useState } from "react";
import { SITE } from "@/app/lib/config";
import { PHOTO_ASSETS, type PhotoAssetId } from "@/app/lib/photos";
import { Icon } from "../icons";

interface PropertyPhotoProps {
  assetId: PhotoAssetId;
  className?: string;
  aspectOverride?: string;
  tone?: "light" | "dark";
  caption?: string;
  sizes?: string;
  compact?: boolean;
  heroPlaceholder?: boolean;
}

export function PropertyPhoto({
  assetId,
  className = "",
  aspectOverride,
  tone = "light",
  caption,
  sizes = "(max-width: 768px) 100vw, 60vw",
  compact = false,
  heroPlaceholder = false,
}: PropertyPhotoProps) {
  const asset = PHOTO_ASSETS[assetId];
  const [imgError, setImgError] = useState(false);
  const showRealPhoto = SITE.photosEnabled && !imgError;

  const isDark = tone === "dark";
  const aspectClass = aspectOverride ?? asset.aspectClass;

  return (
    <figure className={`overflow-hidden ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-card border ${aspectClass} ${
          isDark
            ? "border-paper/15 bg-pine-950 text-paper"
            : "hairline bg-paper-deep text-ink"
        }`}
      >
        {showRealPhoto ? (
          <img
            src={asset.src}
            alt={asset.alt}
            sizes={sizes}
            loading={asset.priority ? "eager" : "lazy"}
            fetchPriority={asset.priority ? "high" : "auto"}
            onError={() => setImgError(true)}
            style={{ objectPosition: asset.focalPoint }}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col justify-between p-4 sm:p-5 ${
              isDark
                ? "bg-gradient-to-br from-pine-950 via-pine-900 to-pine-950"
                : "bg-gradient-to-br from-paper-light via-paper-deep to-paper-3"
            }`}
          >
            {/* Subtle architectural frame corners */}
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                  isDark
                    ? "border-gold-400/35 bg-pine-900 text-gold-400"
                    : "border-ink/15 bg-paper-light text-ink-soft"
                }`}
              >
                <Icon name="camera" className="w-3 h-3" />
                <span>PHOTO PENDING · {asset.id}</span>
              </span>
              {!compact ? (
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                    isDark ? "text-paper/55" : "text-ink-soft/75"
                  }`}
                >
                  {asset.section}
                </span>
              ) : null}
            </div>

            {heroPlaceholder ? (
              <div className="mb-auto pt-4 max-w-sm">
                <p className="font-hindi text-xs sm:text-sm text-paper/70">
                  {asset.shotBriefHi}
                </p>
              </div>
            ) : !compact ? (
              <div className="my-auto max-w-md py-2">
                <p
                  className={`font-hindi text-sm sm:text-base leading-relaxed ${
                    isDark ? "text-paper/85" : "text-ink"
                  }`}
                >
                  {asset.shotBriefHi}
                </p>
                <p
                  className={`mt-1 font-mono text-[10.5px] ${
                    isDark ? "text-paper/55" : "text-ink-soft"
                  }`}
                >
                  {asset.shotBriefEn}
                </p>
              </div>
            ) : (
              <p
                className={`mt-auto font-hindi text-xs leading-snug ${
                  isDark ? "text-paper/80" : "text-ink-soft"
                }`}
              >
                {asset.shotBriefHi}
              </p>
            )}

            {!compact ? (
              <div className="flex items-center justify-between gap-2 border-t border-current/10 pt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] opacity-65">
                <span>असली फ़ोटो यहाँ लगेगी</span>
                <span>SAMPLE SLOT</span>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {caption ? (
        <figcaption
          className={`mt-2 flex items-center justify-between gap-2 text-xs ${
            isDark ? "text-paper/75" : "text-ink-soft"
          }`}
        >
          <span className="font-hindi">{caption}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
            {showRealPhoto ? asset.id : `SLOT · ${asset.id}`}
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}
