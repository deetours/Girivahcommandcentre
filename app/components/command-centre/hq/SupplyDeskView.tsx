"use client";

import React, { useMemo, useState } from "react";
import { inr } from "@/app/lib/command-centre/format";
import {
  pushToast,
  registerDemoPartner,
  togglePartnerChecklistItem,
  updatePartnerStatus,
  updatePartnerSubscription,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type {
  Partner,
  PartnerCategory,
  PartnerStatus,
  SubscriptionPlan,
} from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { DataTable, type ColumnDef } from "../ui/DataTable";
import { Drawer } from "../ui/Drawer";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";
import { Modal } from "../ui/Modal";
import { PartnerRegistrationModal } from "../shared/PartnerRegistrationModal";

const PARTNER_STATUSES: PartnerStatus[] = [
  "Identified",
  "Contacted",
  "Interested",
  "Application received",
  "Under review",
  "Documents pending",
  "Agreement pending",
  "Approved",
  "Active",
  "Paused",
  "Rejected",
];

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  "Network Partner (₹0/mo · 10% comm)",
  "Nestyo Pro (₹2,500/mo)",
  "Trailo Operator (₹1,800/mo)",
  "Rido Fleet (₹1,200/mo)",
];

export function SupplyDeskView() {
  const state = useCommandCentre();
  const [search, setSearch] = useState("");
  const [ecoFilter, setEcoFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [selfServeOpen, setSelfServeOpen] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<PartnerCategory>("Homestay");
  const [ecosystem, setEcosystem] = useState<Partner["ecosystem"]>("Nestyo");
  const [destination, setDestination] = useState("Dalhousie");
  const [serviceArea, setServiceArea] = useState("");
  const [contactOwner, setContactOwner] = useState("");
  const [phone, setPhone] = useState("");
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan>(
    "Network Partner (₹0/mo · 10% comm)"
  );

  const selected = useMemo(
    () => state.partners.find((p) => p.id === selectedId) ?? null,
    [state.partners, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.partners.filter((p) => {
      if (ecoFilter !== "all" && p.ecosystem !== ecoFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.destination} ${p.category} ${p.contactOwner}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.partners, search, ecoFilter]);

  const pipelineFunnel = useMemo(() => {
    const liveApps = state.partners.filter(
      (p) =>
        p.status === "Application received" ||
        p.status === "Under review" ||
        p.status === "Documents pending"
    ).length;
    const liveVerified = state.partners.filter(
      (p) => p.verificationStatus === "Verified"
    ).length;
    const liveActive = state.partners.filter(
      (p) => p.status === "Active"
    ).length;
    return [
      { stage: "Identified", count: 120, note: "Illustrative outreach" },
      { stage: "Contacted", count: 84, note: "Illustrative outreach" },
      { stage: "Interested", count: 46, note: "Illustrative outreach" },
      { stage: "Applications / Review", count: liveApps, note: "Live demo records" },
      { stage: "Verified", count: liveVerified, note: "Live demo records" },
      { stage: "Activated", count: liveActive, note: "Live demo records" },
    ];
  }, [state.partners]);

  const cols: ColumnDef<Partner>[] = [
    {
      key: "name",
      header: "Partner",
      render: (p) => (
        <div>
          <p className="font-medium text-basalt">{p.name}</p>
          <p className="text-[11px] text-muted">
            {p.category} · {p.ecosystem}
          </p>
        </div>
      ),
    },
    {
      key: "dest",
      header: "Destination & Area",
      render: (p) => (
        <div>
          <p className="text-basalt">{p.destination}</p>
          <p className="text-[11px] text-muted">{p.serviceArea}</p>
        </div>
      ),
    },
    {
      key: "plan",
      header: "Commercial Plan",
      render: (p) => (
        <span className="text-[11px] text-basalt">{p.subscriptionPlan}</span>
      ),
    },
    {
      key: "status",
      header: "Pipeline Stage",
      render: (p) => <StatusBadge label={p.status} />,
    },
    {
      key: "verify",
      header: "Verification",
      render: (p) => <StatusBadge label={p.verificationStatus} />,
    },
    {
      key: "rev",
      header: "Sample Revenue",
      align: "right",
      render: (p) => (
        <span className="font-mono font-semibold text-basalt">
          {inr(p.revenue)}
        </span>
      ),
    },
  ];

  function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !contactOwner.trim()) {
      pushToast("Business name and contact owner are required.", "error");
      return;
    }
    registerDemoPartner({
      name,
      category,
      ecosystem,
      destination,
      serviceArea: serviceArea || destination,
      contactOwner,
      phone: phone || "+91 98160 00999",
      subscriptionPlan,
    });
    setName("");
    setServiceArea("");
    setContactOwner("");
    setPhone("");
    setRegisterOpen(false);
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Supply desk & Partner Acquisition"
        subtitle="Partner CRM, acquisition pipeline, document verification, and commercial agreements"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelfServeOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-basalt hover:bg-canvas cursor-pointer"
            >
              <span>Self-serve onboarding</span>
            </button>
            <button
              type="button"
              onClick={() => setRegisterOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-basalt px-3.5 py-1.5 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
            >
              <CcIcon name="plus" className="w-3.5 h-3.5" />
              <span>Register partner</span>
            </button>
          </div>
        }
      />

      {/* Girivah Partner Acquisition Pipeline */}
      <Card
        title="Girivah Partner Acquisition Pipeline"
        subtitle="From initial outreach to verified, active supply"
        action={<DemoTag label="PIPELINE" />}
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {pipelineFunnel.map((item) => (
            <div
              key={item.stage}
              className="rounded-[8px] border border-line bg-canvas p-3"
            >
              <p className="text-[11px] font-medium text-muted">{item.stage}</p>
              <p className="mt-1 font-mono text-xl font-semibold text-basalt">
                {item.count}
              </p>
              <p className="mt-0.5 text-[10px] text-muted">{item.note}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Directory partners" value={String(state.partners.length)} />
        <KpiCard
          label="Verified active"
          value={String(
            state.partners.filter((p) => p.verificationStatus === "Verified").length
          )}
        />
        <KpiCard
          label="Pending verification"
          value={String(
            state.partners.filter((p) => p.verificationStatus !== "Verified").length
          )}
          tone="warn"
        />
        <KpiCard
          label="Network agreement (10%)"
          value={String(
            state.partners.filter((p) => p.hasNetworkAgreement).length
          )}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-line bg-surface p-3">
        <input
          type="search"
          aria-label="Search partners"
          placeholder="Search partner, destination, owner..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-xs"
        />
        <select
          aria-label="Filter by ecosystem"
          value={ecoFilter}
          onChange={(e) => setEcoFilter(e.target.value)}
          className="rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-xs cursor-pointer"
        >
          <option value="all">All ecosystems</option>
          <option value="Nestyo">Nestyo</option>
          <option value="Trailo">Trailo</option>
          <option value="Rido">Rido</option>
        </select>
      </div>

      <DataTable
        rows={filtered}
        columns={cols}
        onRowClick={(p) => setSelectedId(p.id)}
        selectedId={selectedId}
      />

      {/* Partner Onboarding & CRM Drawer */}
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.name ?? "Partner"}
        subtitle={
          selected
            ? `${selected.category} · ${selected.destination} · ${selected.contactOwner}`
            : undefined
        }
      >
        {selected ? (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap gap-2">
              <StatusBadge label={selected.status} />
              <StatusBadge label={selected.verificationStatus} />
              <StatusBadge label={selected.operatingStatus} />
            </div>

            {/* Onboarding Verification Checklist */}
            <div className="rounded-[8px] border border-line bg-canvas p-3 space-y-2">
              <p className="font-semibold text-basalt">
                Verification & Document Checklist
              </p>
              {(selected.onboardingChecklist ?? []).map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-2.5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() =>
                      togglePartnerChecklistItem(selected.id, item.id)
                    }
                    className="h-4 w-4 accent-basalt cursor-pointer"
                  />
                  <span className={item.done ? "line-through text-muted" : "text-basalt"}>
                    {item.label}
                  </span>
                </label>
              ))}
            </div>

            {/* Commercial Plan & Agreement */}
            <div className="space-y-2">
              <label
                htmlFor="pt-plan-select"
                className="block font-semibold text-basalt"
              >
                Subscription & Commercial Plan
              </label>
              <select
                id="pt-plan-select"
                value={selected.subscriptionPlan}
                onChange={(e) =>
                  updatePartnerSubscription(
                    selected.id,
                    e.target.value as SubscriptionPlan,
                    selected.hasNetworkAgreement
                  )
                }
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2 text-xs"
              >
                {SUBSCRIPTION_PLANS.map((pl) => (
                  <option key={pl} value={pl}>
                    {pl}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 text-basalt cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.hasNetworkAgreement}
                  onChange={(e) =>
                    updatePartnerSubscription(
                      selected.id,
                      selected.subscriptionPlan,
                      e.target.checked
                    )
                  }
                  className="h-4 w-4 accent-basalt"
                />
                <span>10% Network Commission Agreement Active</span>
              </label>
            </div>

            <div>
              <p className="font-semibold text-basalt mb-1.5">
                Update Pipeline & Verification Stage
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PARTNER_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updatePartnerStatus(selected.id, st)}
                    className={`rounded-[6px] border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      selected.status === st
                        ? "border-basalt bg-basalt text-surface"
                        : "border-line bg-canvas text-basalt"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[8px] border border-line bg-canvas p-3 space-y-1">
              <p className="font-semibold text-basalt">Audit Activity History</p>
              {selected.activityHistory.map((h, i) => (
                <p key={i} className="font-mono text-[11px] text-muted">
                  {h}
                </p>
              ))}
            </div>
          </div>
        ) : null}
      </Drawer>

      <Modal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="Register new demo partner"
        subtitle="Creates an unverified application ('Application received') in Supply Desk."
      >
        <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
          <div>
            <label htmlFor="pt-name" className="block font-medium text-basalt mb-1">
              Business Name *
            </label>
            <input
              id="pt-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kalatop Pine Cottage"
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pt-cat" className="block font-medium text-basalt mb-1">
                Category
              </label>
              <select
                id="pt-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as PartnerCategory)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              >
                <option value="Homestay">Homestay</option>
                <option value="Hotel">Hotel</option>
                <option value="Trek Organiser">Trek Organiser</option>
                <option value="Adventure Operator">Adventure Operator</option>
                <option value="Fleet Operator">Fleet Operator</option>
                <option value="Taxi Driver">Taxi Driver</option>
                <option value="Guide">Guide</option>
                <option value="Photographer">Photographer</option>
                <option value="Café">Café</option>
              </select>
            </div>
            <div>
              <label htmlFor="pt-eco" className="block font-medium text-basalt mb-1">
                Ecosystem
              </label>
              <select
                id="pt-eco"
                value={ecosystem}
                onChange={(e) =>
                  setEcosystem(e.target.value as Partner["ecosystem"])
                }
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              >
                <option value="Nestyo">Nestyo</option>
                <option value="Trailo">Trailo</option>
                <option value="Rido">Rido</option>
                <option value="Marketplace">Marketplace</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="pt-plan" className="block font-medium text-basalt mb-1">
              Commercial / Subscription Model
            </label>
            <select
              id="pt-plan"
              value={subscriptionPlan}
              onChange={(e) =>
                setSubscriptionPlan(e.target.value as SubscriptionPlan)
              }
              className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
            >
              {SUBSCRIPTION_PLANS.map((pl) => (
                <option key={pl} value={pl}>
                  {pl}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pt-dest" className="block font-medium text-basalt mb-1">
                Destination
              </label>
              <input
                id="pt-dest"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="pt-area" className="block font-medium text-basalt mb-1">
                Service Area
              </label>
              <input
                id="pt-area"
                value={serviceArea}
                onChange={(e) => setServiceArea(e.target.value)}
                placeholder="e.g. Dalhousie · Khajjiar"
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pt-owner" className="block font-medium text-basalt mb-1">
                Contact Owner *
              </label>
              <input
                id="pt-owner"
                required
                value={contactOwner}
                onChange={(e) => setContactOwner(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="pt-phone" className="block font-medium text-basalt mb-1">
                Sample Phone
              </label>
              <input
                id="pt-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98160 00000"
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRegisterOpen(false)}
              className="rounded-[8px] border border-line px-3.5 py-2 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface cursor-pointer"
            >
              Submit Application
            </button>
          </div>
        </form>
      </Modal>
      <PartnerRegistrationModal
        open={selfServeOpen}
        onClose={() => setSelfServeOpen(false)}
      />
    </div>
  );
}
