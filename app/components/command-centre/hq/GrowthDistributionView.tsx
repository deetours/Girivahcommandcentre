"use client";

import React, { useState } from "react";
import { inr } from "@/app/lib/command-centre/format";
import {
  createDemoCampaign,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { ChannelName } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { Card, SectionHeader } from "../ui/KpiCard";
import { Modal } from "../ui/Modal";

export function GrowthDistributionView() {
  const state = useCommandCentre();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [destination, setDestination] = useState("Dalhousie");
  const [product, setProduct] = useState("Stay + Guided Walk");
  const [channel, setChannel] = useState<ChannelName>("Instagram");
  const [budget, setBudget] = useState(10000);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Growth & distribution"
        subtitle="Campaigns, live network referrals, corporate pipeline, and creator attribution (sample data)"
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-basalt px-3.5 py-1.5 text-xs font-medium text-surface cursor-pointer"
          >
            <CcIcon name="plus" className="w-3.5 h-3.5" />
            <span>New campaign</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {state.campaigns.map((c) => (
          <Card
            key={c.id}
            title={c.name}
            subtitle={`${c.destination} · ${c.product} · ${c.channel}`}
            action={<StatusBadge label={c.status} />}
          >
            <div className="grid grid-cols-4 gap-2 rounded-[8px] border border-line bg-canvas p-3 text-xs">
              <div>
                <p className="text-muted">Leads</p>
                <p className="font-mono font-semibold text-basalt">{c.leads}</p>
              </div>
              <div>
                <p className="text-muted">Qualified</p>
                <p className="font-mono font-semibold text-basalt">
                  {c.qualifiedLeads}
                </p>
              </div>
              <div>
                <p className="text-muted">Bookings</p>
                <p className="font-mono font-semibold text-basalt">{c.bookings}</p>
              </div>
              <div>
                <p className="text-muted">Value</p>
                <p className="font-mono font-semibold text-basalt">
                  {inr(c.bookingValue)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">
              Owner: <span className="text-basalt">{c.owner}</span> · Next:{" "}
              <span className="text-basalt">{c.nextAction}</span>
            </p>
          </Card>
        ))}
      </div>

      {/* Live Network Referrals */}
      <Card
        title="Network referrals (cross-partner)"
        subtitle="Opportunities shared across stays, experiences, and transport"
        action={<DemoTag label="LIVE DEMO STATE" />}
      >
        <div className="divide-y divide-line text-xs">
          {state.referrals.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
            >
              <div>
                <p className="font-medium text-basalt">
                  {r.reference} · {r.fromPartnerName} → {r.toPartnerName}
                </p>
                <p className="text-muted">
                  Guest: {r.customerName} · {r.productType} · {r.destination}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={r.status} />
                <span className="font-mono font-semibold">
                  {inr(r.estimatedValue)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card
          title="Corporate offsite pipeline"
          subtitle="Sample institutional enquiries"
          action={<DemoTag />}
        >
          <div className="space-y-2 text-xs">
            <div className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-basalt">
                  Chandigarh FinTech Team (18 pax)
                </p>
                <p className="text-muted">Dalhousie · 22–24 Jan 2027 · Proposal Sent</p>
              </div>
              <span className="font-mono font-semibold">{inr(84000)}</span>
            </div>
          </div>
        </Card>

        <Card
          title="Creator & community referrals"
          subtitle="Attribution codes & eligible bookings"
          action={<DemoTag />}
        >
          <div className="space-y-2 text-xs">
            <div className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-basalt">@himachal.frames</p>
                <p className="text-muted">
                  Code: <span className="font-mono">GIRIVAH-DAL10</span> · 4 leads · 2 bookings
                </p>
              </div>
              <StatusBadge label="Active" />
            </div>
          </div>
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create growth campaign"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            createDemoCampaign({
              name,
              destination,
              product,
              channel,
              budget,
              owner: "Priya (HQ)",
            });
            setName("");
            setModalOpen(false);
          }}
          className="space-y-3 text-xs"
        >
          <div>
            <label htmlFor="cmp-nm" className="block font-medium mb-1">
              Campaign Name *
            </label>
            <input
              id="cmp-nm"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bir Paragliding Spring Promo"
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cmp-ds" className="block font-medium mb-1">
                Destination
              </label>
              <input
                id="cmp-ds"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="cmp-ch" className="block font-medium mb-1">
                Channel
              </label>
              <select
                id="cmp-ch"
                value={channel}
                onChange={(e) => setChannel(e.target.value as ChannelName)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              >
                <option value="Instagram">Instagram</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Google">Google</option>
                <option value="Network Referral">Network Referral</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cmp-pr" className="block font-medium mb-1">
                Product
              </label>
              <input
                id="cmp-pr"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="cmp-bg" className="block font-medium mb-1">
                Budget (INR)
              </label>
              <input
                id="cmp-bg"
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-[8px] border border-line px-3.5 py-2 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[8px] bg-basalt px-4 py-2 text-surface cursor-pointer"
            >
              Launch Demo Campaign
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
