"use client";

import React, { useState } from "react";
import { exportCsv, inr } from "@/app/lib/command-centre/format";
import {
  markTransactionReviewed,
  pushToast,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { FinanceTransaction } from "@/app/lib/command-centre/types";
import { StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { DataTable, type ColumnDef } from "../ui/DataTable";
import { Drawer } from "../ui/Drawer";
import { KpiCard, SectionHeader } from "../ui/KpiCard";

export function CommercialFinanceView() {
  const state = useCommandCentre();
  const [selected, setSelected] = useState<FinanceTransaction | null>(null);

  const gbv = state.bookings
    .filter((b) => b.fulfilmentStatus !== "Cancelled")
    .reduce((s, b) => s + b.value, 0);
  const commission = state.transactions
    .filter((t) => t.type === "Commission" || t.type === "Partner Payout")
    .reduce((s, t) => s + t.girivahAmount, 0);
  const subscriptions = state.transactions
    .filter((t) => t.type === "Subscription")
    .reduce((s, t) => s + t.girivahAmount, 0);
  const payouts = state.transactions.reduce((s, t) => s + t.partnerAmount, 0);

  const cols: ColumnDef<FinanceTransaction>[] = [
    {
      key: "ref",
      header: "Booking / Ref",
      render: (t) => (
        <div>
          <p className="font-mono font-semibold text-basalt">{t.bookingRef}</p>
          <p className="text-[11px] text-muted">{t.paymentRef}</p>
        </div>
      ),
    },
    {
      key: "partner",
      header: "Partner & Customer",
      render: (t) => (
        <div>
          <p className="text-basalt">{t.partnerName}</p>
          <p className="text-[11px] text-muted">{t.customerName}</p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (t) => <span className="text-xs">{t.type}</span>,
    },
    {
      key: "gross",
      header: "Gross",
      align: "right",
      render: (t) => <span className="font-mono">{inr(t.grossAmount)}</span>,
    },
    {
      key: "girivah",
      header: "Girivah",
      align: "right",
      render: (t) => (
        <span className="font-mono font-semibold text-basalt">
          {inr(t.girivahAmount)}
        </span>
      ),
    },
    {
      key: "partnerAmt",
      header: "Partner",
      align: "right",
      render: (t) => <span className="font-mono">{inr(t.partnerAmount)}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (t) => (
        <div className="flex items-center gap-1.5">
          <StatusBadge label={t.status} />
          {t.reviewedLocally ? (
            <span className="font-mono text-[10px] text-ok">Reviewed</span>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Commercial & finance"
        subtitle="Sample ledger separating Gross Booking Value, Girivah commission (10% where agreed), subscriptions, and partner payouts"
        actions={
          <button
            type="button"
            onClick={() => {
              exportCsv(
                "girivah-sample-ledger.csv",
                ["Ref", "Partner", "Type", "Gross", "Girivah", "PartnerAmt", "Status"],
                state.transactions.map((t) => [
                  t.bookingRef,
                  t.partnerName,
                  t.type,
                  t.grossAmount,
                  t.girivahAmount,
                  t.partnerAmount,
                  t.status,
                ])
              );
              pushToast("Sample finance ledger exported.", "success");
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-line bg-surface px-3 py-1.5 text-xs font-medium cursor-pointer"
          >
            <CcIcon name="download" className="w-3.5 h-3.5" />
            <span>Export sample CSV</span>
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Gross booking value" value={inr(gbv)} sub="All sample bookings" />
        <KpiCard
          label="Girivah commission"
          value={inr(commission)}
          sub="10% on eligible network bookings"
          tone="accent"
        />
        <KpiCard label="Subscription revenue" value={inr(subscriptions)} />
        <KpiCard label="Partner payouts" value={inr(payouts)} />
      </div>

      <DataTable
        rows={state.transactions}
        columns={cols}
        onRowClick={(t) => setSelected(t)}
        selectedId={selected?.id}
      />

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.bookingRef} · ${selected.type}` : "Transaction"}
        subtitle={selected?.partnerName}
      >
        {selected ? (
          <div className="space-y-4 text-xs">
            <StatusBadge label={selected.status} />
            <p className="text-muted">
              Due date: <span className="font-mono text-basalt">{selected.dueDate}</span>
            </p>
            <p className="text-[11px] text-muted">
              Demo rule: No real payout or payment confirmation is executed in this demo.
            </p>
            <button
              type="button"
              onClick={() => {
                markTransactionReviewed(selected.id);
                setSelected({
                  ...selected,
                  reviewedLocally: !selected.reviewedLocally,
                });
                pushToast("Local review flag toggled.", "info");
              }}
              className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface cursor-pointer"
            >
              {selected.reviewedLocally
                ? "Clear local review mark"
                : "Mark reviewed locally"}
            </button>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
