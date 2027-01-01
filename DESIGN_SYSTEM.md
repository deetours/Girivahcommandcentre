# GIRIVAH 2.0 — Design System Specification

## 1. Brand & Semantic Color Palette

| Token | Hex | Role |
|---|---|---|
| **Basalt Ink** (`basalt`) | `#191C24` | Sidebar, primary text, dark controls |
| **Basalt Active** (`basalt-active`) | `#2E414C` | Active sidebar navigation highlight |
| **Limestone** (`limestone`) | `#E9E3D8` | Girivah wordmark & warm highlights |
| **Mineral Blue** (`mineral`) | `#82AFC4` | Active focus ring, selection, info accents |
| **Soft Canvas** (`canvas`) | `#F5F5F2` | Main workspace background |
| **Surface** (`surface`) | `#FFFFFF` | Cards, tables, drawers, modals |
| **Border** (`line`) | `#E4E6E3` | Hairline card & table dividers |
| **Secondary Text** (`muted`) | `#69717D` | Descriptions & metadata |
| **Oxidised Red** (`oxidised`) | `#B94E35` | Urgent alerts, lost/blocked states |
| **Success** (`ok`) | `#35745F` | Confirmed, verified, settled |
| **Warning** (`warn`) | `#A96325` | Pending review, deposits due |

## 2. Typography Rules
- **Primary UI & Headings:** `Inter` (`font-sans`, `tabular-nums` for currency & counts).
- **Monospace (`font-mono`):** Reserved strictly for reference IDs (`BK-2041`, `LD-1042`), room codes, and small uppercase tags (`SAMPLE`, `LOCAL SIMULATION`)—**not** normal currency or timestamps.
- **Scale:** `15–16px` body in Partner & Traveller flows; `14px` (`1.45` line-height) in HQ tables; `28–32px` hero metrics.

## 3. Experience Separation
- **Girivah HQ:** Dense operational precision, `1590px` max width, `232px` sidebar, `64px` top bar, `1.7:1` chart/queue split.
- **Business Partner:** Simplified 6-item primary navigation (`Today`, `Calendar`, `Messages`, `Bookings`, `Listings`, `More`), warm greeting, plain business language.
- **Traveller:** Reassuring trip companion (`Today`, `My trips`, `Explore`, `Tasks & docs`, `Payments`, `Support`, `Saved`, `Profile`).
