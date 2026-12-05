import { describe, expect, it } from 'vitest';
import { buildDefaultLobbyPlan } from '@raid-lab/engine';
import { DEFAULT_CONFIG } from '../../../state/defaultConfig';
import { hasLobbyHash, lobbyPlanFromHash, lobbyPlanToHash } from './lobbyUrl';

describe('lobbyUrl #l= hash serialization', () => {
  it('round-trips a valid LobbyPlanConfig and rejects malformed hashes', () => {
    const base = buildDefaultLobbyPlan(DEFAULT_CONFIG);
    base.trainers[0].label = 'Hiago';
    base.megaLobbyBoost = 1.3;
    const hash = lobbyPlanToHash(base);
    expect(hasLobbyHash(hash)).toBe(true);
    const decoded = lobbyPlanFromHash(hash, base);
    expect(decoded).toEqual(base);

    expect(hasLobbyHash('#s=abc')).toBe(false);
    expect(lobbyPlanFromHash('#l=!!!not-base64!!!', base)).toBeNull();
    expect(lobbyPlanFromHash(`#l=${'a'.repeat(5000)}`, base)).toBeNull();
  });
});
