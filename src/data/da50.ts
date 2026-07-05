import type { AircraftData } from '@/lib/types';

// Source: DA 50 C AFM, Doc. No. 9.01.01-E, Rev. 20, 07-Aug-2025
export const da50: AircraftData = {
  name: 'DA 50 C',

  // Note: the AFM (Section 2.6) states no per-seat mass limit — only max
  // occupant count (5 total, Section 2.11: "1 + 4") and the baggage
  // compartment limits below. Seat stations are left uncapped; the real
  // constraints are total mass (MTOM/MZFM) and the CG envelope.
  //
  // Seating layout confirmed via AFM text: 2 front seats (pilot/copilot) +
  // one 3-across rear bench ("passenger row", 5 headset connections total)
  // -- front-left/front-right share the front-seat arm (2.24m), and
  // rear-left/rear-center/rear-right share the rear-seat arm (3.13m); the
  // AFM only tracks longitudinal arm, so lateral seat position doesn't
  // change the moment calculation, only lets each occupant's weight be
  // entered individually instead of as one combined front/rear total.
  stations: [
    { id: 'front-left', label: 'Front Left Seat', arm: 2.24 },
    { id: 'front-right', label: 'Front Right Seat', arm: 2.24 },
    { id: 'rear-left', label: 'Rear Left Seat', arm: 3.13 },
    { id: 'rear-center', label: 'Rear Center Seat', arm: 3.13 },
    { id: 'rear-right', label: 'Rear Right Seat', arm: 3.13 },
    { id: 'baggage-area-a', label: 'Baggage Area A', arm: 3.98, maxMass: 40 },
    { id: 'baggage-compartment-c', label: 'Baggage Compartment C', arm: 3.98, maxMass: 10 },
    { id: 'baggage-area-b', label: 'Baggage Area B', arm: 4.35, maxMass: 35 },
    { id: 'baggage-compartment-d', label: 'Baggage Compartment D', arm: 4.35, maxMass: 5 },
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

  // Forward CG limit: 2.315m from 1480–1750kg, then linear to 2.42m at 1999kg
  fwdCgLimit: [
    { mass: 1480, cg: 2.315 },
    { mass: 1750, cg: 2.315 },
    { mass: 1999, cg: 2.42 },
  ],

  // Aft CG limit: 2.355m at 1480kg, linear to 2.458m at 1645kg, linear to 2.47m at 1999kg
  aftCgLimit: [
    { mass: 1480, cg: 2.355 },
    { mass: 1645, cg: 2.458 },
    { mass: 1999, cg: 2.47 },
  ],

  // Example only — every airplane has its own BEM/CG from its weighing report.
  // Values from the AFM's worked example (Section 6.4.3).
  defaultBem: { mass: 1480, cg: 2.406 },

  combinedLimits: [
    {
      label: 'Baggage Area A + B (items above front barrier height)',
      stationIds: ['baggage-area-a', 'baggage-area-b'],
      maxMass: 50,
    },
  ],
};
