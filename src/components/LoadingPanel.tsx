import { da50 } from '@/data/da50';
import type { FuelUnit, MassUnit } from '@/lib/units';
import { SliderBox } from './SliderBox';
import { FuelBox } from './FuelBox';
import { SeatIcon, BagIcon } from './icons';
import planeImg from '@/assets/da50-top.png';

interface LoadingPanelProps {
  massFor: (stationId: string) => number;
  setStationMass: (stationId: string, mass: number) => void;
  blockFuelUsg: number;
  setBlockFuel: (usg: number) => void;
  massUnit: MassUnit;
  fuelUnit: FuelUnit;
  setMassUnit: (u: MassUnit) => void;
  setFuelUnit: (u: FuelUnit) => void;
  onOpenAfm: () => void;
}

function arm(id: string): number {
  return da50.stations.find((s) => s.id === id)?.arm ?? 0;
}

export function LoadingPanel({
  massFor,
  setStationMass,
  blockFuelUsg,
  setBlockFuel,
  massUnit,
  fuelUnit,
  setMassUnit,
  setFuelUnit,
  onOpenAfm,
}: LoadingPanelProps) {
  const seat = (id: string, label: string, info?: React.ReactNode) => (
    <SliderBox
      label={label}
      arm={arm(id)}
      icon={<SeatIcon />}
      value={massFor(id)}
      min={0}
      max={120}
      massUnit={massUnit}
      onChange={(kg) => setStationMass(id, kg)}
      info={info}
    />
  );

  const bag = (id: string, label: string, max: number, info?: React.ReactNode) => (
    <SliderBox
      label={label}
      arm={arm(id)}
      icon={<BagIcon />}
      value={massFor(id)}
      min={0}
      max={max}
      massUnit={massUnit}
      onChange={(kg) => setStationMass(id, kg)}
      info={info}
    />
  );

  return (
    <div className="card">
      <div className="ct">
        <span>Loading</span>
      </div>
      <div className="leftbody">
        <div className="planebg" style={{ backgroundImage: `url(${planeImg})` }} />
        <div className="gridzone">
          <div className="lgrid">
            {seat('front-left', 'Pilot')}
            <div className="lbox empty" />
            {seat('front-right', 'Pax front R')}
            {seat('rear-left', 'Pax rear L')}
            {seat('rear-center', 'Pax rear C')}
            {seat('rear-right', 'Pax rear R')}
            {bag(
              'baggage-fwd',
              'Baggage fwd',
              50,
              <button
                className="imini"
                type="button"
                onClick={onOpenAfm}
                title="Baggage limits — why simplified"
                aria-label="Baggage limits explanation"
              >
                i
              </button>,
            )}
            <div className="lbox empty" />
            {bag('baggage-aft', 'Baggage aft', 40)}
          </div>
        </div>

        <FuelBox
          value={blockFuelUsg}
          max={da50.usableFuelUsg}
          fuelUnit={fuelUnit}
          onChange={setBlockFuel}
        />

        <div className="lfoot">
          <button
            className="afm"
            type="button"
            onClick={onOpenAfm}
            title="Open the AFM Mass & Balance data reference"
          >
            <span className="cover">
              <b>DA&nbsp;50&nbsp;RG</b>
              <i />
              <s>AFM</s>
            </span>
            <span className="cap">
              AFM reference
              <em>Mass &amp; Balance &middot; §6</em>
            </span>
          </button>
        </div>
      </div>

      <div className="notchcut">
        <div className="units">
          <span
            className={massUnit === 'kg' ? 'a' : ''}
            onClick={() => setMassUnit('kg')}
            role="button"
            tabIndex={0}
          >
            kg
          </span>
          <span
            className={massUnit === 'lb' ? 'a' : ''}
            onClick={() => setMassUnit('lb')}
            role="button"
            tabIndex={0}
          >
            lb
          </span>
          <span className="sep" />
          <span
            className={fuelUnit === 'USG' ? 'a' : ''}
            onClick={() => setFuelUnit('USG')}
            role="button"
            tabIndex={0}
          >
            USG
          </span>
          <span
            className={fuelUnit === 'L' ? 'a' : ''}
            onClick={() => setFuelUnit('L')}
            role="button"
            tabIndex={0}
          >
            L
          </span>
        </div>
      </div>
    </div>
  );
}
