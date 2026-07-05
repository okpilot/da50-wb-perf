import { fuelInUnit, formatFuel, type FuelUnit } from '@/lib/units';

interface FuelBoxProps {
  /** Canonical block fuel in US gallons. */
  value: number;
  max: number;
  fuelUnit: FuelUnit;
  onChange: (usg: number) => void;
}

/** Block-fuel slider spanning the width beneath the loading grid. */
export function FuelBox({ value, max, fuelUnit, onChange }: FuelBoxProps) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  const track = `linear-gradient(90deg,var(--accent) 0 ${pct}%,var(--line) ${pct}% 100%)`;

  return (
    <div className="fuelbox">
      <div className="top">
        <span className="lbl">Block fuel &middot; {fuelUnit === 'L' ? 'litres' : 'US gal'}</span>
        <span className="v">
          {formatFuel(value, fuelUnit)}
          <s>{fuelUnit}</s>
        </span>
      </div>
      <input
        className="rng"
        type="range"
        min={0}
        max={max}
        step={0.5}
        value={value}
        style={{ background: track }}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Block fuel"
      />
      <div className="ends">
        <span>0</span>
        <span>{fuelInUnit(max, fuelUnit).toFixed(fuelUnit === 'L' ? 0 : 0)} {fuelUnit} · usable</span>
      </div>
    </div>
  );
}
