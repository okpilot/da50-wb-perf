import { describe, expect, it } from 'vitest';
import {
  fuelInUnit,
  formatFuel,
  formatMass,
  kgToLb,
  lbToKg,
  massInUnit,
  usgToLitres,
} from './units';

describe('mass conversions', () => {
  it('kg → lb', () => {
    expect(kgToLb(100)).toBeCloseTo(220.462, 3);
  });
  it('lb → kg', () => {
    expect(lbToKg(220.462)).toBeCloseTo(100, 3);
  });
  it('round-trips without drift', () => {
    expect(lbToKg(kgToLb(85))).toBeCloseTo(85, 9);
  });
  it('massInUnit passes kg through unchanged', () => {
    expect(massInUnit(85, 'kg')).toBe(85);
  });
  it('formatMass rounds to whole units', () => {
    expect(formatMass(85, 'kg')).toBe('85');
    expect(formatMass(85, 'lb')).toBe('187'); // 85 kg = 187.4 lb
  });
  it('formatMass groups thousands', () => {
    expect(formatMass(1735, 'kg')).toBe('1,735');
  });
});

describe('fuel conversions', () => {
  it('USG → litres', () => {
    expect(usgToLitres(49)).toBeCloseTo(185.485, 2);
  });
  it('fuelInUnit passes USG through unchanged', () => {
    expect(fuelInUnit(33, 'USG')).toBe(33);
  });
  it('formatFuel formats to one decimal by default', () => {
    expect(formatFuel(33, 'USG')).toBe('33.0');
    expect(formatFuel(33, 'L')).toBe('124.9');
  });
});
