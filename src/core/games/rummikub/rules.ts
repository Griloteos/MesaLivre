import { RummikubPiece, RummikubColor, RummikubState, RummikubGroup } from "./types";
import { PlayerInfo } from "../../engine/types";

/**
 * Rummikub: 106 peças
 * - 4 cores: Azul, Vermelho, Amarelo, Preto
 * - Números de 1 a 13 (2 cópias cada = 104 peças)
 * - 2 curingas (jokers)
 */
export const COLORS: RummikubColor[] = ['blue', 'red', 'yellow', 'black'];
export const NUMBERS = Array.from({ length: 13 }, (_, i) => i + 1);

export function createRummikubDeck(): Omit<RummikubPiece, 'origin' | 'rackId' | 'tableGroup'>[] {
  const deck: Omit<RummikubPiece, 'origin' | 'rackId' | 'tableGroup'>[] = [];
  let idCounter = 1;

  COLORS.forEach((color) => {
    NUMBERS.forEach((number) => {
      // 2 cópias de cada peça
      for (let copy = 1; copy <= 2; copy++) {
        deck.push({
          id: `rm_${color}_${number}_${copy}_${idCounter++}`,
          color,
          number,
        });
      }
    });
  });

  // 2 curingas
  for (let i = 1; i <= 2; i++) {
    deck.push({
      id: `rm_joker_${i}_${idCounter++}`,
      color: 'joker',
    });
  }

  return deck;
}

/**
 * Embaralhar com Fisher-Yates
 */
export function shufflePieces<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Criar estado inicial do Rummikub
 */
export function createInitialRummikubState(
  players: PlayerInfo[]
): RummikubState {
  const deck = shufflePieces(createRummikubDeck());
  const pieces: RummikubPiece[] = deck.map((p, idx) => ({
    ...p,
    origin: 'reserve',
    rackId: undefined,
    tableGroup: undefined,
  }));

  // Distribuir 14 peças para cada jogador
  const racks: Record<string, string[]> = {};
  let currentDeckIndex = 0;
  const cardsPerPlayer = 14;

  players.forEach((p) => {
    const playerPieces = pieces.slice(currentDeckIndex, currentDeckIndex + cardsPerPlayer);
    playerPieces.forEach((piece) => {
      piece.origin = 'rack';
      piece.rackId = p.id;
    });
    racks[p.id] = playerPieces.map((p) => p.id);
    currentDeckIndex += cardsPerPlayer;
  });

  const roundOpenings: Record<string, boolean> = {};
  players.forEach((p) => {
    roundOpenings[p.id] = false;
  });

  return {
    pieces,
    racks,
    reserveCount: pieces.length - (cardsPerPlayer * players.length),
    groups: [],
    table: [],
    currentTurnPlayerId: players[0].id,
    turnNumber: 1,
    roundNumber: 1,
    openingComplete: false,
    roundOpenings,
    lastMoveType: undefined,
    lastMoveData: undefined,
    winnerId: null,
    isFinished: false,
    moveCount: 0,
  };
}

/**
 * Calcular valor de uma peça (número ou 20 para curinga)
 */
export function getPieceValue(piece: RummikubPiece): number {
  if (piece.color === 'joker') return 20;
  return piece.number || 0;
}

/**
 * Calcular pontuação total de um conjunto de peças
 */
export function calculatePiecesScore(pieceIds: string[], pieces: RummikubPiece[]): number {
  return pieceIds.reduce((sum, id) => {
    const piece = pieces.find((p) => p.id === id);
    return sum + getPieceValue(piece!);
  }, 0);
}

/**
 * Verificar se um grupo é válido
 */
export function isGroupValid(pieceIds: string[], pieces: RummikubPiece[]): boolean {
  if (pieceIds.length < 3) return false;

  const groupPieces = pieceIds.map((id) => pieces.find((p) => p.id === id)!);

  // Todos os curingas?
  const jokers = groupPieces.filter((p) => p.color === 'joker');
  const nonJokers = groupPieces.filter((p) => p.color !== 'joker');

  if (nonJokers.length === 0) return false; // Só curingas não é válido
  if (nonJokers.length < 2) return false; // Precisa de pelo menos 2 peças reais

  const nonJokerColors = new Set(nonJokers.map((p) => p.color));
  const nonJokerNumbers = nonJokers.map((p) => p.number!);

  // Grupo: mesmo número, cores diferentes
  if (new Set(nonJokerNumbers).size === 1) {
    return nonJokerColors.size === nonJokers.length;
  }

  // Sequência: números consecutivos, mesma cor
  const firstNumber = Math.min(...nonJokerNumbers);
  const lastNumber = Math.max(...nonJokerNumbers);
  const expectedLength = lastNumber - firstNumber + 1;

  if (expectedLength !== nonJokers.length) return false;

  // Verificar se todos são da mesma cor
  const uniqueColors = new Set(nonJokers.map((p) => p.color));
  if (uniqueColors.size !== 1) return false;

  // Verificar consecutividade
  for (let n = firstNumber; n <= lastNumber; n++) {
    if (!nonJokerNumbers.includes(n)) {
      // Pode ser preenchido por curinga?
      if (jokers.length === 0) return false;
    }
  }

  return true;
}

/**
 * Verificar se é possível formar uma sequência com as peças fornecidas
 */
export function canFormSequence(
  pieceIds: string[],
  pieces: RummikubPiece[]
): { valid: boolean; jokerIndices: number[] } {
  if (pieceIds.length < 3) return { valid: false, jokerIndices: [] };

  const groupPieces = pieceIds.map((id) => pieces.find((p) => p.id === id)!);
  const nonJokers = groupPieces.filter((p) => p.color !== 'joker');
  const jokers = groupPieces.filter((p) => p.color === 'joker');

  if (nonJokers.length === 0) return { valid: false, jokerIndices: [] };

  const uniqueColors = new Set(nonJokers.map((p) => p.color));
  if (uniqueColors.size !== 1) {
    return { valid: false, jokerIndices: [] };
  }

  const numbers = nonJokers.map((p) => p.number!).sort((a, b) => a - b);
  const min = numbers[0];
  const max = numbers[numbers.length - 1];
  const missingCount = (max - min + 1) - numbers.length;

  if (missingCount > jokers.length) {
    return { valid: false, jokerIndices: [] };
  }

  // Identificar posições dos curingas (se houver)
  const jokerIndices: number[] = [];
  groupPieces.forEach((p, idx) => {
    if (p.color === 'joker') jokerIndices.push(idx);
  });

  return { valid: true, jokerIndices };
}

/**
 * Verificar se é possível formar um grupo com as peças fornecidas
 */
export function canFormGroup(
  pieceIds: string[],
  pieces: RummikubPiece[]
): { valid: boolean; jokerIndices: number[] } {
  if (pieceIds.length < 3) return { valid: false, jokerIndices: [] };

  const groupPieces = pieceIds.map((id) => pieces.find((p) => p.id === id)!);
  const nonJokers = groupPieces.filter((p) => p.color !== 'joker');
  const jokers = groupPieces.filter((p) => p.color === 'joker');

  if (nonJokers.length === 0) return { valid: false, jokerIndices: [] };
  if (nonJokers.length < 2) return { valid: false, jokerIndices: [] };

  const numbers = nonJokers.map((p) => p.number!);
  const uniqueNumbers = new Set(numbers);

  if (uniqueNumbers.size !== 1) {
    return { valid: false, jokerIndices: [] };
  }

  const colors = new Set(nonJokers.map((p) => p.color));
  if (colors.size !== nonJokers.length) {
    return { valid: false, jokerIndices: [] };
  }

  const jokerIndices: number[] = [];
  groupPieces.forEach((p, idx) => {
    if (p.color === 'joker') jokerIndices.push(idx);
  });

  return { valid: true, jokerIndices };
}

/**
 * Validar movimento de jogada (play)
 * - Primeira jogada: precisa de 30+ pontos
 * - Jogadas subsequentes: pode manipular mesa
 */
export function validatePlay(
  state: RummikubState,
  pieceIds: string[],
  playerId: string
): { valid: boolean; reason?: string } {
  const playerPieces = state.racks[playerId];
  const playerTablePieces = state.pieces.filter((p) =>
    pieceIds.includes(p.id) && p.origin === 'table'
  );

  // Verificar se todas as peças pertencem ao jogador
  const allPieces = pieceIds.map((id) => state.pieces.find((p) => p.id === id)!);
  const playerPiecesInMove = allPieces.filter((p) =>
    p.rackId === playerId || p.origin === 'table'
  );

  if (playerPiecesInMove.length !== allPieces.length) {
    return { valid: false, reason: 'Você só pode jogar peças que estão na sua mão ou na mesa.' };
  }

  // Calcular pontuação
  const score = calculatePiecesScore(pieceIds, state.pieces);

  // Se for a primeira jogada do jogador nesta rodada, precisa de 30+
  if (!state.roundOpenings[playerId]) {
    if (score < 30) {
      return {
        valid: false,
        reason: `A abertura inicial precisa de pelo menos 30 pontos. Você tem ${score} pontos.`,
      };
    }
  }

  // Verificar se as peças formam combinações válidas na mesa
  // Para simplificar, validar que todas as peças podem formar combinações válidas juntas
  // (na prática, o jogador pode formar múltiplas combinações na mesa)
  if (pieceIds.length >= 3) {
    const { valid } = canFormSequence(pieceIds, state.pieces) || { valid: true };
    if (!valid) {
      const groupValid = canFormGroup(pieceIds, state.pieces);
      if (!groupValid.valid) {
        return { valid: false, reason: 'As peças não formam um grupo ou sequência válida.' };
      }
    }
  }

  return { valid: true };
}

/**
 * Processar jogada: tirar peças da reserva ou da mesa
 */
export function drawFromReserve(
  state: RummikubState,
  playerId: string
): RummikubState {
  if (state.reserveCount <= 0) {
    return state; // Reserva vazia
  }

  const piece = state.pieces.find((p) => p.origin === 'reserve');
  if (!piece) return state;

  const newPieces = state.pieces.map((p) =>
    p.id === piece.id
      ? { ...p, origin: 'rack', rackId: playerId }
      : p
  );

  return {
    ...state,
    pieces: newPieces,
    racks: {
      ...state.racks,
      [playerId]: [...(state.racks[playerId] || []), piece.id],
    },
    reserveCount: state.reserveCount - 1,
    lastMoveType: 'draw',
    moveCount: state.moveCount + 1,
  };
}

/**
 * Passar a vez (compra 1 peça e perde a oportunidade de jogar)
 */
export function passTurn(
  state: RummikubState,
  playerId: string
): RummikubState {
  let newState = { ...state };

  // Se não estiver na rodada aberta e a reserva não estiver vazia, compra
  if (newState.reserveCount > 0 && !newState.isFinished) {
    newState = drawFromReserve(newState, playerId);
  }

  // Próximo jogador
  const playerIds = newState.pieces
    .filter((p) => p.rackId !== undefined)
    .map((p) => p.rackId!)
    .filter((v, i, a) => a.indexOf(v) === i);

  const currentIndex = playerIds.indexOf(playerId);
  const nextPlayerId = playerIds[(currentIndex + 1) % playerIds.length];

  return {
    ...newState,
    currentTurnPlayerId: nextPlayerId,
    turnNumber: currentIndex === playerIds.length - 1 ? newState.turnNumber + 1 : newState.turnNumber,
    lastMoveType: 'pass',
    moveCount: newState.moveCount + 1,
  };
}

/**
 * Verificar se o jogador venceu (não tem mais peças)
 */
export function checkWinner(
  state: RummikubState,
  playerId: string
): { hasWon: boolean; score: number; reason: string } {
  const rack = state.racks[playerId];
  if (!rack || rack.length === 0) {
    // O jogador ganhou! Calcular pontuação dos oponentes
    const penaltyPieces = state.pieces.filter((p) => p.rackId !== playerId && p.rackId !== undefined);

    let totalPenalty = 0;
    penaltyPieces.forEach((p) => {
      const value = getPieceValue(p);
      totalPenalty += value;
    });

    // Penalidade por curinga na mão: -30 pontos cada
    const jokersInRack = penaltyPieces.filter((p) => p.color === 'joker');
    totalPenalty -= jokersInRack.length * 30;

    return {
      hasWon: true,
      score: Math.abs(totalPenalty), // Pontuação positiva para o vencedor
      reason: `Jogador venceu! Os oponentes têm ${penaltyPieces.length} peças sobrando.`,
    };
  }

  return { hasWon: false, score: 0, reason: '' };
}

/**
 * Aplicar pontos finais (penalidade por curinga na mão)
 */
export function applyEndGamePenalties(
  state: RummikubState
): Record<string, number> {
  const scores: Record<string, number> = {};
  const playerIds = Object.keys(state.racks);

  playerIds.forEach((pid) => {
    const rack = state.racks[pid];
    const rackPieces = rack.map((id) => state.pieces.find((p) => p.id === id)!);

    let penalty = 0;
    rackPieces.forEach((p) => {
      penalty += getPieceValue(p);
    });

    scores[pid] = penalty;
  });

  return scores;
}
