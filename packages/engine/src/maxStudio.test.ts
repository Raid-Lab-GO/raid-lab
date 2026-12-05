import { describe, expect, it } from 'vitest';
import {
  auditMaxChargerSpeed,
  buildMaxRotationPlan,
  calculateMaxInvestmentCost,
  getMaxFutureProofAlert,
} from './maxStudio';
import { MOVES_MAP, POKEMON_MAP } from './gameData';
import type { MaxFighter } from './maxFight';

describe('maxStudio pure tactical engine', () => {
  it('audits Fast Attack speed for Max Meter charging', () => {
    expect(auditMaxChargerSpeed(0.5)).toBe('optimal');
    expect(auditMaxChargerSpeed(1.0)).toBe('moderate');
    expect(auditMaxChargerSpeed(1.5)).toBe('slow');
  });

  it('flags Dmax species with Gigantamax powercreep (+28.6%) and clears Gmax or non-Gmax species', () => {
    const venusaurDmax = getMaxFutureProofAlert('venusaur', 'dynamax');
    expect(venusaurDmax.hasGmaxPowercreep).toBe(true);
    expect(venusaurDmax.powerGapPct).toBeCloseTo(28.57, 1);

    expect(getMaxFutureProofAlert('rillaboom', 'gigantamax').hasGmaxPowercreep).toBe(false);
    expect(getMaxFutureProofAlert('metagross', 'dynamax').hasGmaxPowercreep).toBe(false);
  });

  it('calculates exact Max Particles, daily 800 MP cap days, Stardust, Candy and XL Candy', () => {
    const cost = calculateMaxInvestmentCost({
      fromLevel: 20,
      toLevel: 40,
      attackLevel: 3,
      guardLevel: 2,
      spiritLevel: 0,
      kind: 'dynamax',
    });
    // Attack Lv 1->3: 600+800 = 1400 MP; Guard 0->2: 400+600 = 1000 MP => 2400 MP (3 days at 800/day)
    expect(cost.maxParticles).toBe(2400);
    expect(cost.minDaysAt800Mp).toBe(3);
    expect(cost.xlCandy).toBe(40);
    expect(cost.stardust).toBe(225_000);
    expect(cost.maxMoveDamageGainPct).toBeCloseTo(40, 1);
    expect(cost.levelDamageGainPct).toBeGreaterThan(25);
  });

  it('selects optimal 0.5s charger and highest Max phase attacker in 3-slot rotation', () => {
    const rillaboom: MaxFighter = {
      pokemon: POKEMON_MAP.rillaboom,
      level: 40,
      attackIv: 15,
      type: 'Grass',
      kind: 'gigantamax',
      moveLevel: 3,
      fastMove: MOVES_MAP.RAZOR_LEAF,
    };
    const blastoise: MaxFighter = {
      pokemon: POKEMON_MAP.blastoise,
      level: 40,
      attackIv: 15,
      type: 'Water',
      kind: 'gigantamax',
      moveLevel: 3,
      fastMove: MOVES_MAP.WATER_GUN, // 0.5s optimal!
    };
    const charizard: MaxFighter = {
      pokemon: POKEMON_MAP.charizard,
      level: 40,
      attackIv: 15,
      type: 'Fire',
      kind: 'gigantamax',
      moveLevel: 3,
      fastMove: MOVES_MAP.AIR_SLASH,
    };
    const boss = {
      types: POKEMON_MAP.inteleon.types,
      baseDefense: POKEMON_MAP.inteleon.def,
      defenseCpm: 0.9,
      baseAttack: POKEMON_MAP.inteleon.atk,
      attackCpm: 0.81,
      hp: 100_000,
    };
    const plan = buildMaxRotationPlan([rillaboom, blastoise, charizard], boss, MOVES_MAP.SURF);
    expect(plan.chargerIndex).toBe(1); // Blastoise with 0.5s Water Gun
    expect(plan.chargerSpeed).toBe('optimal');
    expect(plan.attackerIndex).toBe(0); // Rillaboom Gmax Grass vs Water
    expect(plan.attackerPhaseDamage).toBeGreaterThan(1500);
  });
});
