// Runs seeded Monte Carlo raid simulation in a Web Worker with safe fallback.
import { useEffect, useRef, useState } from 'react';
import { simulateRaidMonteCarlo, type MonteCarloResult } from '@raid-lab/engine';
import type { BattleConfig } from '@raid-lab/engine/types';
import type { MonteCarloWorkerRequest, MonteCarloWorkerResponse } from './monteCarlo.worker';

export function useMonteCarloWorker(
  config: BattleConfig,
  trainerCount: number,
  runs = 200
): { result: MonteCarloResult | null; isUpdating: boolean } {
  const [state, setState] = useState<{ result: MonteCarloResult | null; isUpdating: boolean }>({
    result: null,
    isUpdating: true,
  });
  const workerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(0);

  useEffect(() => {
    if (typeof Worker === 'undefined') return undefined;
    try {
      const worker = new Worker(new URL('./monteCarlo.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (event: MessageEvent<MonteCarloWorkerResponse>) => {
        if (event.data.kind !== 'raid' || event.data.requestId !== reqIdRef.current) return;
        setState({ result: event.data.result, isUpdating: false });
      };
      workerRef.current = worker;
      return () => {
        worker.terminate();
        workerRef.current = null;
      };
    } catch {
      workerRef.current = null;
      return undefined;
    }
  }, []);

  useEffect(() => {
    const requestId = ++reqIdRef.current;
    const scenario = { config, trainerCount, runs };
    const worker = workerRef.current;
    if (worker) {
      setState((prev) => ({ ...prev, isUpdating: true }));
      const payload: MonteCarloWorkerRequest = { kind: 'raid', requestId, scenario };
      worker.postMessage(payload);
      return;
    }
    const syncResult = simulateRaidMonteCarlo(scenario);
    setState({ result: syncResult, isUpdating: false });
  }, [config, trainerCount, runs]);

  return state;
}
