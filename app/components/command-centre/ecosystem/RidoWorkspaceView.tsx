"use client";

import React, { useState } from "react";
import { inr } from "@/app/lib/command-centre/format";
import {
  assignTripDriver,
  createDemoTrip,
  updateTripStatus,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { TripDispatch } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { DataTable, type ColumnDef } from "../ui/DataTable";
import { Drawer } from "../ui/Drawer";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";
import { Modal } from "../ui/Modal";

type RidoTab = "dispatch" | "fleet" | "routes" | "settlements";

const ROUTE_TEMPLATES = [
  { route: "Pathankot ↔ Dalhousie", vehicle: "SUV (Innova / Ertiga)", rate: "₹2,800 one-way · ₹5,200 return" },
  { route: "Aut Tunnel ↔ Sainj / Shangarh", vehicle: "Hill SUV", rate: "₹1,800 one-way" },
  { route: "Chandigarh ↔ Manali", vehicle: "SUV / Tempo Traveller", rate: "₹7,500 – ₹14,000" },
];

export function RidoWorkspaceView() {
  const state = useCommandCentre();
  const [tab, setTab] = useState<RidoTab>("dispatch");
  const [selectedTrip, setSelectedTrip] = useState<TripDispatch | null>(null);
  const [driverId, setDriverId] = useState(state.drivers[0]?.id ?? "");
  const [vehicleId, setVehicleId] = useState(state.vehicles[0]?.id ?? "");
  const [createOpen, setCreateOpen] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [pickup, setPickup] = useState("Pathankot Cantt");
  const [dropoff, setDropoff] = useState("Dalhousie");
  const [dateTime, setDateTime] = useState("2027-01-12 · 09:00 AM");
  const [passengers, setPassengers] = useState(2);
  const [price, setPrice] = useState(2800);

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
          <p className="text-basalt">{t.assignedDriverName ?? "Unassigned"}</p>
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
        title="Rido · Transport & Dispatch Operating System"
        subtitle="Trip requests, driver & vehicle assignment, route templates, inspections, and settlements"
        actions={
          <div className="flex items-center gap-2">
            <DemoTag label="LOCAL DISPATCH" />
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-basalt px-3 py-1.5 text-xs font-medium text-surface cursor-pointer"
            >
              <CcIcon name="plus" className="w-3.5 h-3.5" />
              <span>New trip request</span>
            </button>
          </div>
        }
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

      <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
        {(
          [
            { id: "dispatch", label: "Trips & Dispatch" },
            { id: "fleet", label: "Drivers, Vehicles & Compliance" },
            { id: "routes", label: "Service Areas & Pricing" },
            { id: "settlements", label: "Settlements" },
          ] as { id: RidoTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-[8px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              tab === t.id
                ? "bg-basalt text-surface"
                : "bg-surface border border-line text-muted hover:text-basalt"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "dispatch" && (
        <DataTable
          rows={state.trips}
          columns={cols}
          onRowClick={(t) => setSelectedTrip(t)}
          selectedId={selectedTrip?.id}
        />
      )}

      {tab === "fleet" && (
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
      )}

      {tab === "routes" && (
        <Card title="Reference Route & Transfer Pricing Templates (Sample)">
          <div className="divide-y divide-line text-xs">
            {ROUTE_TEMPLATES.map((rt) => (
              <div
                key={rt.route}
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-medium text-basalt">{rt.route}</p>
                  <p className="text-muted">{rt.vehicle}</p>
                </div>
                <span className="font-mono font-semibold text-basalt">
                  {rt.rate}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === "settlements" && (
        <Card title="Rido Trip Settlements (Sample)">
          <div className="divide-y divide-line text-xs">
            {state.trips.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-mono font-semibold text-basalt">
                    {t.reference} · {t.customerName}
                  </p>
                  <p className="text-muted">
                    Driver: {t.assignedDriverName ?? "Unassigned"} · {t.dispatchStatus}
                  </p>
                </div>
                <span className="font-mono font-semibold">{inr(t.price)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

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
            <div>
              <label htmlFor="trp-st" className="block font-semibold mb-1">
                Trip Lifecycle Status
              </label>
              <select
                id="trp-st"
                value={selectedTrip.dispatchStatus}
                onChange={(e) =>
                  updateTripStatus(
                    selectedTrip.id,
                    e.target.value as TripDispatch["dispatchStatus"]
                  )
                }
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              >
                <option value="Awaiting Dispatch">Awaiting Dispatch</option>
                <option value="Driver Assigned">Driver Assigned</option>
                <option value="En Route">En Route</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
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

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create new trip request"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!customerName.trim()) return;
            createDemoTrip({
              customerName,
              pickup,
              dropoff,
              dateTime,
              passengers,
              vehicleRequirement: "SUV (Hill-ready)",
              price,
            });
            setCustomerName("");
            setCreateOpen(false);
          }}
          className="space-y-3 text-xs"
        >
          <div>
            <label htmlFor="trp-cs" className="block font-medium mb-1">
              Customer Name *
            </label>
            <input
              id="trp-cs"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="trp-pk" className="block font-medium mb-1">
                Pickup
              </label>
              <input
                id="trp-pk"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="trp-dr" className="block font-medium mb-1">
                Drop-off
              </label>
              <input
                id="trp-dr"
                value={dropoff}
                onChange={(e) => setDropoff(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="trp-dt" className="block font-medium mb-1">
                Date & Time
              </label>
              <input
                id="trp-dt"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="trp-px" className="block font-medium mb-1">
                Passengers
              </label>
              <input
                id="trp-px"
                type="number"
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="trp-pr" className="block font-medium mb-1">
                Fare (INR)
              </label>
              <input
                id="trp-pr"
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-[8px] border border-line px-3.5 py-2 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[8px] bg-basalt px-4 py-2 text-surface cursor-pointer"
            >
              Create Trip
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
