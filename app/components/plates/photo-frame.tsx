"use client";

import React, { useState } from "react";
import { SITE, type PlateId } from "@/app/lib/config";
import { DawnScene } from "./scenes/dawn";
import { ForestScene } from "./scenes/forest";
import { HouseScene } from "./scenes/house";
import { MealScene } from "./scenes/meal";
import { RoomScene } from "./scenes/room";
import { TerraceScene } from "./scenes/terrace";

export function PlateArtwork({
  plateId,
  className = "w-full h-full",
}: {
  plateId: PlateId;
  className?: string;
}) {
  switch (plateId) {
    case "dawn-ridge":
      return <DawnScene className={className} />;
    case "kath-kuni-house":
      return <HouseScene className={className} />;
    case "room-window":
      return <RoomScene className={className} />;
    case "terrace-dusk":
      return <TerraceScene className={className} />;
    case "forest-path":
      return <ForestScene className={className} />;
    case "thali":
      return <MealScene className={className} />;
  }
}

export function PhotoFrame({
  plateId,
  photoSlot,
  captionHi,
  plateCode,
  aspect = "4/3",
  className = "",
}: {
  plateId: PlateId;
  photoSlot: string;
  captionHi: string;
  plateCode: string;
  aspect?: "4/3" | "16/10" | "3/2";
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const showPhoto = SITE.photosEnabled && !imgError;

  const aspectClass =
    aspect === "16/10"
      ? "aspect-[16/10]"
      : aspect === "3/2"
      ? "aspect-[3/2]"
      : "aspect-[4/3]";

  return (
    <figure
      className={`overflow-hidden rounded-card border hairline bg-paper-light ${className}`}
    >
      <div className={`relative w-full overflow-hidden bg-paper-deep ${aspectClass}`}>
        {showPhoto ? (
          <img
            src={photoSlot}
            alt={captionHi}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <PlateArtwork plateId={plateId} />
        )}
      </div>
      <figcaption className="flex items-center justify-between gap-3 border-t hairline px-3.5 py-2.5 text-xs">
        <span className="font-hindi text-ink-soft">{captionHi}</span>
        <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-soft">
          {showPhoto ? `PHOTO · ${plateCode}` : `PLATE · ${plateCode}`}
        </span>
      </figcaption>
    </figure>
  );
}
