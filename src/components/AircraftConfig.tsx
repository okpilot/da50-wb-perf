import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { calculateMoment } from '@/lib/calculations';
import type { AircraftConfig as AircraftConfigType } from '@/lib/types';

interface Props {
  config: AircraftConfigType;
  onBemMassChange: (mass: number) => void;
  onBemCgChange: (cg: number) => void;
}

export function AircraftConfig({ config, onBemMassChange, onBemCgChange }: Props) {
  const bemMoment = calculateMoment(config.bemMass, config.bemCg);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">
          Aircraft Configuration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-w-md">
          <Label className="text-sm font-medium text-muted-foreground">
            Basic Empty Mass
          </Label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label htmlFor="bem-mass" className="text-xs">Mass (kg)</Label>
              <Input
                id="bem-mass"
                type="number"
                step="0.1"
                className="font-mono tabular-nums"
                value={config.bemMass || ''}
                onChange={(e) => onBemMassChange(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="bem-cg" className="text-xs">CG (m)</Label>
              <Input
                id="bem-cg"
                type="number"
                step="0.001"
                className="font-mono tabular-nums"
                value={config.bemCg || ''}
                onChange={(e) => onBemCgChange(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label className="text-xs">Moment (kgm)</Label>
              <Input value={bemMoment.toFixed(1)} disabled className="bg-muted font-mono tabular-nums" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Enter the empty mass and CG from your aircraft's current Mass and Balance Report.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
