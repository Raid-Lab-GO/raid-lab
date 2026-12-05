// Visual 3-Step Max Rotation Guide + Total Max Investment Cost & Max Particle ROI Simulator.
import React, { useMemo, useState } from 'react';
import { AlertTriangle, Coins, Repeat } from 'lucide-react';
import {
  buildMaxRotationPlan,
  calculateMaxInvestmentCost,
  type MaxFighter,
  type MaxMoveKind,
  type MaxMoveLevel,
} from '@raid-lab/engine';
import { TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { SegmentedControl } from '@raid-lab/ui';
import type { PlannerBoss, PlannerPokemon } from './MaxPlanner';

interface MaxTacticalStudioProps {
  locale: Locale;
  boss: PlannerBoss;
  party: readonly [MaxFighter, MaxFighter, MaxFighter];
  partyNames: readonly [string, string, string];
  selectedKind: MaxMoveKind;
  roster?: PlannerPokemon[];
}

export const MaxTacticalStudio: React.FC<MaxTacticalStudioProps> = ({
  locale,
  boss,
  party,
  partyNames,
  selectedKind,
}) => {
  const t = TRANSLATIONS[locale];
  const ms = t.maxStudio;
  const r = t.roi;
  const num = (v: number) => v.toLocaleString(t.numberLocale);

  const [targetLevel, setTargetLevel] = useState<number>(40);
  const [attackLevel, setAttackLevel] = useState<MaxMoveLevel>(3);
  const [guardLevel, setGuardLevel] = useState<0 | MaxMoveLevel>(2);
  const [spiritLevel, setSpiritLevel] = useState<0 | MaxMoveLevel>(0);

  const rotation = useMemo(() => buildMaxRotationPlan(party, boss, boss.moves[0]), [party, boss]);
  const cost = useMemo(
    () =>
      calculateMaxInvestmentCost({
        fromLevel: 20,
        toLevel: targetLevel,
        attackLevel,
        guardLevel,
        spiritLevel,
        kind: selectedKind,
      }),
    [targetLevel, attackLevel, guardLevel, spiritLevel, selectedKind]
  );

  const chargerName = partyNames[rotation.chargerIndex];
  const attackerName = partyNames[rotation.attackerIndex];

  return (
    <div className="space-y-5">
      {/* 3-Step Visual Max Rotation Guide */}
      <section className="glass-panel border-rose-700/25 dark:border-rose-300/25 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Repeat size={16} className="text-rose-600 dark:text-rose-400" />
            <span>{ms.rotationTitle}</span>
          </h2>
          {rotation.tankBurstRisk && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
              <AlertTriangle size={12} />
              <span>{ms.tankBurstWarning}</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-[16px] border border-slate-900/[0.08] dark:border-white/[0.1] bg-white/50 dark:bg-white/[0.03] p-3.5 space-y-1.5">
            <div className="text-xs font-extrabold text-sky-700 dark:text-sky-300">{ms.step1Title}</div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ms.step1Body(chargerName)}</p>
          </div>

          <div className="rounded-[16px] border border-slate-900/[0.08] dark:border-white/[0.1] bg-white/50 dark:bg-white/[0.03] p-3.5 space-y-1.5">
            <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">{ms.step2Title}</div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ms.step2Body(attackerName)}</p>
          </div>

          <div className="rounded-[16px] border border-slate-900/[0.08] dark:border-white/[0.1] bg-white/50 dark:bg-white/[0.03] p-3.5 space-y-1.5">
            <div className="text-xs font-extrabold text-rose-700 dark:text-rose-300">{ms.step3Title}</div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {ms.step3Body(attackerName, num(rotation.attackerPhaseDamage))}
            </p>
          </div>
        </div>
      </section>

      {/* Total Max Investment Cost & MP ROI Simulator */}
      <section className="glass-panel p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Coins size={16} className="text-amber-600 dark:text-amber-400" />
            <span>{ms.costTitle}</span>
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{ms.costSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{ms.targetLevel}</span>
            <SegmentedControl
              value={targetLevel}
              options={[30, 40, 50].map((v) => ({ value: v, label: `${v}` }))}
              onChange={setTargetLevel}
              ariaLabel={ms.targetLevel}
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{ms.maxMoveAttack}</span>
            <SegmentedControl
              value={attackLevel}
              options={([1, 2, 3] as const).map((v) => ({ value: v, label: `${t.lvShort}. ${v}` }))}
              onChange={setAttackLevel}
              ariaLabel={ms.maxMoveAttack}
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{ms.maxMoveGuard}</span>
            <SegmentedControl
              value={guardLevel}
              options={([0, 1, 2, 3] as const).map((v) => ({ value: v, label: `${v}` }))}
              onChange={setGuardLevel}
              ariaLabel={ms.maxMoveGuard}
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{ms.maxMoveSpirit}</span>
            <SegmentedControl
              value={spiritLevel}
              options={([0, 1, 2, 3] as const).map((v) => ({ value: v, label: `${v}` }))}
              onChange={setSpiritLevel}
              ariaLabel={ms.maxMoveSpirit}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-slate-900/[0.07] dark:border-white/[0.08] pt-4">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{ms.maxParticles}</div>
            <div className="font-mono text-lg font-extrabold tabular-nums text-rose-700 dark:text-rose-300">
              {num(cost.maxParticles)} MP
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">{ms.dailyCapDays(cost.minDaysAt800Mp)}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.dustCost}</div>
            <div className="font-mono text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
              {num(cost.stardust)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.candyCost}</div>
            <div className="font-mono text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
              {num(cost.candy)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.xlCandyCost}</div>
            <div className="font-mono text-lg font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
              {num(cost.xlCandy)}
            </div>
          </div>
        </div>

        <p className="rounded-[12px] bg-sky-500/10 border border-sky-500/25 px-3.5 py-2 text-xs font-semibold text-sky-900 dark:text-sky-200">
          {ms.roiComparisonNote(cost.maxMoveDamageGainPct, cost.levelDamageGainPct)}
        </p>
      </section>
    </div>
  );
};
