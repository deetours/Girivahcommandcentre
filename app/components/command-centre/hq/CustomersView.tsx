"use client";

import React, { useState } from "react";
import { inr } from "@/app/lib/command-centre/format";
import { useCommandCentre } from "@/app/lib/command-centre/repository";
import type { Customer } from "@/app/lib/command-centre/types";
import { DemoTag } from "../ui/Badge";
import { DataTable, type ColumnDef } from "../ui/DataTable";
import { Drawer } from "../ui/Drawer";
import { SectionHeader } from "../ui/KpiCard";

export function CustomersView() {
  const state = useCommandCentre();
  const [selected, setSelected] = useState<Customer | null>(null);

  const cols: ColumnDef<Customer>[] = [
    {
      key: "name",
      header: "Customer",
      render: (c) => (
        <div>
          <p className="font-medium text-basalt">{c.name}</p>
          <p className="text-[11px] text-muted">{c.city}</p>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Sample Contact",
      render: (c) => (
        <div>
          <p className="font-mono text-[11px] text-basalt">{c.phone}</p>
          <p className="text-[11px] text-muted">{c.email}</p>
        </div>
      ),
    },
    {
      key: "bookings",
      header: "Bookings",
      render: (c) => <span className="font-mono">{c.totalBookings}</span>,
    },
    {
      key: "spend",
      header: "Sample Spend",
      align: "right",
      render: (c) => (
        <span className="font-mono font-semibold">{inr(c.totalSpend)}</span>
      ),
    },
  ];

  const customerBookings = selected
    ? state.bookings.filter((b) => b.customerId === selected.id)
    : [];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Customers"
        subtitle="Shared traveller profiles linked across Nestyo, Trailo, and Rido (fictional sample data)"
      />
      <DataTable
        rows={state.customers}
        columns={cols}
        onRowClick={(c) => setSelected(c)}
        selectedId={selected?.id}
      />
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? "Customer"}
        subtitle={selected?.city}
      >
        {selected ? (
          <div className="space-y-4 text-xs">
            <DemoTag label="SAMPLE CUSTOMER" />
            <p className="text-muted">{selected.notes}</p>
            <div className="space-y-2">
              <p className="font-semibold text-basalt">Linked Bookings</p>
              {customerBookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-basalt">
                      {b.reference} · {b.productName}
                    </p>
                    <p className="text-[11px] text-muted">
                      {b.category} · {b.supplierName}
                    </p>
                  </div>
                  <span className="font-mono font-semibold">{inr(b.value)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
