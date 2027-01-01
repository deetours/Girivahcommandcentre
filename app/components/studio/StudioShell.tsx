"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SITE } from "@/app/lib/config";
import { resetSeedData, useMounted, useStore } from "@/app/lib/store";
import { BirdMark, Icon, type IconName } from "../icons";
import { Button } from "../ui/Button";
import { AvailabilityTab } from "../studio-tabs/AvailabilityTab";
import { BookingsTab } from "../studio-tabs/BookingsTab";
import { ChannelsGrowthTab } from "../studio-tabs/ChannelsGrowthTab";
import { MyPropertyTab } from "../studio-tabs/MyPropertyTab";
import { OverviewTab } from "../studio-tabs/OverviewTab";
import { UnifiedInboxTab } from "../studio-tabs/UnifiedInboxTab";

export type StudioAreaId =
  | "overview"
  | "inbox"
  | "bookings"
  | "availability"
  | "property"
  | "channels";

const PRIMARY_NAV: { id: StudioAreaId; label: string; icon: IconName }[] = [
  { id: "overview", label: "आज का काम", icon: "clock" },
  { id: "inbox", label: "Unified Inbox", icon: "users" },
  { id: "bookings", label: "बुकिंग", icon: "calendar" },
  { id: "availability", label: "कमरे व उपलब्धता", icon: "bed" },
  { id: "property", label: "मेरी प्रॉपर्टी", icon: "pin" },
];

const SECONDARY_NAV: { id: StudioAreaId; label: string; icon: IconName } = {
  id: "channels",
  label: "Channels & Growth",
  icon: "sliders",
};

export function StudioShell() {
  const [activeArea, setActiveArea] = useState<StudioAreaId>("overview");
  const [confirmReset, setConfirmReset] = useState(false);
  const mounted = useMounted();
  const { property, enquiries, conversations } = useStore();

  const unreadCount = mounted
    ? enquiries.filter((e) => e.status === "new").length +
      conversations.filter((c) => c.status === "unread" && !c.linkedEnquiryId).length
    : 0;

  function handleResetClick() {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    resetSeedData();
    setConfirmReset(false);
  }

  return (
    <div className="min-h-screen bg-paper-light text-ink pb-20 lg:pb-0">
      {/* Top Demo Banner */}
      <div className="bg-pine-950 px-4 py-1.5 text-center font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-gold-400">
        {SITE.demoRibbon}
      </div>

      {/* Clean Digital Front Desk Header */}
      <header className="sticky top-0 z-30 border-b hairline bg-paper-light">
        <div className="mx-auto flex max-w-site items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BirdMark className="w-6 h-6 text-pine-800 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-medium text-ink">
                  {mounted ? property.name : SITE.name}
                </span>
                <span className="hidden sm:inline-block rounded-full border hairline bg-paper px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                  Demo property
                </span>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                GIRIVAH FRONT DESK
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveArea("channels")}
              className="inline-flex lg:hidden min-h-[40px] items-center gap-1.5 rounded-control border hairline bg-paper px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper-deep cursor-pointer"
              aria-label="Channels & Growth खोलें"
            >
              <Icon name="sliders" className="w-3.5 h-3.5" />
            </button>

            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control border hairline bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:bg-paper-deep transition-colors"
            >
              <span>मेरी वेबसाइट देखें</span>
              <Icon name="external" className="w-3.5 h-3.5" />
            </Link>

            <Button
              variant={confirmReset ? "terra" : "ghost"}
              size="sm"
              onClick={handleResetClick}
              aria-label="डेमो डेटा रीसेट करें"
            >
              <Icon name="refresh" className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {confirmReset ? "पक्का? दबाएँ" : "रीसेट"}
              </span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-site flex-col lg:flex-row">
        {/* Restrained Desktop Sidebar (224px) */}
        <aside className="hidden lg:flex w-[224px] shrink-0 flex-col justify-between border-r hairline bg-paper/70 p-4 min-h-[calc(100vh-105px)]">
          <nav aria-label="Owner Front Desk नेविगेशन" className="flex flex-col gap-1">
            {PRIMARY_NAV.map((item) => {
              const isActive = activeArea === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveArea(item.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-control px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-pine-800 text-paper shadow-card"
                      : "text-ink-soft hover:bg-paper-deep hover:text-ink"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon name={item.icon} className="w-4 h-4 shrink-0" />
                    <span className="font-hindi text-left">{item.label}</span>
                  </span>
                  {item.id === "inbox" && mounted && unreadCount > 0 ? (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        isActive
                          ? "bg-gold-400 text-pine-950"
                          : "bg-terra-600 text-paper-light"
                      }`}
                    >
                      {unreadCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Secondary Area at bottom of sidebar */}
          <div className="pt-6 border-t hairline space-y-3">
            <button
              type="button"
              onClick={() => setActiveArea(SECONDARY_NAV.id)}
              className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-control px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                activeArea === SECONDARY_NAV.id
                  ? "bg-pine-800 text-paper"
                  : "text-ink-soft hover:bg-paper-deep hover:text-ink"
              }`}
            >
              <Icon name={SECONDARY_NAV.icon} className="w-4 h-4 shrink-0" />
              <span>{SECONDARY_NAV.label}</span>
            </button>

            <p className="px-2 text-[11px] leading-relaxed text-ink-soft">
              {SITE.ownershipLine}
            </p>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeArea === "overview" && <OverviewTab onNavigate={setActiveArea} />}
          {activeArea === "inbox" && <UnifiedInboxTab onNavigate={setActiveArea} />}
          {activeArea === "bookings" && <BookingsTab />}
          {activeArea === "availability" && (
            <AvailabilityTab onNavigate={setActiveArea} />
          )}
          {activeArea === "property" && <MyPropertyTab />}
          {activeArea === "channels" && <ChannelsGrowthTab />}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="मोबाइल Front Desk नेविगेशन"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t hairline bg-paper-light lg:hidden"
      >
        {PRIMARY_NAV.map((item) => {
          const isActive = activeArea === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveArea(item.id)}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-medium cursor-pointer ${
                isActive ? "text-pine-800 bg-pine-50" : "text-ink-soft"
              }`}
            >
              <Icon name={item.icon} className="w-4 h-4" />
              <span className="truncate max-w-full">{item.label}</span>
              {item.id === "inbox" && mounted && unreadCount > 0 ? (
                <span className="absolute right-2 top-1.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-terra-600 px-1 font-mono text-[9px] font-semibold text-paper-light">
                  {unreadCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
