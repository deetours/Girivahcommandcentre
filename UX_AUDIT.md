# GIRIVAH 2.0 — P6A Forensic Product & UX Workflow Audit

**Branch Audited:** `checkpoint/track1-wip` (`94d44c2`)  
**Audit Method:** Code inspection of `app/components/command-centre/*` and `app/lib/command-centre/*` + prior live browser walkthroughs (`1920×1080` down to `360×800`).

---

## 1. Real-World Task Workflow Audits

| User | Task | Steps Today | Friction, Dead Ends & Missing Pieces | Training Required? |
|---|---|---|---|---|
| **Hotel owner** | Register a property & make rooms available for bookings | 6+ steps across HQ `Supply desk` + `Nestyo` | **Dead end for self-serve:** Partner registration only exists inside HQ `Supply desk` (`Register partner` modal), not as a self-service partner onboarding flow. A hotel owner cannot upload photos, set seasonal/weekend rate rules, or configure physical room numbers during onboarding. | **Yes** — must understand HQ vs Partner split. |
| **Receptionist** | Handle a walk-in, collect payment & check in a guest | 5+ steps across `Booking operations` + `Nestyo` | **Disconnected:** Creating a manual booking happens in HQ `Booking operations`, while Housekeeping & Guest Requests live in `Nestyo → Front Desk & Housekeeping`. There is **no physical room allocation**, **no check-in/check-out workflow**, **no Guest Folio**, and **no deposit/balance receipt**. | **Yes** — 2–3 disconnected modules. |
| **Sales employee** | Convert a WhatsApp enquiry into a confirmed reservation | 4 steps (`Unified inbox` → `Demand desk` → `Convert to Booking →`) | **Shortcut skips real sales steps:** `Convert to Booking →` immediately marks the lead `Won` and creates a booking without a **Quote Builder**, **inventory availability check**, **customer acceptance**, or **temporary hold**. In `Unified inbox`, the user cannot check room availability or build a quote inline. | **Moderate** — jumps between Inbox, Demand, Bookings. |
| **Trek operator** | Publish a departure & sell remaining seats | 3 steps (`Trailo` → `+ New departure` → `Open manifest` → `Book Seat`) | **Missing commercial & ops depth:** No multi-day itinerary builder, no quote/proposal generator for group treks, no equipment/permit tracking, no departure profitability/expense view, and `Book Seat` adds a name string without creating a linked `Booking` or `Customer` record. | **Moderate** — manifest-only. |
| **Taxi driver** | Accept a transfer request & track earnings | 3 steps (`Partner → Fleet` → `Trip requests` / `Dispatch board`) | **Limited driver autonomy:** Driver cannot self-register with license/RC documents, cannot set availability windows, cannot log trip completion/odometer or incident, and `Trips & settlements` shows raw trip price without driver vs. Girivah commission split. | **Low–Moderate** — simplified in Phase 4, lacks driver lifecycle. |
| **Girivah employee** | Find & assign a suitable supplier to an enquiry | 3 steps (`Demand desk` → Drawer → `Match` partner) | **No availability or capacity check:** Matching only filters partners by `destination` string; it does not check room/seat/vehicle availability, response SLA, or verification status before suggesting, nor does it notify/track partner acceptance deadline. | **Low** — works in demo, lacks smart matching rules. |
| **Traveller** | Book a stay, experience & transport in one journey | 4+ steps (`Explore & plan` → `Request Trip Quote`) | **Fragmented:** `Explore & plan` creates a single `Lead` (`Request Trip Quote (Demo)`) rather than a multi-supplier itinerary/package checkout; traveller cannot add an experience or transfer directly to an existing trip (`BK-2041`) from `Traveller` workspace. | **Low** — easy to browse, lacks unified trip builder. |

---

## 2. Design & UX Anti-Pattern Audit ("AI Slop" Check)

| Symptom | Where Observed Today | Required Correction in P6B |
|---|---|---|
| **Every page looks like the same table/cards** | `DemandDeskView`, `SupplyDeskView`, `BookingOperationsView`, `CustomersView` all use identical KPI row + filter bar + `DataTable` + `Drawer`. | Design around the task: conversation-first `Unified Inbox`, interactive grid `Unified Calendar`, 360° timeline `Customer Profile`, warm `Partner Today`. |
| **Too many KPI cards** | Almost every view starts with a 4–5 card `KpiCard` strip (`Trailo`, `Rido`, `Nestyo`, `Partner`, `Traveller`) even when only 1–2 actions matter. | Show KPIs only where they drive a decision; use inline contextual summaries on Partner & Traveller `Today`. |
| **Excessive monospace fonts** | Currency (`₹9,600`), dates, counts, and status labels use `font-mono` throughout `Partner` and `Traveller` views. | Reserve `font-mono` strictly for reference IDs (`BK-2041`, `LD-1042`) and codes; use `Inter` with `tabular-nums` for currency & dates. |
| **Technical terminology exposed to owners** | Partner sidebar still exposes `AI & channels`, `Network referrals`, `Confirmed trips`; HQ uses `Demand Desk`, `Supply Desk`. | Keep operational desk names in HQ; use plain business language (`Enquiries`, `Bookings`, `Calendar`, `Messages`, `Earnings`) for Partners. |
| **Convert-to-Booking shortcut** | `DemandDeskView` marks a lead `Won` and creates a booking with zero quote, availability check, or payment verification. | Replace with `Check Availability` → `Create Quote` → `Send` → `Customer Accepts` → `Hold / Confirm` → `Verify Payment`. |
