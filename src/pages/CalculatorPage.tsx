import { AircraftConfig } from '@/components/AircraftConfig';
import { LoadingTable } from '@/components/LoadingTable';
import { CGEnvelopeChart } from '@/components/CGEnvelopeChart';
import { CalculationBreakdown } from '@/components/CalculationBreakdown';
import { useCalculation } from '@/hooks/useCalculation';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';

export function CalculatorPage() {
  const {
    config,
    loading,
    result,
    setBemMass,
    setBemCg,
    setStationMass,
    setTakeoffFuel,
    setTripFuel,
    resetAll,
  } = useCalculation();

  const hasLoading =
    result.zfm.mass !== config.bemMass || result.tom.mass !== result.zfm.mass;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">DA50 C Mass & Balance</h1>
            <p className="text-sm text-muted-foreground">
              AFM Doc. #9.01.01-E Rev. 20
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={resetAll} aria-label="Reset all data">
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <AircraftConfig
          config={config}
          onBemMassChange={setBemMass}
          onBemCgChange={setBemCg}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <LoadingTable
            config={config}
            loading={loading}
            result={result}
            hasLoading={hasLoading}
            onStationMassChange={setStationMass}
            onTakeoffFuelChange={setTakeoffFuel}
            onTripFuelChange={setTripFuel}
          />
          <div className="lg:sticky lg:top-6">
            <CGEnvelopeChart config={config} result={result} />
          </div>
        </div>

        {hasLoading && (
          <CalculationBreakdown config={config} loading={loading} result={result} />
        )}

        <Separator />
        <footer className="text-center text-xs text-muted-foreground pb-4 space-y-2">
          <p>
            For training purposes only. Always verify all data with the Aircraft Flight Manual for your specific aircraft.
          </p>
          <p>
            The pilot-in-command is solely responsible for verifying mass and balance before every flight.
          </p>
        </footer>
      </main>
    </div>
  );
}
