import { describe, expect, it } from 'vitest';
import { rankAttackerMovesets } from './rankings';
import { machampVsTyranitar } from './testFixtures';

describe('rankAttackerMovesets', () => {
  const ranking = rankAttackerMovesets(machampVsTyranitar());

  it('lists every fast × charged pair, best eDPS first', () => {
    expect(ranking.length).toBe(3 * 8);
    for (let i = 1; i < ranking.length; i++) expect(ranking[i - 1].edps).toBeGreaterThanOrEqual(ranking[i].edps);
  });

  it('marks the selected moveset and Elite TM moves', () => {
    const current = ranking.filter((e) => e.isCurrent);
    expect(current).toHaveLength(1);
    expect(current[0].fastMove.id).toBe('COUNTER');
    expect(current[0].chargedMove.id).toBe('DYNAMIC_PUNCH');
    expect(ranking.find((e) => e.fastMove.id === 'KARATE_CHOP')?.usesElite).toBe(true);
  });

  it('puts a Fighting moveset on top against Tyranitar', () => {
    expect(ranking[0].fastMove.type.toLowerCase()).toBe('fighting');
    expect(ranking[0].chargedMove.type.toLowerCase()).toBe('fighting');
  });

  it('returns nothing for unknown Pokémon or boss moves', () => {
    expect(rankAttackerMovesets(machampVsTyranitar({ attackerId: 'nope' }))).toEqual([]);
    expect(rankAttackerMovesets(machampVsTyranitar({ defFastId: 'NOPE' }))).toEqual([]);
  });
});
