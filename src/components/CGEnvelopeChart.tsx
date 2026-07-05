import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { da50 } from '@/data/da50';
import { buildEnvelopePolygon, isWithinEnvelope } from '@/lib/calculations';
import type { AircraftConfig, CalculationResult } from '@/lib/types';

interface Props {
  config: AircraftConfig;
  result: CalculationResult;
}

const MARGIN = { top: 20, right: 30, bottom: 45, left: 55 };
const CHART_WIDTH = 520;
const CHART_HEIGHT = 380;
const PLOT_W = CHART_WIDTH - MARGIN.left - MARGIN.right;
const PLOT_H = CHART_HEIGHT - MARGIN.top - MARGIN.bottom;

// Candidate tick steps — the axis range picks the smallest one that keeps
// the grid readable, so out-of-envelope points (e.g. an overload test)
// always fall inside the plotted area instead of being clipped off-canvas.
const MASS_STEPS = [25, 50, 100, 200, 250, 500, 1000, 2000];
const CG_STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1];
const TARGET_TICKS = 7;

function pickStep(range: number, steps: number[]): number {
  for (const step of steps) {
    if (range / step <= TARGET_TICKS) return step;
  }
  return steps[steps.length - 1];
}

function niceFloor(v: number, step: number): number {
  return Math.floor(v / step) * step;
}

function niceCeil(v: number, step: number): number {
  return Math.ceil(v / step) * step;
}

function generateTicks(min: number, max: number, step: number): number[] {
  const ticks: number[] = [];
  for (let v = min; v <= max + step * 0.01; v += step) {
    ticks.push(Math.round(v * 1000) / 1000);
  }
  return ticks;
}

function ConditionPoint({
  x,
  y,
  label,
  inEnvelope,
}: {
  x: number;
  y: number;
  label: string;
  inEnvelope: boolean;
}) {
  const color = inEnvelope ? 'var(--chart-good)' : 'var(--chart-bad)';

  return (
    <g>
      <line x1={x - 9} y1={y} x2={x + 9} y2={y} stroke={color} strokeWidth={1.5} />
      <line x1={x} y1={y - 9} x2={x} y2={y + 9} stroke={color} strokeWidth={1.5} />
      <circle cx={x} cy={y} r={5} fill="none" stroke={color} strokeWidth={2} />
      <circle cx={x} cy={y} r={1.5} fill={color} />
      <text x={x + 11} y={y - 9} fontSize={11} fontWeight={700} fill={color}>
        {label}
      </text>
    </g>
  );
}

export function CGEnvelopeChart({ config, result }: Props) {
  const fwdLimit = da50.fwdCgLimit;
  const aftLimit = da50.aftCgLimit;
  const limits = da50.limits;

  const hasLoading =
    result.zfm.mass !== config.bemMass || result.tom.mass !== result.zfm.mass;

  const conditions = hasLoading
    ? [
        { label: 'ZFM', ...result.zfm, massLimit: limits.maxZfm },
        ...(result.tom.mass !== result.zfm.mass
          ? [{ label: 'TOM', ...result.tom, massLimit: limits.mtom }]
          : []),
        ...(result.lm.mass !== result.tom.mass
          ? [{ label: 'LM', ...result.lm, massLimit: limits.maxLanding }]
          : []),
      ]
    : [];

  // Axis range expands to fit both the envelope and any plotted condition,
  // so ZFM/TOM/LM stay visible even when they're outside the normal envelope.
  const massValues = [
    ...fwdLimit.map((p) => p.mass),
    ...aftLimit.map((p) => p.mass),
    ...conditions.map((c) => c.mass),
  ];
  const cgValues = [
    ...fwdLimit.map((p) => p.cg),
    ...aftLimit.map((p) => p.cg),
    ...conditions.map((c) => c.cg),
  ];
  const dataMassMin = Math.min(...massValues);
  const dataMassMax = Math.max(...massValues);
  const dataCgMin = Math.min(...cgValues);
  const dataCgMax = Math.max(...cgValues);

  const massPad = Math.max(30, (dataMassMax - dataMassMin) * 0.1);
  const cgPad = Math.max(0.015, (dataCgMax - dataCgMin) * 0.1);

  const massStep = pickStep(dataMassMax - dataMassMin + massPad * 2, MASS_STEPS);
  const cgStep = pickStep(dataCgMax - dataCgMin + cgPad * 2, CG_STEPS);

  const massMin = niceFloor(dataMassMin - massPad, massStep);
  const massMax = niceCeil(dataMassMax + massPad, massStep);
  const cgMin = niceFloor(dataCgMin - cgPad, cgStep);
  const cgMax = niceCeil(dataCgMax + cgPad, cgStep);

  const cgToX = (cg: number) => MARGIN.left + ((cg - cgMin) / (cgMax - cgMin)) * PLOT_W;
  const massToY = (mass: number) =>
    MARGIN.top + PLOT_H - ((mass - massMin) / (massMax - massMin)) * PLOT_H;

  const envelopePolygon = buildEnvelopePolygon(fwdLimit, aftLimit);
  const polygonPoints = envelopePolygon
    .map((p) => `${cgToX(p.cg)},${massToY(p.mass)}`)
    .join(' ');

  const fwdPolyline = fwdLimit.map((p) => `${cgToX(p.cg)},${massToY(p.mass)}`).join(' ');
  const aftPolyline = aftLimit.map((p) => `${cgToX(p.cg)},${massToY(p.mass)}`).join(' ');

  const topFwd = fwdLimit[fwdLimit.length - 1];
  const topAft = aftLimit[aftLimit.length - 1];
  const bottomFwd = fwdLimit[0];
  const bottomAft = aftLimit[0];

  const conditionPoints = conditions.map((c) => ({
    ...c,
    x: cgToX(c.cg),
    y: massToY(c.mass),
    inEnvelope: isWithinEnvelope(c.mass, c.cg, fwdLimit, aftLimit, c.massLimit),
  }));

  const trajectoryPath =
    conditionPoints.length >= 2
      ? conditionPoints.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x},${c.y}`).join(' ')
      : '';

  // Merge points that land on (or very near) the same pixel — e.g. LM == ZFM
  // when all take-off fuel is burned — so their labels don't overlap illegibly.
  const mergedPoints: { x: number; y: number; label: string; inEnvelope: boolean }[] = [];
  for (const c of conditionPoints) {
    const existing = mergedPoints.find(
      (m) => Math.abs(m.x - c.x) < 1 && Math.abs(m.y - c.y) < 1,
    );
    if (existing) {
      existing.label += ` / ${c.label}`;
      existing.inEnvelope = existing.inEnvelope && c.inEnvelope;
    } else {
      mergedPoints.push({ x: c.x, y: c.y, label: c.label, inEnvelope: c.inEnvelope });
    }
  }

  const cgTicks = generateTicks(cgMin, cgMax, cgStep);
  const massTicks = generateTicks(massMin, massMax, massStep);

  const rawLimitLines = [
    { mass: limits.mtom, label: `MTOM ${limits.mtom}`, dash: '6 3' },
    { mass: limits.maxLanding, label: `MLM ${limits.maxLanding}`, dash: '4 2' },
    { mass: limits.maxZfm, label: `MZFM ${limits.maxZfm}`, dash: '2 2' },
  ];
  const limitLines: { mass: number; label: string; dash: string }[] = [];
  for (const line of rawLimitLines) {
    const existing = limitLines.find((l) => l.mass === line.mass);
    if (existing) {
      existing.label += ` / ${line.label}`;
    } else {
      limitLines.push({ ...line });
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">
          CG Envelope
        </CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="w-full max-w-[520px]"
          style={{ fontFamily: 'system-ui, sans-serif' }}
        >
          {cgTicks.map((v) => (
            <line
              key={`gx-${v}`}
              x1={cgToX(v)}
              y1={MARGIN.top}
              x2={cgToX(v)}
              y2={MARGIN.top + PLOT_H}
              stroke="var(--chart-grid)"
              strokeWidth={0.5}
            />
          ))}
          {massTicks.map((v) => (
            <line
              key={`gy-${v}`}
              x1={MARGIN.left}
              y1={massToY(v)}
              x2={MARGIN.left + PLOT_W}
              y2={massToY(v)}
              stroke="var(--chart-grid)"
              strokeWidth={0.5}
            />
          ))}

          <polygon points={polygonPoints} fill="var(--chart-fill)" stroke="none" />

          <polyline points={fwdPolyline} fill="none" stroke="var(--chart-line)" strokeWidth={2} />
          <polyline points={aftPolyline} fill="none" stroke="var(--chart-line)" strokeWidth={2} />

          <line
            x1={cgToX(topFwd.cg)}
            y1={massToY(topFwd.mass)}
            x2={cgToX(topAft.cg)}
            y2={massToY(topAft.mass)}
            stroke="var(--chart-line)"
            strokeWidth={2}
          />
          <line
            x1={cgToX(bottomFwd.cg)}
            y1={massToY(bottomFwd.mass)}
            x2={cgToX(bottomAft.cg)}
            y2={massToY(bottomAft.mass)}
            stroke="var(--chart-line)"
            strokeWidth={2}
          />

          <text
            x={cgToX(fwdLimit[0].cg) + 4}
            y={massToY(fwdLimit[0].mass) - 6}
            fontSize={9}
            fill="var(--chart-line)"
            fontWeight={600}
          >
            FWD
          </text>
          <text
            x={cgToX(aftLimit[0].cg) - 22}
            y={massToY(aftLimit[0].mass) - 6}
            fontSize={9}
            fill="var(--chart-line)"
            fontWeight={600}
          >
            AFT
          </text>

          {limitLines.map(({ mass, label, dash }) => (
            <g key={label}>
              <line
                x1={MARGIN.left}
                y1={massToY(mass)}
                x2={MARGIN.left + PLOT_W}
                y2={massToY(mass)}
                stroke="var(--chart-accent)"
                strokeWidth={1}
                strokeDasharray={dash}
              />
              <text
                x={MARGIN.left + PLOT_W - 2}
                y={massToY(mass) - 3}
                fontSize={8}
                fill="var(--chart-accent-text)"
                fontWeight={600}
                textAnchor="end"
              >
                {label}
              </text>
            </g>
          ))}

          {trajectoryPath && (
            <path
              d={trajectoryPath}
              fill="none"
              stroke="var(--chart-muted)"
              strokeWidth={1.5}
              strokeDasharray="5 3"
            />
          )}

          {mergedPoints.map((c) => (
            <ConditionPoint
              key={c.label}
              x={c.x}
              y={c.y}
              label={c.label}
              inEnvelope={c.inEnvelope}
            />
          ))}

          <line
            x1={MARGIN.left}
            y1={MARGIN.top}
            x2={MARGIN.left}
            y2={MARGIN.top + PLOT_H}
            stroke="var(--chart-line)"
            strokeWidth={1}
          />
          <line
            x1={MARGIN.left}
            y1={MARGIN.top + PLOT_H}
            x2={MARGIN.left + PLOT_W}
            y2={MARGIN.top + PLOT_H}
            stroke="var(--chart-line)"
            strokeWidth={1}
          />

          {cgTicks.map((v) => (
            <g key={`xt-${v}`}>
              <line
                x1={cgToX(v)}
                y1={MARGIN.top + PLOT_H}
                x2={cgToX(v)}
                y2={MARGIN.top + PLOT_H + 5}
                stroke="var(--chart-line)"
                strokeWidth={1}
              />
              <text
                x={cgToX(v)}
                y={MARGIN.top + PLOT_H + 16}
                fontSize={9}
                textAnchor="middle"
                fill="var(--chart-muted)"
                fontFamily="ui-monospace, monospace"
              >
                {v.toFixed(2)}
              </text>
            </g>
          ))}

          {massTicks.map((v) => (
            <g key={`yt-${v}`}>
              <line
                x1={MARGIN.left - 5}
                y1={massToY(v)}
                x2={MARGIN.left}
                y2={massToY(v)}
                stroke="var(--chart-line)"
                strokeWidth={1}
              />
              <text
                x={MARGIN.left - 8}
                y={massToY(v) + 3}
                fontSize={9}
                textAnchor="end"
                fill="var(--chart-muted)"
                fontFamily="ui-monospace, monospace"
              >
                {v}
              </text>
            </g>
          ))}

          <text
            x={MARGIN.left + PLOT_W / 2}
            y={CHART_HEIGHT - 4}
            fontSize={11}
            textAnchor="middle"
            fill="var(--chart-line)"
            fontWeight={600}
          >
            CG Position (m aft of datum)
          </text>
          <text
            x={14}
            y={MARGIN.top + PLOT_H / 2}
            fontSize={11}
            textAnchor="middle"
            fill="var(--chart-line)"
            fontWeight={600}
            transform={`rotate(-90, 14, ${MARGIN.top + PLOT_H / 2})`}
          >
            Aircraft Mass (kg)
          </text>
        </svg>
      </CardContent>
    </Card>
  );
}
