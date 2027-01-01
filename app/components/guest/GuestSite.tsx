"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ROOMS, SITE } from "@/app/lib/config";
import {
  EXPERIENCES,
  EXPERIENCES_HEAD,
  FAQ_COPY,
  FAQ_ITEMS,
  FOOTER_COPY,
  GALLERY_COPY,
  HERO_COPY,
  HOST_COPY,
  NAV_CTA,
  NAV_LINKS,
  PULL_QUOTE,
  REACH_COPY,
  ROOM_DECK_OVERRIDES,
  ROOMS_COPY,
  TRUST_STRIP,
} from "@/app/lib/content";
import { inr } from "@/app/lib/format";
import { useMounted, useStore } from "@/app/lib/store";
import { EnquirySheet } from "../enquiry/EnquirySheet";
import { BirdMark, Icon, WhatsAppGlyph } from "../icons";
import { RouteMap } from "../plates";
import { PropertyPhoto } from "../plates/property-photo";
import { Accordion } from "../ui/Accordion";
import { Button } from "../ui/Button";
import { Reveal } from "../ui/Reveal";

export function GuestSite() {
  const mounted = useMounted();
  const { property, rooms: storeRooms } = useStore();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<"deodar" | "meadow" | "loft">("meadow");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function openEnquiry(roomId: "deodar" | "meadow" | "loft" = "meadow") {
    setSelectedRoom(roomId);
    setSheetOpen(true);
  }

  const propName = mounted ? property.name : SITE.name;
  const liveRooms = ROOMS.map((base) => {
    const ov = ROOM_DECK_OVERRIDES[base.id];
    const fromStore = mounted ? storeRooms.find((r) => r.id === base.id) : undefined;
    return {
      ...base,
      nameHi: fromStore?.nameHi ?? ov.nameHi,
      nameEn: fromStore?.nameEn ?? ov.nameEn,
      rate: fromStore?.rate ?? base.rate,
      capacity: fromStore?.capacity ?? ov.capacity,
      bed: fromStore?.bed ?? ov.bed,
      bath: fromStore?.bath ?? ov.bath,
      balcony: fromStore?.balcony ?? ov.balcony,
      perks: fromStore?.perks ?? ov.perks,
      assetId: fromStore?.assetId ?? ov.assetId,
    };
  });

  const minRate = Math.min(...liveRooms.map((r) => r.rate));
  const stickyFromLabel = `FROM ${inr(minRate)}/रात (SAMPLE)`;
  const featureRoom = liveRooms[0];
  const ledgerRooms = liveRooms.slice(1);

  return (
    <div className="min-h-screen bg-paper text-ink pb-24 sm:pb-0">
      {/* 01a · Persistent Demo Ribbon (with subtle presenter link to /studio) */}
      <div className="bg-pine-950 px-4 py-1.5 text-center font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.15em] text-gold-400">
        <span>{SITE.demoRibbon}</span>
        <span className="mx-2 opacity-40" aria-hidden="true">·</span>
        <Link
          href="/studio"
          className="underline underline-offset-4 hover:text-paper transition-colors"
        >
          {FOOTER_COPY.studioLink}
        </Link>
      </div>

      {/* 01b · Sticky Header */}
      <header className="sticky top-0 z-30 border-b hairline bg-paper">
        <div className="mx-auto flex max-w-site items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-pine-800 hover:text-terra-700 transition-colors"
          >
            <BirdMark className="h-7 w-7 text-pine-800" />
            <div>
              <span className="block font-display text-base sm:text-lg font-medium leading-none text-ink">
                {propName}
              </span>
              <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-soft">
                SAINJ VALLEY
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav
            aria-label="मुख्य नेविगेशन"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-soft"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-hindi hover:text-terra-700 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openEnquiry("meadow")}
            >
              <WhatsAppGlyph className="w-4 h-4 text-pine-800" />
              <span>{NAV_CTA}</span>
            </Button>
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openEnquiry("meadow")}
            >
              <span>{NAV_CTA}</span>
            </Button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "मेनू बंद करें" : "मेनू खोलें"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-control border hairline bg-paper-light text-ink cursor-pointer"
            >
              <Icon name={mobileMenuOpen ? "x" : "menu"} className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen ? (
          <nav
            aria-label="मोबाइल मेनू"
            className="border-t hairline bg-paper-light px-4 py-3 flex flex-col gap-1 md:hidden"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-control px-3 font-hindi text-sm font-medium text-ink hover:bg-paper-deep"
              >
                {item.label}
              </a>
            ))}
          </nav>
        ) : null}
      </header>

      {/* 02 · CINEMATIC PHOTOGRAPHIC HERO (Zero vector art, zero scroll parallax) */}
      <section
        id="top"
        className="relative flex min-h-[78vh] sm:min-h-[88vh] items-end overflow-hidden bg-pine-950 text-paper"
      >
        {/* Full-bleed H01 photography slot */}
        <div className="absolute inset-0">
          <PropertyPhoto
            assetId="H01"
            tone="dark"
            heroPlaceholder
            aspectOverride="h-full w-full"
            className="h-full w-full [&>div]:rounded-none [&>div]:border-0"
            sizes="100vw"
          />
          {/* Localized bottom-left pine-950 scrim for legible editorial typography */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-pine-950/90 via-pine-950/45 to-transparent"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-site px-4 pb-12 pt-32 sm:px-6 sm:pb-16 lg:pb-20">
          <div className="max-w-2xl">
            <p className="font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.18em] text-gold-400">
              {HERO_COPY.eyebrow}
            </p>
            <h1 className="mt-4 font-hindi text-[clamp(36px,5.5vw,60px)] font-normal leading-[1.16] text-paper">
              <span className="block">{HERO_COPY.line1}</span>
              <span className="block text-gold-400">{HERO_COPY.line2}</span>
            </h1>
            <p className="mt-5 max-w-xl font-hindi text-base sm:text-[17px] leading-[1.7] text-paper/85">
              {HERO_COPY.sub}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {/* Solid Green #1 (Hero CTA) */}
              <Button
                variant="wa"
                size="lg"
                onClick={() => openEnquiry("meadow")}
              >
                <WhatsAppGlyph className="w-5 h-5" />
                {HERO_COPY.ctaPrimary}
              </Button>
              <a
                href="#rooms"
                className="inline-flex min-h-[48px] items-center justify-center rounded-control border border-paper/35 px-5 py-3 font-hindi text-sm font-medium text-paper hover:bg-pine-800 transition-colors"
              >
                {HERO_COPY.ctaSecondary}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 03 · SLIM TRUST STRIP */}
      <section className="border-b hairline bg-paper-light">
        <div className="mx-auto grid max-w-site grid-cols-2 divide-y sm:grid-cols-4 sm:divide-y-0 sm:divide-x hairline px-4 sm:px-6">
          {TRUST_STRIP.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-center gap-2.5 py-4 px-2 text-center font-hindi text-sm text-ink"
            >
              <Icon name={item.icon} className="w-4 h-4 text-terra-700 shrink-0" />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 04 & 05 · FEATURED ACCOMMODATION (7/5) + REMAINING ROOM LEDGER (4/8) */}
      <section id="rooms" className="scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-terra-700">
                {ROOMS_COPY.eyebrow}
              </p>
              <h2 className="mt-2 font-hindi text-[clamp(28px,3.5vw,38px)] font-normal leading-[1.3] text-ink">
                {ROOMS_COPY.title}
              </h2>
              <p className="mt-3 font-hindi text-[16.5px] sm:text-[17px] leading-[1.7] text-ink-soft">
                {ROOMS_COPY.sub}
              </p>
            </div>
          </Reveal>

          {/* 04 · Featured Accommodation (7/5 + 3-photo secondary strip) */}
          <Reveal>
            <article className="mt-10 grid grid-cols-1 gap-8 border-t hairline pt-8 lg:grid-cols-12 lg:items-start lg:gap-10">
              <div className="space-y-3 lg:col-span-7">
                <PropertyPhoto
                  assetId={featureRoom.assetId}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
                <div className="grid grid-cols-3 gap-3">
                  <PropertyPhoto assetId="R02" compact sizes="20vw" />
                  <PropertyPhoto assetId="R03" compact sizes="20vw" />
                  <PropertyPhoto assetId="R04" compact sizes="20vw" />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5 lg:pt-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-soft">
                      {featureRoom.nameEn}
                    </p>
                    <h3 className="mt-1 font-hindi text-2xl sm:text-[26px] font-normal text-ink">
                      {featureRoom.nameHi}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-[30px] font-semibold leading-none tabular-nums text-terra-700">
                      {inr(featureRoom.rate)}
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                      / रात · SAMPLE
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 border-y hairline py-3 text-xs text-ink-soft">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider">क्षमता</dt>
                    <dd className="mt-0.5 font-hindi text-sm text-ink">{featureRoom.capacity}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider">बिस्तर</dt>
                    <dd className="mt-0.5 font-hindi text-sm text-ink">{featureRoom.bed}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider">बाथरूम</dt>
                    <dd className="mt-0.5 font-hindi text-sm text-ink">{featureRoom.bath}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider">दृश्य / बालकनी</dt>
                    <dd className="mt-0.5 font-hindi text-sm text-ink">{featureRoom.balcony}</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2">
                  {featureRoom.perks.map((perk) => (
                    <span
                      key={perk}
                      className="rounded-full border border-moss-500/35 bg-pine-50 px-3 py-1 font-hindi text-xs text-ink"
                    >
                      {perk}
                    </span>
                  ))}
                </div>

                <div className="pt-1">
                  <Button
                    variant="primary"
                    onClick={() => openEnquiry(featureRoom.id)}
                  >
                    <WhatsAppGlyph className="w-4 h-4" />
                    {ROOMS_COPY.cta}
                  </Button>
                </div>
              </div>
            </article>
          </Reveal>

          {/* 05 · Remaining Room Listings (4/8 hairline-separated ledger, no card shadows) */}
          <div className="mt-12 divide-y hairline border-y hairline">
            {ledgerRooms.map((room) => (
                <Reveal key={room.id}>
                  <article className="grid grid-cols-1 gap-6 py-8 md:grid-cols-12 md:items-center md:gap-8">
                    <div className="md:col-span-4">
                      <PropertyPhoto
                        assetId={room.assetId}
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                    <div className="md:col-span-8 space-y-3.5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-soft">
                            {room.nameEn}
                          </p>
                          <h3 className="mt-1 font-hindi text-2xl font-normal text-ink">
                            {room.nameHi}
                          </h3>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-[28px] font-semibold leading-none tabular-nums text-terra-700">
                            {inr(room.rate)}
                          </p>
                          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                            / रात · SAMPLE
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-soft">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="users" className="w-3.5 h-3.5 text-pine-800" />
                          {room.capacity}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="bed" className="w-3.5 h-3.5 text-pine-800" />
                          {room.bed}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="droplet" className="w-3.5 h-3.5 text-pine-800" />
                          {room.bath}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="mountain" className="w-3.5 h-3.5 text-pine-800" />
                          {room.balcony}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {room.perks.map((perk) => (
                          <span
                            key={perk}
                            className="rounded-full border border-moss-500/35 bg-pine-50 px-3 py-1 font-hindi text-xs text-ink"
                          >
                            {perk}
                          </span>
                        ))}
                      </div>

                      <div className="pt-1">
                        <Button
                          variant="ghost"
                          onClick={() => openEnquiry(room.id)}
                        >
                          <WhatsAppGlyph className="w-4 h-4 text-pine-800" />
                          {ROOMS_COPY.cta}
                        </Button>
                      </div>
                    </div>
                  </article>
                </Reveal>
            ))}
          </div>

          <p className="mt-5 font-hindi text-xs text-ink-soft">
            * {ROOMS_COPY.sampleNote}
          </p>
        </div>
      </section>

      {/* 06 · HOSPITALITY & EXPERIENCES (Pine-900 inverse band + Pull-Quote pause) */}
      <section
        id="experiences"
        className="scroll-mt-20 bg-pine-900 py-16 text-paper sm:py-24"
      >
        <div className="mx-auto max-w-site px-4 sm:px-6">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold-400">
                {EXPERIENCES_HEAD.eyebrow}
              </p>
              <h2 className="mt-2 font-hindi text-[clamp(28px,3.5vw,38px)] font-normal leading-[1.3] text-paper">
                {EXPERIENCES_HEAD.title}
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 space-y-14">
            {EXPERIENCES.map((exp, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <Reveal key={exp.id}>
                  <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                    <div className={`lg:col-span-7 ${reversed ? "lg:order-2" : ""}`}>
                      <PropertyPhoto
                        assetId={exp.assetId}
                        tone="dark"
                        caption={exp.captionHi}
                        sizes="(max-width: 1024px) 100vw, 58vw"
                      />
                    </div>
                    <div className={`lg:col-span-5 ${reversed ? "lg:order-1" : ""}`}>
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold-400">
                        {exp.tag}
                      </p>
                      <h3 className="mt-2 font-hindi text-[22px] sm:text-2xl font-normal text-paper">
                        {exp.title}
                      </h3>
                      <p className="mt-3 font-hindi text-[16.5px] sm:text-[17px] leading-[1.7] text-paper/80">
                        {exp.body}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}

            {/* Pull-Quote Pause */}
            <Reveal>
              <div className="border-y hairline-inverse py-16 sm:py-24 text-center">
                <p className="mx-auto max-w-3xl font-hindi text-[clamp(30px,4.5vw,44px)] font-normal leading-[1.3] text-paper">
                  {PULL_QUOTE.prefix}{" "}
                  <span className="text-gold-400">{PULL_QUOTE.highlight}</span>{" "}
                  {PULL_QUOTE.suffix}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 07 · EDITORIAL PHOTO GALLERY (60/40 Asymmetric Spread) */}
      <section id="gallery" className="scroll-mt-20 border-b hairline bg-paper-deep py-16 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-terra-700">
                {GALLERY_COPY.eyebrow}
              </p>
              <h2 className="mt-2 font-hindi text-[clamp(28px,3.5vw,38px)] font-normal leading-[1.3] text-ink">
                {GALLERY_COPY.title}
              </h2>
              <p className="mt-3 font-hindi text-base text-ink-soft">
                {GALLERY_COPY.sub}
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Dominant landscape (60% -> 7 cols) */}
            <div className="lg:col-span-7">
              <PropertyPhoto
                assetId="H02"
                aspectOverride="aspect-[3/2] lg:h-full"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            </div>
            {/* Two stacked interior/view shots (40% -> 5 cols) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <PropertyPhoto assetId="R02" sizes="(max-width: 1024px) 50vw, 40vw" />
              <PropertyPhoto assetId="R04" sizes="(max-width: 1024px) 50vw, 40vw" />
            </div>
            {/* Full-width valley approach below */}
            <div className="lg:col-span-12">
              <PropertyPhoto
                assetId="L01"
                aspectOverride="aspect-[16/9] sm:aspect-[21/9]"
                sizes="100vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 08 · LOCATION & DIRECTIONS (Preserved RouteMap + Practical Steps) */}
      <section id="reach" className="scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-terra-700">
                {REACH_COPY.eyebrow}
              </p>
              <h2 className="mt-2 font-hindi text-[clamp(28px,3.5vw,38px)] font-normal leading-[1.3] text-ink">
                {REACH_COPY.title}
              </h2>
              <p className="mt-3 font-hindi text-sm text-ink-soft">
                {REACH_COPY.note}
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <RouteMap stamp={REACH_COPY.stamp} />
              <div className="mt-5">
                <Button variant="terra" onClick={() => openEnquiry("meadow")}>
                  <WhatsAppGlyph className="w-4 h-4" />
                  {REACH_COPY.cta}
                </Button>
              </div>
            </div>

            <div className="divide-y hairline border-y hairline lg:col-span-5">
              {REACH_COPY.steps.map((st) => (
                <div key={st.step} className="flex items-start gap-4 py-4">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-pine-800 text-paper">
                    <Icon name={st.icon} className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terra-700">
                      STEP {st.step}
                    </p>
                    <h3 className="mt-0.5 font-hindi text-lg font-normal text-ink">
                      {st.title}
                    </h3>
                    <p className="mt-1 font-hindi text-sm leading-relaxed text-ink-soft">
                      {st.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 09 · HOST & HOSPITALITY (Replaces unverified SAMPLE testimonials) */}
      <section className="border-y hairline bg-paper-light py-16 sm:py-24">
        <div className="mx-auto grid max-w-site grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <PropertyPhoto
              assetId={HOST_COPY.assetId}
              sizes="(max-width: 1024px) 100vw, 42vw"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-terra-700">
              {HOST_COPY.eyebrow}
            </p>
            <h2 className="font-hindi text-[clamp(28px,3.5vw,38px)] font-normal leading-[1.3] text-ink">
              {HOST_COPY.title}
            </h2>
            <p className="font-hindi text-[16.5px] sm:text-[17px] leading-[1.7] text-ink-soft">
              {HOST_COPY.body}
            </p>
            <ul className="space-y-2 pt-2">
              {HOST_COPY.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 font-hindi text-sm sm:text-base text-ink">
                  <Icon name="check" className="w-4 h-4 text-pine-800 shrink-0 mt-1" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 10 · FAQ (Two-column, first open, honest booking wording) */}
      <section id="faq" className="scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-6">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-terra-700">
                  {FAQ_COPY.eyebrow}
                </p>
                <h2 className="mt-2 font-hindi text-[clamp(28px,3.5vw,38px)] font-normal leading-[1.3] text-ink">
                  {FAQ_COPY.title}
                </h2>
              </div>

              <div className="rounded-card border hairline bg-paper-light p-5">
                <p className="font-hindi text-sm leading-relaxed text-ink-soft">
                  {FAQ_COPY.sideText}
                </p>
                <div className="mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEnquiry("meadow")}
                  >
                    <WhatsAppGlyph className="w-4 h-4 text-pine-800" />
                    {FAQ_COPY.sideCta}
                  </Button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <Accordion items={FAQ_ITEMS} defaultOpenId="faq-reach" />
            </div>
          </div>
        </div>
      </section>

      {/* 12 · FOOTER */}
      <footer className="border-t hairline-inverse bg-pine-950 py-10 text-paper">
        <div className="mx-auto flex max-w-site flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            <BirdMark className="h-7 w-7 text-gold-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-display text-lg font-medium text-paper">
                {propName}
              </p>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-paper/70">
                {FOOTER_COPY.craftedBy}
              </p>
              <p className="mt-2 font-hindi text-sm text-gold-400">
                {SITE.ownershipLine}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <p className="font-mono text-[10.5px] text-paper/70">{SITE.demoRibbon}</p>
            <Link
              href="/studio"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-control border border-gold-400/40 px-3.5 py-1.5 text-xs font-medium text-gold-400 hover:bg-pine-900"
            >
              <span>{FOOTER_COPY.studioLink}</span>
            </Link>
          </div>
        </div>
      </footer>

      {/* 11 · STICKY ENQUIRY BAR — Solid Green #2 (mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t hairline bg-paper-light px-4 py-2.5 shadow-deep sm:hidden">
        <span className="font-mono text-[11px] font-semibold text-terra-700">
          {stickyFromLabel}
        </span>
        <Button
          variant="wa"
          size="md"
          onClick={() => openEnquiry("meadow")}
        >
          <WhatsAppGlyph className="w-4 h-4" />
          {FOOTER_COPY.stickyCta}
        </Button>
      </div>

      {/* 11 · STICKY FLOATING CTA — Solid Green #2 (desktop) */}
      <div className="hidden sm:flex fixed bottom-6 right-6 z-30 items-center gap-3 rounded-card border hairline bg-paper-light p-2 pl-4 shadow-deep">
        <span className="font-mono text-xs font-semibold text-terra-700">
          {stickyFromLabel}
        </span>
        <Button
          variant="wa"
          size="md"
          onClick={() => openEnquiry("meadow")}
        >
          <WhatsAppGlyph className="w-4 h-4" />
          {FOOTER_COPY.stickyCta}
        </Button>
      </div>

      {/* Preserved Enquiry Sheet */}
      <EnquirySheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        initialRoomId={selectedRoom}
      />
    </div>
  );
}
