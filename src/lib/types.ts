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
  /** Total fuel loaded into the tanks (block fuel), US gallons. */
  blockFuelUsg: number;
  /** Fuel burned before take-off (taxi + run-up), US gallons. */
  taxiFuelUsg: number;
}

export interface MassCondition {
  mass: number;
  moment: number;
  cg: number;
}

export interface CalculationResult {
  /** Zero-fuel mass: BEM + all occupants and baggage, no fuel. */
  zfm: MassCondition;
  /** Ramp mass: ZFM + block fuel (before taxi burn). */
  ramp: MassCondition;
  /** Take-off mass: ramp mass − taxi/run-up fuel. */
  tom: MassCondition;
}

export interface LimitCheck {
  label: string;
  passed: boolean;
  value: number;
  limit: number;
  unit: string;
}
