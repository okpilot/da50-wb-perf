# DA50 C Mass & Balance

A free, client-side mass & balance calculator for the Diamond DA50 C. Built for flight students and instructors — no login, no backend, everything runs in your browser.

## Calculator

- **M&B loading sheet** with inline limit checks (MTOM, MLM, MZFM, min flight mass)
- **CG envelope chart** (SVG) with ZFM, TOM, and LM plotted in real time
- **Baggage Area A/B + Compartment C/D** stations with individual limits, plus the AFM's combined A+B ≤ 50 kg check
- **Calculation breakdown** — every step with formulas for verification
- **Fully offline** — no server, no database, no tracking

## Data Sources

- Diamond DA 50 C AFM, Doc. No. 9.01.01-E, Rev. 20 (07-Aug-2025) — Section 2.6/2.7 (Operating Limitations), Section 6 (Mass and Balance)

## Aircraft Data

| Parameter | Value |
|---|---|
| Front seats arm | 2.24 m |
| Rear seats arm | 3.13 m |
| Fuel arm (combined main + aux) | 2.63 m |
| Baggage Area A / Compartment C arm | 3.98 m |
| Baggage Area B / Compartment D arm | 4.35 m |
| Usable fuel (main 25.0 + aux 24.0 USG) | 49.0 USG / 185.5 L |
| Fuel density | 0.84 kg/L |
| MTOM | 1999 kg |
| MLM | 1999 kg |
| MZFM | 1900 kg |
| Min flight mass | 1480 kg |

The calculation engine is verified against the AFM's own worked example (Section 6.4.3) in `src/lib/calculations.test.ts`.

## Tech Stack

- React 19 + TypeScript + Vite 7
- Tailwind CSS v4 + shadcn/ui
- Pure SVG for the CG envelope chart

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
