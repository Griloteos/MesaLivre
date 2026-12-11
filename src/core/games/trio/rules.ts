import {
  TrioCard,
  TrioState,
  TrioGameMode,
  SPICY_CONNECTED_PAIRS,
} from "./types";
import { PlayerInfo } from "../../engine/types";

/**
 * Cria o baralho oficial de cartas do TRIO:
 * - Para 2 jogadores: números de 1 a 10 (3 cópias cada = 30 cartas, 11 e 12 removidas)
 * - Para 3 a 6 jogadores: números de 1 a 12 (3 cópias cada = 36 cartas)
 */
export function createTrioDeck(is2Players: boolean): TrioCard[] {
  const maxNumber = is2Players ? 10 : 12;
  const deck: TrioCard[] = [];
  let idCounter = 1;

  for (let num = 1; num <= maxNumber; num++) {
    for (let copy = 1; copy <= 3; copy++) {
      deck.push({
        id: `trio_${num}_${copy}_${idCounter++}`,
        number: num,
        origin: "center",
      });
    }
  }

  return deck;
}

/**
 * Embaralha cartas com Fisher-Yates
 */
export function shuffleCards<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Inicializa a partida de TRIO conforme o número de jogadores e o modo escolhido
 */
export function createInitialTrioState(
  players: PlayerInfo[],
  mode: TrioGameMode = "simple"
): TrioState {
  const is2P = players.length === 2;
  const deck = shuffleCards(createTrioDeck(is2P));

  let cardsPerHand = 0;
  let centerCardsCount = 0;

  if (is2P) {
    cardsPerHand = 10;
    centerCardsCount = 10;
  } else if (mode === "teams") {
    // Modo Equipes: sem cartas no centro, tudo distribuído
    cardsPerHand = Math.floor(deck.length / players.length);
    centerCardsCount = 0;
  } else {
    // Modo Individual
    switch (players.length) {
      case 3:
        cardsPerHand = 9;
        centerCardsCount = 9;
        break;
      case 4:
        cardsPerHand = 7;
        centerCardsCount = 8;
        break;
      case 5:
        cardsPerHand = 6;
        centerCardsCount = 6;
        break;
      case 6:
        cardsPerHand = 5;
        centerCardsCount = 6;
        break;
      default:
        cardsPerHand = 7;
        centerCardsCount = 8;
    }
  }

  const hands: Record<string, TrioCard[]> = {};
  let currentDeckIndex = 0;

  players.forEach((p) => {
    const playerHand = deck
      .slice(currentDeckIndex, currentDeckIndex + cardsPerHand)
      .map((c) => ({ ...c, origin: "hand" as const, ownerId: p.id }));

    // Cada jogador organiza secretamente sua mão em ordem crescente
    playerHand.sort((a, b) => a.number - b.number);
    hands[p.id] = playerHand;
    currentDeckIndex += cardsPerHand;
  });

  const centerCards = deck
    .slice(currentDeckIndex, currentDeckIndex + centerCardsCount)
    .map((c) => ({
      ...c,
      origin: "center" as const,
      faceUp: false,
      isCollected: false,
    }));

  const collectedTrios: Record<string, number[]> = {};
  players.forEach((p) => {
    collectedTrios[p.id] = [];
  });

  // Configuração de equipes se for modo teams
  const teams: Record<string, string> = {};
  const teamCollectedTrios: Record<string, number[]> = {};

  if (mode === "teams") {
    if (players.length === 4) {
      // 2 times de 2: [0, 2] e [1, 3]
      teams[players[0].id] = "team_1";
      teams[players[2].id] = "team_1";
      teams[players[1].id] = "team_2";
      teams[players[3].id] = "team_2";
      teamCollectedTrios["team_1"] = [];
      teamCollectedTrios["team_2"] = [];
    } else if (players.length === 6) {
      // 3 times de 2: [0, 3], [1, 4], [2, 5]
      teams[players[0].id] = "team_1";
      teams[players[3].id] = "team_1";
      teams[players[1].id] = "team_2";
      teams[players[4].id] = "team_2";
      teams[players[2].id] = "team_3";
      teams[players[5].id] = "team_3";
      teamCollectedTrios["team_1"] = [];
      teamCollectedTrios["team_2"] = [];
      teamCollectedTrios["team_3"] = [];
    }
  }

  return {
    mode,
    centerCards,
    hands,
    revealedInTurn: [],
    collectedTrios,
    teams: mode === "teams" ? teams : undefined,
    teamCollectedTrios: mode === "teams" ? teamCollectedTrios : undefined,
    turnStatus: "playing",
    bustedReason: null,
    winnerId: null,
    winnerTeamId: null,
    moveCount: 0,
  };
}

/**
 * Verifica se os trios formados atingem a condição de vitória
 */
export function checkTrioVictory(
  trios: number[],
  mode: TrioGameMode
): { hasWon: boolean; reason?: string } {
  // 1. O Trio do número 7 vence imediatamente em qualquer modo!
  if (trios.includes(7)) {
    return { hasWon: true, reason: "Conquistou o Trio de número 7!" };
  }

  // 2. Modo Simples ou Equipes: 3 trios quaisquer vencem
  if (mode === "simple" || mode === "teams") {
    if (trios.length >= 3) {
      return { hasWon: true, reason: "Conquistou 3 trios de números!" };
    }
  }

  // 3. Modo Picante: 2 trios conectados vencem!
  if (mode === "spicy") {
    for (const [a, b] of SPICY_CONNECTED_PAIRS) {
      if (trios.includes(a) && trios.includes(b)) {
        return {
          hasWon: true,
          reason: `Conquistou 2 trios picantes conectados (${a} e ${b})!`,
        };
      }
    }
  }

  return { hasWon: false };
}

/**
 * Revela uma carta fechada do centro da mesa
 */
export function revealCenterCard(
  state: TrioState,
  cardId: string,
  playerId: string
): TrioState {
  const centerCard = state.centerCards.find((c) => c.id === cardId);
  if (!centerCard || centerCard.faceUp || centerCard.isCollected) {
    return state;
  }

  const newRevealed = [
    ...state.revealedInTurn,
    { ...centerCard, from: "center" as const },
  ];

  // Atualiza carta do centro para virada
  const newCenter = state.centerCards.map((c) =>
    c.id === cardId ? { ...c, faceUp: true } : c
  );

  return evaluateRevealedCards(
    { ...state, centerCards: newCenter, revealedInTurn: newRevealed },
    playerId
  );
}

/**
 * Pede e revela a menor ou maior carta da mão de um participante
 */
export function revealHandExtreme(
  state: TrioState,
  targetPlayerId: string,
  extreme: "min" | "max",
  activePlayerId: string
): TrioState {
  const targetHand = state.hands[targetPlayerId] || [];
  if (targetHand.length === 0) return state;

  // Como a mão está estritamente ordenada:
  // "min" é o primeiro índice (0)
  // "max" é o último índice (length - 1)
  const targetCard =
    extreme === "min" ? targetHand[0] : targetHand[targetHand.length - 1];

  const newRevealed = [
    ...state.revealedInTurn,
    { ...targetCard, from: "hand" as const, handPosition: extreme },
  ];

  // Remove temporariamente a carta da mão enquanto estiver revelada na mesa
  const newHand = targetHand.filter((c) => c.id !== targetCard.id);
  const newHands = {
    ...state.hands,
    [targetPlayerId]: newHand,
  };

  return evaluateRevealedCards(
    { ...state, hands: newHands, revealedInTurn: newRevealed },
    activePlayerId
  );
}

/**
 * Avalia a lista de cartas viradas no turno atual
 */
function evaluateRevealedCards(
  state: TrioState,
  playerId: string
): TrioState {
  const revealed = state.revealedInTurn;
  const latestCard = revealed[revealed.length - 1];

  // 1. Se virou carta com número diferente da primeira: FALHA (MISMATCH)
  if (revealed.length > 1 && latestCard.number !== revealed[0].number) {
    return {
      ...state,
      turnStatus: "busted",
      bustedReason: `Divergência! O número ${latestCard.number} é diferente de ${revealed[0].number}.`,
      moveCount: state.moveCount + 1,
    };
  }

  // 2. Se virou 3 cartas idênticas: SUCESSO (TRIO FORMADO!)
  if (revealed.length === 3 && revealed.every((c) => c.number === revealed[0].number)) {
    const trioNumber = revealed[0].number;
    const revealedIds = revealed.map((c) => c.id);

    // Marca as cartas do centro como coletadas
    const newCenter = state.centerCards.map((c) =>
      revealedIds.includes(c.id) ? { ...c, isCollected: true, faceUp: false } : c
    );

    // Adiciona o trio conquistado
    const currentTrios = state.collectedTrios[playerId] || [];
    const newCollectedTrios = {
      ...state.collectedTrios,
      [playerId]: [...currentTrios, trioNumber],
    };

    let newTeamCollected = state.teamCollectedTrios;
    let winnerId: string | null = null;
    let winnerTeamId: string | null = null;

    if (state.mode === "teams" && state.teams && newTeamCollected) {
      const teamId = state.teams[playerId];
      const teamTrios = newTeamCollected[teamId] || [];
      const updatedTeamTrios = [...teamTrios, trioNumber];
      newTeamCollected = {
        ...newTeamCollected,
        [teamId]: updatedTeamTrios,
      };

      const winCheck = checkTrioVictory(updatedTeamTrios, "teams");
      if (winCheck.hasWon) {
        winnerTeamId = teamId;
        winnerId = playerId;
      }
    } else {
      const winCheck = checkTrioVictory(newCollectedTrios[playerId], state.mode);
      if (winCheck.hasWon) {
        winnerId = playerId;
      }
    }

    return {
      ...state,
      centerCards: newCenter,
      revealedInTurn: [], // Trios saem da mesa
      collectedTrios: newCollectedTrios,
      teamCollectedTrios: newTeamCollected,
      turnStatus: "trio_success",
      bustedReason: null,
      winnerId,
      winnerTeamId,
      moveCount: state.moveCount + 1,
    };
  }

  // Se ainda tem 1 ou 2 cartas iguais viradas: continua no mesmo turno
  return {
    ...state,
    turnStatus: "playing",
    moveCount: state.moveCount + 1,
  };
}

/**
 * Devolve as cartas viradas para suas origens após falha (mismatch)
 */
export function dismissTrioMismatch(state: TrioState): TrioState {
  if (state.turnStatus !== "busted") return state;

  // Restaura as cartas do centro
  const newCenter = state.centerCards.map((c) => ({
    ...c,
    faceUp: false,
  }));

  // Restaura as cartas das mãos para seus respectivos donos
  const newHands = { ...state.hands };

  state.revealedInTurn.forEach((rev) => {
    if (rev.from === "hand" && rev.ownerId) {
      const ownerHand = newHands[rev.ownerId] || [];
      const restored = [...ownerHand, { id: rev.id, number: rev.number, origin: "hand" as const, ownerId: rev.ownerId }];
      // Reordena crescentemente
      restored.sort((a, b) => a.number - b.number);
      newHands[rev.ownerId] = restored;
    }
  });

  return {
    ...state,
    centerCards: newCenter,
    hands: newHands,
    revealedInTurn: [],
    turnStatus: "playing",
    bustedReason: null,
  };
}

/**
 * State Masking Seguro para Informação Oculta:
 * O jogador só recebe as cartas da SUA própria mão.
 * As cartas dos outros jogadores chegam com `{ count: number }`, sem revelar os números!
 */
export function maskTrioState(
  state: TrioState,
  playerId: string
): Omit<TrioState, "hands"> & {
  hands: Record<string, { count: number; cards?: TrioCard[] }>;
} {
  const maskedHands: Record<string, { count: number; cards?: TrioCard[] }> = {};

  Object.entries(state.hands).forEach(([pId, hand]) => {
    if (pId === playerId) {
      maskedHands[pId] = {
        count: hand.length,
        cards: hand, // O próprio jogador vê suas cartas
      };
    } else {
      maskedHands[pId] = {
        count: hand.length, // Adversários recebem apenas a quantidade de cartas!
      };
    }
  });

  return {
    ...state,
    hands: maskedHands,
  };
}
