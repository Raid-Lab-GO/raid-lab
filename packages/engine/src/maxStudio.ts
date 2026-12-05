// Pure Max Battle Tactical Studio math: 0.5s charger audit, Dmax->Gmax future-proofing & MP/Candy/XL cost ROI.
import { estimateMaxPhase, type MaxBoss, type MaxMoveKind, type MaxMoveLevel } from './maxBattle';
import type { MaxFighter } from './maxFight';
import { calculatePowerUpCost } from './powerUp';
import { computeDamage, getCPM } from './stats';
import { getEffectiveness, getSTAB } from './typeChart';
import type { Move } from './types';

export type MaxChargerSpeed = 'optimal' | 'moderate' | 'slow';

/** Canonical Gigantamax-capable species IDs for Dmax -> Gmax future-proofing alerts. */
export const GMAX_ELIGIBLE_SPECIES: ReadonlySet<string> = new Set([
  'venusaur',
  'charizard',
  'blastoise',
  'butterfree',
  'pikachu',
  'meowth',
  'machamp',
  'gengar',
  'kingler',
  'lapras',
  'eevee',
  'snorlax',
  'garbodor',
  'melmetal',
  'rillaboom',
  'cinderace',
  'inteleon',
  'corviknight',
  'orbeetle',
  'drednaw',
  'coalossal',
  'flapple',
  'appletun',
  'sandaconda',
  'toxtricity',
  'centiskorch',
  'hatterene',
  'grimmsnarl',
  'alcremie',
  'copperajah',
  'duraludon',
  'urshifu_single_strike',
  'urshifu_rapid_strike',
]);

/** Audit Fast Attack speed for Max Meter charging (0.5s = optimal 2 ticks/s). */
export function auditMaxChargerSpeed(fastDurationSec: number): MaxChargerSpeed {
  if (!Number.isFinite(fastDurationSec) || fastDurationSec <= 0.5) return 'optimal';
  if (fastDurationSec <= 1.0) return 'moderate';
  return 'slow';
}

/** Flag Dynamax investments that are powercrept by a Gigantamax form (+28.6% Lv.3 power: 450 vs 350). */
export function getMaxFutureProofAlert(
  pokemonId: string,
  kind: MaxMoveKind
): { hasGmaxPowercreep: boolean; powerGapPct: number } {
  const baseId = pokemonId.replace(/_shadow$/, '');
  if (kind === 'dynamax' && GMAX_ELIGIBLE_SPECIES.has(baseId)) {
    return { hasGmaxPowercreep: true, powerGapPct: ((450 - 350) / 350) * 100 };
  }
  return { hasGmaxPowercreep: false, powerGapPct: 0 };
}

export interface MaxInvestmentInput {
  fromLevel: number;
  toLevel: number;
  attackLevel: MaxMoveLevel;
  guardLevel: 0 | MaxMoveLevel;
  spiritLevel: 0 | MaxMoveLevel;
  kind: MaxMoveKind;
}

export interface MaxInvestmentCost {
  stardust: number;
  candy: number;
  xlCandy: number;
  maxParticles: number;
  minDaysAt800Mp: number;
  maxMoveDamageGainPct: number;
  levelDamageGainPct: number;
}

// Community-measured standard (non-legendary) Max Move costs.
const MAX_MOVE_UNLOCK = { mp: 400, candy: 50, xl: 0 };
const MAX_MOVE_LV2 = { mp: 600, candy: 100, xl: 0 };
const MAX_MOVE_LV3 = { mp: 800, candy: 0, xl: 40 };
const DAILY_MP_CAP = 800;

function moveUpgradeCost(target: 0 | MaxMoveLevel, startsUnlocked: boolean): { mp: number; candy: number; xl: number } {
  let mp = 0;
  let candy = 0;
  let xl = 0;
  if (target >= 1 && !startsUnlocked) {
    mp += MAX_MOVE_UNLOCK.mp;
    candy += MAX_MOVE_UNLOCK.candy;
  }
  if (target >= 2) {
    mp += MAX_MOVE_LV2.mp;
    candy += MAX_MOVE_LV2.candy;
  }
  if (target >= 3) {
    mp += MAX_MOVE_LV3.mp;
    xl += MAX_MOVE_LV3.xl;
  }
  return { mp, candy, xl };
}

const MAX_POWER_BY_KIND: Record<MaxMoveKind, Record<MaxMoveLevel, number>> = {
  dynamax: { 1: 250, 2: 300, 3: 350 },
  gigantamax: { 1: 350, 2: 400, 3: 450 },
};

/** Total Max Battle build cost (Stardust + Candy + Candy XL + Max Particles) and damage gain comparison. */
export function calculateMaxInvestmentCost(input: MaxInvestmentInput): MaxInvestmentCost {
  const fromLv = Math.min(50, Math.max(1, Number.isFinite(input.fromLevel) ? input.fromLevel : 20));
  const toLv = Math.min(50, Math.max(fromLv, Number.isFinite(input.toLevel) ? input.toLevel : 40));
  const powerUp = calculatePowerUpCost(fromLv, toLv, 'normal');
  const atkCost = moveUpgradeCost(input.attackLevel, true);
  const guardCost = moveUpgradeCost(input.guardLevel, false);
  const spiritCost = moveUpgradeCost(input.spiritLevel, false);

  const maxParticles = atkCost.mp + guardCost.mp + spiritCost.mp;
  const candy = powerUp.candy + atkCost.candy + guardCost.candy + spiritCost.candy;
  const xlCandy = powerUp.xlCandy + atkCost.xl + guardCost.xl + spiritCost.xl;

  const basePwr = MAX_POWER_BY_KIND[input.kind][1];
  const targetPwr = MAX_POWER_BY_KIND[input.kind][input.attackLevel];
  const maxMoveDamageGainPct = ((targetPwr - basePwr) / basePwr) * 100;
  const levelDamageGainPct = ((getCPM(toLv) - getCPM(fromLv)) / getCPM(fromLv)) * 100;

  return {
    stardust: powerUp.stardust,
    candy,
    xlCandy,
    maxParticles,
    minDaysAt800Mp: Math.ceil(maxParticles / DAILY_MP_CAP),
    maxMoveDamageGainPct,
    levelDamageGainPct,
  };
}

export interface MaxRotationSummary {
  chargerIndex: number;
  attackerIndex: number;
  chargerSpeed: MaxChargerSpeed;
  tankBurstRisk: boolean;
  attackerPhaseDamage: number;
}

/** Identify optimal 3-role Max rotation (0.5s Charger/Tank -> 3s Swap -> Max Attacker) and burst risks. */
export function buildMaxRotationPlan(
  party: readonly [MaxFighter, MaxFighter, MaxFighter],
  boss: MaxBoss & { baseAttack: number; attackCpm: number },
  bossMove: Pick<Move, 'type' | 'power'>
): MaxRotationSummary {
  const bossAtk = (boss.baseAttack + 15) * boss.attackCpm;
  let chargerIndex = 0;
  let bestChargerScore = -Infinity;
  let chargerBurstRisk = false;

  let attackerIndex = 0;
  let bestPhaseDamage = -1;

  party.forEach((fighter, idx) => {
    const speed = auditMaxChargerSpeed(fighter.fastMove.duration);
    const speedBonus = speed === 'optimal' ? 100 : speed === 'moderate' ? 40 : 0;
    const cpm = getCPM(fighter.level);
    const maxHp = Math.max(10, Math.floor((fighter.pokemon.sta + 15) * cpm));
    const def = (fighter.pokemon.def + 15) * cpm;
    const incoming = computeDamage(
      bossMove.power,
      bossAtk,
      def,
      getSTAB(bossMove.type, boss.types) * getEffectiveness(bossMove.type, fighter.pokemon.types)
    );
    const surviveHits = maxHp / Math.max(1, incoming);
    const score = speedBonus + surviveHits * 10;
    if (score > bestChargerScore) {
      bestChargerScore = score;
      chargerIndex = idx;
      chargerBurstRisk = incoming >= maxHp * 0.7;
    }

    const phaseDamage = estimateMaxPhase(fighter, boss, 3).phaseDamage;
    if (phaseDamage > bestPhaseDamage) {
      bestPhaseDamage = phaseDamage;
      attackerIndex = idx;
    }
  });

  return {
    chargerIndex,
    attackerIndex,
    chargerSpeed: auditMaxChargerSpeed(party[chargerIndex].fastMove.duration),
    tankBurstRisk: chargerBurstRisk,
    attackerPhaseDamage: bestPhaseDamage,
  };
}
