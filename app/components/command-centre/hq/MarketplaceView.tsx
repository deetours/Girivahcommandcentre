"use client";

import React, { useState } from "react";
import { inr } from "@/app/lib/command-centre/format";
import { pushToast, useCommandCentre } from "@/app/lib/command-centre/repository";
import { StatusBadge } from "../ui/Badge";
import { Card, SectionHeader } from "../ui/KpiCard";
import { QuoteBuilderModal } from "../shared/QuoteBuilderModal";

export function MarketplaceView() {
  const state = useCommandCentre();
  const [catFilter, setCatFilter] = useState("All");
  const [quoteOpen, setQuoteOpen] = useState(false);

  const filtered =
    catFilter === "All"
      ? state.listings
      : state.listings.filter((l) => l.category === catFilter);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Marketplace & packages"
        subtitle="Curated network supply and multi-supplier bundles (component inventory checked before confirmation)"
      />

      <div className="flex flex-wrap gap-1.5">
        {["All", "Package", "Stay", "Trek"].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
              catFilter === c
                ? "border-basalt bg-basalt text-surface"
                : "border-line bg-surface text-muted"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((lst) => (
          <Card
            key={lst.id}
            title={lst.title}
            subtitle={`${lst.category} · ${lst.destination} · ${lst.supplierName}`}
            action={<StatusBadge label={lst.availabilityStatus} />}
          >
            <div className="space-y-3 text-xs">
              <div className="flex items-baseline justify-between">
                <span className="text-muted">{lst.capacityLabel}</span>
                <span className="text-lg font-semibold tabular-nums text-basalt">
                  {inr(lst.price)}
                </span>
              </div>

              {lst.components ? (
                <div className="rounded-[8px] border border-line bg-canvas p-3 space-y-2">
                  <p className="font-mono text-[10px] uppercase text-muted">
                    Multi-Supplier Package Breakdown
                  </p>
                  {lst.components.map((comp) => (
                    <div
                      key={comp.label}
                      className="flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-medium text-basalt">{comp.label}</p>
                        <p className="text-[11px] text-muted">{comp.supplier}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{inr(comp.price)}</span>
                        <StatusBadge label={comp.status} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="space-y-1 text-muted">
                  {lst.inclusions.map((inc) => (
                    <li key={inc}>• {inc}</li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
                <span className="text-[11px] text-muted">
                  Reviewed: {lst.lastReviewed}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      pushToast(
                        `Checked component inventory for "${lst.title}" (demo check).`,
                        "info"
                      )
                    }
                    className="rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-basalt hover:bg-line/50 cursor-pointer"
                  >
                    Check demo availability
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuoteOpen(true)}
                    className="rounded-[8px] bg-basalt px-3 py-1.5 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
                  >
                    Build Package Quote
                  </button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <QuoteBuilderModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
      />
    </div>
  );
}
