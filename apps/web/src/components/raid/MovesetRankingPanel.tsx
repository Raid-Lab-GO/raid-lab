// Movesets tab: every moveset of the current attacker ranked against the boss.
import React from 'react';
import { ArrowRight, CheckCircle2, Trophy } from 'lucide-react';
import type { MovesetRankEntry, Pokemon } from '@raid-lab/engine/types';
import { localizeMoveName, localizePokemonName, TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { PokemonIcon } from '@raid-lab/ui';
import { TypeIcon } from '@raid-lab/ui';
import { isEliteMove } from '@raid-lab/engine';
import { InfoTip } from '@raid-lab/ui';
import { LegacyBadge } from '@raid-lab/ui';

interface MovesetRankingPanelProps {
  attacker: Pokemon;
  defender: Pokemon;
  isShadow: boolean;
  locale: Locale;
  rankings: MovesetRankEntry[];
  onApplyMoveset: (fastId: string, chargedId: string) => void;
}

export const MovesetRankingPanel: React.FC<MovesetRankingPanelProps> = ({
  attacker,
  defender,
  isShadow,
  locale,
  rankings,
  onApplyMoveset,
}) => {
  const t = TRANSLATIONS[locale];
  const bestEdps = rankings[0]?.edps || 1;
  const attackerName = localizePokemonName(attacker.name, locale);
  const defenderName = localizePokemonName(defender.name, locale);

  return (
    <section className="glass-panel p-6 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-900/[0.07] dark:border-white/[0.08]">
        <div className="flex items-center gap-3.5">
          <PokemonIcon
            pokemonId={attacker.id}
            name={attackerName}
            primaryType={attacker.types[0]}
            size={48}
            isShadow={isShadow}
          />
          <div>
            <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              <Trophy size={18} className="shrink-0 text-sky-600 dark:text-sky-400" />
              <span>{t.rankingTitle(attackerName, defenderName)}</span>
              <InfoTip text={t.info.movesetRanking} label={t.navMovesets} />
            </h2>
          </div>
        </div>
      </div>

      {rankings.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">{t.rankingEmpty}</div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-900/[0.07] dark:border-white/[0.08] text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 pr-3 w-10">#</th>
                <th className="py-3 px-3">{t.colFast}</th>
                <th className="py-3 px-3">{t.colCharged}</th>
                <th className="py-3 px-3 text-right">{t.raidV2.edpsLabel}</th>
                <th className="py-3 px-3 text-right">{t.colBestPct}</th>
                <th className="py-3 px-3 text-right">TDO</th>
                <th className="py-3 px-3 text-right">TTW</th>
                <th className="py-3 pl-3 text-right">{t.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/[0.05] dark:divide-white/[0.06] text-sm">
              {rankings.map((item, idx) => {
                const relPct = (item.edps / bestEdps) * 100;
                return (
                  <tr
                    key={`${item.fastMove.id}-${item.chargedMove.id}`}
                    className={`transition-colors ${
                      item.isCurrent
                        ? 'bg-sky-500/10 dark:bg-sky-400/12'
                        : 'hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-3 pr-3 font-mono text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <TypeIcon type={item.fastMove.type} size={18} locale={locale} />
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {localizeMoveName(item.fastMove.id, item.fastMove.name, locale)}
                        </span>
                        {isEliteMove(attacker, item.fastMove.id) && <LegacyBadge locale={locale} />}
                        {item.fastSTAB > 1 && (
                          <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">STAB</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <TypeIcon type={item.chargedMove.type} size={18} locale={locale} />
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {localizeMoveName(item.chargedMove.id, item.chargedMove.name, locale)}
                        </span>
                        {isEliteMove(attacker, item.chargedMove.id) && <LegacyBadge locale={locale} />}
                        {item.chargedSTAB > 1 && (
                          <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">STAB</span>
                        )}
                        {item.partyPowerShifted && (
                          <span
                            title={t.raidV2.partyPowerShiftTooltip}
                            className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/12 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300"
                          >
                            {t.raidV2.partyPowerShiftBadge}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
                      {item.edps.toFixed(1)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {relPct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                      {item.tdo.toFixed(0)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {item.timeToWin.toFixed(1)}s
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {item.isCurrent ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={14} />
                          {t.active}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onApplyMoveset(item.fastMove.id, item.chargedMove.id)}
                          className="glass-control inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-sky-500/40"
                        >
                          <span>{t.apply}</span>
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
