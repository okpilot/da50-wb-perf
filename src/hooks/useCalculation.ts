import { useCallback, useMemo } from 'react';
import { da50 } from '@/data/da50';
import { calculateLoadingCondition } from '@/lib/calculations';
import type { AircraftConfig, LoadingEntry, LoadingState } from '@/lib/types';
import { useLocalStorage } from './useLocalStorage';

const initialConfig: AircraftConfig = {
  bemMass: da50.defaultBem.mass,
  bemCg: da50.defaultBem.cg,
};

function buildInitialEntries(): LoadingEntry[] {
  return da50.stations.map((s) => ({ stationId: s.id, mass: 0 }));
}

const initialLoading: LoadingState = {
  entries: buildInitialEntries(),
  takeoffFuelUsg: 0,
  tripFuelUsg: 0,
};

export function useCalculation() {
  const [config, setConfig, resetConfig] = useLocalStorage<AircraftConfig>(
    'da50-wb-config',
    initialConfig,
  );
  const [loading, setLoading, resetLoading] = useLocalStorage<LoadingState>(
    'da50-wb-loading',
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

  const setTakeoffFuel = useCallback((usg: number) => {
    setLoading((prev) => ({ ...prev, takeoffFuelUsg: usg }));
  }, [setLoading]);

  const setTripFuel = useCallback((usg: number) => {
    setLoading((prev) => ({ ...prev, tripFuelUsg: usg }));
  }, [setLoading]);

  const resetAll = useCallback(() => {
    resetConfig();
    resetLoading();
  }, [resetConfig, resetLoading]);

  const result = useMemo(
    () => calculateLoadingCondition(config, loading, da50),
    [config, loading],
  );

  return {
    config,
    loading,
    result,
    setBemMass,
    setBemCg,
    setStationMass,
    setTakeoffFuel,
    setTripFuel,
    resetAll,
  };
}
