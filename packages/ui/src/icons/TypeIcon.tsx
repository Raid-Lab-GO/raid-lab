// Vector type emblems inspired by Pokémon GO circular type badges: palette, glyphs and pt-BR/en labels.
import React from 'react';
import type { PokemonType } from '@raid-lab/engine/types';
import { normalizeType } from '@raid-lab/engine';
import { TYPE_NAMES, type Locale } from '@raid-lab/i18n';

export const TYPE_META: Record<PokemonType, { color: string; bgTint: string; labelPt: string }> = {
  Normal: { color: '#9299A1', bgTint: 'rgba(146, 153, 161, 0.14)', labelPt: 'Normal' },
  Fire: { color: '#F08030', bgTint: 'rgba(240, 128, 48, 0.14)', labelPt: 'Fogo' },
  Water: { color: '#539DDF', bgTint: 'rgba(83, 157, 223, 0.14)', labelPt: 'Água' },
  Grass: { color: '#5FBD58', bgTint: 'rgba(95, 189, 88, 0.14)', labelPt: 'Planta' },
  Electric: { color: '#E5C531', bgTint: 'rgba(229, 197, 49, 0.16)', labelPt: 'Elétrico' },
  Ice: { color: '#64C2B3', bgTint: 'rgba(100, 194, 179, 0.14)', labelPt: 'Gelo' },
  Fighting: { color: '#D3425F', bgTint: 'rgba(211, 66, 95, 0.14)', labelPt: 'Lutador' },
  Poison: { color: '#B763CF', bgTint: 'rgba(183, 99, 207, 0.14)', labelPt: 'Venenoso' },
  Ground: { color: '#DA7C4D', bgTint: 'rgba(218, 124, 77, 0.14)', labelPt: 'Terrestre' },
  Flying: { color: '#8FA8DD', bgTint: 'rgba(143, 168, 221, 0.14)', labelPt: 'Voador' },
  Psychic: { color: '#F85888', bgTint: 'rgba(248, 88, 136, 0.14)', labelPt: 'Psíquico' },
  Bug: { color: '#92BC2C', bgTint: 'rgba(146, 188, 44, 0.15)', labelPt: 'Inseto' },
  Rock: { color: '#C9B57B', bgTint: 'rgba(201, 181, 123, 0.16)', labelPt: 'Pedra' },
  Ghost: { color: '#5F6DBC', bgTint: 'rgba(95, 109, 188, 0.14)', labelPt: 'Fantasma' },
  Dragon: { color: '#0C69C8', bgTint: 'rgba(12, 105, 200, 0.14)', labelPt: 'Dragão' },
  Dark: { color: '#595761', bgTint: 'rgba(89, 87, 97, 0.16)', labelPt: 'Sombrio' },
  Steel: { color: '#5695A3', bgTint: 'rgba(86, 149, 163, 0.16)', labelPt: 'Aço' },
  Fairy: { color: '#EE90E6', bgTint: 'rgba(238, 144, 230, 0.14)', labelPt: 'Fada' },
};

/** Original vector glyphs inspired by the 18 Pokémon GO circular type emblems. */
function TypeGlyph({ type }: { type: PokemonType }) {
  switch (type) {
    case 'Normal':
      return (
        <>
          <circle cx="12" cy="12" r="6.1" fill="none" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </>
      );
    case 'Fire':
      return (
        <path
          d="M12.9 4.5c.3 2.5-1.5 4-1.5 5.8 0 1 .7 1.7 1.6 1.7 1.3 0 2.1-1.3 2.1-2.8 2 1.5 3.1 3.5 3.1 5.6 0 3.3-2.6 5.7-6.1 5.7s-6.1-2.4-6.1-5.7c0-2.9 1.8-5.3 4-7.4.9-.9 2-1.9 2.9-2.9zm-.8 13.7c1.6 0 2.7-1.1 2.7-2.6 0-1.1-.6-2-1.4-2.7-.2 1-.9 1.6-1.7 1.6-.9 0-1.5-.6-1.5-1.5 0-.4.1-.8.3-1.2-.9.9-1.4 2-1.4 3.2 0 1.8 1.3 3.2 3 3.2z"
          fill="currentColor"
        />
      );
    case 'Water':
      return (
        <path
          d="M12 4.4c-3.1 4.1-5.7 7.4-5.7 10.2a5.7 5.7 0 0 0 11.4 0c0-2.8-2.6-6.1-5.7-10.2zm-1.6 12.1a2.7 2.7 0 0 1-2.2-2.4c0-.5.4-.9.9-.9s.9.4.9.9c0 .7.5 1.2 1.1 1.3.5.1.8.6.7 1-.1.4-.5.7-1 .6l-.4-.5z"
          fill="currentColor"
        />
      );
    case 'Grass':
      return (
        <path
          d="M18.6 5.4c-5.8.1-11.2 3.3-11.8 9.2-.1 1.1.2 2.2.8 3.1l4.4-4.4-1.4 5.2c.8.3 1.7.4 2.6.4 5.3 0 8.4-5 8.4-10.7 0-1-.1-1.9-.3-2.8h-2.7z"
          fill="currentColor"
        />
      );
    case 'Electric':
      return <path d="M13.8 4.4L7 13.2h4.6l-1.3 6.4 6.8-8.8h-4.6l1.3-6.4z" fill="currentColor" />;
    case 'Ice':
      return (
        <path
          d="M12 4.3l2.6 4.4-2.6 2.5-2.6-2.5L12 4.3zm6.6 3.8l-2.6 4.4-2.8-1 1.4-2.6 4-.8zm-13.2 0l4 .8 1.4 2.6-2.8 1-2.6-4.4zM12 19.7l-2.6-4.4 2.6-2.5 2.6 2.5-2.6 4.4zm6.6-3.8l-4-.8-1.4-2.6 2.8-1 2.6 4.4zm-13.2 0l2.6-4.4 2.8 1-1.4 2.6-4 .8z"
          fill="currentColor"
        />
      );
    case 'Fighting':
      return (
        <path
          d="M7.6 11.4c0-2.8 2.2-5 5.1-5 2.6 0 4.8 1.8 5.2 4.3.2 1.2.1 2.5-.3 3.6-.8 2.1-2.8 3.6-5.2 3.6H9.8c-1.2 0-2.2-1-2.2-2.2v-4.3zm-1.9 1.8c0-1.1.9-2 2-2v4.6c-1.1 0-2-.9-2-2v-.6z"
          fill="currentColor"
        />
      );
    case 'Poison':
      return (
        <>
          <circle cx="9.2" cy="9.4" r="2.6" fill="currentColor" />
          <circle cx="15.1" cy="9.6" r="2.2" fill="currentColor" />
          <circle cx="12.2" cy="14.9" r="3.4" fill="currentColor" />
        </>
      );
    case 'Ground':
      return <path d="M4.4 17.4L7.7 9.8h2.5l-2.5 7.6H4.4zm5.1 0L13.3 6.8h3.5l2.8 10.6H9.5z" fill="currentColor" />;
    case 'Flying':
      return (
        <path
          d="M19.2 6.4c-5.4.2-9.8 2.4-13.4 6.2l2.8.5c-1.2 1.1-2.1 2.2-2.8 3.4 3.8-.3 7.5-1.7 10.6-4.6l-2.1-.3c2-1.4 3.6-3.1 4.9-5.2z"
          fill="currentColor"
        />
      );
    case 'Psychic':
      return (
        <>
          <circle cx="12" cy="12" r="6.8" fill="none" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="12" cy="12" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </>
      );
    case 'Bug':
      return (
        <path
          d="M9.1 5.6l1.3 2h3.2l1.3-2 1.3.9-1.1 1.7c1.8 1 3 2.9 3 5.2 0 3.2-2.7 5.7-6.1 5.7s-6.1-2.5-6.1-5.7c0-2.3 1.2-4.2 3-5.2L7.8 6.5l1.3-.9zm2.3 4.8v6.8h1.2v-6.8h-1.2z"
          fill="currentColor"
        />
      );
    case 'Rock':
      return (
        <path
          d="M5.4 14.2L8.9 6.6h5.8l3.5 5.4-2.7 5.8H7.8l-2.4-3.6zm4.7-5.4L7.7 13.5h5.2l1.9-4.7h-4.7z"
          fill="currentColor"
        />
      );
    case 'Ghost':
      return (
        <path
          d="M12 5c-3.8 0-6.8 3-6.8 6.8 0 2.5 1.3 4.7 3.3 5.9l1.2-1.7 1.2 1.8 1.1-1.7 1.1 1.7 1.2-1.8 1.2 1.7c2-1.2 3.3-3.4 3.3-5.9C18.8 8 15.8 5 12 5zm-2.4 6.7c-.8 0-1.5-.7-1.5-1.5h3c0 .8-.7 1.5-1.5 1.5zm4.8 0c-.8 0-1.5-.7-1.5-1.5h3c0 .8-.7 1.5-1.5 1.5z"
          fill="currentColor"
        />
      );
    case 'Dragon':
      return (
        <path
          d="M16.2 5.6c-2.8-.7-5.9.3-7.6 2.7-1.7 2.3-2 5.4-.7 8l3-1.8c-.5-1.3-.2-2.9.8-4 1-1.1 2.7-1.4 4.1-.9l-2.1 2.5 4.2 1.7c1-3.1.5-6.4-1.7-8.2zM8.5 17.4c2.1 1.8 5.3 2 7.8.5l-2-2.4c-1.4.7-3.1.5-4.2-.5l-1.6 2.4z"
          fill="currentColor"
        />
      );
    case 'Dark':
      return (
        <path
          d="M15.1 5.6a6.4 6.4 0 1 0 0 12.8 6.3 6.3 0 0 0 2.8-.7 5.3 5.3 0 0 1-2.4.6c-3 0-5.4-2.4-5.4-5.4s2.4-5.4 5.4-5.4c.8 0 1.6.2 2.4.6a6.3 6.3 0 0 0-2.8-.7z"
          fill="currentColor"
        />
      );
    case 'Steel':
      return (
        <path
          d="M12 4.8l6.3 3.6v7.2L12 19.2l-6.3-3.6V8.4L12 4.8zm0 3.9a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6z"
          fill="currentColor"
        />
      );
    case 'Fairy':
      return (
        <>
          <path d="M12 4.4l1.9 5.3L19.2 12l-5.3 2.3L12 19.6l-1.9-5.3L4.8 12l5.3-2.3L12 4.4z" fill="currentColor" />
          <circle cx="6.2" cy="6.6" r="1.1" fill="currentColor" />
          <circle cx="17.8" cy="17.4" r="1.1" fill="currentColor" />
        </>
      );
  }
}

interface TypeIconProps {
  type: string;
  size?: number;
  locale?: Locale;
  className?: string;
}

export const TypeIcon: React.FC<TypeIconProps> = ({ type, size = 20, locale = 'pt', className = '' }) => {
  const normalized = normalizeType(type);
  const meta = TYPE_META[normalized];
  const localizedName = TYPE_NAMES[locale][normalized];

  return (
    <span
      role="img"
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-white shadow-xs ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: meta.color,
      }}
      title={localizedName}
      aria-label={localizedName}
    >
      <svg
        viewBox="0 0 24 24"
        width={Math.round(size * 0.74)}
        height={Math.round(size * 0.74)}
        className="block"
        aria-hidden="true"
      >
        <TypeGlyph type={normalized} />
      </svg>
    </span>
  );
};

interface TypeInlineListProps {
  types: string[];
  iconSize?: number;
  showText?: boolean;
  locale?: Locale;
  className?: string;
}

/**
 * Unboxed typographic Type display (zero-pill metadata discipline).
 * Shows crisp official Pokémon GO circular type emblem + clean text label.
 */
export const TypeInlineList: React.FC<TypeInlineListProps> = ({
  types,
  iconSize = 18,
  showText = true,
  locale = 'pt',
  className = '',
}) => {
  const validTypes = types.filter(Boolean);
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {validTypes.map((t, index) => {
        const normalized = normalizeType(t);
        const localizedName = TYPE_NAMES[locale][normalized];
        return (
          <React.Fragment key={`${normalized}-${index}`}>
            {index > 0 && (
              <span className="text-slate-400 dark:text-slate-600 select-none" aria-hidden="true">
                ·
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
              <TypeIcon type={normalized} size={iconSize} locale={locale} />
              {showText && <span>{localizedName}</span>}
            </span>
          </React.Fragment>
        );
      })}
    </span>
  );
};
