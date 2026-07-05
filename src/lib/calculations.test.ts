import { describe, expect, it } from 'vitest';
import { calculateLoadingCondition } from './calculations';
import { da50 } from '@/data/da50';
import type { LoadingState } from './types';

// Reproduces the AFM's own worked example, Section 6.4.3 CALCULATION OF LOADING CONDITION
describe('calculateLoadingCondition — AFM worked example', () => {
  it('matches the AFM example loading condition (metric)', () => {
    const loading: LoadingState = {
      entries: [
        // AFM's example lumps these as "front seats 160kg" / "passenger seats
        // 75kg" -- split across the individual seat stations here, since arm
        // is identical within each row the sum (and therefore the resulting
        // moment) is unaffected by how it's distributed among seats.
        { stationId: 'front-left', mass: 160 },
        { stationId: 'rear-left', mass: 75 },
        { stationId: 'baggage-area-a', mass: 10 },
        { stationId: 'baggage-area-b', mass: 10 },
        { stationId: 'baggage-compartment-c', mass: 5 },
        { stationId: 'baggage-compartment-d', mass: 5 },
      ],
      takeoffFuelUsg: 90 / (da50.usgToLitres * da50.fuelDensity), // 90 kg usable fuel
      tripFuelUsg: 0,
    };

    const config = { bemMass: 1480, bemCg: 3560.9 / 1480 };

    const result = calculateLoadingCondition(config, loading, da50);

    // Row 8: total mass/moment with empty fuel tanks
    expect(result.zfm.mass).toBeCloseTo(1745, 0);
    expect(result.zfm.moment).toBeCloseTo(4279.1, 0);

    // Row 10: total mass/moment with fuel
    expect(result.tom.mass).toBeCloseTo(1835, 0);
    expect(result.tom.moment).toBeCloseTo(4515.8, 0);
  });
});
