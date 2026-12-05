import { describe, expect, it } from 'vitest';
import { buildDefaultLobbyPlan, simulateLobbyPlan } from '@raid-lab/engine';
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
    expect(lobbyPlanFromHash(`#l=${'a'.repeat(9000)}`, base)).toBeNull();
  });

  it('preserves embedded boxSlots in #l= so a recipient with an empty Box gets the exact same simulation', () => {
    const base = buildDefaultLobbyPlan(DEFAULT_CONFIG);
    base.trainers[0].useBox = true;
    base.trainers[0].boxSlots = [
      {
        pokemonId: 'lucario',
        level: 40,
        ivs: [15, 14, 15],
        fastMoveId: 'FORCE_PALM',
        chargedMoveId: 'AURA_SPHERE',
        isShadow: false,
      },
    ];
    const hash = lobbyPlanToHash(base);
    const decoded = lobbyPlanFromHash(hash, buildDefaultLobbyPlan(DEFAULT_CONFIG))!;
    expect(decoded.trainers[0].boxSlots).toEqual(base.trainers[0].boxSlots);
    const senderRes = simulateLobbyPlan(base, { savedTeam: [], runs: 40, seed: 99 })!;
    const receiverRes = simulateLobbyPlan(decoded, { savedTeam: [], runs: 40, seed: 99 })!;
    expect(receiverRes.mc.winRate).toBe(senderRes.mc.winRate);
    expect(receiverRes.mc.timeToWin.p50).toBe(senderRes.mc.timeToWin.p50);
  });
});
