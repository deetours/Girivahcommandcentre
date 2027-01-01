"use client";

import React, { useState } from "react";
import { DEMO_DATE_LABEL } from "@/app/lib/command-centre/fixtures";
import {
  resetCommandCentreDemo,
  setHqSection,
  setPartnerPersona,
  setPartnerSection,
  setTravellerSection,
  setWorkspaceMode,
  useCommandCentre,
  useMounted,
} from "@/app/lib/command-centre/repository";
import type {
  HqSectionId,
  PartnerPersonaType,
  PartnerSectionId,
  TravellerSectionId,
  WorkspaceMode,
} from "@/app/lib/command-centre/types";
import { CcIcon, type CcIconName } from "../ui/CommandIcons";
import { CommandToaster } from "../ui/CommandToaster";
import { Modal } from "../ui/Modal";

const HQ_NAV_GROUPS: {
  group: string;
  items: { id: HqSectionId; label: string; icon: CcIconName }[];
}[] = [
  {
    group: "Workspace",
    items: [
      { id: "overview", label: "Network overview", icon: "overview" },
      { id: "action-queue", label: "Action queue", icon: "queue" },
      { id: "unified-inbox", label: "Unified inbox", icon: "inbox" },
      { id: "demand-desk", label: "Demand desk", icon: "demand" },
      { id: "supply-desk", label: "Supply desk", icon: "supply" },
      { id: "booking-operations", label: "Booking operations", icon: "bookings" },
      { id: "customers", label: "Customers", icon: "customers" },
    ],
  },
  {
    group: "Ecosystem",
    items: [
      { id: "nestyo", label: "Nestyo", icon: "nestyo" },
      { id: "trailo", label: "Trailo", icon: "trailo" },
      { id: "rido", label: "Rido", icon: "rido" },
      { id: "marketplace", label: "Marketplace", icon: "marketplace" },
    ],
  },
  {
    group: "Business",
    items: [
      { id: "finance", label: "Commercial & finance", icon: "finance" },
      { id: "growth", label: "Growth & distribution", icon: "growth" },
      { id: "trust", label: "Trust & quality", icon: "trust" },
      { id: "intelligence", label: "Intelligence", icon: "intelligence" },
      { id: "ai-workforce", label: "AI workforce", icon: "ai" },
    ],
  },
  {
    group: "Administration",
    items: [{ id: "settings", label: "Settings & access", icon: "settings" }],
  },
];

const PARTNER_NAV: { id: PartnerSectionId; label: string; icon: CcIconName }[] = [
  { id: "today", label: "Today", icon: "overview" },
  { id: "leads-inbox", label: "My leads & inbox", icon: "inbox" },
  { id: "bookings", label: "My bookings", icon: "bookings" },
  { id: "availability", label: "Availability calendar", icon: "calendar" },
  { id: "daily-ops", label: "Daily operations", icon: "tasks" },
  { id: "revenue-payouts", label: "Revenue & payouts", icon: "finance" },
  { id: "referrals", label: "Network referrals", icon: "growth" },
  { id: "my-business", label: "My business", icon: "supply" },
  { id: "products-offers", label: "Products & offers", icon: "marketplace" },
  { id: "nestyo-workspace", label: "Business tools", icon: "nestyo" },
  { id: "ai-integrations", label: "AI & integrations", icon: "ai" },
  { id: "settings", label: "Settings & profile", icon: "settings" },
];

const TRAVELLER_NAV: { id: TravellerSectionId; label: string; icon: CcIconName }[] = [
  { id: "today", label: "Today", icon: "overview" },
  { id: "trips", label: "My trips & bookings", icon: "bookings" },
  { id: "explore", label: "Explore & plan", icon: "compass" },
  { id: "tasks-docs", label: "Tasks & documents", icon: "tasks" },
  { id: "payments", label: "Payments & receipts", icon: "finance" },
  { id: "messages-support", label: "Messages & support", icon: "inbox" },
  { id: "saved", label: "Saved places", icon: "heart" },
  { id: "profile", label: "Profile & preferences", icon: "user" },
];

export function CommandCentreShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const mounted = useMounted();
  const state = useCommandCentre();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const openActionsCount = mounted
    ? state.actionQueue.filter((a) => !a.completed).length
    : 0;
  const openInboxCount = mounted
    ? state.conversations.filter((c) => c.status !== "Resolved").length
    : 0;

  const workspaceLabels: Record<WorkspaceMode, string> = {
    hq: "Girivah Network HQ",
    partner: "Business Partner",
    traveller: "Traveller",
  };

  function renderSidebarContent(onSelect?: () => void) {
    return (
      <div className="flex h-full flex-col justify-between bg-basalt text-surface">
        <div>
          {/* Brand Wordmark */}
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-limestone text-basalt font-bold text-xs tracking-wider">
                G
              </div>
              <div>
                <span className="block text-sm font-semibold tracking-[0.14em] text-limestone">
                  GIRIVAH
                </span>
                <span className="block font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/55">
                  COMMAND CENTRE
                </span>
              </div>
            </div>
            {onSelect ? (
              <button
                type="button"
                onClick={onSelect}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded text-white/70 hover:text-white lg:hidden cursor-pointer"
              >
                <CcIcon name="x" className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          {/* Workspace Switcher (Demo Only) */}
          <div className="border-b border-white/10 p-3">
            <label
              htmlFor={onSelect ? "ws-switch-mobile" : "ws-switch-desktop"}
              className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/50 mb-1.5"
            >
              Demo Workspace Switcher
            </label>
            <select
              id={onSelect ? "ws-switch-mobile" : "ws-switch-desktop"}
              value={state.workspaceMode}
              onChange={(e) => {
                setWorkspaceMode(e.target.value as WorkspaceMode);
                onSelect?.();
              }}
              className="w-full rounded-[8px] border border-white/15 bg-white/5 px-2.5 py-2 text-xs font-medium text-surface focus:border-mineral focus:outline-none cursor-pointer"
            >
              <option value="hq" className="bg-basalt text-surface">
                Girivah Network HQ
              </option>
              <option value="partner" className="bg-basalt text-surface">
                Business Partner
              </option>
              <option value="traveller" className="bg-basalt text-surface">
                Traveller
              </option>
            </select>

            {state.workspaceMode === "partner" ? (
              <div className="mt-2">
                <label
                  htmlFor={onSelect ? "pt-persona-mobile" : "pt-persona-desktop"}
                  className="block font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/50 mb-1"
                >
                  Partner Scenario
                </label>
                <select
                  id={onSelect ? "pt-persona-mobile" : "pt-persona-desktop"}
                  value={state.partnerPersona}
                  onChange={(e) =>
                    setPartnerPersona(e.target.value as PartnerPersonaType)
                  }
                  className="w-full rounded-[8px] border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-limestone focus:border-mineral focus:outline-none cursor-pointer"
                >
                  <option value="hotel" className="bg-basalt text-surface">
                    Hotel · Off The Trail
                  </option>
                  <option value="trek" className="bg-basalt text-surface">
                    Trek · Pir Panjal Trails
                  </option>
                  <option value="transport" className="bg-basalt text-surface">
                    Fleet · Chamba Valley Cabs
                  </option>
                </select>
              </div>
            ) : null}
          </div>

          {/* Role-Specific Navigation */}
          <nav
            aria-label="Command Centre navigation"
            className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4 max-h-[calc(100vh-220px)]"
          >
            {state.workspaceMode === "hq" &&
              HQ_NAV_GROUPS.map((grp) => (
                <div key={grp.group}>
                  <p className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
                    {grp.group}
                  </p>
                  <div className="space-y-0.5">
                    {grp.items.map((item) => {
                      const active = state.hqSection === item.id;
                      const badge =
                        item.id === "action-queue" && openActionsCount > 0
                          ? openActionsCount
                          : item.id === "unified-inbox" && openInboxCount > 0
                          ? openInboxCount
                          : null;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setHqSection(item.id);
                            onSelect?.();
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                            active
                              ? "bg-mineral/20 text-mineral"
                              : "text-white/75 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <CcIcon name={item.icon} className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {badge !== null ? (
                            <span className="rounded-full bg-oxidised px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                              {badge}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

            {state.workspaceMode === "partner" && (
              <div className="space-y-0.5">
                <p className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
                  Partner Workspace
                </p>
                {PARTNER_NAV.map((item) => {
                  const active = state.partnerSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPartnerSection(item.id);
                        onSelect?.();
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-mineral/20 text-mineral"
                          : "text-white/75 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <CcIcon name={item.icon} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {state.workspaceMode === "traveller" && (
              <div className="space-y-0.5">
                <p className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
                  Traveller Journey
                </p>
                {TRAVELLER_NAV.map((item) => {
                  const active = state.travellerSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTravellerSection(item.id);
                        onSelect?.();
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-mineral/20 text-mineral"
                          : "text-white/75 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <CcIcon name={item.icon} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </nav>
        </div>

        {/* Footer Demo Notice */}
        <div className="border-t border-white/10 p-3 text-[11px] text-white/55">
          <p className="font-medium text-limestone">Developer Demo Mode</p>
          <p className="mt-0.5 leading-snug">
            Workspace switching is a demo preview, not authentication.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas text-basalt">
      {/* Desktop Sidebar (232px) */}
      <aside className="hidden lg:block w-[232px] shrink-0 border-r border-basalt">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-basalt/50"
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[260px] shadow-xl">
            {renderSidebarContent(() => setMobileNavOpen(false))}
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (64px) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-7">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-canvas text-basalt lg:hidden cursor-pointer"
            >
              <CcIcon name="menu" className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-basalt">
                  {workspaceLabels[state.workspaceMode]}
                </span>
                <span className="hidden sm:inline-flex rounded border border-mineral/40 bg-mineral-soft px-2 py-0.5 font-mono text-[10px] font-medium text-basalt">
                  DEMO · SAMPLE DATA
                </span>
              </div>
              <p className="truncate text-[11px] text-muted">{DEMO_DATE_LABEL}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-basalt hover:bg-line/50 cursor-pointer"
            >
              <CcIcon name="refresh" className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset demo</span>
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-7">
          {children}
        </main>
      </div>

      {/* Confirm Demo Reset Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset demo dataset?"
        subtitle="This restores all sample leads, bookings, partners, and tasks in localStorage."
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-muted">
            Storage key <code className="font-mono text-basalt">girivah_command_centre_demo_v1</code>{" "}
            will be reset to the connected Himachal demo scenario. Legacy Bird Heritage data (
            <code className="font-mono text-basalt">bh_p0_store_v1</code>) is untouched.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetModalOpen(false)}
              className="rounded-[8px] border border-line bg-surface px-4 py-2 text-xs font-medium text-basalt hover:bg-canvas cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                resetCommandCentreDemo();
                setResetModalOpen(false);
              }}
              className="rounded-[8px] bg-oxidised px-4 py-2 text-xs font-medium text-white hover:bg-oxidised/90 cursor-pointer"
            >
              Confirm Reset
            </button>
          </div>
        </div>
      </Modal>

      <CommandToaster />
    </div>
  );
}
