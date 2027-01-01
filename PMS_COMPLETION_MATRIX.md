# GIRIVAH 2.0 — Nestyo PMS & Channel Manager Completion Matrix

| Module / Capability | Current Status | Gap / Notes | Target Phase |
|---|---|---|---|
| **Multi-Property Management** | **Partial (Demo)** | `state.properties` supports multiple properties, but Partner view only edits basic fields. | P6D |
| **Room Types & Physical Rooms** | **Partial (Demo)** | Flexible `RoomType` IDs exist; **physical room numbers** (e.g. `101`, `102`) are not linked to reservations. | P6D |
| **Rate Management** | **Partial (Demo)** | `baseRate` + static 1.15x weekend display; lacks editable weekday/weekend/seasonal/event rate plans & occupancy pricing. | P6D |
| **Unified Interactive Calendar** | **Partial (Demo)** | Read-only 14-day grid in `NestyoWorkspaceView.tsx`; needs click-cell panel for rate edits, blocks, min-stay, holds, and manual reservations. | P6B / P6D |
| **Booking Integrity & Holds** | **Partial (Demo)** | Half-open `[checkIn, checkOut)` conflict check works; **missing** temporary inventory holds with expiry, amendments, and duplicate prevention. | P6D |
| **Front Desk (Arrivals / Check-in / Out)** | **Missing** | No dedicated arrivals/departures/in-house check-in, room allocation, extension, or no-show workflow. | P6D |
| **Housekeeping** | **Implemented (Demo)** | `HousekeepingUnit` board (`Clean`, `Dirty`, `Inspected`, `Maintenance`) in `NestyoWorkspaceView.tsx`. | P6D |
| **Guest Service Requests** | **Implemented (Demo)** | `GuestServiceRequest` queue (`Open`, `In Progress`, `Completed`). | P6D |
| **Guest Folios & Billing** | **Missing** | No `Folio`, room/food/experience/transport line items, deposits, balances, discounts, or invoice preview. | P6D |
| **Channel Manager (8-Tab Demo)** | **Simulated** | Currently 3 sub-tabs; needs full 8-tab simulated experience (`Overview`, `Channels`, `Room Map`, `Rate Map`, `Availability`, `Events`, `Sync History`, `Errors & Reconciliation`). | P6D |
| **OTA Revenue Agent** | **Simulated** | Single draft approval box; needs property knowledge base, channel rules, escalation & handoff log. | P6E.5 |
| **Live OTA Sync & Payments** | **Requires Production Integration** | Airbnb/Booking.com APIs & payment gateway not implemented. | P7 |
