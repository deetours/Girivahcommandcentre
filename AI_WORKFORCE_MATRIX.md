# GIRIVAH 2.0 — AI Workforce & Integrations Matrix

> **Honesty Rule:** All AI agents and external channel connections (Airbnb, Booking.com, WhatsApp, Instagram) are **simulated** or **planned** in the developer demo. No external messages are sent and no live LLM calls occur.

| Agent | Responsibility | Current Demo Status | Target P6E.5 Workflow |
|---|---|---|---|
| **Revenue Agent** | Enquiries, qualification, quotes & conversion | **Missing** (no dedicated workflow) | Reads enquiry + checks demo availability → drafts Quote → awaits human approval. |
| **OTA Agent** | Airbnb & Booking.com guest messaging | **Simulated** (single draft box in `NestyoWorkspaceView`) | Links to channel thread + property knowledge → drafts reply → records human approval/handoff. |
| **Follow-up Agent** | Recover unanswered enquiries & pending quotes | **Missing** | Flags overdue leads (>30m / >24h) → suggests follow-up message → human sends/logs. |
| **Guest Service Agent** | In-stay guest questions & service requests | **Missing** | Reads `Property Knowledge Base` → drafts response / creates `GuestServiceRequest`. |
| **Distribution Agent** | Match qualified demand with eligible suppliers | **Partial (Demo)** (`DemandDeskView` destination filter) | Scores suppliers by availability, verification, and SLA → proposes match for human confirmation. |
| **Revenue Analyst** | Identify occupancy & conversion opportunities | **Partial (Demo)** (`IntelligenceView` static insights) | Surfaces evidence-backed leaks (unassigned leads, underbooked departures) with 1-click action links. |
| **Experience Agent** | Recommend relevant activities & packages | **Missing** | Suggests Trailo add-ons for confirmed Nestyo stays. |
| **Transport Agent** | Qualify transfers & prepare Rido quotes | **Missing** | Detects confirmed stays without Rido transfer → proposes Pathankot/Chandigarh pickup quote. |
| **Partner Success Agent** | Identify incomplete listings & expiring docs | **Partial (Demo)** (`TrustQualityView` static cases) | Flags missing onboarding checklist items & expiring driver/vehicle docs. |
