import {
  TreasureCard,
  TreasureCardType,
  TesouroDoDragaoState,
  ITEM_SET_REQUIREMENTS,
  GRID_ROWS,
  GRID_COLS,
  TOTAL_CARDS,
  SPIDER_COUNT,
} from "./types";

/**
 * Criação canônica do baralho oficial de 48 cartas
 */
export function createDeck(): Omit<TreasureCard, "gridIndex">[] {
  const deck: Omit<TreasureCard, "gridIndex">[] = [];
  let counter = 1;

  const add = (type: TreasureCardType, count: number) => {
    for (let i = 0; i < count; i++) {
      deck.push({
        id: `card_${type}_${counter++}`,
        type,
        collectedBy: null,
      });
    }
  };

  add("dragon", 11);
  add("chest", 8);
  add("ring", 8);
  add("candelabrum", 6);
  add("ball", 4);
  add("car", 4);
  add("doll", 4);
  add("spider", 3);

  return deck;
}

/**
 * Embaralhador de Fisher-Yates
 */
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Cria o estado inicial do jogo com 48 cartas embaralhadas na grade 6x8
 */
export function createInitialTesouroState(playerIds: string[]): TesouroDoDragaoState {
  const rawDeck = createDeck();
  const shuffled = shuffleArray(rawDeck);

  const cards: TreasureCard[] = shuffled.map((card, idx) => ({
    ...card,
    gridIndex: idx,
  }));

  const collectedCards: Record<string, string[]> = {};
  playerIds.forEach((id) => {
    collectedCards[id] = [];
  });

  return {
    cards,
    revealedCardIds: [],
    collectedCards,
    turnStatus: "normal",
    bustReason: null,
    mismatchInfo: null,
    spiderVictimPlayerId: null,
    cardsLostToSpider: 0,
    isFinished: false,
    winnerIds: [],
    moveCount: 0,
  };
}

/**
 * Verifica se a condição de término foi atingida:
 * A partida termina quando não restar NENHUM item coletável na mesa (ou seja, restam apenas as aranhas).
 */
export function checkGameEndCondition(cards: TreasureCard[]): boolean {
  // Pega todas as cartas que ainda estão na mesa (não foram coletadas nem removidas)
  const remainingOnTable = cards.filter((c) => c.collectedBy === null);

  // Se não sobrar nenhuma carta ou se todas as que sobraram forem aranhas, fim de jogo imediato!
  const hasCollectableItems = remainingOnTable.some((c) => c.type !== "spider");
  return !hasCollectableItems;
}

/**
 * Calcula os vencedores por maior número de cartas coletadas.
 * Se houver empate na maior quantidade, o empate é COMPARTILHADO entre os líderes.
 */
export function calculateWinners(collectedCards: Record<string, string[]>): string[] {
  let highestScore = -1;
  let winners: string[] = [];

  Object.entries(collectedCards).forEach(([playerId, cards]) => {
    const score = cards.length;
    if (score > highestScore) {
      highestScore = score;
      winners = [playerId];
    } else if (score === highestScore && highestScore > 0) {
      winners.push(playerId);
    }
  });

  return winners;
}

/**
 * Revela uma carta da grade e atualiza o status do turno conforme as regras confirmadas
 */
export function revealCard(
  state: TesouroDoDragaoState,
  cardId: string,
  playerId: string
): TesouroDoDragaoState {
  const card = state.cards.find((c) => c.id === cardId);
  if (!card) return state;

  const newRevealed = [...state.revealedCardIds, cardId];
  const isFirstCard = newRevealed.length === 1;

  // 1. CARTA DE ARANHA:
  // - O turno encerra imediatamente como "busted".
  // - A carta da aranha permanece virada durante os 2,5s para todos verem.
  // - Ao descartar/passar a vez (dismissBust), a aranha sai do jogo, os pontos da vítima são zerados
  //   e suas cartas voltam REEMBARALHADAS para o tabuleiro!
  if (card.type === "spider") {
    const lostCards = state.collectedCards[playerId] || [];

    return {
      ...state,
      revealedCardIds: newRevealed,
      turnStatus: "busted",
      bustReason: "spider",
      mismatchInfo: null,
      spiderVictimPlayerId: playerId,
      cardsLostToSpider: lostCards.length,
      moveCount: state.moveCount + 1,
    };
  }

  // 2. PRIMEIRA CARTA DO TURNO:
  if (isFirstCard) {
    return {
      ...state,
      revealedCardIds: newRevealed,
      turnStatus: card.type === "dragon" ? "dragon_chain" : "normal",
      bustReason: null,
      mismatchInfo: null,
      spiderVictimPlayerId: null,
      cardsLostToSpider: 0,
      moveCount: state.moveCount + 1,
    };
  }

  // 3. SEGUNDA OU DEMAIS CARTAS DO TURNO:
  // Todas as cartas reveladas no mesmo turno DEVEM ser do mesmo tipo que a primeira!
  const firstCard = state.cards.find((c) => c.id === state.revealedCardIds[0])!;

  if (card.type !== firstCard.type) {
    // DIVERGÊNCIA (MISMATCH): virou um item diferente -> Turno encerra imediatamente!
    return {
      ...state,
      revealedCardIds: newRevealed,
      turnStatus: "busted",
      bustReason: "mismatch",
      mismatchInfo: {
        firstType: firstCard.type,
        secondType: card.type,
      },
      spiderVictimPlayerId: null,
      cardsLostToSpider: 0,
      moveCount: state.moveCount + 1,
    };
  }

  // Mesma carta (ex: Dragão com Dragão, Bola com Bola): continua o turno normalmente
  return {
    ...state,
    revealedCardIds: newRevealed,
    moveCount: state.moveCount + 1,
  };
}

/**
 * Trata o encerramento do BUST (após os 2,5s ou clique em Passar a Vez):
 * Se foi Aranha:
 * - A aranha é eliminada do jogo.
 * - As cartas do jogador vitimado são devolvidas para a mesa.
 * - TODAS as cartas ativas na mesa (as fechadas + as devolvidas) são REEMBARALHADAS no grid!
 * - Zera a pontuação da vítima.
 * Se foi Mismatch (item divergente):
 * - Apenas desvira as cartas viradas (para memorização).
 */
export function dismissBust(state: TesouroDoDragaoState): TesouroDoDragaoState {
  if (state.bustReason === "spider" && state.spiderVictimPlayerId) {
    const victimId = state.spiderVictimPlayerId;
    const spiderCardId = state.revealedCardIds[state.revealedCardIds.length - 1];
    const lostCards = state.collectedCards[victimId] || [];

    // Separa cartas ativas da caverna das já coletadas por outros jogadores / outras aranhas
    const activeCards: TreasureCard[] = [];
    const preservedCards: TreasureCard[] = [];

    state.cards.forEach((c) => {
      if (c.id === spiderCardId) {
        // A aranha sai definitivamente do jogo
        preservedCards.push({ ...c, collectedBy: "spider_removed" });
      } else if (lostCards.includes(c.id)) {
        // Carta que o jogador perdeu: volta para a mesa como carta ativa fechada
        activeCards.push({ ...c, collectedBy: null });
      } else if (c.collectedBy === null) {
        // Carta que já estava fechada na mesa
        activeCards.push({ ...c });
      } else {
        // Carta de outro jogador ou aranha eliminada anteriormente
        preservedCards.push({ ...c });
      }
    });

    // Pega todas as posições da grade disponíveis para as cartas ativas
    const availableGridIndexes = activeCards.map((c) => c.gridIndex);
    // REEMBARALHA todas as cartas ativas do tabuleiro!
    const shuffledActive = shuffleArray(activeCards);
    const reindexedActive = shuffledActive.map((c, i) => ({
      ...c,
      gridIndex: availableGridIndexes[i],
    }));

    // Recompõe a grade de 48 cartas ordenada pelo gridIndex (0 a 47)
    const newCards = [...preservedCards, ...reindexedActive].sort(
      (a, b) => a.gridIndex - b.gridIndex
    );

    const newCollected = {
      ...state.collectedCards,
      [victimId]: [], // Jogador perde todos os pontos
    };

    const isFinished = checkGameEndCondition(newCards);
    const winnerIds = isFinished ? calculateWinners(newCollected) : [];

    return {
      ...state,
      cards: newCards,
      collectedCards: newCollected,
      revealedCardIds: [],
      turnStatus: "normal",
      bustReason: null,
      mismatchInfo: null,
      spiderVictimPlayerId: null,
      cardsLostToSpider: 0,
      isFinished,
      winnerIds,
    };
  }

  // Mismatch comum (ex: bola -> carro): apenas desvira as cartas viradas
  return {
    ...state,
    revealedCardIds: [],
    turnStatus: "normal",
    bustReason: null,
    mismatchInfo: null,
    spiderVictimPlayerId: null,
    cardsLostToSpider: 0,
  };
}

/**
 * Identifica quais cartas reveladas no turno atual formam conjuntos completos
 */
export function getCollectableCardIds(state: TesouroDoDragaoState): string[] {
  if (state.turnStatus === "busted") return [];

  const revealed = state.cards.filter((c) => state.revealedCardIds.includes(c.id));
  if (revealed.length === 0) return [];

  const firstType = revealed[0].type;

  // Cadeia de Dragões: todos os dragões virados podem ser recolhidos
  if (state.turnStatus === "dragon_chain") {
    const dragons = revealed.filter((c) => c.type === "dragon");
    return dragons.map((c) => c.id);
  }

  // Itens comuns: verifica se atingiu a quantidade necessária daquele tipo
  const required = ITEM_SET_REQUIREMENTS[firstType] || 2;
  const sameTypeCards = revealed.filter((c) => c.type === firstType);

  if (sameTypeCards.length >= required) {
    // Recolhe em múltiplos do conjunto
    const fullSetsCount = Math.floor(sameTypeCards.length / required);
    const collectableCount = fullSetsCount * required;
    return sameTypeCards.slice(0, collectableCount).map((c) => c.id);
  }

  return [];
}

/**
 * Encerra voluntariamente o turno do jogador e recolhe os conjuntos completos
 */
export function collectAndEndTurn(
  state: TesouroDoDragaoState,
  playerId: string
): TesouroDoDragaoState {
  const collectableIds = getCollectableCardIds(state);

  const newCards = state.cards.map((c) => {
    if (collectableIds.includes(c.id)) {
      return { ...c, collectedBy: playerId };
    }
    return c;
  });

  const currentCollected = state.collectedCards[playerId] || [];
  const newCollected = {
    ...state.collectedCards,
    [playerId]: [...currentCollected, ...collectableIds],
  };

  const isFinished = checkGameEndCondition(newCards);
  const winnerIds = isFinished ? calculateWinners(newCollected) : [];

  return {
    ...state,
    cards: newCards,
    collectedCards: newCollected,
    revealedCardIds: [],
    turnStatus: "normal",
    bustReason: null,
    mismatchInfo: null,
    spiderVictimPlayerId: null,
    cardsLostToSpider: 0,
    isFinished,
    winnerIds,
  };
}
