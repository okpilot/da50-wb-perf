# DA50 C Mass & Balance

A free, client-side mass & balance calculator for the Diamond DA50 C. Built for flight students and instructors — no login, no backend, everything runs in your browser.

## Calculator

- **Loading diagram** — a top-down aircraft graphic with the 5 seat positions (Front Left/Right, Rear Left/Center/Right) placed at their real location, plus baggage and fuel controls, all synced live with the loading sheet below
- **M&B loading sheet** with inline limit checks (MTOM, MLM, MZFM, min flight mass)
- **CG envelope chart** (SVG) with ZFM, TOM, and LM plotted in real time — axis range adapts to fit out-of-envelope points, and coincident points (e.g. LM == ZFM on a full fuel burn) merge into one labeled marker instead of overlapping illegibly
- **Light/dark theme toggle** — persisted per browser, defaults to light
- **Individual seat stations are uncapped** — the AFM specifies no per-seat mass limit, only a max occupant count (5 total, Section 2.11) and the overall mass/CG envelope. Don't add a `maxMass` to these stations without a citation.
- **5 individual seat stations, not combined front/rear totals** — 2 front seats + a 3-across rear bench, confirmed against the AFM (Section 2.11 max occupants, plus the intercom wiring description: "connections for the pilot, copilot and passenger row"). All seats in the same row share that row's longitudinal arm (2.24 m front, 3.13 m rear) since only fore-aft position affects the moment calculation — splitting them just lets each occupant's weight be entered individually instead of as one combined total.
- **Baggage Area A/B + Compartment C/D** stations with individual limits, plus the AFM's combined A+B ≤ 50 kg check
- **Calculation breakdown** — every step with formulas for verification
- **Fully offline** — no server, no database, no tracking

## Data Sources

- Diamond DA 50 C AFM, Doc. No. 9.01.01-E, Rev. 20 (07-Aug-2025) — Section 2.6/2.7 (Operating Limitations), Section 6 (Mass and Balance)

## Aircraft Data

| Parameter | Value |
|---|---|
| Front seats arm (Left + Right) | 2.24 m |
| Rear seats arm (Left, Center, Right) | 3.13 m |
| Fuel arm (combined main + aux) | 2.63 m |
| Baggage Area A / Compartment C arm | 3.98 m |
| Baggage Area B / Compartment D arm | 4.35 m |
| Usable fuel (main 25.0 + aux 24.0 USG) | 49.0 USG / 185.5 L |
| Fuel density | 0.84 kg/L |
| MTOM | 1999 kg |
| MLM | 1999 kg |
| MZFM | 1900 kg |
| Min flight mass | 1480 kg |
| Max occupants | 5 (1 pilot + 4), Section 2.11 — no per-seat mass limit exists |

The calculation engine is verified against the AFM's own worked example (Section 6.4.3) in `src/lib/calculations.test.ts`. Every number above has been cross-checked against rendered images of the actual AFM pages (Section 2.6 mass limitations, Section 6.4.1 moment arms, Section 6.4.4 CG envelope diagram), not just OCR'd text.

**Note on the CG envelope:** it's genuinely tight at low mass — only ~4 cm of fwd/aft margin (2.315–2.355 m) at 1480 kg, widening to ~15 cm by 1750 kg. Since the fuel arm (2.63 m) and baggage arms (3.98/4.35 m) sit well aft of a typical BEM's CG, loading 4 occupants near minimum flight mass leaves very little room for both fuel and baggage before hitting the aft limit. This is a real, AFM-verified characteristic of the aircraft — not a bug.

## Tech Stack

- React 19 + TypeScript + Vite 7
- Tailwind CSS v4 + shadcn/ui
- Pure SVG for the CG envelope chart
- `src/assets/da50-top.png` is a user-supplied DA50 C render (not from the AFM), background-removed via a corner-seeded flood fill — not the manufacturer's copyrighted three-view drawing

## Development

```bash
npm install
npm run dev
npm run test
```

## Disclaimer

**For training and reference purposes only.** Always verify all calculations against the official Aircraft Flight Manual for your specific aircraft. The pilot-in-command is solely responsible for verifying mass & balance before every flight.

## License

MIT
