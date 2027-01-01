# Girivah Command Centre — Developer Demo

An English-language, interactive Next.js (App Router) developer demo for the **Girivah** connected tourism network, rebuilt from the earlier *Bird Heritage Homestay* single-property demo.

> **Important:** This is a client-side **developer demo** backed by `localStorage` (`girivah_command_centre_demo_v1`). It is **not** production-ready and has no backend, database, authentication, or live third-party integrations.

---

## 1. Running the Project

```bash
npm install
npm run dev
```

Open `http://localhost:3000` (redirects to `/studio`).

### Verification Commands

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # Next.js ESLint check
npm run build       # Production Next.js build
node --test tests/availability.test.mjs
```

---

## 2. Routes & Workspace Modes

- **`/`** (`app/page.tsx`): Redirects to `/studio`.
- **`/studio`** (`app/studio/page.tsx`): Main **Girivah Command Centre** entry point.

### Workspace Switcher (Demo Preview — Not Authentication)
1. **Girivah Network HQ**: Network overview, Action queue, Unified inbox, Demand desk, Supply desk, Booking operations, Customers, Ecosystem (`Nestyo`, `Trailo`, `Rido`, `Marketplace`), Business (`Commercial & finance`, `Growth & distribution`, `Trust & quality`, `Intelligence`, `AI workforce`), and `Settings & access`.
2. **Business Partner**: Scoped daily workspace with 3 switchable partner scenarios:
   - **Hotel**: *Off The Trail* (Dalhousie)
   - **Trek**: *Pir Panjal Trails* (Dalhousie & Manali)
   - **Transport**: *Chamba Valley Cabs* (Pathankot & Dalhousie)
3. **Traveller**: Scoped trip workspace for *Ananya Verma* (`Dalhousie Weekend · 3–5 Jan 2027`).

---

## 3. Demo Data & Persistence

- **Storage key:** `girivah_command_centre_demo_v1` (in `window.localStorage`).
- **Legacy preservation:** The prior Bird Heritage key (`bh_p0_store_v1`) and legacy source files are preserved untouched in Git (`2d3db34`).
- **Connected scenario:** Ananya Verma's Dalhousie Weekend links Lead `LD-1042` → Stay Booking `BK-2041` (*Off The Trail*) → Experience `DEP-301` / `BK-2042` (*Pir Panjal Trails*) → Transfer `TRP-401` / `BK-2043` (*Chamba Valley Cabs*) → Finance Ledger `TXN-501`.
- **Resetting data:** Use **Reset demo** in the top bar or **Settings & access**.

---

## 4. What Is Simulated vs. Not Implemented

- **Simulated locally:** Unified Inbox replies (WhatsApp, Instagram, Airbnb, Booking.com), Nestyo Channel Manager sync status, OTA Messaging Agent draft approvals, Rido driver dispatch, Trailo seat bookings, and partner onboarding applications.
- **Not implemented:** Backend APIs, database persistence, user authentication/RBAC, live WhatsApp/Instagram/Airbnb/Booking.com APIs, live LLM execution, and real payment/payout processing.

---

## 5. Replacing Demo Data with Backend APIs

UI views read and mutate state through `app/lib/command-centre/repository.ts` (`useCommandCentre()`, `CommandCentreRepository`). To connect a real backend:
1. Implement `CommandCentreRepository` (and domain sub-repositories) against REST/GraphQL/Server Actions instead of `window.localStorage`.
2. Keep `app/lib/command-centre/types.ts` and `app/lib/command-centre/availability.ts` as shared domain contracts.
3. Add real authentication & server-side tenant/partner scoping before deploying.

---

## 6. Migration Summary (from Bird Heritage Demo)

- **Changed:** `app/layout.tsx` (English `Inter` + `IBM_Plex_Mono`), `app/globals.css` & `tailwind.config.ts` (Girivah tokens: Basalt `#191C24`, Mineral Blue `#82AFC4`, Canvas `#F5F5F2`, Oxidised `#B94E35`), `app/page.tsx` (redirect to `/studio`), `app/not-found.tsx` (English 404), `app/studio/page.tsx` (`CommandCentreApp`).
- **Reused / Adapted:** Half-open `[checkIn, checkOut)` room conflict algorithm (`app/lib/command-centre/availability.ts`), `localStorage` + `useSyncExternalStore` pattern, `Sheet`/`Drawer`, `Toaster`, and `exportCsv`/`copyText` utilities.
- **Retired from active routes:** Hindi-first `GuestSite`, `EnquirySheet`, old `StudioShell`, and legacy `studio-tabs/*` (preserved in Git history `2d3db34`).
