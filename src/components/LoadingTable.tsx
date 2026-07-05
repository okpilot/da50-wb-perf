import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { da50 } from '@/data/da50';
import {
  calculateMoment,
  isWithinEnvelope,
  usgToKg,
} from '@/lib/calculations';
import type { AircraftConfig, CalculationResult, LoadingState, MassCondition } from '@/lib/types';

interface Props {
  config: AircraftConfig;
  loading: LoadingState;
  result: CalculationResult;
  hasLoading: boolean;
  onStationMassChange: (stationId: string, mass: number) => void;
  onTakeoffFuelChange: (usg: number) => void;
  onTripFuelChange: (usg: number) => void;
}

function fmt(n: number, decimals = 1): string {
  return n.toFixed(decimals);
}

function LimitIndicator({ passed, active }: { passed: boolean; active: boolean }) {
  if (!active) return <span className="text-muted-foreground/40">—</span>;
  if (passed) return <span className="text-green-600 dark:text-green-500 font-bold">✓</span>;
  return <span className="text-destructive font-bold">✗</span>;
}

function SubtotalRow({
  label,
  condition,
  massLimit,
  massLimitLabel,
  cgPassed,
  active,
}: {
  label: string;
  condition: MassCondition;
  massLimit: number;
  massLimitLabel: string;
  cgPassed: boolean;
  active: boolean;
}) {
  const massOver = condition.mass > massLimit;
  return (
    <>
      <TableRow className="bg-muted/50 font-semibold border-l-2 border-l-foreground/40">
        <TableCell>{label}</TableCell>
        <TableCell className={`text-right font-mono tabular-nums ${active && massOver ? 'text-destructive' : ''}`}>
          {fmt(condition.mass)}
        </TableCell>
        <TableCell className={`text-right font-mono tabular-nums ${active && !cgPassed ? 'text-destructive' : ''}`}>
          {fmt(condition.cg, 3)}
        </TableCell>
        <TableCell className="text-right font-mono tabular-nums">{fmt(condition.moment)}</TableCell>
      </TableRow>
      <TableRow className="bg-muted/30 text-xs">
        <TableCell className="py-1 pl-6 text-muted-foreground" colSpan={2}>
          <span className="inline-flex items-center gap-1.5">
            <LimitIndicator passed={!massOver} active={active} />
            <span>
              {massLimitLabel}:
              <span className="font-medium ml-1">{massLimit} kg</span>
            </span>
          </span>
        </TableCell>
        <TableCell className="py-1 text-muted-foreground" colSpan={2}>
          <span className="inline-flex items-center gap-1.5">
            <LimitIndicator passed={cgPassed} active={active} />
            <span>CG envelope</span>
          </span>
        </TableCell>
      </TableRow>
    </>
  );
}

export function LoadingTable({
  config,
  loading,
  result,
  hasLoading,
  onStationMassChange,
  onTakeoffFuelChange,
  onTripFuelChange,
}: Props) {
  const limits = da50.limits;
  const bemMoment = calculateMoment(config.bemMass, config.bemCg);

  const takeoffFuelKg = usgToKg(loading.takeoffFuelUsg, da50.usgToLitres, da50.fuelDensity);
  const tripFuelKg = usgToKg(loading.tripFuelUsg, da50.usgToLitres, da50.fuelDensity);
  const takeoffFuelLitres = loading.takeoffFuelUsg * da50.usgToLitres;
  const tripFuelLitres = loading.tripFuelUsg * da50.usgToLitres;
  const fuelArm = da50.fuelArm;

  const zfmCgOk = isWithinEnvelope(result.zfm.mass, result.zfm.cg, da50.fwdCgLimit, da50.aftCgLimit, limits.maxZfm);
  const tomCgOk = isWithinEnvelope(result.tom.mass, result.tom.cg, da50.fwdCgLimit, da50.aftCgLimit, limits.mtom);
  const lmCgOk = isWithinEnvelope(result.lm.mass, result.lm.cg, da50.fwdCgLimit, da50.aftCgLimit, limits.maxLanding);

  const fuelOverCapacity = loading.takeoffFuelUsg > da50.usableFuelUsg;

  return (
    <Card data-tour="loading-table">
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">
          Mass & Balance Sheet
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 sm:p-6 sm:pt-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[180px]">Item</TableHead>
              <TableHead className="text-right w-[110px]">Mass (kg)</TableHead>
              <TableHead className="text-right w-[90px]">Arm (m)</TableHead>
              <TableHead className="text-right w-[110px]">Moment (kgm)</TableHead>
            </TableRow>
          </TableHeader>
          {/* BEM row */}
          <TableBody>
            <TableRow>
              <TableCell>Basic Empty Mass</TableCell>
              <TableCell className="text-right font-mono tabular-nums">{fmt(config.bemMass)}</TableCell>
              <TableCell className="text-right font-mono tabular-nums">{fmt(config.bemCg, 3)}</TableCell>
              <TableCell className="text-right font-mono tabular-nums">{fmt(bemMoment)}</TableCell>
            </TableRow>
          </TableBody>

          {/* Station rows */}
          <tbody data-tour="payload-stations">
            {da50.stations.map((station) => {
              const entry = loading.entries.find((e) => e.stationId === station.id);
              const mass = entry?.mass ?? 0;
              const moment = calculateMoment(mass, station.arm);
              const overMax = station.maxMass != null && mass > station.maxMass;

              return (
                <TableRow key={station.id}>
                  <TableCell>
                    {station.label}
                    {station.maxMass != null && (
                      <span className="ml-1 text-xs text-muted-foreground">
                        (max {station.maxMass})
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      className={`w-[90px] ml-auto text-right h-8 font-mono tabular-nums ${overMax ? 'border-destructive text-destructive' : ''}`}
                      value={mass || ''}
                      onChange={(e) =>
                        onStationMassChange(station.id, parseFloat(e.target.value) || 0)
                      }
                    />
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">{fmt(station.arm, 2)}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {mass > 0 ? fmt(moment) : '—'}
                  </TableCell>
                </TableRow>
              );
            })}
            {da50.combinedLimits.map((cl) => {
              const total = cl.stationIds.reduce((sum, id) => {
                const entry = loading.entries.find((e) => e.stationId === id);
                return sum + (entry?.mass ?? 0);
              }, 0);
              if (total === 0) return null;
              const over = total > cl.maxMass;
              return (
                <TableRow key={cl.label} className="text-xs">
                  <TableCell className="py-1 pl-6 text-muted-foreground" colSpan={4}>
                    <span className="inline-flex items-center gap-1.5">
                      <LimitIndicator passed={!over} active={true} />
                      <span>
                        {cl.label}: <span className="font-mono tabular-nums">{fmt(total)} / {cl.maxMass}</span> kg
                      </span>
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>

          {/* ZFM Subtotal + limits */}
          <tbody data-tour="zfm-row">
            <SubtotalRow
              label="Zero Fuel Mass"
              condition={result.zfm}
              massLimit={limits.maxZfm}
              massLimitLabel="MZFM"
              cgPassed={zfmCgOk}
              active={hasLoading}
            />
          </tbody>

          {/* Fuel section: takeoff fuel, TOM, trip fuel, LM */}
          <tbody data-tour="fuel-section">
            <TableRow>
              <TableCell>
                Take-off Fuel
                <span className="ml-1 text-xs text-muted-foreground">
                  (max {da50.usableFuelUsg} USG)
                </span>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    className={`w-[70px] text-right h-8 font-mono tabular-nums ${fuelOverCapacity ? 'border-destructive text-destructive' : ''}`}
                    value={loading.takeoffFuelUsg || ''}
                    onChange={(e) => onTakeoffFuelChange(parseFloat(e.target.value) || 0)}
                  />
                  <span className="text-xs text-muted-foreground">USG</span>
                </div>
              </TableCell>
              <TableCell className="text-right font-mono tabular-nums">{fmt(fuelArm, 2)}</TableCell>
              <TableCell className="text-right font-mono tabular-nums">
                {takeoffFuelKg > 0 ? fmt(calculateMoment(takeoffFuelKg, fuelArm)) : '—'}
              </TableCell>
            </TableRow>
            {loading.takeoffFuelUsg > 0 && (
              <TableRow className="text-xs">
                <TableCell className="py-1 pl-6 text-muted-foreground" colSpan={4}>
                  {fmt(takeoffFuelLitres, 1)} L / {fmt(takeoffFuelKg)} kg
                  {fuelOverCapacity && (
                    <span className="ml-2 text-destructive font-medium">
                      — exceeds tank capacity ({da50.usableFuelUsg} USG / {da50.usableFuelLitres} L)
                    </span>
                  )}
                </TableCell>
              </TableRow>
            )}

            <SubtotalRow
              label="Take-off Mass"
              condition={result.tom}
              massLimit={limits.mtom}
              massLimitLabel="MTOM"
              cgPassed={tomCgOk}
              active={hasLoading}
            />

            <TableRow>
              <TableCell>
                Trip Fuel
                <span className="ml-1 text-xs text-muted-foreground">(burn)</span>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    className="w-[70px] text-right h-8 font-mono tabular-nums"
                    value={loading.tripFuelUsg || ''}
                    onChange={(e) => onTripFuelChange(parseFloat(e.target.value) || 0)}
                  />
                  <span className="text-xs text-muted-foreground">USG</span>
                </div>
              </TableCell>
              <TableCell className="text-right font-mono tabular-nums">{fmt(fuelArm, 2)}</TableCell>
              <TableCell className="text-right font-mono tabular-nums">
                {tripFuelKg > 0 ? `−${fmt(calculateMoment(tripFuelKg, fuelArm))}` : '—'}
              </TableCell>
            </TableRow>
            {loading.tripFuelUsg > 0 && (
              <TableRow className="text-xs">
                <TableCell className="py-1 pl-6 text-muted-foreground" colSpan={4}>
                  {fmt(tripFuelLitres, 1)} L / −{fmt(tripFuelKg)} kg
                </TableCell>
              </TableRow>
            )}

            <SubtotalRow
              label="Landing Mass"
              condition={result.lm}
              massLimit={limits.maxLanding}
              massLimitLabel="MLM"
              cgPassed={lmCgOk}
              active={hasLoading}
            />
          </tbody>
        </Table>
      </CardContent>
    </Card>
  );
}
