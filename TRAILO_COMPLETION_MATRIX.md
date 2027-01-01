# GIRIVAH 2.0 — Trailo Operator OS Completion Matrix

| Capability | Current Status | Gap / Notes | Target Phase |
|---|---|---|---|
| **Experience & Itinerary Builder** | **Partial (Demo)** | Basic `Departure` cards exist; lacks multi-day itinerary builder, inclusions/exclusions, difficulty, and photo/gear specs. | P6E.1 |
| **Departure Calendar & Dynamic Seats** | **Implemented (Demo)** | `+ New departure`, seat count (`seatsBooked / capacity`), and `Book Seat` in `TrailoWorkspaceView.tsx`. | P6E.1 |
| **Enquiries, Quotes & Group Bookings** | **Missing** | `Book Seat` only appends a name string; needs linked `Lead` → `Quote` → `Booking` + `Customer` records for group treks. | P6E.1 |
| **Participant Manifests & Waivers** | **Partial (Demo)** | Guest name list + `Waivers Pending` status; lacks per-participant ID/waiver/medical checklist. | P6E.1 |
| **Guide & Equipment Management** | **Partial (Demo)** | Guide name string on departure; lacks guide schedule/eligibility & equipment inventory. | P6E.1 |
| **Safety & Incident Management** | **Missing** | No safety incident log or emergency contact tracking on departures. | P6E.1 |
| **Payments, Expenses & Profitability** | **Missing** | No per-departure expense vs. revenue profitability view. | P6E.1 |
| **Live Operator Portal & Payments** | **Requires Production Integration** | Local `localStorage` only. | P7 |
