# GIRIVAH 2.0 — Shared CRM & Revenue Engine Completion Matrix

| Capability | Current Status | Gap / Notes | Target Phase |
|---|---|---|---|
| **Unified Contacts & Customer 360** | **Partial (Demo)** | `CustomersView.tsx` lists customers & bookings, but lacks duplicate detection, preferences, and chronological timeline across leads/inbox/bookings. | P6B / P6C |
| **Lead Capture & Pipeline** | **Implemented (Demo)** | 8-stage lifecycle (`New` → `Won`/`Lost`) + `Hot`/`Warm`/`Cold` signal in `DemandDeskView.tsx`. | P6C |
| **Lead Qualification** | **Partial (Demo)** | Captures dates/travellers/destination; lacks structured budget, preferences, and qualification checklist. | P6C |
| **Lead Assignment & Matching** | **Partial (Demo)** | Manual owner & destination-based partner match; lacks availability/capacity/SLA-aware matching. | P6C / P6E.3 |
| **Follow-up Engine** | **Missing** | `nextFollowUp` is a static string; no due-today/overdue queue, reminders, or recovery actions. | P6C |
| **Quote Builder & Revisions** | **Missing** | `Convert to Booking →` skips quoting; needs multi-item Quote Builder, versions, discounts, expiry, and acceptance. | P6B / P6C |
| **Booking Conversion Integrity** | **Broken (Shortcut)** | Currently marks lead `Won` immediately without quote acceptance, inventory hold, or payment verification. | P6C |
| **Unified Conversations** | **Simulated** | `UnifiedInboxView.tsx` works locally; lacks inline availability lookup and Quote Builder trigger. | P6B / P6C |
| **Source & Revenue Attribution** | **Partial (Demo)** | Records single `source`; needs separate `firstDiscovery`, `enquirySource`, `referralSource`, `bookingSource`. | P6C |
| **Revenue Leakage & Lost-Lead Analysis** | **Partial (Demo)** | Lost-lead list exists in `DemandDeskView.tsx`; needs clickable Revenue Leakage dashboard (unanswered, overdue, pending quotes). | P6C |
| **Segmentation & Retention** | **Missing** | No repeat-customer segments, inactive contact reactivation, or post-trip review/referral triggers. | P6C |
| **Live CRM Database & Webhooks** | **Requires Production Integration** | Currently `localStorage` (`girivah_command_centre_demo_v1`). | P7 |
