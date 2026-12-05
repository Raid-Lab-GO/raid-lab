export type PokemonType =
  | 'Normal'
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Electric'
  | 'Ice'
  | 'Fighting'
  | 'Poison'
  | 'Ground'
  | 'Flying'
  | 'Psychic'
  | 'Bug'
  | 'Rock'
  | 'Ghost'
  | 'Dragon'
  | 'Dark'
  | 'Steel'
  | 'Fairy';

export interface PokemonEvolution {
  id: string;
  candy?: number;
  tradeFree?: boolean;
  item?: string;
}

export interface Pokemon {
  id: string;
  name: string;
  dex?: number;
  familyId?: string;
  evolutions?: PokemonEvolution[];
  types: PokemonType[];
  atk: number;
  def: number;
  sta: number;
  quick: string[];
  charged: string[];
  /** Moves only available through Elite TMs or past events (legacy). */
  elite?: string[];
  released: boolean;
}

export interface Move {
  id: string;
  name: string;
  type: string;
  power: number;
  energy: number;
  duration: number;
  damageWindowStart?: number;
  damageWindowEnd?: number;
  category: 'fast' | 'charged';
}
