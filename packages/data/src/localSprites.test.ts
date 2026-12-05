import { describe, expect, it } from 'vitest';
import { getPokemonArtworkUrls, getPokemonSpriteUrls, OFFICIAL_ARTWORK_BASE_URL, toShowdownSlug } from './localSprites';

describe('localSprites slug & fallback chain', () => {
  it('maps special, regional, Mega, Primal, and Shadow species to Showdown slugs', () => {
    expect(toShowdownSlug('zacian_crowned_sword')).toBe('zacian-crowned');
    expect(toShowdownSlug('raichu_alolan_shadow')).toBe('raichu-alola');
    expect(toShowdownSlug('weezing_galarian')).toBe('weezing-galar');
    expect(toShowdownSlug('typhlosion_hisuian')).toBe('typhlosion-hisui');
    expect(toShowdownSlug('wooper_paldean')).toBe('wooper-paldea');
    expect(toShowdownSlug('charizard_mega_y')).toBe('charizard-megay');
    expect(toShowdownSlug('rayquaza_mega')).toBe('rayquaza-mega');
    expect(toShowdownSlug('kyogre_primal')).toBe('kyogre-primal');
    expect(toShowdownSlug('giratina_origin')).toBe('giratina-origin');
    expect(toShowdownSlug('landorus_therian')).toBe('landorus-therian');
    expect(toShowdownSlug('lycanroc_midnight')).toBe('lycanroc-midnight');
    expect(toShowdownSlug('oricorio_sensu')).toBe('oricorio-sensu');
    expect(toShowdownSlug('unfezant_female')).toBe('unfezant-f');
  });

  it('builds local WebP + Showdown HOME/dex fallback URLs', () => {
    const rayUrls = getPokemonSpriteUrls('rayquaza_mega');
    expect(rayUrls[0]).toMatch(/^\/sprites\/.*\.webp$/);
    expect(rayUrls).toContain('https://play.pokemonshowdown.com/sprites/home/rayquaza-mega.png');
    expect(rayUrls).toContain('https://play.pokemonshowdown.com/sprites/home/rayquaza.png');
    expect(rayUrls).toContain('https://play.pokemonshowdown.com/sprites/dex/rayquaza-mega.png');

    const shadowUrls = getPokemonSpriteUrls('mewtwo_shadow');
    expect(shadowUrls[0]).toMatch(/^\/sprites\/.*\.webp$/);
  });
});

describe('getPokemonArtworkUrls (ADR-008 HD Official Artwork chain)', () => {
  it('resolves base species and shadow variants to PokeAPI Official Artwork with local fallback', () => {
    const mewtwo = getPokemonArtworkUrls('mewtwo', 150);
    expect(mewtwo[0]).toBe(`${OFFICIAL_ARTWORK_BASE_URL}/150.png`);
    expect(mewtwo.some((u) => u.startsWith('/sprites/'))).toBe(true);

    const shadow = getPokemonArtworkUrls('mewtwo_shadow', 150);
    expect(shadow[0]).toBe(`${OFFICIAL_ARTWORK_BASE_URL}/150.png`);
  });

  it('resolves mapped Mega and Primal forms to exact PokeAPI variety IDs', () => {
    expect(getPokemonArtworkUrls('mewtwo_mega_y', 150)[0]).toBe(`${OFFICIAL_ARTWORK_BASE_URL}/10044.png`);
    expect(getPokemonArtworkUrls('groudon_primal', 383)[0]).toBe(`${OFFICIAL_ARTWORK_BASE_URL}/10078.png`);
    expect(getPokemonArtworkUrls('rayquaza_mega', 384)[0]).toBe(`${OFFICIAL_ARTWORK_BASE_URL}/10079.png`);
  });

  it('falls back cleanly for GO-only or unmapped forms without serving wrong base art first', () => {
    const armored = getPokemonArtworkUrls('mewtwo_armored', 150);
    expect(armored[0]).not.toBe(`${OFFICIAL_ARTWORK_BASE_URL}/150.png`);
    expect(armored.some((u) => u.startsWith('/sprites/'))).toBe(true);
  });
});
