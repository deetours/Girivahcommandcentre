"use client";

import React, { useState } from "react";
import { inr } from "@/app/lib/command-centre/format";
import {
  assignTripDriver,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { TripDispatch } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { DataTable, type ColumnDef } from "../ui/DataTable";
import { Drawer } from "../ui/Drawer";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";

export function RidoWorkspaceView() {
  const state = useCommandCentre();
  const [selectedTrip, setSelectedTrip] = useState<TripDispatch | null>(null);
  const [driverId, setDriverId] = useState(state.drivers[0]?.id ?? "");
  const [vehicleId, setVehicleId] = useState(state.vehicles[0]?.id ?? "");

  const cols: ColumnDef<TripDispatch>[] = [
    {
      key: "ref",
      header: "Trip / Guest",
      render: (t) => (
        <div>
          <p className="font-mono font-semibold text-basalt">{t.reference}</p>
          <p className="text-[11px] text-muted">{t.customerName}</p>
        </div>
      ),
    },
    {
      key: "route",
      header: "Route & Time",
      render: (t) => (
        <div>
          <p className="text-basalt">
            {t.pickup} → {t.dropoff}
          </p>
          <p className="text-[11px] text-muted">{t.dateTime}</p>
        </div>
      ),
    },
    {
      key: "driver",
      header: "Driver & Vehicle",
      render: (t) => (
        <div>
          <p className="text-basalt">
            {t.assignedDriverName ?? "Unassigned"}
          </p>
          <p className="text-[11px] text-muted">
            {t.assignedVehicleLabel ?? t.vehicleRequirement}
          </p>
        </div>
      ),
    },
    {
      key: "dispatch",
      header: "Dispatch",
      render: (t) => <StatusBadge label={t.dispatchStatus} />,
    },
    {
      key: "price",
      header: "Fare",
      align: "right",
      render: (t) => (
        <span className="font-mono font-semibold">{inr(t.price)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Rido · Transport & Dispatch"
        subtitle="Trips, driver & vehicle assignments, and document compliance checks (simulated dispatch)"
        actions={<DemoTag label="LOCAL DISPATCH" />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Scheduled trips" value={String(state.trips.length)} />
        <KpiCard
          label="Awaiting dispatch"
          value={String(
            state.trips.filter((t) => t.dispatchStatus === "Awaiting Dispatch").length
          )}
          tone="warn"
        />
        <KpiCard label="Drivers" value={String(state.drivers.length)} />
        <KpiCard label="Vehicles" value={String(state.vehicles.length)} />
      </div>

      <DataTable
        rows={state.trips}
        columns={cols}
        onRowClick={(t) => setSelectedTrip(t)}
        selectedId={selectedTrip?.id}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Drivers & Document Status">
          <div className="divide-y divide-line text-xs">
            {state.drivers.map((d) => (
              <div key={d.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-medium text-basalt">{d.name}</p>
                  <p className="text-[11px] text-muted">{d.serviceArea}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusBadge label={d.status} />
                  <StatusBadge label={d.docsStatus} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Fleet Vehicles & Inspections">
          <div className="divide-y divide-line text-xs">
            {state.vehicles.map((v) => (
              <div key={v.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-medium text-basalt">{v.model}</p>
                  <p className="font-mono text-[11px] text-muted">
                    {v.plate} · {v.seats} seats
                  </p>
                </div>
                <StatusBadge label={v.inspectionStatus} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Drawer
        open={Boolean(selectedTrip)}
        onClose={() => setSelectedTrip(null)}
        title={selectedTrip ? `${selectedTrip.reference} · Dispatch` : "Dispatch"}
        subtitle={selectedTrip?.customerName}
      >
        {selectedTrip ? (
          <div className="space-y-4 text-xs">
            <StatusBadge label={selectedTrip.dispatchStatus} />
            <p className="text-muted">
              {selectedTrip.pickup} → {selectedTrip.dropoff} ({selectedTrip.dateTime})
            </p>
            <div className="space-y-3 border-t border-line pt-3">
              <div>
                <label htmlFor="rd-drv" className="block font-semibold mb-1">
                  Assign Verified Driver
                </label>
                <select
                  id="rd-drv"
                  value={driverId}
                  onChange={(e) => setDriverId(e.target.value)}
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                >
                  {state.drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.docsStatus})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rd-veh" className="block font-semibold mb-1">
                  Assign Vehicle
                </label>
                <select
                  id="rd-veh"
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                >
                  {state.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.model} ({v.inspectionStatus})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  assignTripDriver(selectedTrip.id, driverId, vehicleId);
                  setSelectedTrip(null);
                }}
                className="w-full rounded-[8px] bg-basalt py-2 text-surface font-medium cursor-pointer"
              >
                Confirm Demo Dispatch
              </button>
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
