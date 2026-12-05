// Pure Weekly Action Plan: Free vs. Premium Pass verdicts & 1-click weekly counter Search String.
import { isMegaOrPrimal } from './modifiers';
import { getBossMovesets } from './moves';
import { rankTopCounters } from './rankings';
import { buildLobbySearchString, type SearchLocale } from './searchStrings';
import type { BattleConfig, Pokemon, RaidTier } from './types';

export type PassVerdict = 'premium' | 'free_daily' | 'dex_only';

export interface WeeklyBossInput {
  pokemon: Pokemon;
  raidTierCode: RaidTier;
  isShadow: boolean;
}

export interface WeeklyBossEntry extends WeeklyBossInput {
  passVerdict: PassVerdict;
}

export interface WeeklyActionPlan {
  bosses: WeeklyBossEntry[];
  topCounterIds: string[];
  weeklySearchString: string;
}

/** Deterministic pass priority verdict grounded in base stats, Mega/Primal value, and Shadow T5 tier. */
export function classifyRaidPassVerdict(pokemon: Pokemon, raidTierCode: RaidTier, isShadow: boolean): PassVerdict {
  if (
    pokemon.atk >= 245 ||
    (isMegaOrPrimal(pokemon) && pokemon.atk >= 240) ||
    (isShadow && raidTierCode === '5' && pokemon.atk >= 220)
  ) {
    return 'premium';
  }
  if (isMegaOrPrimal(pokemon) || raidTierCode === '4' || raidTierCode === '7' || pokemon.def >= 220) {
    return 'free_daily';
  }
  return 'dex_only';
}

const WEEKLY_FILTERS = {
  includeMega: true,
  oneMega: false,
  includeElite: true,
  includeShadow: true,
  includeUnreleased: false,
} as const;

/** Build the weekly raid pass verdicts and a 1-click counter Search String covering active high-tier bosses. */
export function buildWeeklyActionPlan(
  entries: readonly WeeklyBossInput[],
  locale: SearchLocale = 'pt'
): WeeklyActionPlan {
  const bosses: WeeklyBossEntry[] = entries.map((entry) => ({
    ...entry,
    passVerdict: classifyRaidPassVerdict(entry.pokemon, entry.raidTierCode, entry.isShadow),
  }));

  const featured = bosses
    .filter((b) => b.raidTierCode === '5' || b.raidTierCode === '6' || b.raidTierCode === '7' || b.raidTierCode === '4')
    .slice(0, 4);

  const counterSet = new Set<string>();
  for (const bossEntry of featured) {
    const boss = bossEntry.pokemon;
    const moveset = getBossMovesets(boss)[0];
    if (!moveset) continue;
    const cfg: BattleConfig = {
      attackerId: 'mewtwo',
      defenderId: boss.id,
      atkLevel: 40,
      atkIV: 15,
      defIV: 15,
      staIV: 15,
      atkFastId: 'PSYCHO_CUT',
      atkChargedId: 'PSYSTRIKE',
      atkShadow: false,
      defType1: boss.types[0],
      defType2: boss.types[1] ?? '',
      defFastId: moveset.fast.id,
      defChargedId: moveset.charged.id,
      bossShadow: bossEntry.isShadow,
      raidTier: bossEntry.raidTierCode,
      customHp: 15000,
      weather: 'none',
      friendship: 1,
      megaAllyBoost: 1,
      partyPower: 1,
      adventureEffect: 'none',
      dodgeBoss: 1,
    };
    const top = rankTopCounters(cfg, WEEKLY_FILTERS, 'edps', 40, 4);
    for (const c of top) {
      if (counterSet.size < 10) counterSet.add(c.pokemon.id);
    }
  }

  const topCounterIds = Array.from(counterSet);
  const weeklySearchString = buildLobbySearchString(topCounterIds, { locale });
  return { bosses, topCounterIds, weeklySearchString };
}
