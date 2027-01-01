"use client";

import React from "react";
import {
  COMMAND_CENTRE_STORAGE_KEY,
  resetCommandCentreDemo,
} from "@/app/lib/command-centre/repository";
import { Card, SectionHeader } from "../ui/KpiCard";

export function SettingsAccessView() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Settings & access"
        subtitle="Developer demo configuration, local storage boundaries, and non-auth workspace notice"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card
          title="Demo Persistence & Isolation"
          subtitle="Client-side localStorage boundary"
        >
          <div className="space-y-3 text-xs text-muted">
            <p>
              Active storage key:{" "}
              <code className="font-mono text-basalt">
                {COMMAND_CENTRE_STORAGE_KEY}
              </code>
            </p>
            <p>
              Legacy Bird Heritage storage key (<code className="font-mono">bh_p0_store_v1</code>) is preserved untouched.
            </p>
            <button
              type="button"
              onClick={() => resetCommandCentreDemo()}
              className="rounded-[8px] bg-oxidised px-4 py-2 text-xs font-medium text-white cursor-pointer"
            >
              Reset Command Centre Demo Data
            </button>
          </div>
        </Card>

        <Card
          title="Authentication & RBAC Status"
          subtitle="Explicitly not implemented in developer demo"
        >
          <div className="space-y-2 text-xs text-muted">
            <p>
              The Workspace Switcher (HQ / Business Partner / Traveller) is a{" "}
              <strong className="text-basalt">UI preview control</strong>, not an authentication or access-control boundary.
            </p>
            <p>
              Before production deployment, replace <code className="font-mono">LocalDemoRepository</code> with authenticated API repositories backed by server-side RBAC.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
