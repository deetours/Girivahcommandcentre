# Girivah Command Centre — Developer Handoff Guide

**Branch:** `checkpoint/track1-wip`  
**Demo Entry Point:** `/studio` (`/` redirects to `/studio`)  
**Storage Key:** `girivah_command_centre_demo_v1` (legacy `bh_p0_store_v1` is untouched)

---

## 1. Architecture Overview

| Layer | Location | Responsibility |
|---|---|---|
| **Domain Types** | `app/lib/command-centre/types.ts` | Strongly typed entities (`Lead`, `Partner`, `Booking`, `Property`, `RoomType`, `Departure`, `TripDispatch`, `FinanceTransaction`, `TrustCase`, `Campaign`, `AiAgent`, etc.) with flexible `string` IDs. |
| **Connected Fixtures** | `app/lib/command-centre/fixtures.ts` | Single connected Himachal Pradesh dataset anchored on *Ananya Verma*'s Dalhousie Weekend journey (`LD-1042` → `BK-2041` / `BK-2042` / `BK-2043` → `TXN-501`). |
| **Availability Engine** | `app/lib/command-centre/availability.ts` | Pure half-open `[checkIn, checkOut)` overlap & room-status calculation (`checkRoomConflict`, `intervalsOverlap`, `getRoomDateStatus`). |
| **Repository & Store** | `app/lib/command-centre/repository.ts` | `CommandCentreRepository` boundary + `LocalDemoRepository` (`useSyncExternalStore` + `localStorage` with backward-compatible hydration). |
| **Shell & Error Boundary** | `app/components/command-centre/shell/` | `232px` Basalt `#191C24` sidebar (`#2E414C` active), `64px` top bar (breadcrumbs, global search, notifications, reset, account badge), capability-based Partner nav, `WorkspaceErrorBoundary`. |
| **HQ Desks** | `app/components/command-centre/hq/` | `NetworkOverviewView`, `ActionQueueView`, `UnifiedInboxView`, `DemandDeskView`, `SupplyDeskView`, `BookingOperationsView`, `CustomersView`, `MarketplaceView`, `CommercialFinanceView`, `GrowthDistributionView`, `TrustQualityView`, `IntelligenceView`, `AiWorkforceView`, `SettingsAccessView`. |
| **Ecosystem Workspaces** | `app/components/command-centre/ecosystem/` | `NestyoWorkspaceView` (7 tabs), `TrailoWorkspaceView` (4 tabs), `RidoWorkspaceView` (4 tabs). |
| **Role Workspaces** | `partner/` & `traveller/` | `PartnerWorkspaceView` (Hotel / Trek / Fleet capability views) and `TravellerWorkspaceView` (8 trip companion views + drawers). |

---

## 2. Connected Data Relationships

```text
Customer (cust-ananya: Ananya Verma)
  ├── Lead (LD-1042) ──▶ Partner (pt-offthetrail: Off The Trail)
  ├── Booking (BK-2041, Nestyo) ──▶ Room (rm-ott-pine) ──▶ Finance (TXN-501, 10% comm)
  ├── Booking (BK-2042, Trailo) ──▶ Departure (DEP-301, Pir Panjal Trails)
  ├── Booking (BK-2043, Rido)   ──▶ TripDispatch (TRP-401, Chamba Valley Cabs)
  └── TravellerTasks + TravellerMessages + SavedListings
```

- Creating a trip request in **Traveller → Explore & plan** adds a live `Lead` to **HQ → Demand desk**.
- Converting a lead in **HQ → Demand desk** (`Convert to Booking →`) creates a `Booking` in **HQ → Booking operations** and marks the lead `Won`.
- Booking a seat in **Trailo** updates `seatsBooked` and the departure guest manifest.
- Assigning a driver in **Rido** updates `assignedDriverName` and `dispatchStatus`.

---

## 3. What Is Simulated vs. Production Requirements

| Capability | Demo Status | Required for Production |
|---|---|---|
| **Auth & RBAC** | Demo Workspace Switcher (not security) | NextAuth / Clerk / custom JWT + server-enforced org/partner/traveller RBAC |
| **Database** | Browser `localStorage` | PostgreSQL (Prisma/Drizzle) with transactional inventory locking |
| **WhatsApp / Instagram** | Local simulated threads | Meta WhatsApp Cloud API & Instagram Messaging API webhooks |
| **Airbnb / Booking.com** | Simulated Channel Manager & OTA Agent | Approved connectivity partner / channel manager integration & certification |
| **Payments & Payouts** | Sample ledger & local review flags | Razorpay / Stripe payment links, webhook verification, and settlement engine |
| **AI Workforce** | Static status + simulated draft edit | LLM orchestration with verified knowledge base & human-approval audit trail |

---

## 4. Known Engineering Notes

1. **Production Build (`next start`):** `npm run build` compiles and generates static pages (`exit 0`), but on this Windows exFAT drive `.next/BUILD_ID` was not emitted, causing `next start` to report `production-start-no-build-id`. Run `npm run dev` (`node run-next.cjs dev`) for local testing, or verify `npm run build` on an NTFS / Linux CI filesystem before deploying.
2. **ESLint:** `.eslintrc.json` is configured, but `eslint` is not installed in `devDependencies` (run `npm install --save-dev eslint` when ready to enable `npm run lint`).
3. **Legacy Bird Heritage Files:** Unmounted legacy files (`app/components/guest/*`, `app/components/plates/*`, `app/components/studio-tabs/*`) remain on disk for reference and are unused by `/` and `/studio`.

---

## Girivah 2.0 Additions (P6B – P6F)

- **Design System (`DESIGN_SYSTEM.md`)**: Evolved Basalt (`#191C24`), Mineral Blue (`#82AFC4`), Limestone (`#E9E3D8`), Canvas (`#F5F5F2`), Inter `tabular-nums` for currency/KPIs (monospace reserved for IDs/codes), and simplified 6-item Partner navigation (`Today`, `Calendar`, `Messages`, `Bookings`, `Listings`, `More`).
- **Shared Modules (`app/components/command-centre/shared/`)**:
  - `UnifiedCalendarView.tsx`: Interactive 14-day `Rooms × Date` matrix (`·` / `R` / `B`) with contextual `Selected inventory` panel (rate updates, date blocking, manual 1-night walk-in reservations).
  - `QuoteBuilderModal.tsx`: Multi-item proposal builder (Stay + Trailo + Rido) with live `checkRoomConflict` availability checks, meal plan, discount, expiry, and cancellation terms.
  - `PartnerRegistrationModal.tsx`: Adaptive 4-step self-service partner onboarding wizard wired from `SupplyDeskView`.
- **CRM & Revenue Leakage (`DemandDeskView.tsx`, `CustomersView.tsx`, `UnifiedInboxView.tsx`)**:
  - Clickable **Where you're losing business** panel filtering unanswered enquiries, follow-ups due, quotes awaiting response, and lost opportunities.
  - **Customer Profile 360°** with chronological ecosystem timeline (`Girivah` → `WhatsApp` → `Nestyo` → `Trailo` → `Rido`), quotes list, and direct `Create Quote` trigger.
- **Nestyo PMS Depth (`NestyoWorkspaceView.tsx`)**:
  - **Front Desk & Guest Folios** with one-click `Check In`, `Check Out`, extra charges (`+ ₹850 Heater`, `+ ₹1,200 Meals`), and `Mark Paid` folio balance verification.
- **Cross-Sell Engine (`MarketplaceView.tsx`)**:
  - Multi-supplier bundle breakdown and `Build Package Quote` trigger opening `QuoteBuilderModal`.

### Verification Commands

```bash
npm run typecheck
node --test tests/availability.test.mjs
npm run build
```

*(Note on Windows: stop any running `next dev` process holding `.next/trace` before running `npm run build`.)*
