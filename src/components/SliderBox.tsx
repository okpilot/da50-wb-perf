import type { ReactNode } from 'react';
import { formatMass, massInUnit, type MassUnit } from '@/lib/units';

interface SliderBoxProps {
  label: string;
  arm: number;
  icon: ReactNode;
  /** Canonical mass in kg. */
  value: number;
  min: number;
  max: number;
  massUnit: MassUnit;
  onChange: (kg: number) => void;
  /** Optional trailing element after the label (e.g. an info button). */
  info?: ReactNode;
}

/** One loading-station input: label, arm, live mass readout, and a slider. */
export function SliderBox({
  label,
  arm,
  icon,
  value,
  min,
  max,
  massUnit,
  onChange,
  info,
}: SliderBoxProps) {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const track = `linear-gradient(90deg,var(--accent) 0 ${pct}%,var(--line) ${pct}% 100%)`;

  return (
    <div className="lbox">
      <div className="top">
        <div>
          <div className="lbl">
            {icon}
            {label}
            {info}
          </div>
          <div className="arm">{arm.toFixed(2)} m</div>
        </div>
        <div className="v">
          {formatMass(value, massUnit)}
          <s>{massUnit}</s>
        </div>
      </div>
      <input
        className="rng"
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        style={{ background: track }}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label} mass`}
      />
      <div className="ends">
        <span>{Math.round(massInUnit(min, massUnit))}</span>
        <span>
          {Math.round(massInUnit(max, massUnit))} {massUnit}
        </span>
      </div>
    </div>
  );
}
