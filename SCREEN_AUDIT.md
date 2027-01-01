# Girivah Command Centre — Phase 0 Forensic Screen & Engineering Audit

**Audit Date:** 2027-01-01  
**Branch:** `checkpoint/track1-wip`  
**Checkpoint Commit SHA:** `48c018e573629976b4375b00fe941b4d0e74936f` (`main` untouched at `759e97c`)  
**Audited URL:** `http://localhost:3000/studio` (Next.js `14.2.25` dev server)  
**Original Reference Source Status:** `dist/styles.css`, `dist/index.html`, `dist/app.js`, `dist/data.js` are **not present** in this workspace, and `https://git.chatgpt-team.site/...` is private. Visual comparison below is against the reference specifications provided in the Phase 0 brief.

---

## 1. Root-Cause Findings (Release Blockers)

| # | Defect | Severity | Verified Root Cause |
|---|---|---|---|
| **RC-1** | Stale `.next/trace` `EPERM` lock & `404 missing required error components` | **Critical** | Four `node.exe` processes (`44696`, `37976`, `10208`, `35396`) running `run-next.cjs dev` for `E:\Sunny React Projects\Nestyo Demo` held `.next/trace` and served a corrupted `.next` cache (`404 Not Found` with `<pre>missing required error components, refreshing...</pre>`) after files were replaced. Stopping only those 4 PIDs and clearing `.next` restored HTTP `200` rendering across all workspaces. |
| **RC-2** | `npm run build` exits `0` without `.next/BUILD_ID` | **Critical** | Clean `npm run build` reported `✓ Compiled successfully` and `✓ Generating static pages (6/6)`, yet `.next/BUILD_ID` was absent, causing `node run-next.cjs start` / `next start` to fail with `Error: Could not find a production build in the '.next' directory` (`production-start-no-build-id`). |
| **RC-3** | Entire UI renders in **serif (Times New Roman)** instead of `Inter` sans-serif | **High** | `tailwind.config.ts` defines `fontFamily.sans` as `["var(--font-inter)", "var(--font-archivo)", "system-ui", "sans-serif"]`. `app/layout.tsx` only loads `Inter` and `IBM_Plex_Mono`—`--font-archivo` is **undefined**. An unguarded `var(--font-archivo)` invalidates the entire CSS `font-family` declaration at computed-value time, causing browsers to fall back to the default serif font. |
| **RC-4** | Workspace switching & blank screen in prior screenshot | **Resolved in clean dev server; needs error boundary** | After clearing `.next` and restarting `next dev`, switching `HQ → Partner (Hotel/Trek/Fleet) → Traveller → HQ` and reloading in `Traveller` mode updated header, sidebar, and main content consistently with zero console errors. A React Error Boundary is still missing to prevent silent blank panels on runtime errors. |

---

## 2. Engineering Baseline Results

| Check | Command | Result | Notes |
|---|---|---|---|
| TypeScript | `npm run typecheck` (`tsc --noEmit`) | **PASS** (exit `0`) | Zero type errors. |
| Unit Tests | `node --test tests/availability.test.mjs` | **PASS** (`2/2`) | Half-open `[checkIn, checkOut)` interval checks pass. |
| Production Build | `npm run build` | **PARTIAL / BROKEN FOR `next start`** | Exited `0` and generated static pages, but `.next/BUILD_ID` was not written (`next start` fails). |
| ESLint | `npm run lint` | **NOT CONFIGURED** | Fails because `eslint` is not installed in `devDependencies`. |

---

## 3. Complete Navigation & Screen Inventory

Status legend: `Not started`, `Placeholder`, `Broken`, `Partial`, `Visually incomplete`, `Working with demo data`, `Tested and accepted`, `Production integration required`.

### A. Girivah Network HQ (`workspaceMode: "hq"`)

| Screen ID | Nav Label | Source File | Exists | Renders | Visual Complete | Interactions Work | Data Connected | Workflow Tested | Status |
|---|---|---|---|---|---|---|---|---|---|
| `overview` | Network overview | `hq/NetworkOverviewView.tsx` | Yes | Yes | No (serif, missing header controls) | Yes | Partial (period chart uses static `PERIOD_SERIES`) | Yes (browser) | **Visually incomplete** |
| `action-queue` | Action queue | `hq/ActionQueueView.tsx` | Yes | Yes | No | Yes | Yes | Yes (browser) | **Working with demo data** |
| `unified-inbox` | Unified inbox | `hq/UnifiedInboxView.tsx` | Yes | Yes | No | Yes (local sim) | Partial | Yes (browser) | **Working with demo data** |
| `demand-desk` | Demand desk | `hq/DemandDeskView.tsx` | Yes | Yes | No | Yes | Yes | Yes (browser) | **Working with demo data** |
| `supply-desk` | Supply desk | `hq/SupplyDeskView.tsx` | Yes | Yes | No | Yes | Yes | Yes (browser) | **Working with demo data** |
| `booking-operations` | Booking operations | `hq/BookingOperationsView.tsx` | Yes | Yes | No | Yes | Yes | Yes (browser) | **Working with demo data** |
| `customers` | Customers | `hq/CustomersView.tsx` | Yes | Yes (unclicked in browser pass) | No | Partial | Yes | No | **Partial** |
| `nestyo` | Nestyo | `ecosystem/NestyoWorkspaceView.tsx` | Yes | Yes | No | Partial (5 of 18+ Nestyo tabs) | Yes | Yes (browser) | **Partial** |
| `trailo` | Trailo | `ecosystem/TrailoWorkspaceView.tsx` | Yes | Yes | No | Partial (departures + manifest) | Yes | Yes (browser) | **Partial** |
| `rido` | Rido | `ecosystem/RidoWorkspaceView.tsx` | Yes | Yes | No | Partial (dispatch + drivers/vehicles) | Yes | Yes (browser) | **Partial** |
| `marketplace` | Marketplace | `hq/MarketplaceView.tsx` | Yes | Yes (not clicked in browser pass) | No | Minimal | Yes | No | **Partial** |
| `finance` | Commercial & finance | `hq/CommercialFinanceView.tsx` | Yes | Yes | No | Yes | Yes | Yes (browser) | **Working with demo data** |
| `growth` | Growth & distribution | `hq/GrowthDistributionView.tsx` | Yes | Yes (not clicked in browser pass) | No | Read-only | Static sample | No | **Placeholder** |
| `trust` | Trust & quality | `hq/TrustQualityView.tsx` | Yes | Yes (not clicked in browser pass) | No | Read-only | Sample list | No | **Placeholder** |
| `intelligence` | Intelligence | `hq/IntelligenceView.tsx` | Yes | Yes (not clicked in browser pass) | No | Link-only | Illustrative | No | **Placeholder** |
| `ai-workforce` | AI workforce | `hq/AiWorkforceView.tsx` | Yes | Yes (not clicked in browser pass) | No | Status toggle | Sample list | No | **Partial** |
| `settings` | Settings & access | `hq/SettingsAccessView.tsx` | Yes | Yes (not clicked in browser pass) | No | Reset only | LocalStorage | No | **Partial** |

### B. Business Partner Personas (`Hotel`, `Trek`, `Transport`)

| Persona | Tested Views | Source File | Renders | Issues Found | Status |
|---|---|---|---|---|---|
| **Hotel (`Off The Trail`)** | `today`, `leads-inbox`, `bookings`, `availability`, `daily-ops`, `revenue-payouts`, `referrals` | `partner/PartnerWorkspaceView.tsx` | Yes (7/7) | Leads badged `Won` and `Lost` still render active `Accept` / `Decline` buttons; navigation is hardcoded rather than capability-driven. | **Partial** |
| **Trek (`Pir Panjal Trails`)** | `today` | `partner/PartnerWorkspaceView.tsx` | Yes | `products-offers` / `availability` exist in code, need full persona workflow test. | **Partial** |
| **Transport (`Chamba Valley Cabs`)** | `today` | `partner/PartnerWorkspaceView.tsx` | Yes | `0` leads assigned in seed; dispatch flow needs connected test from Traveller -> Rido -> Partner. | **Partial** |

### C. Traveller (`Ananya Verma`)

| Screen ID | Nav Label | Source File | Renders | Issues Found | Status |
|---|---|---|---|---|---|
| `today`, `trips`, `explore`, `tasks-docs`, `payments`, `messages-support`, `saved`, `profile` | All 8 items | `traveller/TravellerWorkspaceView.tsx` | Yes (8/8) | `messages-support` uses local component state (resets on reload); `trip detail`, `listing detail`, `plan a trip`, and `referrals` views are not yet built; serif font issue affects all views. | **Partial** |

---

## 4. Design Discrepancy Register (vs. Reference Spec)

1. **Typography (High):** UI renders in default serif due to undefined `var(--font-archivo)` in `tailwind.config.ts` (`--font-inter` invalidated).
2. **Main Content Max Width & Padding (Medium):** Current `CommandCentreShell.tsx` uses `max-w-[1360px]` and `px-4 py-6 sm:px-7`; reference spec is `1590px` max width and `27px` vertical / `28px` horizontal padding.
3. **Active Sidebar Item Color (Medium):** Current uses `bg-mineral/20 text-mineral`; reference spec uses `#2E414C` active sidebar background.
4. **Top Bar Controls (High):** Missing **breadcrumb navigation**, **global search input**, **notifications trigger**, and **user/account area** specified in the reference.
5. **Sidebar Fold on 900px Height (Medium):** In `1440×900`, `Intelligence`, `AI workforce`, and `Settings & access` sit below the `580px` scrollable `<nav>` fold.
6. **Mobile Header Accessibility (Medium):** On `390×844`, the collapsed icon-only `Reset demo` button in `CommandCentreShell.tsx` lacks an `aria-label`.
7. **Mobile Breakpoint (Low):** Reference specifies `780px` breakpoint (`252px` mobile sidebar, `58px` mobile header); current uses Tailwind `lg:` (`1024px`), `260px` drawer, and `64px` header.

---

## 5. Missing Functionality Register

- **Production Start (`next start`):** Fails because `.next/BUILD_ID` is not generated.
- **ESLint:** Not installed/configured for non-interactive `npm run lint`.
- **Nestyo:** Missing dedicated views for `Front desk` (arrivals/departures/in-house), `Housekeeping` (clean/dirty/inspected/maintenance), `Guest requests`, `Rate plans`, `CRM`, `Booking engine`, `Reviews`, and 8-tab `Channel Manager`.
- **Trailo & Rido:** Missing dedicated `Quotes`, `Incidents`, `Settlements`, and `Reports` sub-views.
- **Partner Workspace:** Needs capability-based navigation (hiding irrelevant modules per business type) and hiding `Accept`/`Decline` on `Won`/`Lost` leads.
- **Traveller Workspace:** Needs persistent support messages in `repository.ts`, `Trip detail`, `Listing detail`, `Plan a trip`, and `Referrals`.
- **Connected State Gaps:** `PERIOD_SERIES` in `NetworkOverviewView` is static rather than derived from period-filtered bookings/transactions; `Traveller` support messages are not persisted to `localStorage`.

---

## 6. Browser Evidence (Before Screenshots)

- Desktop HQ Overview (`1440×900`): `C:\Users\kkavi\.gemini\antigravity\brain\2f85996c-0863-40d0-a25a-f832947aafea\browser_sandbox\screenshots\step_12_shot_1.png`
- Desktop Partner Hotel (`1440×900`): `C:\Users\kkavi\.gemini\antigravity\brain\2f85996c-0863-40d0-a25a-f832947aafea\browser_sandbox\screenshots\step_20_shot_1.png`
- Desktop Traveller (`1440×900`): `C:\Users\kkavi\.gemini\antigravity\brain\2f85996c-0863-40d0-a25a-f832947aafea\browser_sandbox\screenshots\step_24_shot_1.png`
- Desktop Traveller Reload (`1440×900`): `C:\Users\kkavi\.gemini\antigravity\brain\2f85996c-0863-40d0-a25a-f832947aafea\browser_sandbox\screenshots\step_24_shot_2.png`
- Mobile Closed & Open Drawer (`390×844`): `step_30_shot_1.png` & `step_34_shot_1.png`

---

## 7. Prioritised Remediation Backlog

- **P0:** Fix `.next/BUILD_ID` / `next start` failure; fix `var(--font-archivo)` serif fallback in `tailwind.config.ts`; add React Error Boundary around workspace content; add `aria-label` to mobile Reset button.
- **P1:** Reconstruct shell & design system (`1590px` max-width, `27/28px` padding, `#2E414C` active nav, breadcrumbs, search, notifications, account area) and verify the 5 priority screens (`Network Overview`, `Unified Inbox`, `Demand Desk`, `Partner Today`, `Traveller Today`).
- **P2:** Complete all HQ operational drawers, filters, pagination, and interactive actions (`Customers`, `Marketplace`, `Growth`, `Trust`, `Intelligence`, `AI Workforce`).
- **P3:** Complete full Nestyo, Trailo, and Rido sub-modules.
- **P4:** Implement capability-based Partner navigation and full Traveller companion views.
- **P5:** End-to-end connected workflow tests, multi-viewport screenshot regression (`1920` down to `360`), ESLint setup, and developer handoff docs.
