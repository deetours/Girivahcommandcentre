"use client";

import React, { useMemo, useState } from "react";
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
import { WorkspaceErrorBoundary } from "./WorkspaceErrorBoundary";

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

function getPartnerNav(
  persona: PartnerPersonaType
): { id: PartnerSectionId; label: string; icon: CcIconName }[] {
  if (persona === "hotel") {
    return [
      { id: "today", label: "Today", icon: "overview" },
      { id: "leads-inbox", label: "Leads & guest inbox", icon: "inbox" },
      { id: "bookings", label: "Reservations", icon: "bookings" },
      { id: "availability", label: "Room availability", icon: "calendar" },
      { id: "daily-ops", label: "Housekeeping & requests", icon: "tasks" },
      { id: "products-offers", label: "Rooms & rates", icon: "nestyo" },
      { id: "revenue-payouts", label: "Revenue & payouts", icon: "finance" },
      { id: "referrals", label: "Network referrals", icon: "growth" },
      { id: "ai-integrations", label: "AI & channels", icon: "ai" },
      { id: "my-business", label: "Property profile", icon: "supply" },
      { id: "settings", label: "Settings", icon: "settings" },
    ];
  }
  if (persona === "trek") {
    return [
      { id: "today", label: "Today", icon: "overview" },
      { id: "leads-inbox", label: "Enquiries & leads", icon: "inbox" },
      { id: "bookings", label: "Trek bookings", icon: "bookings" },
      { id: "availability", label: "Departures & seats", icon: "calendar" },
      { id: "daily-ops", label: "Guides, waivers & ops", icon: "tasks" },
      { id: "products-offers", label: "Experiences & manifests", icon: "trailo" },
      { id: "revenue-payouts", label: "Revenue & payouts", icon: "finance" },
      { id: "referrals", label: "Network referrals", icon: "growth" },
      { id: "my-business", label: "Operator profile", icon: "supply" },
      { id: "settings", label: "Settings", icon: "settings" },
    ];
  }
  return [
    { id: "today", label: "Today", icon: "overview" },
    { id: "leads-inbox", label: "Trip requests", icon: "inbox" },
    { id: "bookings", label: "Confirmed trips", icon: "bookings" },
    { id: "availability", label: "Drivers & fleet availability", icon: "calendar" },
    { id: "daily-ops", label: "Vehicle & doc checks", icon: "tasks" },
    { id: "products-offers", label: "Dispatch board", icon: "rido" },
    { id: "revenue-payouts", label: "Trips & settlements", icon: "finance" },
    { id: "referrals", label: "Network referrals", icon: "growth" },
    { id: "my-business", label: "Fleet profile", icon: "supply" },
    { id: "settings", label: "Settings", icon: "settings" },
  ];
}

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
  const [notifOpen, setNotifOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");

  const openActions = mounted
    ? state.actionQueue.filter((a) => !a.completed)
    : [];
  const openInboxCount = mounted
    ? state.conversations.filter((c) => c.status !== "Resolved").length
    : 0;

  const partnerTitleMap: Record<PartnerPersonaType, string> = {
    hotel: "Off The Trail · Hotel",
    trek: "Pir Panjal Trails · Trek",
    transport: "Chamba Valley Cabs · Fleet",
  };

  const currentBreadcrumb = useMemo(() => {
    if (state.workspaceMode === "hq") {
      for (const grp of HQ_NAV_GROUPS) {
        const found = grp.items.find((i) => i.id === state.hqSection);
        if (found) return ["Girivah Network HQ", grp.group, found.label];
      }
      return ["Girivah Network HQ", "Network overview"];
    }
    if (state.workspaceMode === "partner") {
      const found = getPartnerNav(state.partnerPersona).find(
        (i) => i.id === state.partnerSection
      );
      return [partnerTitleMap[state.partnerPersona], found?.label ?? "Today"];
    }
    const found = TRAVELLER_NAV.find((i) => i.id === state.travellerSection);
    return ["Ananya Verma · Traveller", found?.label ?? "Today"];
  }, [state.workspaceMode, state.hqSection, state.partnerPersona, state.partnerSection, state.travellerSection]);

  const accountBadge = useMemo(() => {
    if (state.workspaceMode === "hq") {
      return { initials: "SG", name: "Sunil · HQ", role: "Network Ops" };
    }
    if (state.workspaceMode === "partner") {
      if (state.partnerPersona === "hotel") {
        return { initials: "VT", name: "Vikram · OTT", role: "Hotel Partner" };
      }
      if (state.partnerPersona === "trek") {
        return { initials: "NK", name: "Nitin · PPT", role: "Trek Operator" };
      }
      return { initials: "RS", name: "Rajesh · CVC", role: "Fleet Partner" };
    }
    return { initials: "AV", name: "Ananya Verma", role: "Traveller" };
  }, [state.workspaceMode, state.partnerPersona]);

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q || !mounted) return [];
    const results: {
      id: string;
      label: string;
      meta: string;
      target: HqSectionId;
    }[] = [];
    for (const l of state.leads) {
      if (
        `${l.reference} ${l.customerName} ${l.destination}`.toLowerCase().includes(q)
      ) {
        results.push({
          id: l.id,
          label: `${l.reference} · ${l.customerName}`,
          meta: `Lead · ${l.destination} (${l.status})`,
          target: "demand-desk",
        });
      }
    }
    for (const b of state.bookings) {
      if (
        `${b.reference} ${b.customerName} ${b.supplierName}`.toLowerCase().includes(q)
      ) {
        results.push({
          id: b.id,
          label: `${b.reference} · ${b.customerName}`,
          meta: `Booking · ${b.supplierName}`,
          target: "booking-operations",
        });
      }
    }
    for (const p of state.partners) {
      if (`${p.name} ${p.destination} ${p.category}`.toLowerCase().includes(q)) {
        results.push({
          id: p.id,
          label: p.name,
          meta: `Partner · ${p.category} (${p.destination})`,
          target: "supply-desk",
        });
      }
    }
    return results.slice(0, 6);
  }, [globalQuery, mounted, state.leads, state.bookings, state.partners]);

  function renderSidebarContent(onSelect?: () => void) {
    return (
      <div className="flex h-full flex-col justify-between bg-basalt text-surface">
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Brand Wordmark */}
          <div className="flex h-[58px] sm:h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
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
          <div className="shrink-0 border-b border-white/10 p-3">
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
              className="w-full rounded-[8px] border border-white/15 bg-white/5 px-2.5 py-2 text-[13px] font-medium text-surface focus:border-mineral focus:outline-none cursor-pointer"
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
                  className="w-full rounded-[8px] border border-white/15 bg-white/5 px-2.5 py-1.5 text-[13px] text-limestone focus:border-mineral focus:outline-none cursor-pointer"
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
            className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4"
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
                        item.id === "action-queue" && openActions.length > 0
                          ? openActions.length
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
                          className={`flex w-full items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                            active
                              ? "bg-basalt-active text-mineral"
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
                  {partnerTitleMap[state.partnerPersona]}
                </p>
                {getPartnerNav(state.partnerPersona).map((item) => {
                  const active = state.partnerSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPartnerSection(item.id);
                        onSelect?.();
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-basalt-active text-mineral"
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
                      className={`flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-basalt-active text-mineral"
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
        <div className="shrink-0 border-t border-white/10 p-3 text-[11px] text-white/55">
          <p className="font-medium text-limestone">Developer Demo Mode</p>
          <p className="mt-0.5 leading-snug">
            Workspace switching is a demo preview, not authentication.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas text-basalt text-[14px] leading-[1.45]">
      {/* Desktop Sidebar (232px) */}
      <aside className="hidden lg:block w-[232px] shrink-0 border-r border-basalt">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Navigation Drawer (252px) */}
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
          <div className="relative z-10 h-full w-[252px] shadow-xl">
            {renderSidebarContent(() => setMobileNavOpen(false))}
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (64px desktop / 58px mobile) */}
        <header className="sticky top-0 z-30 flex h-[58px] sm:h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-7">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-line bg-canvas text-basalt lg:hidden cursor-pointer"
            >
              <CcIcon name="menu" className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
                {currentBreadcrumb.map((crumb, idx) => (
                  <React.Fragment key={crumb}>
                    {idx > 0 ? (
                      <span
                        className="hidden sm:inline text-muted"
                        aria-hidden="true"
                      >
                        /
                      </span>
                    ) : null}
                    <span
                      className={
                        idx === currentBreadcrumb.length - 1
                          ? "font-semibold text-basalt truncate"
                          : "text-muted truncate hidden sm:inline"
                      }
                    >
                      {crumb}
                    </span>
                  </React.Fragment>
                ))}
              </nav>
              <p className="truncate text-[11px] text-muted">{DEMO_DATE_LABEL}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search */}
            <div className="relative hidden md:block w-60">
              <CcIcon
                name="search"
                className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2"
              />
              <input
                type="search"
                aria-label="Search leads, bookings, partners"
                placeholder="Search leads, bookings, partners..."
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas pl-8 pr-3 py-1.5 text-xs text-basalt placeholder:text-muted"
              />
              {searchResults.length > 0 ? (
                <div className="absolute right-0 mt-1.5 w-80 rounded-[10px] border border-line bg-surface p-1.5 shadow-lg z-40">
                  {searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        setGlobalQuery("");
                        setHqSection(res.target);
                      }}
                      className="w-full rounded-[6px] px-3 py-2 text-left hover:bg-canvas cursor-pointer"
                    >
                      <p className="text-xs font-medium text-basalt">
                        {res.label}
                      </p>
                      <p className="text-[11px] text-muted">{res.meta}</p>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label={`Notifications (${openActions.length} open)`}
                aria-expanded={notifOpen}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-canvas text-basalt hover:bg-line/50 cursor-pointer"
              >
                <CcIcon name="alert" className="w-4 h-4" />
                {openActions.length > 0 ? (
                  <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-oxidised px-1 font-mono text-[9px] font-semibold text-white">
                    {openActions.length}
                  </span>
                ) : null}
              </button>
              {notifOpen ? (
                <div className="absolute right-0 mt-1.5 w-80 rounded-[10px] border border-line bg-surface p-3 shadow-lg z-40">
                  <div className="flex items-center justify-between border-b border-line pb-2 mb-2">
                    <span className="text-xs font-semibold text-basalt">
                      Pending Operational Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        setHqSection("action-queue");
                      }}
                      className="text-[11px] font-medium text-mineral-dark hover:underline cursor-pointer"
                    >
                      View queue →
                    </button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {openActions.length === 0 ? (
                      <p className="text-xs text-muted py-2">
                        All demo alerts resolved.
                      </p>
                    ) : (
                      openActions.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            setHqSection(a.targetSection);
                          }}
                          className="w-full rounded-[6px] border border-line bg-canvas p-2 text-left hover:border-mineral cursor-pointer"
                        >
                          <p className="text-xs font-medium text-basalt">
                            {a.title}
                          </p>
                          <p className="text-[11px] text-muted">{a.owner}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Reset Demo */}
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              aria-label="Reset demo data"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-line bg-canvas px-2.5 sm:px-3 py-1.5 text-xs font-medium text-basalt hover:bg-line/50 cursor-pointer"
            >
              <CcIcon name="refresh" className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset demo</span>
            </button>

            {/* Account Area */}
            <div className="hidden sm:flex items-center gap-2 border-l border-line pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-basalt text-[11px] font-semibold text-limestone">
                {accountBadge.initials}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-basalt">
                  {accountBadge.name}
                </p>
                <p className="text-[10px] text-muted">{accountBadge.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Container (1590px max, 27px vertical / 28px horizontal padding) */}
        <main className="mx-auto w-full max-w-[1590px] flex-1 px-4 py-[27px] sm:px-7">
          <WorkspaceErrorBoundary>{children}</WorkspaceErrorBoundary>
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
