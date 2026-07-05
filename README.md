# DA50 RG — Mass & Balance

A free, client-side mass & balance calculator for the Diamond DA50 RG, styled as
a single-screen "Performance Pad". Built for flight students and instructors — no
login, no backend, everything runs in your browser.

> The source AFM (Doc. No. 9.01.01-E, Rev. 20) is formally titled **"DA 50 C"** —
> the EASA type designation. "DA 50 RG" is the commercial name for the same
> airplane and is what this app uses. The document number is verified against the
> manual.

## Interface

A fixed 1280×1080 board, scaled to fit the viewport (kiosk-style), with two
columns:

- **Loading** (left) — large slider inputs for each station over a top-down
  aircraft image: Pilot / Pax front R, the 3-across rear bench (rear L / C / R),
  and forward / aft baggage. A full-width **block fuel** slider sits below, and
  an **AFM reference** card opens a modal with the underlying limits and arms.
- **CG Envelope** (right) — the SVG envelope with the **ZFM** (hollow) and
  **TOM** (filled) points plotted live; markers turn red when out of envelope.
  Below it, a **Results** table (ZFM / TOM mass, CG, moment, within/check).
- **Table view** — toggles the right column to the full **Longitudinal CG
  Calculation** sheet: editable BEM (mass + arm), every station row, and the
  ZFM → Ramp → TOM chain with editable taxi/run-up fuel and inline MZFM / MTOM
  limit checks.
- **Units toggle** (kg ⇄ lb, USG ⇄ L) in the panel notch, and a **light/dark**
  theme toggle in the header (persisted, defaults to light).

Every input recomputes the results, the sheet, and the chart live.

## Fuel model

Fuel is entered as **block fuel** (all fuel loaded). Ramp mass = ZFM + block
fuel; take-off mass = ramp − taxi/run-up burn (default 1 USG, editable). Landing
mass has its own dedicated tab and is not computed here.

## Loading stations

- **Individual seat stations are uncapped** — the AFM specifies no per-seat mass
  limit, only a max occupant count (5 total, Section 2.11) and the overall
  mass/CG envelope. Don't add a `maxMass` to these stations without a citation.
- **5 individual seat stations** — 2 front seats + a 3-across rear bench. Seats
  in the same row share that row's longitudinal arm (2.24 m front, 3.13 m rear),
  since only fore-aft position affects the moment; splitting them just lets each
  occupant's weight be entered individually.
- **Baggage grouped fwd / aft** — the AFM's four bins (floor Areas A/B +
  below-floor Compartments C/D, §7.14) collapse to a forward station (Area A +
  Comp. C, arm 3.98 m, ≤ 50 kg) and an aft station (Area B + Comp. D, arm
  4.35 m, ≤ 40 kg). Grouping is exact because the arms match within each pair;
  per-compartment sub-limits still apply operationally.

## Data Sources

- Diamond DA 50 RG AFM (document formally titled "DA 50 C"), Doc. No. 9.01.01-E,
  Rev. 20 (07-Aug-2025) — Section 2.6/2.7 (Operating Limitations), Section 6
  (Mass and Balance).

## Aircraft Data

| Parameter | Value |
|---|---|
| Front seats arm (Pilot + Pax) | 2.24 m |
| Rear seats arm (Left, Center, Right) | 3.13 m |
| Fuel arm (combined main + aux) | 2.63 m |
| Baggage fwd (Area A + Comp. C) arm / limit | 3.98 m / 50 kg |
| Baggage aft (Area B + Comp. D) arm / limit | 4.35 m / 40 kg |
| Usable fuel (main 25.0 + aux 24.0 USG) | 49.0 USG / 185.5 L |
| Fuel density | 0.84 kg/L |
| MTOM | 1999 kg |
| MLM | 1999 kg |
| MZFM | 1900 kg |
| Min flight mass | 1480 kg |
| Max occupants | 5 (1 pilot + 4), Section 2.11 — no per-seat mass limit exists |

The calculation engine is verified against the AFM's own worked example (Section
6.4.3) in `src/lib/calculations.test.ts`, plus the design mockup scenario, the
forward-ZFM-exceedance case, envelope interpolation, and the limit checks.

**Note on the CG envelope:** it's genuinely tight at low mass — only ~4 cm of
fwd/aft margin (2.315–2.355 m) at 1480 kg, widening to ~15 cm by 1750 kg. Since
the fuel arm (2.63 m) and baggage arms (3.98/4.35 m) sit well aft of a typical
BEM's CG, loading 4 occupants near minimum flight mass leaves very little room
for both fuel and baggage before hitting the aft limit. This is a real,
AFM-verified characteristic of the aircraft — not a bug.

## Tech Stack

- React 19 + TypeScript + Vite 7
- The board UI is bespoke CSS in `src/board.css` (variables scoped to
  `.pad-root`, `.dark` for the dark palette). Tailwind v4 + shadcn are still
  configured (`components.json`) for future tabs.
- Pure SVG for the CG envelope chart
- `src/assets/da50-top.png` is a user-supplied DA50 RG render (not from the AFM),
  background-removed via a corner-seeded flood fill — not the manufacturer's
  copyrighted three-view drawing

## Development

```bash
npm install
npm run dev
npm run test    # unit tests (vitest)
npm run lint
npm run build   # tsc -b + vite build
```

## Disclaimer

**For training and reference purposes only.** Always verify all calculations
against the official Aircraft Flight Manual for your specific aircraft. The
pilot-in-command is solely responsible for verifying mass & balance before every
flight.

## License

MIT
