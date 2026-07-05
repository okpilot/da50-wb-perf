import { da50 } from '@/data/da50';
import type { CalculationResult, LimitCheck } from '@/lib/types';
import { formatMass, type MassUnit } from '@/lib/units';

interface ResultsPanelProps {
  result: CalculationResult;
  checks: LimitCheck[];
  massUnit: MassUnit;
}

function passed(checks: LimitCheck[], label: string): boolean {
  return checks.find((c) => c.label === label)?.passed ?? false;
}

function StatusPill({ ok }: { ok: boolean }) {
  return <span className={ok ? 'pill' : 'pill bad'}>{ok ? 'within' : 'check'}</span>;
}

export function ResultsPanel({ result, checks, massUnit }: ResultsPanelProps) {
  const zfmOk = passed(checks, 'ZFM') && passed(checks, 'ZFM CG');
  const tomOk =
    passed(checks, 'TOM') && passed(checks, 'Min Flight Mass') && passed(checks, 'TOM CG');

  const rows = [
    { label: 'ZFM', c: result.zfm, ok: zfmOk },
    { label: 'TOM', c: result.tom, ok: tomOk },
  ];

  return (
    <div className="card">
      <div className="ct">
        <span>Results</span>
      </div>
      <table className="res">
        <thead>
          <tr>
            <th>Condition</th>
            <th>Mass {massUnit}</th>
            <th>CG m</th>
            <th>Moment</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th>{r.label}</th>
              <td>{formatMass(r.c.mass, massUnit)}</td>
              <td>{r.c.cg.toFixed(3)}</td>
              <td>{Math.round(r.c.moment)}</td>
              <td>
                <StatusPill ok={r.ok} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="limref">
        <span>MTOM {formatMass(da50.limits.mtom, massUnit)}</span>
        <span>MZFM {formatMass(da50.limits.maxZfm, massUnit)}</span>
        <span>Min flight {formatMass(da50.limits.minFlight, massUnit)}</span>
      </div>
    </div>
  );
}
