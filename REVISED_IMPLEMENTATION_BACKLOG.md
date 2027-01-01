# GIRIVAH 2.0 — Revised Implementation Backlog (P6A → P7)

**Baseline:** `checkpoint/track1-wip` (`94d44c2`)

| Phase | Scope | Key Deliverables / Acceptance Gate |
|---|---|---|
| **P6A (Current)** | Forensic product, UX & workflow audit + clean production build check | 12 audit/matrix docs (`UX_AUDIT.md`, `PRODUCT_EXPERIENCE_MAP.md`, `CRM_COMPLETION_MATRIX.md`, `PMS_COMPLETION_MATRIX.md`, `TRAILO_COMPLETION_MATRIX.md`, `RIDO_COMPLETION_MATRIX.md`, `GIRIVAH_NETWORK_MATRIX.md`, `TRAVELLER_EXPERIENCE_MATRIX.md`, `ONBOARDING_FLOW.md`, `AI_WORKFORCE_MATRIX.md`, `SCREEN_INVENTORY.md`, `REVISED_IMPLEMENTATION_BACKLOG.md`). **Gate:** Audit & backlog approved. |
| **P6B** | Design system evolution + **8 priority screens** | `15–16px` Partner/Traveller typography, simplified 6-item Partner nav (`Today`, `Calendar`, `Messages`, `Bookings`, `Listings`, `More`), and browser-verified screenshots of: `Partner Today`, `Unified Calendar`, `Unified Inbox`, `Customer Profile`, `Traveller Today`, `Girivah HQ Today`, `Partner Registration`, `Quote Builder`. **Gate:** Creative approval. |
| **P6B.1** | Adaptive self-service Partner Registration & Onboarding | 7-step adaptive wizard (Hotel vs Trek vs Fleet vs Guide) writing to shared `partners` + `rooms`/`departures`/`vehicles` store. **Gate:** Onboarding walkthrough. |
| **P6C** | Shared CRM & Revenue Engine | Unified `Customer 360` timeline, `Quote` entity (revisions, discounts, expiry, acceptance), Follow-up engine (due/overdue), Revenue Leakage dashboard, Attribution & Segmentation. **Gate:** Enquiry-to-quote-to-booking workflow. |
| **P6D** | Complete Nestyo PMS | Physical room allocation, Check-in / Check-out / No-show, `GuestFolio` & billing/invoices, temporary inventory holds with expiry, full 8-tab simulated Channel Manager. **Gate:** Full hospitality lifecycle. |
| **P6E.1** | Complete Trailo OS | Multi-day itinerary builder, group quotes, per-participant waivers/permits, guide/equipment readiness, incidents, departure profitability. |
| **P6E.2** | Complete Rido OS | Self-serve driver/vehicle registration, availability calendar, dynamic trip quotation, driver accept/reassign, compliance expiry alerts, net driver settlements. |
| **P6E.3** | Girivah Network OS | Smart supplier matching (availability + SLA + verification), package builder, cross-selling engine, corporate/creator attribution, commercial settlements. |
| **P6E.4** | Traveller Experience | Multi-component trip detail, destination/date search, multi-supplier trip planner, itemized receipts. |
| **P6E.5** | AI Workforce & Integration Simulations | Dedicated agent execution/approval/failure/handoff views for all 9 agents (explicitly simulated). |
| **P6F** | Connected QA, Engineering & Handoff | 6-persona usability walkthroughs, multi-viewport QA (`1920`–`360`), ESLint setup, expanded tests, NTFS/Linux `next build` + `next start` verification, updated `DEVELOPER_HANDOFF.md`. |
| **P7** | Production Engineering (Next Release) | Auth/RBAC, PostgreSQL, server APIs, live WhatsApp/IG/OTA/Payment integrations. |
