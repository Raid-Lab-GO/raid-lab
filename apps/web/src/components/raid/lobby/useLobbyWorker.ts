// Runs Lobby Planner Monte Carlo simulation in a Web Worker with safe synchronous fallback.
import { useEffect, useRef, useState } from 'react';
import { simulateLobbyPlan, type LobbyPlanConfig, type LobbyPlanResult, type SavedTeamPokemon } from '@raid-lab/engine';
import type { MonteCarloWorkerRequest, MonteCarloWorkerResponse } from '../monteCarlo.worker';

export function useLobbyWorker(
  plan: LobbyPlanConfig,
  savedTeam: SavedTeamPokemon[],
  runs = 160
): { result: LobbyPlanResult | null; isUpdating: boolean } {
  const [state, setState] = useState<{ result: LobbyPlanResult | null; isUpdating: boolean }>({
    result: null,
    isUpdating: true,
  });
  const workerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(0);

  useEffect(() => {
    if (typeof Worker === 'undefined') return undefined;
    try {
      const worker = new Worker(new URL('../monteCarlo.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (event: MessageEvent<MonteCarloWorkerResponse>) => {
        if (event.data.kind !== 'lobby' || event.data.requestId !== reqIdRef.current) return;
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
    const worker = workerRef.current;
    if (worker) {
      setState((prev) => ({ ...prev, isUpdating: true }));
      const payload: MonteCarloWorkerRequest = { kind: 'lobby', requestId, plan, savedTeam, runs };
      worker.postMessage(payload);
      return;
    }
    const syncResult = simulateLobbyPlan(plan, { savedTeam, runs });
    setState({ result: syncResult, isUpdating: false });
  }, [plan, savedTeam, runs]);

  return state;
}
