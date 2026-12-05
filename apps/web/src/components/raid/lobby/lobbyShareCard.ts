// 100% client-side HTML5 Canvas PNG share card generator for WhatsApp/Discord (zero server uploads).
import { POKEMON_MAP, type LobbyPlanConfig, type LobbyPlanResult } from '@raid-lab/engine';
import { getRaidTierLabel, localizePokemonName, TRANSLATIONS, type Locale } from '@raid-lab/i18n';

export function renderLobbyShareCardPng(plan: LobbyPlanConfig, result: LobbyPlanResult, locale: Locale): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const t = TRANSLATIONS[locale];
  const v2 = t.raidV2;
  const l = t.lobby;
  const bossName = localizePokemonName(result.bossName, locale);
  const tierLabel = getRaidTierLabel(plan.raidTier, locale).name;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 1200, 630);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.55, '#111c34');
  bg.addColorStop(1, '#09111f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle accent bar
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, 1200, 8);

  // Header
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('RaidLab · Lobby Planner', 56, 68);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(l.webZeroOverlayBadge, 760, 66);

  // Boss headline
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 46px system-ui, -apple-system, sans-serif';
  ctx.fillText(bossName, 56, 134);

  const metaLine = [
    tierLabel,
    `${plan.trainers.length} tr.`,
    result.effectivePartySize >= 2
      ? `${t.partyPower} (${result.effectivePartySize}P)`
      : `${t.partyPower}: ${t.partyOff}`,
    plan.megaLobbyBoost > 1 ? `Mega ${plan.megaLobbyBoost}×` : null,
    plan.weather !== 'none' ? t.weatherNames[plan.weather] : null,
  ]
    .filter(Boolean)
    .join('  ·  ');
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 21px system-ui, -apple-system, sans-serif';
  ctx.fillText(metaLine, 56, 174);

  // Verdict card
  const verdictColor =
    result.mc.verdict === 'comfortable_win'
      ? '#10b981'
      : result.mc.verdict === 'close_win'
        ? '#38bdf8'
        : result.mc.verdict === 'coinflip'
          ? '#f59e0b'
          : '#f43f5e';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.fillRect(56, 206, 1088, 150);
  ctx.fillStyle = verdictColor;
  ctx.fillRect(56, 206, 8, 150);

  const winPct = (result.mc.winRate * 100).toFixed(0);
  const rem = result.mc.timeRemaining.p50;
  const remText = rem >= 0 ? `+${rem.toFixed(0)}s` : `${rem.toFixed(0)}s`;
  ctx.fillStyle = verdictColor;
  ctx.font = '800 36px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${v2.mcVerdicts[result.mc.verdict]} (${winPct}%)  ·  ${remText}`, 88, 266);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 20px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(
    `${v2.mcRange(result.mc.timeRemaining.p10, result.mc.timeRemaining.p90)}   |   ${v2.mcEstimator}: ${result.mc.estimator.toFixed(2)}`,
    88,
    304
  );

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(l.relobbyAdvice[result.relobbyAdvice], 88, 338);

  // Trainers roster
  let y = 410;
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(l.groupSize.toUpperCase(), 56, y - 16);

  for (const tr of plan.trainers.slice(0, 4)) {
    const sp = POKEMON_MAP[tr.pokemonId];
    const spName = sp ? localizePokemonName(sp.name, locale) : tr.pokemonId;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(56, y, 1088, 42);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${tr.label}  (${t.lvShort}. ${tr.level})`, 76, y + 28);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(tr.useBox ? `${l.useMyBox} (${spName})` : spName, 360, y + 28);
    y += 50;
  }

  return canvas.toDataURL('image/png');
}
