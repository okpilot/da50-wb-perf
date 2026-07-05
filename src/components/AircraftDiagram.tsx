import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { da50 } from '@/data/da50';
import type { AircraftConfig, CalculationResult, LoadingState } from '@/lib/types';
import da50Top from '@/assets/da50-top.png';

interface Props {
  config: AircraftConfig;
  loading: LoadingState;
  result: CalculationResult;
  hasLoading: boolean;
  onStationMassChange: (stationId: string, mass: number) => void;
  onTakeoffFuelChange: (usg: number) => void;
  onTripFuelChange: (usg: number) => void;
}

// Source image is cropped tight to the cabin/baggage section of the DA50 C
// top-down render (nose spinner and tail cone trimmed off) so the loading-
// relevant fuselage section fills the frame instead of a small strip of it.
const IMG_W = 1610;
const IMG_H = 490;

// Calibration: two known station arms mapped to their pixel Y in the cropped
// image (front seats sit under the front cockpit glazing, baggage B/D sit at
// the aft cabin bay). Every other arm position is interpolated linearly from
// these two reference points.
const CAL_A = { arm: 2.24, y: 140 };
const CAL_B = { arm: 4.35, y: 370 };
const PX_PER_M = (CAL_B.y - CAL_A.y) / (CAL_B.arm - CAL_A.arm);

function armToY(arm: number): number {
  return CAL_A.y + (arm - CAL_A.arm) * PX_PER_M;
}

function fmt(n: number, d = 1): string {
  return n.toFixed(d);
}

// Compact chip overlaid directly on the aircraft image at a seat's real
// left/center/right position -- unlike baggage, seats have a genuine lateral
// position (2 front, 3-across rear bench per the AFM), so placing them at
// their true x/y lets five seats coexist without overlapping.
function SeatChip({
  label,
  value,
  onChange,
  xPct,
  yPct,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  xPct: number;
  yPct: number;
}) {
  return (
    <div
      className="absolute w-20 -translate-x-1/2 -translate-y-1/2 rounded-md border border-border bg-card/95 px-1.5 py-1 shadow-sm backdrop-blur-sm"
      style={{ left: `${xPct}%`, top: `${yPct}%` }}
    >
      <div className="text-center text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <input
        type="number"
        min={0}
        step={1}
        value={value || ''}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full rounded border border-border bg-background text-center font-mono tabular-nums text-sm font-bold text-foreground [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
    </div>
  );
}

function BaggageCard({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="rounded-md border border-border bg-card px-2.5 py-1.5 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground truncate">
          {label}
        </span>
        <span className="font-mono tabular-nums text-sm font-bold text-primary shrink-0">
          {value.toFixed(0)}
          <span className="text-[10px] font-normal text-muted-foreground ml-0.5">kg</span>
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full accent-primary h-1.5 mt-1 cursor-pointer"
      />
    </div>
  );
}

// Seat x-positions (percent of image width) -- 2 front seats side by side
// under the front canopy glazing, 3-across rear bench further aft.
const FRONT_LEFT_X = 43.5;
const FRONT_RIGHT_X = 56.5;
const REAR_LEFT_X = 40;
const REAR_CENTER_X = 50;
const REAR_RIGHT_X = 60;

export function AircraftDiagram({
  config,
  loading,
  result,
  hasLoading,
  onStationMassChange,
  onTakeoffFuelChange,
  onTripFuelChange,
}: Props) {
  const getMass = (id: string) => loading.entries.find((e) => e.stationId === id)?.mass ?? 0;
  const front = da50.stations.find((s) => s.id === 'front-left')!;
  const rear = da50.stations.find((s) => s.id === 'rear-left')!;
  const bagA = da50.stations.find((s) => s.id === 'baggage-area-a')!;
  const bagC = da50.stations.find((s) => s.id === 'baggage-compartment-c')!;
  const bagB = da50.stations.find((s) => s.id === 'baggage-area-b')!;
  const bagD = da50.stations.find((s) => s.id === 'baggage-compartment-d')!;

  const frontYPct = (armToY(front.arm) / IMG_H) * 100;
  const rearYPct = (armToY(rear.arm) / IMG_H) * 100;

  const currentCg = hasLoading ? result.zfm.cg : config.bemCg;
  const cgLabel = hasLoading ? 'ZFM CG' : 'BEM CG';
  const cgY = armToY(currentCg);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">
          Loading Diagram
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative w-full" style={{ aspectRatio: `${IMG_W} / ${IMG_H}` }}>
          <img
            src={da50Top}
            alt="DA50 C cabin diagram"
            className="absolute inset-0 h-full w-full object-contain"
            draggable={false}
          />
          <svg viewBox={`0 0 ${IMG_W} ${IMG_H}`} className="absolute inset-0 h-full w-full">
            {/* Single current-CG indicator across the fuselage -- dashed and
                boxed so it stays visually distinct from the seat chips above it. */}
            <line
              x1={40}
              y1={cgY}
              x2={IMG_W - 40}
              y2={cgY}
              stroke="var(--primary)"
              strokeWidth={2}
              strokeDasharray="10 6"
            />
            <rect
              x={IMG_W - 260}
              y={cgY - 15}
              width={230}
              height={26}
              rx={4}
              fill="var(--card)"
              stroke="var(--primary)"
              strokeWidth={1.5}
            />
            <text
              x={IMG_W - 145}
              y={cgY + 3}
              fontSize={15}
              fontWeight={700}
              fill="var(--primary)"
              textAnchor="middle"
            >
              {cgLabel} {currentCg.toFixed(2)}m
            </text>
          </svg>

          <SeatChip
            label="Front L"
            value={getMass('front-left')}
            onChange={(v) => onStationMassChange('front-left', v)}
            xPct={FRONT_LEFT_X}
            yPct={frontYPct}
          />
          <SeatChip
            label="Front R"
            value={getMass('front-right')}
            onChange={(v) => onStationMassChange('front-right', v)}
            xPct={FRONT_RIGHT_X}
            yPct={frontYPct}
          />
          <SeatChip
            label="Rear L"
            value={getMass('rear-left')}
            onChange={(v) => onStationMassChange('rear-left', v)}
            xPct={REAR_LEFT_X}
            yPct={rearYPct}
          />
          <SeatChip
            label="Rear C"
            value={getMass('rear-center')}
            onChange={(v) => onStationMassChange('rear-center', v)}
            xPct={REAR_CENTER_X}
            yPct={rearYPct}
          />
          <SeatChip
            label="Rear R"
            value={getMass('rear-right')}
            onChange={(v) => onStationMassChange('rear-right', v)}
            xPct={REAR_RIGHT_X}
            yPct={rearYPct}
          />
        </div>

        {/* Baggage compartments -- kept as a compact grid below the diagram
            rather than overlaid on it, since they don't have the same
            "must sit at its physical seat" requirement as occupants do. */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <BaggageCard
            label="Baggage A"
            value={getMass('baggage-area-a')}
            max={bagA.maxMass ?? 100}
            onChange={(v) => onStationMassChange('baggage-area-a', v)}
          />
          <BaggageCard
            label="Baggage C"
            value={getMass('baggage-compartment-c')}
            max={bagC.maxMass ?? 100}
            onChange={(v) => onStationMassChange('baggage-compartment-c', v)}
          />
          <BaggageCard
            label="Baggage B"
            value={getMass('baggage-area-b')}
            max={bagB.maxMass ?? 100}
            onChange={(v) => onStationMassChange('baggage-area-b', v)}
          />
          <BaggageCard
            label="Baggage D"
            value={getMass('baggage-compartment-d')}
            max={bagD.maxMass ?? 100}
            onChange={(v) => onStationMassChange('baggage-compartment-d', v)}
          />
        </div>

        {/* Fuel readout bar */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-md border border-border bg-card px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Take-off Fuel
              </span>
              <span className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono tabular-nums text-sm font-bold text-foreground">
                {fmt(loading.takeoffFuelUsg)} <span className="text-[10px] font-normal">USG</span>
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={da50.usableFuelUsg}
              step={0.5}
              value={loading.takeoffFuelUsg}
              onChange={(e) => onTakeoffFuelChange(parseFloat(e.target.value) || 0)}
              className="w-full accent-primary h-1.5 mt-1.5 cursor-pointer"
            />
          </div>
          <div className="rounded-md border border-border bg-card px-3 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Trip Fuel (burn)
              </span>
              <span className="rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-0.5 font-mono tabular-nums text-sm font-bold text-sky-700 dark:text-sky-400">
                {fmt(loading.tripFuelUsg)} <span className="text-[10px] font-normal">USG</span>
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={loading.takeoffFuelUsg || da50.usableFuelUsg}
              step={0.5}
              value={loading.tripFuelUsg}
              onChange={(e) => onTripFuelChange(parseFloat(e.target.value) || 0)}
              className="w-full accent-sky-500 h-1.5 mt-1.5 cursor-pointer"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
