// Phase R3 Lobby Planner & 30-Second Battle Protocol strings (en).
export const lobbyStringsEN = {
  lobby: {
    navLobby: 'Lobby',
    navLobbyShort: 'Lobby',
    title: 'Lobby Planner (Duo / Trio / Quad)',
    subtitle: 'Build your real group scenario, run Monte Carlo simulation, and share a card on WhatsApp or Discord.',
    groupSize: 'Trainers in Lobby',
    trainerDefault: (n: number) => (n === 1 ? 'Me' : `Friend ${n}`),
    useMyBox: 'Use My Box',
    partyPowerFree: 'Party Power (2–4 · Free)',
    megaLobbyLabel: 'Mega / Primal in Lobby',
    purifiedGemsLabel: 'Purified Gems',
    superMegaShieldsLabel: 'Super Mega Shields',
    copyLobbyLink: 'Copy Lobby Link',
    lobbyLinkCopied: 'Lobby link copied!',
    downloadShareCard: 'Download WhatsApp/Discord Card (PNG)',
    shareCardReady: 'PNG card downloaded!',
    webZeroOverlayBadge: 'In-browser · No overlay · No account access',
    relobbyTitle: 'Relobby Tip',
    relobbyAdvice: {
      none: 'No relobby expected — your opening squad should clear the raid.',
      staggered: 'Best practice: stagger relobbies (never leave simultaneously so the boss does not regenerate HP).',
      synchronized: 'Best practice: use quick Max Revives and avoid leaving the lobby empty to keep DPS steady.',
    },
    protocolTitle: 'Battle Protocol (30s)',
    protocolShareHint: 'Ready to screenshot for WhatsApp/Discord',
    protocols: {
      superMega: {
        badge: 'Super Mega Raid (T7)',
        steps: [
          'A gray shield icon does not guarantee a server-side break — wait for the shatter confirmation.',
          'If your Mega faints before breaking the shield, exit to lobby, revive (or Mega-evolve another unique one), and rejoin.',
          'Save heavy 1-bar Charged Attacks until shields are cleared.',
        ],
      },
      shadow: {
        badge: 'Shadow Raid (Enrage)',
        steps: [
          'At 60% HP the boss becomes Enraged (+80% ATK, 3× DEF) — solo trainers cannot subdue it.',
          'Combine 8 Purified Gems across the group (max 5 per trainer; requires 2+ trainers).',
          'Wait for the "Subdued" banner before firing 1-bar Charged Attacks.',
        ],
      },
      max: {
        badge: 'Max Battle (Dmax / Gmax)',
        steps: [
          'Run a 0.5s Fast Attack on your meter charger to fill the Max Meter without slowing the group.',
          'Swap to your Max Attacker during the 3-second countdown before the Max Phase.',
          'Pair Max Guard / Max Spirit on your tank to survive up to the ~6-minute enrage.',
        ],
      },
    },
  },
} as const;
