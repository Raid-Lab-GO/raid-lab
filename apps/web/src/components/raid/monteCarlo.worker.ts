/// <reference lib="webworker" />
// Runs the deterministic seeded Monte Carlo raid simulator off the main thread.
import { simulateRaidMonteCarlo, type MonteCarloResult, type MonteCarloScenario } from '@raid-lab/engine';

export interface MonteCarloWorkerRequest {
  requestId: number;
  scenario: MonteCarloScenario;
}

export interface MonteCarloWorkerResponse {
  requestId: number;
  result: MonteCarloResult | null;
}

self.addEventListener('message', (event: MessageEvent<MonteCarloWorkerRequest>) => {
  const { requestId, scenario } = event.data;
  const result = simulateRaidMonteCarlo(scenario);
  const response: MonteCarloWorkerResponse = { requestId, result };
  self.postMessage(response);
});
