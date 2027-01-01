# GIRIVAH 2.0 — Self-Service Partner Registration & Onboarding Flow (P6B.1)

## Current State
Partner registration currently exists only as a modal inside HQ `SupplyDeskView.tsx` (`Register partner`), which creates an unverified `Application received` record. There is **no self-service multi-step onboarding wizard** tailored to different partner business types.

---

## Target Adaptive Onboarding Flow (P6B.1)

1. **Step 1 — Create Account (Simulated in Demo):** Name, mobile number, email, business name.
2. **Step 2 — Business Type Selection (Branches Step 4 & Navigation):**
   - `Hotel / Homestay` (Nestyo)
   - `Trek / Experience Operator` (Trailo)
   - `Taxi Driver / Fleet Operator` (Rido)
   - `Guide / Photographer / Café` (Marketplace)
3. **Step 3 — Business Profile:** Destination, service area, description, contact details, photo slots (optional).
4. **Step 4 — Adaptive Offerings Setup:**
   - *Hotel/Homestay:* Room types, count, capacity, base nightly rate, meal plan.
   - *Trek/Experience:* Experience title, duration, seat capacity, price, guide requirement.
   - *Taxi/Fleet:* Vehicle category, seating, RC/license readiness, base routes.
   - *Guide/Photographer/Café:* Service summary, session/per-day pricing, availability.
5. **Step 5 — Verification & Payout Details (Demo Placeholder):** Document checklist (ID, GST/permit/RC) and payout preference.
6. **Step 6 — Choose Participation:**
   - **Free Girivah Network Partner** (`₹0/mo · 10% commission on eligible network-generated completed bookings`)
   - **Operating System Subscription** (`Nestyo Pro ₹2,500/mo` · `Trailo Operator ₹1,800/mo` · `Rido Fleet ₹1,200/mo`)
7. **Step 7 — Readiness & Activation:** Lands in `Partner Today` with `Verification: Pending Review` banner; appears immediately in HQ `Supply desk` for review & activation.
