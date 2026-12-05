// Independent calibration oracle checks vs. Pokémon GO mechanics & DialgaDex/Pokébattler behavior.
import { describe, expect, it } from 'vitest';
import { calculateRaidBattle, rankAttackerMovesets, simulateRaidMonteCarlo } from '.';
import { machampVsTyranitar } from './testFixtures';

describe('Math v2 calibration oracles', () => {
  it('does not inflate Mega Rayquaza or Mega Lucario solo DPS with a false self-1.3x boost', () => {
    const megaLucarioSolo = calculateRaidBattle(
      machampVsTyranitar({
        attackerId: 'lucario_mega',
        atkFastId: 'FORCE_PALM',
        atkChargedId: 'AURA_SPHERE',
        megaAllyBoost: 1,
      })
    )!;
    const megaLucarioWithAlly = calculateRaidBattle(
      machampVsTyranitar({
        attackerId: 'lucario_mega',
        atkFastId: 'FORCE_PALM',
        atkChargedId: 'AURA_SPHERE',
        megaAllyBoost: 1.3,
      })
    )!;
    expect(megaLucarioSolo.fastMega).toBe(1);
    expect(megaLucarioSolo.chargedMega).toBe(1);
    expect(megaLucarioWithAlly.dps).toBeGreaterThan(megaLucarioSolo.dps * 1.2);
  });

  it('penalizes glass cannons more heavily in eDPS than bulky attackers', () => {
    const glass = calculateRaidBattle(
      machampVsTyranitar({
        attackerId: 'gengar',
        atkFastId: 'SHADOW_CLAW',
        atkChargedId: 'SHADOW_BALL',
        defenderId: 'mewtwo',
        defType1: 'Psychic',
        defType2: '',
        defFastId: 'CONFUSION',
        defChargedId: 'PSYCHIC',
      })
    )!;
    const bulky = calculateRaidBattle(
      machampVsTyranitar({
        attackerId: 'tyranitar',
        atkFastId: 'BITE',
        atkChargedId: 'BRUTAL_SWING',
        defenderId: 'mewtwo',
        defType1: 'Psychic',
        defType2: '',
        defFastId: 'CONFUSION',
        defChargedId: 'PSYCHIC',
      })
    )!;
    const glassRelDrop = (glass.dps - glass.edps) / glass.dps;
    const bulkyRelDrop = (bulky.dps - bulky.edps) / bulky.dps;
    expect(glassRelDrop).toBeGreaterThan(bulkyRelDrop);
  });

  it('gives 0.5s fast moves a higher Party Power multiplier than slow fast moves', () => {
    const psychoCut = calculateRaidBattle(
      machampVsTyranitar({
        attackerId: 'mewtwo',
        atkFastId: 'PSYCHO_CUT',
        atkChargedId: 'PSYSTRIKE',
        defenderId: 'machamp',
        defType1: 'Fighting',
        defType2: '',
        defFastId: 'COUNTER',
        defChargedId: 'DYNAMIC_PUNCH',
        partyPower: 2,
      })
    )!;
    const confusion = calculateRaidBattle(
      machampVsTyranitar({
        attackerId: 'mewtwo',
        atkFastId: 'CONFUSION',
        atkChargedId: 'PSYSTRIKE',
        defenderId: 'machamp',
        defType1: 'Fighting',
        defType2: '',
        defFastId: 'COUNTER',
        defChargedId: 'DYNAMIC_PUNCH',
        partyPower: 2,
      })
    )!;
    expect(psychoCut.effectivePartyMult).toBeGreaterThan(confusion.effectivePartyMult);
    // Verify moveset ranking runs cleanly with Party Power active.
    const ranked = rankAttackerMovesets(
      machampVsTyranitar({
        attackerId: 'mewtwo',
        atkFastId: 'CONFUSION',
        atkChargedId: 'PSYSTRIKE',
        defenderId: 'machamp',
        defType1: 'Fighting',
        defType2: '',
        defFastId: 'COUNTER',
        defChargedId: 'DYNAMIC_PUNCH',
        partyPower: 2,
      })
    );
    expect(ranked.length).toBeGreaterThan(0);
  });

  it('keeps Monte Carlo Estimator aligned with analytical recommended trainers', () => {
    const cfg = machampVsTyranitar({ raidTier: '5' });
    const analytical = calculateRaidBattle(cfg)!;
    const mc = simulateRaidMonteCarlo({ config: cfg, trainerCount: analytical.recommended, runs: 100, seed: 2026 })!;
    expect(Math.abs(mc.estimator - analytical.recommended)).toBeLessThan(1.5);
  });
});
