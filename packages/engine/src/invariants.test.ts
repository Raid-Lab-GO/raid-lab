// Overlay G & Etapa 05 — Mathematical, monotonicity, conservation, and degenerate-input invariants.
import { describe, expect, it } from 'vitest';
import {
  ALL_TYPES,
  CPM_TABLE,
  MOVES_MAP,
  POKEMON_MAP,
  attackerRates,
  buildSearchString,
  calculatePowerUpCost,
  calculateRaidBattle,
  computeCp,
  computeDamage,
  evaluatePvpSpread,
  getCPM,
  getEffectiveness,
  getPowerUpStepCost,
  getRaidTierInfo,
  rankPvpSpread,
  soloTimeline,
} from '.';
import { machampVsTyranitar } from './testFixtures';
import type { PowerUpVariant } from './powerUp';

const assertAllFinite = (obj: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'number') {
      expect(Number.isFinite(value), `Expected finite number for ${key}, got ${value}`).toBe(true);
    }
  }
};

describe('Overlay G — independent analytical oracle verification', () => {
  it('matches first-principles CP and per-hit damage formulas across levels and species', () => {
    const species = ['mewtwo', 'rayquaza_mega', 'blissey', 'shuckle', 'shedinja', 'magikarp'];
    for (const id of species) {
      const p = POKEMON_MAP[id];
      expect(p).toBeDefined();
      for (const lv of [1, 15, 20, 25, 30.5, 40, 50, 51]) {
        const cpm = CPM_TABLE[lv];
        const expectedCp = Math.max(
          10,
          Math.floor(((p.atk + 15) * Math.sqrt(p.def + 15) * Math.sqrt(p.sta + 15) * cpm * cpm) / 10)
        );
        expect(computeCp(p, lv, 15, 15, 15)).toBe(expectedCp);
      }
    }

    // Independent per-hit floor(0.5 * power * (atk / def) * mult) + 1 check.
    expect(computeDamage(100, 250, 180, 1.2 * 1.6)).toBe(Math.floor(0.5 * 100 * (250 / 180) * 1.92) + 1);
  });

  it('matches closed-form steady-state continuous energy equations with explicit tolerance', () => {
    const fast = MOVES_MAP['DRAGON_TAIL'];
    const charged = MOVES_MAP['OUTRAGE'];
    const fastDmg = 18;
    const chargedDmg = 142;
    const incomingDps = 14;
    const dodgeFraction = 0.15;

    const avail = 1 - dodgeFraction;
    const eDmg = 0.5 * incomingDps;
    const fe = fast.energy;
    const ce = charged.energy;
    const fd = fast.duration;
    const cd = charged.duration;

    const analyticalFastRate = (avail - (eDmg * cd) / ce) / (fd + (fe * cd) / ce);
    const analyticalChargedRate = (analyticalFastRate * fe + eDmg) / ce;
    const analyticalDps = analyticalFastRate * fastDmg + analyticalChargedRate * chargedDmg;

    const res = attackerRates(fast, fastDmg, charged, chargedDmg, incomingDps, dodgeFraction);
    expect(res.fastPerSec).toBeCloseTo(analyticalFastRate, 9);
    expect(res.chargedPerSec).toBeCloseTo(analyticalChargedRate, 9);
    expect(res.dps).toBeCloseTo(analyticalDps, 9);
  });
});

describe('Overlay G — monotonicity and algebraic conservation invariants', () => {
  it('CP is monotonically non-decreasing across all half-levels [1..51] and IVs [0..15]', () => {
    for (const id of ['mewtwo', 'azumarill', 'shuckle', 'shedinja']) {
      const p = POKEMON_MAP[id];
      let prevCp = 0;
      for (let half = 2; half <= 102; half++) {
        const cp = computeCp(p, half / 2, 15, 15, 15);
        expect(cp).toBeGreaterThanOrEqual(prevCp);
        prevCp = cp;
      }

      for (let iv = 0; iv < 15; iv++) {
        expect(computeCp(p, 40, iv + 1, 10, 10)).toBeGreaterThanOrEqual(computeCp(p, 40, iv, 10, 10));
        expect(computeCp(p, 40, 10, iv + 1, 10)).toBeGreaterThanOrEqual(computeCp(p, 40, 10, iv, 10));
        expect(computeCp(p, 40, 10, 10, iv + 1)).toBeGreaterThanOrEqual(computeCp(p, 40, 10, 10, iv));
      }
    }
  });

  it('type effectiveness stays bounded in [0.244140625, 2.56] and factors multiplicatively across all dual types', () => {
    for (const atk of ALL_TYPES) {
      for (let i = 0; i < ALL_TYPES.length; i++) {
        const d1 = ALL_TYPES[i];
        const single1 = getEffectiveness(atk, [d1]);
        expect(single1).toBeGreaterThanOrEqual(0.390625);
        expect(single1).toBeLessThanOrEqual(1.6);

        for (let j = i + 1; j < ALL_TYPES.length; j++) {
          const d2 = ALL_TYPES[j];
          const single2 = getEffectiveness(atk, [d2]);
          const dual = getEffectiveness(atk, [d1, d2]);
          expect(dual).toBeCloseTo(single1 * single2, 12);
          expect(dual).toBeGreaterThanOrEqual(0.390625 * 0.625 - 1e-12);
          expect(dual).toBeLessThanOrEqual(2.56 + 1e-12);
        }
      }
    }
  });

  it('Shadow, Friendship, Weather, Mega, and Party Power strictly preserve DPS monotonicity', () => {
    const base = calculateRaidBattle(
      machampVsTyranitar({ friendship: 1, weather: 'none', megaAllyBoost: 1, partyPower: 1 })
    )!;
    const shadow = calculateRaidBattle(machampVsTyranitar({ atkShadow: true }))!;
    const bestFriends = calculateRaidBattle(machampVsTyranitar({ friendship: 1.1 }))!;
    const weather = calculateRaidBattle(machampVsTyranitar({ weather: 'cloudy' }))!;
    const mega11 = calculateRaidBattle(machampVsTyranitar({ megaAllyBoost: 1.1 }))!;
    const mega13 = calculateRaidBattle(machampVsTyranitar({ megaAllyBoost: 1.3 }))!;
    const party2 = calculateRaidBattle(machampVsTyranitar({ partyPower: 2 }))!;
    const party3 = calculateRaidBattle(machampVsTyranitar({ partyPower: 3 }))!;
    const party4 = calculateRaidBattle(machampVsTyranitar({ partyPower: 4 }))!;

    expect(shadow.dps).toBeGreaterThan(base.dps);
    expect(shadow.ttf).toBeLessThan(base.ttf);
    expect(bestFriends.dps).toBeGreaterThanOrEqual(base.dps);
    expect(weather.dps).toBeGreaterThan(base.dps);
    expect(mega13.dps).toBeGreaterThan(mega11.dps);
    expect(mega11.dps).toBeGreaterThan(base.dps);
    expect(party2.dps).toBeGreaterThan(base.dps);
    expect(party3.dps).toBeGreaterThanOrEqual(party2.dps);
    expect(party4.dps).toBeGreaterThanOrEqual(party3.dps);
    expect(base.edps).toBeLessThanOrEqual(base.dps);
  });

  it('Power-up resource costs satisfy exact path additivity across intermediate levels', () => {
    const variants: PowerUpVariant[] = ['normal', 'shadow', 'lucky', 'purified'];
    for (const v of variants) {
      const a = calculatePowerUpCost(1, 25.5, v);
      const b = calculatePowerUpCost(25.5, 40, v);
      const c = calculatePowerUpCost(40, 50, v);
      const full = calculatePowerUpCost(1, 50, v);

      expect(a.steps + b.steps + c.steps).toBe(full.steps);
      expect(a.stardust + b.stardust + c.stardust).toBe(full.stardust);
      expect(a.candy + b.candy + c.candy).toBe(full.candy);
      expect(a.xlCandy + b.xlCandy + c.xlCandy).toBe(full.xlCandy);
    }
  });

  it('PvP Rank #1 spread always ranks 1st, respects CP league caps, and enforces ivFloor bounds (DEF-02)', () => {
    const medicham = POKEMON_MAP['medicham'];
    const anyRank = rankPvpSpread(medicham, 10, 10, 10, 'great', 50, 0);
    const best = anyRank.bestSpread;
    const verifyRank1 = rankPvpSpread(medicham, best.atkIV, best.defIV, best.staIV, 'great', 50, 0);

    expect(verifyRank1.rank).toBe(1);
    expect(verifyRank1.percentOfMax).toBeCloseTo(100, 5);
    expect(verifyRank1.spread.cp).toBeLessThanOrEqual(1500);

    // Lucky floor (12): passing 0/15/15 or 0/0/0 must never corrupt bestSpread or exceed totalSpreads (64).
    const azumarill = POKEMON_MAP['azumarill'];
    const luckyAzu = rankPvpSpread(azumarill, 0, 15, 15, 'great', 50, 12);
    expect(luckyAzu.totalSpreads).toBe(64);
    expect(luckyAzu.bestSpread.atkIV).toBeGreaterThanOrEqual(12);
    expect(luckyAzu.bestSpread.defIV).toBeGreaterThanOrEqual(12);
    expect(luckyAzu.bestSpread.staIV).toBeGreaterThanOrEqual(12);
    expect(luckyAzu.spread.atkIV).toBeGreaterThanOrEqual(12);
    expect(luckyAzu.rank).toBeGreaterThanOrEqual(1);
    expect(luckyAzu.rank).toBeLessThanOrEqual(64);
    expect(luckyAzu.percentOfMax).toBeLessThanOrEqual(100);

    const mewtwo = POKEMON_MAP['mewtwo'];
    const luckyMewtwoWorst = rankPvpSpread(mewtwo, 0, 0, 0, 'master', 50, 12);
    expect(luckyMewtwoWorst.rank).toBe(64);
    expect(luckyMewtwoWorst.bestSpread).toMatchObject({ atkIV: 15, defIV: 15, staIV: 15 });
  });
});

describe('Overlay G — degenerate, zero-power, and adversarial numeric inputs', () => {
  it('handles 0-power and 0-energy moves (Splash / Transform / Crush Claw) without division-by-zero or NaN', () => {
    const res = calculateRaidBattle(
      machampVsTyranitar({
        attackerId: 'ditto',
        atkFastId: 'TRANSFORM',
        atkChargedId: 'CRUSH_CLAW',
        defFastId: 'SPLASH',
        defChargedId: 'CRUSH_CLAW',
      })
    )!;
    expect(res).not.toBeNull();
    expect(res.fastDmg).toBe(1);
    expect(res.chargedDmgBase).toBe(1);
    expect(res.dps).toBeGreaterThan(0);
    assertAllFinite(res as unknown as Record<string, unknown>);
  });

  it('handles Shedinja (1 base stamina -> 10 HP floor) and Shuckle (extreme defense) cleanly', () => {
    const shedinja = calculateRaidBattle(
      machampVsTyranitar({
        attackerId: 'shedinja',
        atkFastId: 'SHADOW_CLAW',
        atkChargedId: 'SHADOW_SNEAK',
        staIV: 0,
      })
    )!;
    expect(shedinja.staStat).toBe(10);
    assertAllFinite(shedinja as unknown as Record<string, unknown>);

    const shuckle = calculateRaidBattle(
      machampVsTyranitar({
        defenderId: 'shuckle',
        defType1: 'Bug',
        defType2: 'Rock',
        defFastId: 'ROCK_THROW',
        defChargedId: 'STONE_EDGE',
      })
    )!;
    assertAllFinite(shuckle as unknown as Record<string, unknown>);
  });

  it('rejects NaN, Infinity, -Infinity, and out-of-domain bounds without leaking NaN or hanging', () => {
    const mewtwo = POKEMON_MAP['mewtwo'];

    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -999, 0, 999_999]) {
      expect(Number.isFinite(getCPM(bad))).toBe(true);
      expect(Number.isFinite(computeDamage(bad, bad, bad, bad))).toBe(true);
      expect(computeDamage(bad, bad, bad, bad)).toBeGreaterThanOrEqual(1);
      expect(Number.isFinite(computeCp(mewtwo, bad, bad, bad, bad))).toBe(true);

      const tier = getRaidTierInfo('custom', bad);
      assertAllFinite(tier as unknown as Record<string, unknown>);

      const solo = soloTimeline(bad, bad, bad);
      assertAllFinite(solo as unknown as Record<string, unknown>);

      const step = getPowerUpStepCost(bad, 'normal');
      assertAllFinite(step as unknown as Record<string, unknown>);

      const cost = calculatePowerUpCost(bad, bad, 'shadow');
      assertAllFinite(cost as unknown as Record<string, unknown>);

      const pvp = evaluatePvpSpread(mewtwo, bad, bad, bad, 1500, bad);
      assertAllFinite(pvp as unknown as Record<string, unknown>);
    }

    const ranked = rankPvpSpread(mewtwo, Number.NaN, Number.POSITIVE_INFINITY, -5, 'ultra', Number.NaN, Number.NaN);
    expect(Number.isFinite(ranked.rank)).toBe(true);
    expect(Number.isFinite(ranked.percentOfMax)).toBe(true);
    expect(ranked.totalSpreads).toBe(4096);

    // Hostile battle modifiers & search string non-finite numbers (DEF-03).
    const hostileBattle = calculateRaidBattle(
      machampVsTyranitar({ partyPower: -10, friendship: 100_000, megaAllyBoost: -5, dodgeBoss: -1 })
    )!;
    expect(hostileBattle.dps).toBeGreaterThan(0);
    expect(hostileBattle.tdo).toBeGreaterThan(0);
    assertAllFinite(hostileBattle as unknown as Record<string, unknown>);

    const search = buildSearchString({
      locale: 'pt',
      flags: ['threeStar'],
      minCp: Number.POSITIVE_INFINITY,
      maxCp: Number.NaN,
      ageDays: Number.POSITIVE_INFINITY,
    });
    expect(search).toBe('3*');
  });
});
