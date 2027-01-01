# GIRIVAH 2.0 — Rido Transport & Fleet OS Completion Matrix

| Capability | Current Status | Gap / Notes | Target Phase |
|---|---|---|---|
| **Driver & Vehicle Registration** | **Partial (Demo)** | Seeded `drivers` and `vehicles`; lacks self-service driver/vehicle registration with license/RC/insurance expiry. | P6B.1 / P6E.2 |
| **Availability Calendar** | **Missing** | Drivers have `Available`/`On Trip`/`Off Duty` status, but no date/time availability calendar. | P6E.2 |
| **Transfer Requests & Trip Quotation** | **Partial (Demo)** | `+ New trip request` + static route templates; lacks dynamic quote calculation by route/vehicle/passengers. | P6E.2 |
| **Dispatch & Driver Assignment** | **Implemented (Demo)** | Drawer assigns verified driver + vehicle and updates `dispatchStatus` (`Awaiting Dispatch` → `Completed`). | P6E.2 |
| **Pickup Coordination & Reassignment** | **Missing** | No driver accept/decline/reassign flow or pickup OTP/incident log. | P6E.2 |
| **Compliance & Inspections** | **Partial (Demo)** | `docsStatus` and `inspectionStatus` badges exist; lacks document expiry alerts & dispatch blocks for expired docs. | P6E.2 |
| **Driver Earnings & Fleet Profitability** | **Partial (Demo)** | Shows gross trip fare; lacks net driver payout vs. 10% Girivah commission breakdown. | P6E.2 |
| **Live GPS / Driver App / Payments** | **Requires Production Integration** | Local `localStorage` dispatch only. | P7 |
