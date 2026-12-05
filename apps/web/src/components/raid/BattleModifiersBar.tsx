// Battle modifiers card: weather, friendship, Mega ally boost, Party Power, adventure effects and dodging.
import React from 'react';
import { Ban, Cloud, CloudFog, CloudRain, CloudSun, Shield, Snowflake, Sun, Wind } from 'lucide-react';
import type { AdventureEffect, BattleConfig, WeatherCondition } from '@raid-lab/engine/types';
import { TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { MEGA_ALLY_BOOSTS, WEATHER_BOOSTED_TYPES, WEATHER_CONDITIONS } from '@raid-lab/engine';
import {
  AdventureEffectIcon,
  FriendshipHeartIcon,
  MegaHelixIcon,
  PartyPowerIcon,
  WeatherBoostIcon,
} from '@raid-lab/ui';
import { TypeIcon } from '@raid-lab/ui';
import { FieldLabel } from '@raid-lab/ui';
import { GlassSelect, type GlassSelectOption } from '@raid-lab/ui';
import { SegmentedControl } from '@raid-lab/ui';

interface BattleModifiersBarProps {
  config: BattleConfig;
  locale: Locale;
  onChange: (patch: Partial<BattleConfig>) => void;
}

const WEATHER_ICONS: Record<WeatherCondition, React.ReactNode> = {
  none: <Ban size={20} className="text-slate-400" />,
  sunny: <Sun size={20} className="text-amber-500" />,
  rainy: <CloudRain size={20} className="text-sky-500" />,
  partly_cloudy: <CloudSun size={20} className="text-amber-500" />,
  cloudy: <Cloud size={20} className="text-slate-500 dark:text-slate-300" />,
  windy: <Wind size={20} className="text-teal-500" />,
  snow: <Snowflake size={20} className="text-cyan-500" />,
  fog: <CloudFog size={20} className="text-slate-500 dark:text-slate-300" />,
};

// Game master FRIENDSHIP_LEVEL_* attack bonus, plus the 1.12x Forever Friends tier.
const FRIENDSHIP_LEVELS = [1, 1.03, 1.05, 1.07, 1.1, 1.12] as const;

export const BattleModifiersBar: React.FC<BattleModifiersBarProps> = ({ config, locale, onChange }) => {
  const t = TRANSLATIONS[locale];

  const weatherOptions: GlassSelectOption<WeatherCondition>[] = WEATHER_CONDITIONS.map((w) => ({
    value: w,
    label: w === 'none' ? t.weatherNone : t.weatherNames[w],
    icon: WEATHER_ICONS[w],
    detail:
      w === 'none' ? (
        '1.0×'
      ) : (
        <span className="inline-flex items-center gap-1 align-middle">
          {WEATHER_BOOSTED_TYPES[w].map((type) => (
            <TypeIcon key={type} type={type} size={14} locale={locale} />
          ))}
          <span className="ml-0.5">1.2×</span>
        </span>
      ),
  }));

  const friendshipNames = [
    t.friendshipNone,
    t.friendshipGood,
    t.friendshipGreat,
    t.friendshipUltra,
    t.friendshipBest,
    t.friendshipForever,
  ];
  const friendshipOptions: GlassSelectOption<number>[] = FRIENDSHIP_LEVELS.map((value, i) => ({
    value,
    label: friendshipNames[i],
    icon: <FriendshipHeartIcon size={20} filled={value > 1} />,
    detail: `${value.toFixed(2)}×`,
  }));

  const adventureOptions: { label: string; value: AdventureEffect }[] = [
    { label: t.adventureNone, value: 'none' },
    { label: t.adventureBlade, value: 'blade' },
    { label: t.adventureBash, value: 'bash' },
  ];

  return (
    <section className="glass-panel relative z-20 has-[[aria-expanded=true]]:z-40 p-5" aria-label={t.modifiersAria}>
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col gap-2">
          <FieldLabel icon={<WeatherBoostIcon size={16} />} label={t.weatherBoost} info={t.info.weather} />
          <GlassSelect
            value={config.weather}
            options={weatherOptions}
            onChange={(weather) => onChange({ weather })}
            ariaLabel={t.weatherBoost}
          />
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel
            icon={<FriendshipHeartIcon size={15} filled={config.friendship > 1} />}
            label={t.friendship}
            info={t.info.friendship}
          />
          <GlassSelect
            value={config.friendship}
            options={friendshipOptions}
            onChange={(friendship) => onChange({ friendship })}
            ariaLabel={t.friendship}
          />
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel icon={<MegaHelixIcon size={16} />} label={t.megaAllyBoost} info={t.info.megaAlly} />
          <SegmentedControl
            value={config.megaAllyBoost}
            options={MEGA_ALLY_BOOSTS.map((v) => ({ value: v, label: v === 1 ? t.megaOff : `${v}×` }))}
            onChange={(megaAllyBoost) => onChange({ megaAllyBoost })}
            ariaLabel={t.megaAllyBoost}
            activeClassName={(v) =>
              v === 1
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'bg-gradient-to-r from-sky-500 via-purple-500 to-rose-500 text-white shadow-xs'
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel icon={<PartyPowerIcon size={16} />} label={t.partyPower} info={t.raidV2.partyPowerInfo} />
          <SegmentedControl
            value={config.partyPower}
            options={[
              { label: t.partyOff, value: 1 },
              { label: t.raidV2.party2p, value: 2 },
              { label: t.raidV2.party3p, value: 3 },
              { label: t.raidV2.party4p, value: 4 },
            ]}
            onChange={(partyPower) => onChange({ partyPower })}
            ariaLabel={t.partyPower}
            activeClassName={(v) =>
              v === 1
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'bg-sky-700 text-white shadow-xs dark:bg-sky-600'
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel icon={<AdventureEffectIcon size={16} />} label={t.adventureEffect} info={t.info.adventure} />
          <SegmentedControl
            value={config.adventureEffect}
            options={adventureOptions}
            onChange={(adventureEffect) => onChange({ adventureEffect })}
            ariaLabel={t.adventureEffect}
            activeClassName={(v) =>
              v === 'none'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'bg-indigo-600 text-white shadow-xs dark:bg-indigo-500'
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel
            icon={<Shield size={15} className="text-emerald-600 dark:text-emerald-400" />}
            label={t.dodgeCharged}
            info={t.info.dodge}
          />
          <SegmentedControl
            value={config.dodgeBoss}
            options={[
              { label: t.no, value: 1 },
              { label: t.yesDodge, value: 0.25 },
            ]}
            onChange={(dodgeBoss) => onChange({ dodgeBoss })}
            ariaLabel={t.dodgeCharged}
            activeClassName={(v) =>
              v === 1
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'bg-emerald-600 text-white shadow-xs dark:bg-emerald-500'
            }
          />
        </div>
      </div>
    </section>
  );
};
