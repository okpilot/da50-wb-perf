import { da50 } from '@/data/da50';
import { buildEnvelopePolygon, isWithinEnvelope } from '@/lib/calculations';
import type { CalculationResult, MassCondition } from '@/lib/types';

// Linear axis mapping for the 440×620 viewBox (derived from the fixed grid):
//   CG 2.30 m → x 93.3, CG 2.50 m → x 426.0
//   mass 1500 kg → y 512.5, mass 2000 kg → y 77.5
const xForCg = (cg: number) => 93.3 + (cg - 2.3) * 1663.5;
const yForMass = (m: number) => 512.5 - (m - 1500) * 0.87;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const cgTicks = [
  { cg: 2.3, x: 93.3 },
  { cg: 2.35, x: 176.5 },
  { cg: 2.4, x: 259.6 },
  { cg: 2.45, x: 342.8 },
  { cg: 2.5, x: 426.0 },
];
const massTicks = [
  { m: 1500, y: 512.5 },
  { m: 1600, y: 425.5 },
  { m: 1700, y: 338.5 },
  { m: 1800, y: 251.5 },
  { m: 1900, y: 164.5 },
  { m: 2000, y: 77.5 },
];

interface CGEnvelopeChartProps {
  result: CalculationResult;
}

function markerPos(c: MassCondition) {
  return {
    x: clamp(xForCg(c.cg), 60, 426),
    y: clamp(yForMass(c.mass), 34, 556),
    ok:
      c.mass > 0 &&
      isWithinEnvelope(c.mass, c.cg, da50.fwdCgLimit, da50.aftCgLimit),
  };
}

export function CGEnvelopeChart({ result }: CGEnvelopeChartProps) {
  const polygon = buildEnvelopePolygon(da50.fwdCgLimit, da50.aftCgLimit)
    .map((p) => `${xForCg(p.cg).toFixed(1)},${yForMass(p.mass).toFixed(1)}`)
    .join(' ');

  const zfm = markerPos(result.zfm);
  const tom = markerPos(result.tom);
  const mzfmY = yForMass(da50.limits.maxZfm);

  return (
    <div className="card chartcard">
      <div className="ct">
        <span>CG Envelope</span>
      </div>
      <svg viewBox="0 0 440 620" preserveAspectRatio="xMidYMid meet" aria-label="CG envelope">
        <g stroke="var(--line)" strokeWidth={1}>
          <line x1="60" y1="34" x2="60" y2="556" />
          <line x1="60" y1="556" x2="426" y2="556" />
          {cgTicks.map((t) => (
            <line key={`gx${t.cg}`} x1={t.x} y1="34" x2={t.x} y2="556" opacity="0.45" />
          ))}
          {massTicks.slice(0, 5).map((t) => (
            <line key={`gy${t.m}`} x1="60" y1={t.y} x2="426" y2={t.y} opacity="0.45" />
          ))}
        </g>

        {/* MZFM ceiling */}
        <line
          x1="60"
          y1={mzfmY}
          x2="426"
          y2={mzfmY}
          stroke="var(--accent)"
          strokeWidth={1.2}
          strokeDasharray="5 3"
          opacity="0.85"
        />
        <text
          x="422"
          y={mzfmY - 6}
          textAnchor="end"
          fill="var(--accent)"
          fontFamily="var(--sans)"
          fontSize="15"
          fontWeight="700"
        >
          MZFM {da50.limits.maxZfm}
        </text>

        {/* envelope */}
        <polygon points={polygon} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={2} />

        {/* loading markers */}
        <g fontFamily="var(--sans)" fontSize="15" fontWeight="700">
          <circle
            cx={zfm.x}
            cy={zfm.y}
            r={6}
            fill="none"
            stroke={zfm.ok ? 'var(--good)' : 'var(--bad)'}
            strokeWidth={2.4}
          />
          <text x={zfm.x + 9} y={zfm.y - 3} fill={zfm.ok ? 'var(--good)' : 'var(--bad)'}>
            ZFM
          </text>
          <circle cx={tom.x} cy={tom.y} r={6} fill={tom.ok ? 'var(--good)' : 'var(--bad)'} />
          <text x={tom.x + 9} y={tom.y - 3} fill={tom.ok ? 'var(--good)' : 'var(--bad)'}>
            TOM
          </text>
        </g>

        {/* x-axis ticks + title */}
        <g fill="var(--faint)" fontFamily="var(--sans)" fontSize="15" fontWeight="600" textAnchor="middle">
          {cgTicks.map((t) => (
            <text key={`tx${t.cg}`} x={t.x} y="576">
              {t.cg.toFixed(2)}
            </text>
          ))}
          <text x="243" y="600" fill="var(--muted)">
            CG — m aft of datum
          </text>
        </g>

        {/* y-axis ticks + title */}
        <g fill="var(--faint)" fontFamily="var(--sans)" fontSize="15" fontWeight="600" textAnchor="end">
          {massTicks.map((t) => (
            <text key={`ty${t.m}`} x="54" y={t.y + 3.5}>
              {t.m}
            </text>
          ))}
        </g>
        <text
          x="20"
          y="295"
          fill="var(--muted)"
          fontFamily="var(--sans)"
          fontSize="15"
          fontWeight="600"
          textAnchor="middle"
          transform="rotate(-90 20 295)"
        >
          Mass — kg
        </text>
      </svg>

      <div className="legend">
        <span>
          <i style={{ background: 'none', border: '2px solid var(--good)' }} />
          ZFM — zero fuel
        </span>
        <span>
          <i style={{ background: 'var(--good)' }} />
          TOM — take-off
        </span>
        <span style={{ color: 'var(--faint)' }}>Landing on the Landing tab</span>
      </div>
    </div>
  );
}
