import { useEffect, useRef, useState } from 'react';
import { useCalculation } from '@/hooks/useCalculation';
import { useTheme } from '@/hooks/useTheme';
import type { FuelUnit, MassUnit } from '@/lib/units';
import { LoadingPanel } from '@/components/LoadingPanel';
import { CGEnvelopeChart } from '@/components/CGEnvelopeChart';
import { ResultsPanel } from '@/components/ResultsPanel';
import { LoadingSheet } from '@/components/LoadingSheet';
import { AfmModal } from '@/components/AfmModal';

const NAV = ['Mass & Bal', 'Takeoff', 'Climb', 'Cruise', 'Landing', 'Summary', 'Setup'];

export function CalculatorPage() {
  const {
    config,
    loading,
    result,
    checks,
    massFor,
    setBemMass,
    setBemCg,
    setStationMass,
    setBlockFuel,
    setTaxiFuel,
    resetAll,
  } = useCalculation();
  const { toggleTheme } = useTheme();

  const [massUnit, setMassUnit] = useState<MassUnit>('kg');
  const [fuelUnit, setFuelUnit] = useState<FuelUnit>('USG');
  const [view, setView] = useState<'env' | 'table'>('env');
  const [afmOpen, setAfmOpen] = useState(false);

  // Scale the fixed 1280×1080 board to fit the viewport (kiosk-style), exactly
  // as the approved mockup does.
  const boardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fit = () => {
      const b = boardRef.current;
      if (!b) return;
      const s = Math.min(1, (window.innerWidth - 32) / 1280, (window.innerHeight - 32) / 1080);
      b.style.transform = `scale(${s})`;
      const parent = b.parentElement;
      if (parent) parent.style.height = `${1080 * s + 16}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  return (
    <div className="pad-root">
      <div className="board" ref={boardRef}>
        <header>
          <div className="brand">
            <b>DA50 RG</b>
            <span>Performance Pad</span>
          </div>
          <nav>
            {NAV.map((label) => (
              <a
                key={label}
                className={label === 'Mass & Bal' ? 'on' : ''}
                href="#"
                onClick={(e) => e.preventDefault()}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="hctrl">
            <button className="iconbtn" type="button" onClick={toggleTheme} title="Toggle light / dark">
              ◐
            </button>
            <button className="iconbtn" type="button" onClick={resetAll} title="Reset">
              ⟲
            </button>
          </div>
        </header>

        <div className="body">
          <div className="col-l">
            <LoadingPanel
              massFor={massFor}
              setStationMass={setStationMass}
              blockFuelUsg={loading.blockFuelUsg}
              setBlockFuel={setBlockFuel}
              massUnit={massUnit}
              fuelUnit={fuelUnit}
              setMassUnit={setMassUnit}
              setFuelUnit={setFuelUnit}
              onOpenAfm={() => setAfmOpen(true)}
            />
          </div>

          <div className="col-r">
            {view === 'env' ? (
              <div className="envview">
                <CGEnvelopeChart result={result} />
                <ResultsPanel result={result} checks={checks} massUnit={massUnit} />
              </div>
            ) : (
              <LoadingSheet
                config={config}
                loading={loading}
                result={result}
                checks={checks}
                massFor={massFor}
                massUnit={massUnit}
                fuelUnit={fuelUnit}
                setBemMass={setBemMass}
                setBemCg={setBemCg}
                setTaxiFuel={setTaxiFuel}
              />
            )}

            <div className="vbtns">
              <button className={view === 'env' ? 'on' : ''} type="button" onClick={() => setView('env')}>
                CG Envelope
              </button>
              <button className={view === 'table' ? 'on' : ''} type="button" onClick={() => setView('table')}>
                Table view
              </button>
            </div>
          </div>
        </div>

        <AfmModal open={afmOpen} onClose={() => setAfmOpen(false)} />

        <div className="disc">
          For training &amp; reference only — always verify against the official AFM for your aircraft. ©
          Oleksandr Konovalov
        </div>
      </div>
    </div>
  );
}
