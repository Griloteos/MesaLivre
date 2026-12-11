import {
  TreasureCard,
  TreasureCardType,
  TesouroDoDragaoState,
  TOTAL_CARDS_COMPOSITION,
  ITEM_SET_REQUIREMENTS,
} from "./types";

export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createDeck(): Omit<TreasureCard, "gridIndex">[] {
  const deck: Omit<TreasureCard, "gridIndex">[] = [];
  let counter = 1;

  (Object.keys(TOTAL_CARDS_COMPOSITION) as TreasureCardType[]).forEach((type) => {
    const count = TOTAL_CARDS_COMPOSITION[type];
    for (let i = 0; i < count; i++) {
      deck.push({
        id: `card_${type}_${counter++}`,
        type,
        collectedBy: null,
      });
    }
  });

  return deck;
}

export function generateTreasureDeck(): TreasureCard[] {
  return shuffleArray(createDeck()).map((card, index) => ({
    ...card,
    gridIndex: index,
  }));
}

export function createInitialTreasureState(playerIds: string[]): TesouroDoDragaoState {
  const collectedCards: Record<string, string[]> = {};
  playerIds.forEach((pid) => {
    collectedCards[pid] = [];
  });

  return {
    cards: generateTreasureDeck(),
    revealedCardIds: [],
    turnStatus: "normal",
    bustReason: null,
    mismatchInfo: null,
    spiderVictimPlayerId: null,
    cardsLostToSpider: 0,
    collectedCards,
    isFinished: false,
    winnerIds: [],
    moveCount: 0,
  };
}

export function canRevealCard(
  state: TesouroDoDragaoState,
  cardId: string
): { valid: boolean; reason?: string } {
  if (state.isFinished) {
    return { valid: false, reason: "A partida já terminou." };
  }
  if (state.turnStatus === "busted") {
    return { valid: false, reason: "O turno foi perdido. Encerre o turno antes de continuar." };
  }

  const card = state.cards.find((c) => c.id === cardId);
  if (!card) {
    return { valid: false, reason: "Carta não encontrada." };
  }
  if (card.collectedBy !== null) {
    return { valid: false, reason: "Esta carta não está mais na mesa." };
  }
  if (state.revealedCardIds.includes(cardId)) {
    return { valid: false, reason: "Esta carta já está virada para cima." };
  }

  return { valid: true };
}

export function checkGameEndCondition(cards: TreasureCard[]): boolean {
  const remainingCollectable = cards.filter(
    (c) => c.collectedBy === null && c.type !== "spider"
  );
  return remainingCollectable.length === 0;
}

export function calculateWinners(collectedCards: Record<string, string[]>): string[] {
  let maxCount = -1;
  let winners: string[] = [];

  Object.entries(collectedCards).forEach(([playerId, cards]) => {
    const count = cards.length;
    if (count > maxCount) {
      maxCount = count;
      winners = [playerId];
    } else if (count === maxCount && maxCount > 0) {
      winners.push(playerId);
    }
  });

  return winners;
}

export function revealCard(
  state: TesouroDoDragaoState,
  cardId: string,
  playerId: string
): TesouroDoDragaoState {
  const card = state.cards.find((c) => c.id === cardId);
  if (!card) return state;

  const newRevealed = [...state.revealedCardIds, cardId];
  const isFirstCard = newRevealed.length === 1;

  // Aranha: só registra o bust; o reembaralhamento acontece no dismissBust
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

  const firstCard = state.cards.find((c) => c.id === state.revealedCardIds[0])!;

  if (card.type !== firstCard.type) {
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

  return {
    ...state,
    revealedCardIds: newRevealed,
    turnStatus: firstCard.type === "dragon" ? "dragon_chain" : "normal",
    bustReason: null,
    mismatchInfo: null,
    spiderVictimPlayerId: null,
    cardsLostToSpider: 0,
    moveCount: state.moveCount + 1,
  };
}

export function calculateCollectableCards(state: TesouroDoDragaoState): string[] {
  return getCollectableCardIds(state);
}

export function getCollectableCardIds(state: TesouroDoDragaoState): string[] {
  if (state.turnStatus === "busted" || state.revealedCardIds.length === 0) {
    return [];
  }

  if (state.turnStatus === "dragon_chain") {
    return [...state.revealedCardIds];
  }

  const revealedCards = state.cards.filter((c) =>
    state.revealedCardIds.includes(c.id)
  );
  const firstCard = revealedCards[0];
  if (!firstCard) return [];

  const required = ITEM_SET_REQUIREMENTS[firstCard.type];
  if (!required || required >= 999) return [];

  if (revealedCards.length >= required) {
    const fullSets = Math.floor(revealedCards.length / required);
    return revealedCards.slice(0, fullSets * required).map((c) => c.id);
  }

  return [];
}

export function collectAndEndTurn(
  state: TesouroDoDragaoState,
  playerId: string
): TesouroDoDragaoState {
  const toCollectIds = calculateCollectableCards(state);

  const newCards = state.cards.map((c) => {
    if (toCollectIds.includes(c.id)) {
      return { ...c, collectedBy: playerId };
    }
    return c;
  });

  const newCollected = {
    ...state.collectedCards,
    [playerId]: [...(state.collectedCards[playerId] || []), ...toCollectIds],
  };

  const isFinished = checkGameEndCondition(newCards);
  const winnerIds = isFinished ? calculateWinners(newCollected) : [];

  return {
    ...state,
    cards: newCards,
    revealedCardIds: [],
    turnStatus: "normal",
    bustReason: null,
    mismatchInfo: null,
    spiderVictimPlayerId: null,
    cardsLostToSpider: 0,
    collectedCards: newCollected,
    isFinished,
    winnerIds,
  };
}

/**
 * Após aranha: remove a aranha, zera pontos da vítima e REEMBARALHA cartas ativas.
 * Após mismatch: apenas desvira as cartas reveladas.
 */
export function dismissBust(state: TesouroDoDragaoState): TesouroDoDragaoState {
  if (state.bustReason === "spider" && state.spiderVictimPlayerId) {
    const victimId = state.spiderVictimPlayerId;
    const spiderCardId = state.revealedCardIds[state.revealedCardIds.length - 1];
    const lostCards = state.collectedCards[victimId] || [];

    const activeCards: TreasureCard[] = [];
    const preservedCards: TreasureCard[] = [];

    state.cards.forEach((c) => {
      if (c.id === spiderCardId) {
        preservedCards.push({ ...c, collectedBy: "spider_removed" });
      } else if (lostCards.includes(c.id)) {
        activeCards.push({ ...c, collectedBy: null });
      } else if (c.collectedBy === null) {
        activeCards.push({ ...c });
      } else {
        preservedCards.push({ ...c });
      }
    });

    const availableGridIndexes = activeCards.map((c) => c.gridIndex);
    const shuffledActive = shuffleArray(activeCards);
    const reindexedActive = shuffledActive.map((c, i) => ({
      ...c,
      gridIndex: availableGridIndexes[i],
    }));

    const newCards = [...preservedCards, ...reindexedActive].sort(
      (a, b) => a.gridIndex - b.gridIndex
    );

    const newCollected = {
      ...state.collectedCards,
      [victimId]: [],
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
