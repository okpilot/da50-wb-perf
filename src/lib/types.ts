export interface Station {
  id: string;
  label: string;
  arm: number;
  maxMass?: number;
}

export interface MassLimits {
  mtom: number;
  maxLanding: number;
  maxZfm: number;
  minFlight: number;
}

export interface EnvelopePoint {
  mass: number;
  cg: number;
}

export interface AircraftData {
  name: string;
  stations: Station[];
  limits: MassLimits;
  usableFuelUsg: number;
  usableFuelLitres: number;
  fuelArm: number;
  fuelDensity: number;
  usgToLitres: number;
  fwdCgLimit: EnvelopePoint[];
  aftCgLimit: EnvelopePoint[];
  defaultBem: { mass: number; cg: number };
  /** Extra combined-station checks beyond individual station maxMass (e.g. AFM notes) */
  combinedLimits: { label: string; stationIds: string[]; maxMass: number }[];
}

export interface AircraftConfig {
  bemMass: number;
  bemCg: number;
}

export interface LoadingEntry {
  stationId: string;
  mass: number;
}

export interface LoadingState {
  entries: LoadingEntry[];
  takeoffFuelUsg: number;
  tripFuelUsg: number;
}

export interface MassCondition {
  mass: number;
  moment: number;
  cg: number;
}

export interface CalculationResult {
  zfm: MassCondition;
  tom: MassCondition;
  lm: MassCondition;
}

export interface LimitCheck {
  label: string;
  passed: boolean;
  value: number;
  limit: number;
  unit: string;
}
