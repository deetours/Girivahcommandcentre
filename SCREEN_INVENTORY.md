# GIRIVAH 2.0 — Complete Screen & Component Inventory

**Branch:** `checkpoint/track1-wip` (`94d44c2`)

| Route / Screen | Source File | Current Status |
|---|---|---|
| `/` | `app/page.tsx` | **Implemented** — Server redirect to `/studio`. |
| `/studio` (Shell) | `app/components/command-centre/shell/CommandCentreShell.tsx` | **Implemented (Demo)** — 232px Basalt sidebar, 64px top bar, breadcrumbs, global search, notifications, ErrorBoundary. |
| HQ: `Network overview` | `hq/NetworkOverviewView.tsx` | **Partial (Demo)** — 5 KPIs, `1.7:1` chart (static `PERIOD_SERIES`), action queue, ecosystem cards, recent bookings. |
| HQ: `Action queue` | `hq/ActionQueueView.tsx` | **Implemented (Demo)** — Filter & local complete/reopen. |
| HQ: `Unified inbox` | `hq/UnifiedInboxView.tsx` | **Simulated** — 3-pane inbox, local replies only; lacks inline availability check & quote builder. |
| HQ: `Demand desk` | `hq/DemandDeskView.tsx` | **Partial (Demo)** — Pipeline, lost-lead analysis, partner match; lacks Quote Builder & follow-up automation. |
| HQ: `Supply desk` | `hq/SupplyDeskView.tsx` | **Partial (Demo)** — 6-stage acquisition funnel, onboarding checklist, plans; lacks self-serve wizard. |
| HQ: `Booking operations` | `hq/BookingOperationsView.tsx` | **Partial (Demo)** — Separate payment/supplier/fulfilment states + conflict check; lacks folios & holds. |
| HQ: `Customers` | `hq/CustomersView.tsx` | **Partial (Demo)** — Basic table + booking list drawer; lacks 360° timeline, preferences, segmentation. |
| HQ: `Nestyo` | `ecosystem/NestyoWorkspaceView.tsx` | **Partial (Demo)** — 7 tabs (Properties, Rooms, Availability, Front Desk/Housekeeping, simulated Channel Manager, simulated Agent, Revenue). |
| HQ: `Trailo` | `ecosystem/TrailoWorkspaceView.tsx` | **Partial (Demo)** — 4 tabs (Departures/Manifests, Experiences, Readiness, Reports). |
| HQ: `Rido` | `ecosystem/RidoWorkspaceView.tsx` | **Partial (Demo)** — 4 tabs (Trips/Dispatch, Drivers/Vehicles, Routes/Pricing, Settlements). |
| HQ: `Marketplace` | `hq/MarketplaceView.tsx` | **Partial (Demo)** — Listings & Dalhousie package breakdown. |
| HQ: `Commercial & finance` | `hq/CommercialFinanceView.tsx` | **Partial (Demo)** — GBV vs 10% commission vs subscriptions + CSV export; lacks invoices & refunds. |
| HQ: `Growth & distribution` | `hq/GrowthDistributionView.tsx` | **Partial (Demo)** — Campaigns, live referrals, static corporate/creator cards. |
| HQ: `Trust & quality` | `hq/TrustQualityView.tsx` | **Partial (Demo)** — Sample cases + status toggles. |
| HQ: `Intelligence` | `hq/IntelligenceView.tsx` | **Partial (Demo)** — Live KPIs + illustrative insights. |
| HQ: `AI workforce` | `hq/AiWorkforceView.tsx` | **Simulated** — 4 agent cards + status toggle; lacks execution/failure/handoff workflow UI. |
| HQ: `Settings & access` | `hq/SettingsAccessView.tsx` | **Implemented (Demo)** — Storage boundary info & demo reset. |
| Partner (`hotel`, `trek`, `transport`) | `partner/PartnerWorkspaceView.tsx` | **Partial (Demo)** — Capability-filtered sidebar & 10–11 views; needs 6-item simplified nav & warm `Today`. |
| Traveller (`Ananya Verma`) | `traveller/TravellerWorkspaceView.tsx` | **Partial (Demo)** — 8 views, Booking/Listing drawers, persistent support; lacks unified multi-product cart. |
| Legacy Bird Heritage (Unused) | `app/components/guest/*`, `plates/*`, `studio/*`, `studio-tabs/*` | **Retired from active routes** — Preserved on disk. |
