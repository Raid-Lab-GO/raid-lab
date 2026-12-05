/// <reference lib="webworker" />
// Runs the deterministic seeded Monte Carlo raid & lobby simulators off the main thread.
import {
  simulateLobbyPlan,
  simulateRaidMonteCarlo,
  type LobbyPlanConfig,
  type LobbyPlanResult,
  type MonteCarloResult,
  type MonteCarloScenario,
  type SavedTeamPokemon,
} from '@raid-lab/engine';

export type MonteCarloWorkerRequest =
  | {
      kind: 'raid';
      requestId: number;
      scenario: MonteCarloScenario;
    }
  | {
      kind: 'lobby';
      requestId: number;
      plan: LobbyPlanConfig;
      savedTeam: SavedTeamPokemon[];
      runs: number;
    };

export type MonteCarloWorkerResponse =
  | {
      kind: 'raid';
      requestId: number;
      result: MonteCarloResult | null;
    }
  | {
      kind: 'lobby';
      requestId: number;
      result: LobbyPlanResult | null;
    };

self.addEventListener('message', (event: MessageEvent<MonteCarloWorkerRequest>) => {
  const msg = event.data;
  if (msg.kind === 'lobby') {
    const result = simulateLobbyPlan(msg.plan, { savedTeam: msg.savedTeam, runs: msg.runs });
    const response: MonteCarloWorkerResponse = { kind: 'lobby', requestId: msg.requestId, result };
    self.postMessage(response);
    return;
  }
  const result = simulateRaidMonteCarlo(msg.scenario);
  const response: MonteCarloWorkerResponse = { kind: 'raid', requestId: msg.requestId, result };
  self.postMessage(response);
});
