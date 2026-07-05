// Unit conversions and display formatting.
//
// Canonical internal units are kilograms (mass) and US gallons (fuel). The UI
// keeps every stored value in those units and converts only at the display
// boundary, so toggling the unit switch never mutates or drifts the underlying
// data.

export type MassUnit = 'kg' | 'lb';
export type FuelUnit = 'USG' | 'L';

export const KG_PER_LB = 0.45359237;
export const USG_TO_LITRES = 3.785411784;

export function kgToLb(kg: number): number {
  return kg / KG_PER_LB;
}

export function lbToKg(lb: number): number {
  return lb * KG_PER_LB;
}

export function usgToLitres(usg: number): number {
  return usg * USG_TO_LITRES;
}

/** Convert a canonical kg value into the chosen display unit. */
export function massInUnit(kg: number, unit: MassUnit): number {
  return unit === 'lb' ? kgToLb(kg) : kg;
}

/** Convert a canonical USG value into the chosen display unit. */
export function fuelInUnit(usg: number, unit: FuelUnit): number {
  return unit === 'L' ? usgToLitres(usg) : usg;
}

/** Format a canonical kg mass for display, rounded to whole units. */
export function formatMass(kg: number, unit: MassUnit): string {
  return Math.round(massInUnit(kg, unit)).toLocaleString('en-US');
}

/** Format a canonical USG fuel quantity for display. */
export function formatFuel(usg: number, unit: FuelUnit, decimals = 1): string {
  return fuelInUnit(usg, unit).toFixed(decimals);
}
