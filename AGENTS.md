# RULES — Bird Heritage Demo

1. Spec = `BUILD_BIBLE.md` + P0/P1/P2 audit amendments. Never deviate; follow the spec.
2. Stack: Next.js `14.2.25` App Router, React `18.3.1`, TypeScript strict, Tailwind `3.4.x`. **NO new runtime dependencies.** Do not upgrade versions.
3. All colors, spacing, and typography via Tailwind theme tokens (§3). No arbitrary hex in JSX. No dynamic class construction — full literal class strings in maps only. Allowlisted exceptions: `min-w-[860px]`, `min-w-[560px]`.
4. Hindi copy comes ONLY from `app/lib/content.ts` / spec §5.9. Never invent Hindi.
5. Anti-slop: no centered-hero-trio, no purple/gradient-text/glass, no emoji icons, no stock imagery, no fake urgency, no synthetic bold on `Tiro Devanagari Hindi` (400-only).
6. Every interactive element: hover/focus-visible/pressed/disabled states, `aria-label`s, `>=40px` targets, Esc/scrim close on overlays, focus management (focus first field on Sheet open; return focus to trigger on close), cleanup on unmount. `Toaster` uses `role="status"` and `aria-live="polite"`.
7. Honesty: `SAMPLE` / `नमूना` labels, persistent demo ribbon, no-guarantee lines (§2.7), `सांकेतिक · NOT TO SCALE` map stamp, and ownership line are mandatory content.
8. Motion per §4 only; `prefers-reduced-motion` fully honored. Transform/opacity only.
9. Store-consuming UI (including `DemoPill` badge) behind mounted-gate; `getServerSnapshot` returns a module-level cached constant; no `Date.now()` in server render. Seed recomputed on Reset/module load; avoid `crypto.randomUUID` (use `Date.now() + Math.random()`).
10. Clipboard: mandatory `execCommand` fallback in `copyText` for insecure LAN HTTP contexts.
11. `wa.me` links: when `SITE.whatsapp === ""`, suppress `wa.me` deep links on seed rows (copy-only); allow live deep links only for owner-entered enquiries or configured real numbers.
12. Hisab math: guard `rate <= cost` and `perMonth === 0` (render `"—"` with Hindi hint, never `NaN`/`Infinity`); chart `maxY` fallback `>= price`. Label headline `"शुरुआती लागत की भरपाई"` and chart `"देखरेख घटाकर"` when maintenance toggled.
13. After each task: run `npm run build`, fix all type errors, report what was verified.
14. Rework rules: Hindi only from `app/lib/content.ts` · solid `bg-wa-500` max 2 visible instances per viewport · no equal-card trios · every plate >=3 depth layers + gradient sky + soft light · no hard flat geometric shapes · `Tiro Devanagari Hindi` 400 only, no synthetic bold.
