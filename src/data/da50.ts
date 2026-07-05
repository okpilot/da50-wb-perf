import type { AircraftData } from '@/lib/types';

// Source: Diamond DA 50 RG AFM, Doc. No. 9.01.01-E, Rev. 20, 07-Aug-2025.
// Doc. number/revision verified against the manual PDF. Provenance note for
// future maintainers: the AFM document itself is formally titled "DA 50 C"
// (the EASA type designation) — "DA 50 RG" is the commercial name for the same
// airplane and is what this app displays, by the owner's decision.
export const da50: AircraftData = {
  name: 'DA 50 RG',

  // Note: the AFM (Section 2.6) states no per-seat mass limit — only max
  // occupant count (5 total, Section 2.11: "1 + 4") and the baggage
  // compartment limits below. Seat stations are left uncapped; the real
  // constraints are total mass (MTOM/MZFM) and the CG envelope.
  //
  // Seating layout confirmed via AFM text: 2 front seats (pilot/copilot) +
  // one 3-across rear bench ("passenger row", 5 headset connections total) --
  // front-left/front-right share the front-seat arm (2.24 m), and rear
  // seats share the rear-seat arm (3.13 m); the AFM only tracks longitudinal
  // arm, so lateral seat position doesn't change the moment, it only lets each
  // occupant's weight be entered individually.
  //
  // Baggage: the AFM defines four bins (floor Areas A/B + below-floor
  // Compartments C/D, §7.14). Within each fore/aft pair the arm is identical
  // (A + C at 3.98 m; B + D at 4.35 m), so they are grouped here into a single
  // forward station (combined limit 50 kg) and a single aft station (40 kg).
  // Grouping is mathematically exact because the arms match; per-compartment
  // sub-limits still apply operationally and are noted in the AFM reference.
  stations: [
    { id: 'front-left', label: 'Pilot', arm: 2.24 },
    { id: 'front-right', label: 'Pax front R', arm: 2.24 },
    { id: 'rear-left', label: 'Pax rear L', arm: 3.13 },
    { id: 'rear-center', label: 'Pax rear C', arm: 3.13 },
    { id: 'rear-right', label: 'Pax rear R', arm: 3.13 },
    { id: 'baggage-fwd', label: 'Baggage fwd', arm: 3.98, maxMass: 50 },
    { id: 'baggage-aft', label: 'Baggage aft', arm: 4.35, maxMass: 40 },
  ],

  limits: {
    mtom: 1999,
    maxLanding: 1999,
    maxZfm: 1900,
    minFlight: 1480,
  },

  // Main tank (LH) 25.0 USG + Aux tank (RH) 24.0 USG, combined arm per AFM 6.4.1
  usableFuelUsg: 49.0,
  usableFuelLitres: 185.5,
  fuelArm: 2.63,
  fuelDensity: 0.84,
  usgToLitres: 3.785411784,

  // Forward CG limit: 2.315 m from 1480–1750 kg, then linear to 2.42 m at 1999 kg
  fwdCgLimit: [
    { mass: 1480, cg: 2.315 },
    { mass: 1750, cg: 2.315 },
    { mass: 1999, cg: 2.42 },
  ],

  // Aft CG limit: 2.355 m at 1480 kg, linear to 2.458 m at 1645 kg, linear to 2.47 m at 1999 kg
  aftCgLimit: [
    { mass: 1480, cg: 2.355 },
    { mass: 1645, cg: 2.458 },
    { mass: 1999, cg: 2.47 },
  ],

  // Example only — every airplane has its own BEM/CG from its weighing report.
  // Values from the AFM's worked example (Section 6.4.3).
  defaultBem: { mass: 1480, cg: 2.406 },

  // Per-compartment baggage sub-limits are captured by the individual station
  // maxMass values above; no additional cross-station combined check for now.
  combinedLimits: [],
};
