import type {
  AircraftConfig,
  AircraftData,
  CalculationResult,
  EnvelopePoint,
  LimitCheck,
  LoadingState,
  MassCondition,
} from './types';

export function calculateMoment(mass: number, arm: number): number {
  return mass * arm;
}

export function calculateCG(totalMass: number, totalMoment: number): number {
  if (totalMass === 0) return 0;
  return totalMoment / totalMass;
}

export function usgToKg(usg: number, usgToLitres: number, density: number): number {
  return usg * usgToLitres * density;
}

export function calculateLoadingCondition(
  config: AircraftConfig,
  loading: LoadingState,
  data: AircraftData,
): CalculationResult {
  // BEM
  const bemMoment = calculateMoment(config.bemMass, config.bemCg);
  let zfMass = config.bemMass;
  let zfMoment = bemMoment;

  for (const entry of loading.entries) {
    const station = data.stations.find((s) => s.id === entry.stationId);
    if (!station || entry.mass === 0) continue;
    zfMass += entry.mass;
    zfMoment += calculateMoment(entry.mass, station.arm);
  }

  const zfm: MassCondition = {
    mass: zfMass,
    moment: zfMoment,
    cg: calculateCG(zfMass, zfMoment),
  };

  // TOM = ZFM + takeoff fuel
  const takeoffFuelKg = usgToKg(loading.takeoffFuelUsg, data.usgToLitres, data.fuelDensity);
  const tomMass = zfMass + takeoffFuelKg;
  const tomMoment = zfMoment + calculateMoment(takeoffFuelKg, data.fuelArm);
  const tom: MassCondition = {
    mass: tomMass,
    moment: tomMoment,
    cg: calculateCG(tomMass, tomMoment),
  };

  // LM = TOM - trip fuel
  const tripFuelKg = usgToKg(loading.tripFuelUsg, data.usgToLitres, data.fuelDensity);
  const lmMass = tomMass - tripFuelKg;
  const lmMoment = tomMoment - calculateMoment(tripFuelKg, data.fuelArm);
  const lm: MassCondition = {
    mass: lmMass,
    moment: lmMoment,
    cg: calculateCG(lmMass, lmMoment),
  };

  return { zfm, tom, lm };
}

export function interpolateLimit(mass: number, points: EnvelopePoint[]): number {
  if (points.length === 0) return 0;
  if (mass <= points[0].mass) return points[0].cg;
  if (mass >= points[points.length - 1].mass) return points[points.length - 1].cg;

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    if (mass >= p1.mass && mass <= p2.mass) {
      const ratio = (mass - p1.mass) / (p2.mass - p1.mass);
      return p1.cg + ratio * (p2.cg - p1.cg);
    }
  }
  return points[points.length - 1].cg;
}

export function isWithinEnvelope(
  mass: number,
  cg: number,
  fwdLimit: EnvelopePoint[],
  aftLimit: EnvelopePoint[],
  massLimit?: number,
): boolean {
  const minMass = Math.max(fwdLimit[0].mass, aftLimit[0].mass);
  const envelopeMaxMass = Math.min(
    fwdLimit[fwdLimit.length - 1].mass,
    aftLimit[aftLimit.length - 1].mass,
  );
  const maxMass = massLimit != null ? Math.min(envelopeMaxMass, massLimit) : envelopeMaxMass;
  if (mass < minMass || mass > maxMass) return false;

  const fwd = interpolateLimit(mass, fwdLimit);
  const aft = interpolateLimit(mass, aftLimit);
  return cg >= fwd && cg <= aft;
}

export function runLimitChecks(
  result: CalculationResult,
  data: AircraftData,
  loading: LoadingState,
): LimitCheck[] {
  const limits = data.limits;
  const takeoffFuelKg = usgToKg(loading.takeoffFuelUsg, data.usgToLitres, data.fuelDensity);

  const checks: LimitCheck[] = [
    {
      label: 'ZFM',
      passed: result.zfm.mass <= limits.maxZfm,
      value: result.zfm.mass,
      limit: limits.maxZfm,
      unit: 'kg',
    },
    {
      label: 'TOM',
      passed: result.tom.mass <= limits.mtom,
      value: result.tom.mass,
      limit: limits.mtom,
      unit: 'kg',
    },
    {
      label: 'Landing Mass',
      passed: result.lm.mass <= limits.maxLanding,
      value: result.lm.mass,
      limit: limits.maxLanding,
      unit: 'kg',
    },
    {
      label: 'Min Flight Mass',
      passed: result.tom.mass >= limits.minFlight,
      value: result.tom.mass,
      limit: limits.minFlight,
      unit: 'kg',
    },
    {
      label: 'Fuel Capacity',
      passed: takeoffFuelKg <= data.usableFuelUsg * data.usgToLitres * data.fuelDensity,
      value: takeoffFuelKg,
      limit: data.usableFuelUsg * data.usgToLitres * data.fuelDensity,
      unit: 'kg',
    },
    {
      label: 'ZFM CG',
      passed:
        result.zfm.mass > 0 &&
        isWithinEnvelope(result.zfm.mass, result.zfm.cg, data.fwdCgLimit, data.aftCgLimit),
      value: result.zfm.cg,
      limit: 0,
      unit: 'm',
    },
    {
      label: 'TOM CG',
      passed:
        result.tom.mass > 0 &&
        isWithinEnvelope(result.tom.mass, result.tom.cg, data.fwdCgLimit, data.aftCgLimit),
      value: result.tom.cg,
      limit: 0,
      unit: 'm',
    },
    {
      label: 'LM CG',
      passed:
        result.lm.mass > 0 &&
        isWithinEnvelope(result.lm.mass, result.lm.cg, data.fwdCgLimit, data.aftCgLimit),
      value: result.lm.cg,
      limit: 0,
      unit: 'm',
    },
  ];

  return checks;
}

export function buildEnvelopePolygon(
  fwdLimit: EnvelopePoint[],
  aftLimit: EnvelopePoint[],
): { mass: number; cg: number }[] {
  const polygon: { mass: number; cg: number }[] = [];
  for (const p of fwdLimit) {
    polygon.push({ mass: p.mass, cg: p.cg });
  }
  for (let i = aftLimit.length - 1; i >= 0; i--) {
    polygon.push({ mass: aftLimit[i].mass, cg: aftLimit[i].cg });
  }
  polygon.push({ mass: fwdLimit[0].mass, cg: fwdLimit[0].cg });
  return polygon;
}
