import { describe, expect, it } from 'vitest';
import { buildDefaultLobbyPlan, sanitizeLobbyPlan, simulateLobbyPlan } from './lobbyPlanner';
import { machampVsTyranitar } from './testFixtures';

describe('lobbyPlanner pure engine', () => {
  it('builds a ready-to-run Duo plan and simulates Party Power scaling', () => {
    const base = buildDefaultLobbyPlan(machampVsTyranitar({ raidTier: '5' }));
    expect(base.trainers).toHaveLength(2);
    expect(base.partyPowerEnabled).toBe(true);

    const withPP = simulateLobbyPlan(base, { runs: 80, seed: 42 })!;
    const withoutPP = simulateLobbyPlan({ ...base, partyPowerEnabled: false }, { runs: 80, seed: 42 })!;
    expect(withPP.effectivePartySize).toBe(2);
    expect(withoutPP.effectivePartySize).toBe(1);
    expect(withPP.mc.timeToWin.mean).toBeLessThan(withoutPP.mc.timeToWin.mean);
  });

  it('uses saved Box roster when trainer enables useBox', () => {
    const plan = buildDefaultLobbyPlan(machampVsTyranitar({ raidTier: '5' }));
    plan.trainers[0].useBox = true;
    const savedTeam = [
      {
        id: 'b1',
        pokemonId: 'lucario',
        level: 40,
        atkIV: 15,
        defIV: 15,
        staIV: 15,
        fastMoveId: 'FORCE_PALM',
        chargedMoveId: 'AURA_SPHERE',
        isShadow: false,
        createdAt: 1,
      },
    ];
    const res = simulateLobbyPlan(plan, { savedTeam, runs: 50, seed: 10 })!;
    expect(res).not.toBeNull();
    expect(res.mc.winRate).toBeGreaterThan(0);
  });

  it('sanitizes hostile, malformed, and out-of-range lobby payloads safely', () => {
    const fallback = buildDefaultLobbyPlan(machampVsTyranitar());
    expect(sanitizeLobbyPlan(null, fallback)).toEqual(fallback);
    const cleaned = sanitizeLobbyPlan(
      {
        bossId: '__proto__',
        raidTier: 'invalid',
        weather: 'tornado',
        friendship: 99,
        megaLobbyBoost: 5,
        purifiedGems: -10,
        superMegaShields: 999,
        trainers: [{ label: '   ', pokemonId: 'nope', level: 999, fastMoveId: 'bad', chargedMoveId: 'bad' }],
      },
      fallback
    );
    expect(cleaned.bossId).toBe(fallback.bossId);
    expect(cleaned.raidTier).toBe(fallback.raidTier);
    expect(cleaned.weather).toBe(fallback.weather);
    expect(cleaned.friendship).toBe(fallback.friendship);
    expect(cleaned.megaLobbyBoost).toBe(fallback.megaLobbyBoost);
    expect(cleaned.purifiedGems).toBe(0);
    expect(cleaned.superMegaShields).toBe(12);
    expect(cleaned.trainers[0].level).toBe(51);
    expect(cleaned.trainers[0].label).toBe('P1');
  });

  it('returns null for unknown boss or empty trainers', () => {
    const plan = buildDefaultLobbyPlan(machampVsTyranitar());
    expect(simulateLobbyPlan({ ...plan, bossId: 'nope' })).toBeNull();
    expect(simulateLobbyPlan({ ...plan, trainers: [] })).toBeNull();
  });
});
