"use client";

import React, { useMemo, useState } from "react";
import { inr } from "@/app/lib/command-centre/format";
import {
  pushToast,
  registerDemoPartner,
  updatePartnerStatus,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type {
  Partner,
  PartnerCategory,
  PartnerStatus,
} from "@/app/lib/command-centre/types";
import { StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { DataTable, type ColumnDef } from "../ui/DataTable";
import { Drawer } from "../ui/Drawer";
import { KpiCard, SectionHeader } from "../ui/KpiCard";
import { Modal } from "../ui/Modal";

const PARTNER_STATUSES: PartnerStatus[] = [
  "Application received",
  "Under review",
  "Documents pending",
  "Agreement pending",
  "Approved",
  "Active",
  "Paused",
  "Rejected",
];

export function SupplyDeskView() {
  const state = useCommandCentre();
  const [search, setSearch] = useState("");
  const [ecoFilter, setEcoFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<PartnerCategory>("Homestay");
  const [ecosystem, setEcosystem] = useState<Partner["ecosystem"]>("Nestyo");
  const [destination, setDestination] = useState("Dalhousie");
  const [serviceArea, setServiceArea] = useState("");
  const [contactOwner, setContactOwner] = useState("");
  const [phone, setPhone] = useState("");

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
      key: "status",
      header: "Onboarding Status",
      render: (p) => <StatusBadge label={p.status} />,
    },
    {
      key: "verify",
      header: "Verification",
      render: (p) => <StatusBadge label={p.verificationStatus} />,
    },
    {
      key: "perf",
      header: "Response / Bookings",
      render: (p) => (
        <div>
          <p className="text-basalt">{p.avgResponseTime}</p>
          <p className="text-[11px] text-muted">{p.bookingsCount} bookings</p>
        </div>
      ),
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
        title="Supply desk"
        subtitle="Partner directory, onboarding verification, and ecosystem capacity"
        actions={
          <button
            type="button"
            onClick={() => setRegisterOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-basalt px-3.5 py-1.5 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
          >
            <CcIcon name="plus" className="w-3.5 h-3.5" />
            <span>Register partner</span>
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Total partners" value={String(state.partners.length)} />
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

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.name ?? "Partner"}
        subtitle={selected ? `${selected.category} · ${selected.destination}` : undefined}
      >
        {selected ? (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap gap-2">
              <StatusBadge label={selected.status} />
              <StatusBadge label={selected.verificationStatus} />
            </div>

            <div>
              <p className="font-semibold text-basalt mb-1.5">
                Review & Update Application Status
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
              <p className="font-semibold text-basalt">Outstanding Tasks</p>
              {selected.outstandingTasks.map((t, i) => (
                <p key={i} className="text-muted">
                  • {t}
                </p>
              ))}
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
    </div>
  );
}
