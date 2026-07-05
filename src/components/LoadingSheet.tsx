import { da50 } from '@/data/da50';
import { usgToKg } from '@/lib/calculations';
import type { AircraftConfig, CalculationResult, LimitCheck, LoadingState } from '@/lib/types';
import {
  formatFuel,
  formatMass,
  lbToKg,
  massInUnit,
  type FuelUnit,
  type MassUnit,
} from '@/lib/units';

interface LoadingSheetProps {
  config: AircraftConfig;
  loading: LoadingState;
  result: CalculationResult;
  checks: LimitCheck[];
  massFor: (stationId: string) => number;
  massUnit: MassUnit;
  fuelUnit: FuelUnit;
  setBemMass: (kg: number) => void;
  setBemCg: (cg: number) => void;
  setTaxiFuel: (usg: number) => void;
}

function passed(checks: LimitCheck[], label: string): boolean {
  return checks.find((c) => c.label === label)?.passed ?? false;
}

const fmtMoment = (m: number) => Math.round(m).toLocaleString('en-US');

export function LoadingSheet({
  config,
  loading,
  result,
  checks,
  massFor,
  massUnit,
  fuelUnit,
  setBemMass,
  setBemCg,
  setTaxiFuel,
}: LoadingSheetProps) {
  const blockKg = usgToKg(loading.blockFuelUsg, da50.usgToLitres, da50.fuelDensity);
  const taxiKg = usgToKg(loading.taxiFuelUsg, da50.usgToLitres, da50.fuelDensity);

  const zfmOk = passed(checks, 'ZFM') && passed(checks, 'ZFM CG');
  const tomOk =
    passed(checks, 'TOM') && passed(checks, 'Min Flight Mass') && passed(checks, 'TOM CG');

  const bemMassDisplay = Math.round(massInUnit(config.bemMass, massUnit));

  return (
    <div className="card tableview">
      <div className="ct">
        <span>Longitudinal CG Calculation</span>
      </div>
      <div className="sheet">
        <div className="shead">
          <span className="it">Item</span>
          <span>Mass {massUnit}</span>
          <span>Arm m</span>
          <span>Moment</span>
        </div>

        <div className="srow">
          <span className="it">Basic empty mass</span>
          <span className="sf">
            <input
              type="number"
              value={bemMassDisplay}
              aria-label={`BEM mass, ${massUnit}`}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBemMass(massUnit === 'lb' ? lbToKg(v) : v);
              }}
            />
          </span>
          <span className="sf">
            <input
              type="number"
              step="0.001"
              value={config.bemCg}
              aria-label="BEM arm, m"
              onChange={(e) => setBemCg(Number(e.target.value))}
            />
          </span>
          <span>{fmtMoment(config.bemMass * config.bemCg)}</span>
        </div>

        {da50.stations.map((s) => {
          const mass = massFor(s.id);
          return (
            <div className="srow" key={s.id}>
              <span className="it">{s.label}</span>
              <span>{formatMass(mass, massUnit)}</span>
              <span>{s.arm.toFixed(2)}</span>
              <span>{fmtMoment(mass * s.arm)}</span>
            </div>
          );
        })}

        <div className={`srow sub ${zfmOk ? 'ok' : 'bad'}`}>
          <div className="main">
            <span className="it">Zero fuel mass</span>
            <span>{formatMass(result.zfm.mass, massUnit)}</span>
            <span>{result.zfm.cg.toFixed(3)}</span>
            <span>{fmtMoment(result.zfm.moment)}</span>
          </div>
          <div className="lim">
            <span className="it">MZFM limit</span>
            <span>{formatMass(da50.limits.maxZfm, massUnit)}</span>
            <span />
            <span />
          </div>
        </div>

        <div className="srow">
          <span className="it">
            Block fuel <em>{formatFuel(loading.blockFuelUsg, fuelUnit)} {fuelUnit}</em>
          </span>
          <span>+{formatMass(blockKg, massUnit)}</span>
          <span>{da50.fuelArm.toFixed(2)}</span>
          <span>+{fmtMoment(blockKg * da50.fuelArm)}</span>
        </div>

        <div className="srow sub neutral">
          <div className="main">
            <span className="it">Ramp mass</span>
            <span>{formatMass(result.ramp.mass, massUnit)}</span>
            <span>{result.ramp.cg.toFixed(3)}</span>
            <span>{fmtMoment(result.ramp.moment)}</span>
          </div>
        </div>

        <div className="srow">
          <span className="it field">
            Taxi / run-up{' '}
            <span className="sf">
              <input
                type="number"
                value={loading.taxiFuelUsg}
                aria-label="Taxi / run-up allowance, USG"
                onChange={(e) => setTaxiFuel(Number(e.target.value))}
              />
            </span>
            <em>USG</em>
          </span>
          <span>&minus;{formatMass(taxiKg, massUnit)}</span>
          <span>{da50.fuelArm.toFixed(2)}</span>
          <span>&minus;{fmtMoment(taxiKg * da50.fuelArm)}</span>
        </div>

        <div className={`srow sub ${tomOk ? 'ok' : 'bad'}`}>
          <div className="main">
            <span className="it">Take-off mass</span>
            <span>{formatMass(result.tom.mass, massUnit)}</span>
            <span>{result.tom.cg.toFixed(3)}</span>
            <span>{fmtMoment(result.tom.moment)}</span>
          </div>
          <div className="lim">
            <span className="it">MTOM limit</span>
            <span>{formatMass(da50.limits.mtom, massUnit)}</span>
            <span />
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}
