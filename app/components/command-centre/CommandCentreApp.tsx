"use client";

import React from "react";
import { useCommandCentre } from "@/app/lib/command-centre/repository";
import { NestyoWorkspaceView } from "./ecosystem/NestyoWorkspaceView";
import { RidoWorkspaceView } from "./ecosystem/RidoWorkspaceView";
import { TrailoWorkspaceView } from "./ecosystem/TrailoWorkspaceView";
import { ActionQueueView } from "./hq/ActionQueueView";
import { AiWorkforceView } from "./hq/AiWorkforceView";
import { BookingOperationsView } from "./hq/BookingOperationsView";
import { CommercialFinanceView } from "./hq/CommercialFinanceView";
import { CustomersView } from "./hq/CustomersView";
import { DemandDeskView } from "./hq/DemandDeskView";
import { GrowthDistributionView } from "./hq/GrowthDistributionView";
import { IntelligenceView } from "./hq/IntelligenceView";
import { MarketplaceView } from "./hq/MarketplaceView";
import { NetworkOverviewView } from "./hq/NetworkOverviewView";
import { SettingsAccessView } from "./hq/SettingsAccessView";
import { SupplyDeskView } from "./hq/SupplyDeskView";
import { TrustQualityView } from "./hq/TrustQualityView";
import { UnifiedInboxView } from "./hq/UnifiedInboxView";
import { PartnerWorkspaceView } from "./partner/PartnerWorkspaceView";
import { CommandCentreShell } from "./shell/CommandCentreShell";
import { TravellerWorkspaceView } from "./traveller/TravellerWorkspaceView";

export function CommandCentreApp() {
  const state = useCommandCentre();

  function renderActiveView() {
    if (state.workspaceMode === "partner") {
      return <PartnerWorkspaceView />;
    }
    if (state.workspaceMode === "traveller") {
      return <TravellerWorkspaceView />;
    }

    switch (state.hqSection) {
      case "overview":
        return <NetworkOverviewView />;
      case "action-queue":
        return <ActionQueueView />;
      case "unified-inbox":
        return <UnifiedInboxView />;
      case "demand-desk":
        return <DemandDeskView />;
      case "supply-desk":
        return <SupplyDeskView />;
      case "booking-operations":
        return <BookingOperationsView />;
      case "customers":
        return <CustomersView />;
      case "nestyo":
        return <NestyoWorkspaceView />;
      case "trailo":
        return <TrailoWorkspaceView />;
      case "rido":
        return <RidoWorkspaceView />;
      case "marketplace":
        return <MarketplaceView />;
      case "finance":
        return <CommercialFinanceView />;
      case "growth":
        return <GrowthDistributionView />;
      case "trust":
        return <TrustQualityView />;
      case "intelligence":
        return <IntelligenceView />;
      case "ai-workforce":
        return <AiWorkforceView />;
      case "settings":
        return <SettingsAccessView />;
    }
  }

  return <CommandCentreShell>{renderActiveView()}</CommandCentreShell>;
}
