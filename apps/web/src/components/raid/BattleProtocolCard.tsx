// 30-Second Battle Protocol card: 3 scannable survival rules ready to screenshot for WhatsApp/Discord.
import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { TRANSLATIONS, type Locale } from '@raid-lab/i18n';

export type BattleProtocolMode = 'superMega' | 'shadow' | 'max';

interface BattleProtocolCardProps {
  mode: BattleProtocolMode;
  locale: Locale;
}

const MODE_TONES: Record<BattleProtocolMode, string> = {
  superMega: 'border-amber-500/35 bg-amber-500/10 text-amber-950 dark:text-amber-100',
  shadow: 'border-purple-500/35 bg-purple-500/10 text-purple-950 dark:text-purple-100',
  max: 'border-rose-500/35 bg-rose-500/10 text-rose-950 dark:text-rose-100',
};

const BADGE_TONES: Record<BattleProtocolMode, string> = {
  superMega: 'bg-amber-600 text-white',
  shadow: 'bg-purple-700 text-white',
  max: 'bg-rose-600 text-white',
};

export const BattleProtocolCard: React.FC<BattleProtocolCardProps> = ({ mode, locale }) => {
  const l = TRANSLATIONS[locale].lobby;
  const spec = l.protocols[mode];

  return (
    <section
      aria-label={`${l.protocolTitle} — ${spec.badge}`}
      className={`rounded-[18px] border p-4 sm:p-5 space-y-3 ${MODE_TONES[mode]}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldAlert size={16} className="shrink-0" aria-hidden="true" />
          <h3 className="text-xs sm:text-sm font-extrabold tracking-tight">{l.protocolTitle}</h3>
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${BADGE_TONES[mode]}`}>{spec.badge}</span>
        </div>
        <span className="text-[10px] font-semibold opacity-80">{l.protocolShareHint}</span>
      </div>

      <ol className="space-y-2 text-xs leading-relaxed">
        {spec.steps.map((step, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900/12 dark:bg-white/15 font-mono text-[11px] font-extrabold tabular-nums">
              {idx + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};
