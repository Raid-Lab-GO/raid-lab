// Battle-wide multipliers: weather boost and Mega/Primal boost.
import { normalizeType } from './typeChart';
import type { Pokemon, PokemonType, WeatherCondition } from './types';

// Weather boost: 1.2x, only for moves whose type the current weather boosts
// (game master WEATHER_AFFINITY_* / WEATHER_BONUS_SETTINGS.attackBonusMultiplier).
export const WEATHER_BOOST_MULTIPLIER = 1.2;

export const WEATHER_CONDITIONS: WeatherCondition[] = [
  'none',
  'sunny',
  'rainy',
  'partly_cloudy',
  'cloudy',
  'windy',
  'snow',
  'fog',
];

export const WEATHER_BOOSTED_TYPES: Record<WeatherCondition, PokemonType[]> = {
  none: [],
  sunny: ['Fire', 'Grass', 'Ground'],
  rainy: ['Water', 'Electric', 'Bug'],
  partly_cloudy: ['Normal', 'Rock'],
  cloudy: ['Fairy', 'Fighting', 'Poison'],
  windy: ['Dragon', 'Flying', 'Psychic'],
  snow: ['Ice', 'Steel'],
  fog: ['Dark', 'Ghost'],
};

export function getWeatherMultiplier(moveType: string, weather: WeatherCondition): number {
  const boosted = WEATHER_BOOSTED_TYPES[weather] ?? [];
  return boosted.includes(normalizeType(moveType)) ? WEATHER_BOOST_MULTIPLIER : 1;
}

// Mega / Primal boost (game master MEGA_EVO_SETTINGS / PRIMAL_EVO_SETTINGS):
// while a Mega is in the battle, every attacker gets 1.1x, and moves that share
// a type with the Mega get 1.3x. Primals boost a fixed set of types instead of
// their own typing. Boosts from several Megas don't stack: the best one applies.
export const MEGA_BOOST_SAME_TYPE = 1.3;
export const MEGA_BOOST_OTHER_TYPE = 1.1;

const PRIMAL_BOOST_TYPES: Record<string, PokemonType[]> = {
  kyogre_primal: ['Water', 'Electric', 'Bug'],
  groudon_primal: ['Fire', 'Grass', 'Ground'],
  rayquaza_mega: ['Dragon', 'Flying', 'Psychic'],
};

export function isMegaOrPrimal(pokemon: Pick<Pokemon, 'id'>): boolean {
  return pokemon.id.includes('_mega') || pokemon.id.includes('_primal');
}

/** Types that a Mega/Primal boosts to 1.3x, or null if it isn't one. */
export function getMegaBoostTypes(pokemon: Pokemon): PokemonType[] | null {
  if (!isMegaOrPrimal(pokemon)) return null;
  return PRIMAL_BOOST_TYPES[pokemon.id] ?? pokemon.types;
}

/** Values the Mega ally switch can take: off, another-type boost, same-type boost. */
export const MEGA_ALLY_BOOSTS = [1, MEGA_BOOST_OTHER_TYPE, MEGA_BOOST_SAME_TYPE] as const;

/**
 * Mega boost for one move. In Pokémon GO, a Mega or Primal never boosts its
 * own attacks — it only boosts other trainers in the lobby. Therefore, an
 * attacker receives a Mega boost strictly from an ally Mega (`allyBoost`: 1,
 * 1.1 or 1.3).
 */
export function getMegaMultiplier(_moveType: string, _attacker: Pokemon, allyBoost = 1): number {
  if (!Number.isFinite(allyBoost) || allyBoost < 1) return 1;
  return Math.min(MEGA_BOOST_SAME_TYPE, allyBoost);
}
