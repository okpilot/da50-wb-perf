import { describe, expect, it } from 'vitest';
import {
  calculateLoadingCondition,
  interpolateLimit,
  isWithinEnvelope,
  runLimitChecks,
  usgToKg,
} from './calculations';
import { da50 } from '@/data/da50';
import type { AircraftConfig, LoadingState } from './types';

const bemExample: AircraftConfig = { bemMass: 1480, bemCg: 3560.9 / 1480 };

function loading(partial: Partial<LoadingState> = {}): LoadingState {
  return {
    entries: [],
    blockFuelUsg: 0,
    taxiFuelUsg: 0,
    ...partial,
  };
}

// Reproduces the AFM's own worked example, Section 6.4.3 CALCULATION OF LOADING
// CONDITION. The AFM lumps occupants as "front seats 160 kg" / "passenger seats
// 75 kg"; split across the individual stations here — arm is identical within
// each row, so the moment is unaffected by distribution. Likewise the four
// baggage bins collapse to fwd (A+C) and aft (B+D) at their shared arms.
describe('calculateLoadingCondition — AFM worked example', () => {
  const afmLoading = loading({
    entries: [
      { stationId: 'front-left', mass: 160 },
      { stationId: 'rear-left', mass: 75 },
      { stationId: 'baggage-fwd', mass: 15 }, // Area A 10 + Comp C 5
      { stationId: 'baggage-aft', mass: 15 }, // Area B 10 + Comp D 5
    ],
    // 90 kg usable fuel loaded, no taxi burn in the AFM example
    blockFuelUsg: 90 / (da50.usgToLitres * da50.fuelDensity),
    taxiFuelUsg: 0,
  });

  const result = calculateLoadingCondition(bemExample, afmLoading, da50);

  it('matches Row 8 — zero-fuel mass & moment', () => {
    expect(result.zfm.mass).toBeCloseTo(1745, 0);
    expect(result.zfm.moment).toBeCloseTo(4279.1, 0);
  });

  it('matches Row 10 — take-off mass & moment (taxi = 0 ⇒ TOM = ramp)', () => {
    expect(result.tom.mass).toBeCloseTo(1835, 0);
    expect(result.tom.moment).toBeCloseTo(4515.8, 0);
    expect(result.ramp.mass).toBeCloseTo(result.tom.mass, 5);
  });
});

// The design mockup's example scenario — must reproduce exactly through the
// engine (this is the "does the live math match the picture" guard).
describe('calculateLoadingCondition — mockup example scenario', () => {
  const result = calculateLoadingCondition(
    { bemMass: 1480, bemCg: 2.406 },
    loading({
      entries: [
        { stationId: 'front-left', mass: 85 },
        { stationId: 'front-right', mass: 82 },
        { stationId: 'rear-left', mass: 40 },
        { stationId: 'rear-right', mass: 38 },
        { stationId: 'baggage-fwd', mass: 10 },
      ],
      blockFuelUsg: 33,
      taxiFuelUsg: 1,
    }),
    da50,
  );

  it('ZFM = 1735 kg @ 2.432 m', () => {
    expect(result.zfm.mass).toBeCloseTo(1735, 0);
    expect(result.zfm.cg).toBeCloseTo(2.432, 3);
  });

  it('Ramp = 1840 kg @ 2.443 m', () => {
    expect(result.ramp.mass).toBeCloseTo(1840, 0);
    expect(result.ramp.cg).toBeCloseTo(2.443, 3);
  });

  it('TOM = 1837 kg @ 2.443 m', () => {
    expect(result.tom.mass).toBeCloseTo(1837, 0);
    expect(result.tom.cg).toBeCloseTo(2.443, 3);
  });
});

describe('fuel model — block vs taxi', () => {
  it('TOM is ramp minus the taxi burn', () => {
    const r = calculateLoadingCondition(
      bemExample,
      loading({ blockFuelUsg: 20, taxiFuelUsg: 2 }),
      da50,
    );
    const taxiKg = usgToKg(2, da50.usgToLitres, da50.fuelDensity);
    expect(r.ramp.mass - r.tom.mass).toBeCloseTo(taxiKg, 5);
  });

  it('zero fuel ⇒ ZFM = ramp = TOM', () => {
    const r = calculateLoadingCondition(bemExample, loading(), da50);
    expect(r.zfm.mass).toBeCloseTo(r.tom.mass, 5);
    expect(r.ramp.mass).toBeCloseTo(r.zfm.mass, 5);
  });
});

describe('interpolateLimit', () => {
  it('clamps below the first point', () => {
    expect(interpolateLimit(1000, da50.fwdCgLimit)).toBe(2.315);
  });
  it('clamps above the last point', () => {
    expect(interpolateLimit(3000, da50.aftCgLimit)).toBe(2.47);
  });
  it('interpolates linearly between points', () => {
    // fwd limit is flat 2.315 up to 1750 kg
    expect(interpolateLimit(1600, da50.fwdCgLimit)).toBeCloseTo(2.315, 4);
    // aft limit midpoint 1480→1645
    expect(interpolateLimit(1562.5, da50.aftCgLimit)).toBeCloseTo(
      (2.355 + 2.458) / 2,
      4,
    );
  });
});

describe('isWithinEnvelope', () => {
  it('accepts a CG inside the envelope', () => {
    expect(
      isWithinEnvelope(1735, 2.432, da50.fwdCgLimit, da50.aftCgLimit),
    ).toBe(true);
  });
  it('rejects a forward (nose-heavy) CG exceedance', () => {
    expect(
      isWithinEnvelope(1735, 2.30, da50.fwdCgLimit, da50.aftCgLimit),
    ).toBe(false);
  });
  it('rejects an aft CG exceedance', () => {
    expect(
      isWithinEnvelope(1735, 2.48, da50.fwdCgLimit, da50.aftCgLimit),
    ).toBe(false);
  });
  it('rejects a mass above the envelope top', () => {
    expect(
      isWithinEnvelope(2100, 2.43, da50.fwdCgLimit, da50.aftCgLimit),
    ).toBe(false);
  });
});

// The pedagogically important case for these aircraft: fuel sits aft of the CG
// envelope, so a forward ZFM exceedance can appear to "resolve" at TOM. The
// engine must still flag ZFM CG as out even when TOM CG is in.
describe('runLimitChecks — forward ZFM exceedance masked by fuel', () => {
  // Heavy, far-forward zero-fuel load: everything in the front seats.
  const r = calculateLoadingCondition(
    { bemMass: 1480, bemCg: 2.30 },
    loading({
      entries: [
        { stationId: 'front-left', mass: 120 },
        { stationId: 'front-right', mass: 120 },
      ],
      blockFuelUsg: 40,
      taxiFuelUsg: 1,
    }),
    da50,
  );
  const checks = runLimitChecks(r, da50, loading({ blockFuelUsg: 40 }));
  const zfmCg = checks.find((c) => c.label === 'ZFM CG')!;

  it('ZFM CG is forward of the envelope', () => {
    expect(r.zfm.cg).toBeLessThan(interpolateLimit(r.zfm.mass, da50.fwdCgLimit));
    expect(zfmCg.passed).toBe(false);
  });
});

describe('runLimitChecks — mass limits', () => {
  it('flags ZFM over MZFM', () => {
    const r = calculateLoadingCondition(
      { bemMass: 1950, bemCg: 2.40 },
      loading(),
      da50,
    );
    const zfm = runLimitChecks(r, da50, loading()).find((c) => c.label === 'ZFM')!;
    expect(zfm.passed).toBe(false);
  });
  it('flags TOM over MTOM', () => {
    const r = calculateLoadingCondition(
      { bemMass: 1900, bemCg: 2.40 },
      loading({ blockFuelUsg: 40 }),
      da50,
    );
    const tom = runLimitChecks(r, da50, loading({ blockFuelUsg: 40 })).find(
      (c) => c.label === 'TOM',
    )!;
    expect(tom.passed).toBe(false);
  });
});
