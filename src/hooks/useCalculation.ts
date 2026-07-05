import { useCallback, useMemo } from 'react';
import { da50 } from '@/data/da50';
import { calculateLoadingCondition, runLimitChecks } from '@/lib/calculations';
import type { AircraftConfig, LoadingEntry, LoadingState } from '@/lib/types';
import { useLocalStorage } from './useLocalStorage';

const initialConfig: AircraftConfig = {
  bemMass: da50.defaultBem.mass,
  bemCg: da50.defaultBem.cg,
};

// First-load scenario mirrors the AFM worked example so the tool opens on a
// populated, verifiable loading case (matches the approved design mockup).
// Reset returns here. BEM stays an editable example — every airframe differs.
const exampleMasses: Record<string, number> = {
  'front-left': 85,
  'front-right': 82,
  'rear-left': 40,
  'rear-center': 0,
  'rear-right': 38,
  'baggage-fwd': 10,
  'baggage-aft': 0,
};

function buildInitialEntries(): LoadingEntry[] {
  return da50.stations.map((s) => ({
    stationId: s.id,
    mass: exampleMasses[s.id] ?? 0,
  }));
}

const initialLoading: LoadingState = {
  entries: buildInitialEntries(),
  blockFuelUsg: 33,
  taxiFuelUsg: 1,
};

export function useCalculation() {
  const [config, setConfig, resetConfig] = useLocalStorage<AircraftConfig>(
    'da50-wb-config',
    initialConfig,
  );
  const [loading, setLoading, resetLoading] = useLocalStorage<LoadingState>(
    'da50-wb-loading-v2',
    initialLoading,
  );

  const setBemMass = useCallback((mass: number) => {
    setConfig((c) => ({ ...c, bemMass: mass }));
  }, [setConfig]);

  const setBemCg = useCallback((cg: number) => {
    setConfig((c) => ({ ...c, bemCg: cg }));
  }, [setConfig]);

  const setStationMass = useCallback((stationId: string, mass: number) => {
    setLoading((prev) => ({
      ...prev,
      entries: prev.entries.map((e) =>
        e.stationId === stationId ? { ...e, mass } : e,
      ),
    }));
  }, [setLoading]);

  const setBlockFuel = useCallback((usg: number) => {
    setLoading((prev) => ({ ...prev, blockFuelUsg: usg }));
  }, [setLoading]);

  const setTaxiFuel = useCallback((usg: number) => {
    setLoading((prev) => ({ ...prev, taxiFuelUsg: usg }));
  }, [setLoading]);

  const resetAll = useCallback(() => {
    resetConfig();
    resetLoading();
  }, [resetConfig, resetLoading]);

  const result = useMemo(
    () => calculateLoadingCondition(config, loading, da50),
    [config, loading],
  );

  const checks = useMemo(
    () => runLimitChecks(result, da50, loading),
    [result, loading],
  );

  const massFor = useCallback(
    (stationId: string) =>
      loading.entries.find((e) => e.stationId === stationId)?.mass ?? 0,
    [loading],
  );

  return {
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
  };
}
