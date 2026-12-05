// Phase R3 Lobby Planner & 30-Second Battle Protocol strings (pt-BR).
export const lobbyStringsPT = {
  lobby: {
    navLobby: 'Lobby',
    navLobbyShort: 'Lobby',
    title: 'Planejador de Lobby (Dupla / Trio / Quarteto)',
    subtitle: 'Monte o cenário real do seu grupo, simule via Monte Carlo e compartilhe o card no WhatsApp ou Discord.',
    groupSize: 'Treinadores no Lobby',
    trainerDefault: (n: number) => (n === 1 ? 'Eu' : `Amigo ${n}`),
    useMyBox: 'Usar Minha Box',
    partyPowerFree: 'Poder de Grupo (2–4 · Grátis)',
    megaLobbyLabel: 'Mega / Primitivo no Lobby',
    purifiedGemsLabel: 'Joias Purificadas',
    superMegaShieldsLabel: 'Escudos Super Mega',
    copyLobbyLink: 'Copiar link do Lobby',
    lobbyLinkCopied: 'Link do Lobby copiado!',
    downloadShareCard: 'Baixar Card WhatsApp/Discord (PNG)',
    shareCardReady: 'Card PNG baixado!',
    webZeroOverlayBadge: 'No navegador · Sem overlay · Sem acesso à conta',
    relobbyTitle: 'Dica de Relobby',
    relobbyAdvice: {
      none: 'Sem relobby previsto — o time inicial tende a fechar a reide.',
      staggered: 'Prática recomendada: alternem o relobby (nunca saiam todos juntos para o chefe não regenerar PS).',
      synchronized: 'Prática recomendada: use Reviver Máximo rápido e evite deixar o lobby vazio para manter o DPS.',
    },
    protocolTitle: 'Protocolo de Batalha (30s)',
    protocolShareHint: 'Pronto para print no WhatsApp/Discord',
    protocols: {
      superMega: {
        badge: 'Super Mega Reide (N7)',
        steps: [
          'Escudo cinza não garante quebra no servidor — confirme a animação de estilhaçamento antes de relaxar.',
          'Se seu Mega cair antes de quebrar o escudo, saia ao lobby, reviva (ou mega-evolua outro único) e volte.',
          'Guarde Ataques Carregados pesados para depois que os escudos forem reduzidos.',
        ],
      },
      shadow: {
        badge: 'Reide Sombrosa (Fúria)',
        steps: [
          'Aos 60% de PS o chefe entra em Fúria (+80% ATQ e 3× DEF) — solo não consegue subjugar.',
          'Usem 8 Joias Purificadas somadas no grupo (máx. 5 por treinador; exige 2+ treinadores).',
          'Aguarde a mensagem "Subjugado" antes de disparar carregados de 1 barra.',
        ],
      },
      max: {
        badge: 'Batalha Max (Dmax / Gmax)',
        steps: [
          'Use Ataque Ágil de 0,5s no carregador para encher o Medidor Max sem atrasar o grupo.',
          'Troque para o Atacante Max durante a contagem de 3 segundos antes da Fase Max.',
          'Use Guarda Max / Espírito Max no tanque para segurar o dano até o enrage (~6 min).',
        ],
      },
    },
  },
} as const;
