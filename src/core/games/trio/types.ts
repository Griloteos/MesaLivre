export type TrioGameMode = "simple" | "spicy" | "teams";

export interface TrioCard {
  id: string;
  number: number; // 1 a 12
  origin: "center" | "hand";
  ownerId?: string; // playerId se for de uma mão
}

export interface TrioState {
  mode: TrioGameMode;
  centerCards: (TrioCard & { faceUp: boolean; isCollected: boolean })[];
  hands: Record<string, TrioCard[]>; // Organizadas secretamente em ordem crescente
  revealedInTurn: (TrioCard & { from: "center" | "hand"; handPosition?: "min" | "max" })[];
  collectedTrios: Record<string, number[]>; // playerId (ou teamId) -> lista de números de trios (ex: [3, 7])
  teams?: Record<string, string>; // playerId -> teamId (ex: "p1" -> "teamA")
  teamCollectedTrios?: Record<string, number[]>; // teamId -> trios conquistados
  turnStatus: "playing" | "busted" | "trio_success";
  bustedReason: string | null;
  winnerId: string | null;
  winnerTeamId: string | null;
  moveCount: number;
  teamSwapPending?: Record<string, boolean>; // Times que podem trocar carta
}

export type TrioAction =
  | {
      type: "REVEAL_CENTER";
      cardId: string;
    }
  | {
      type: "REVEAL_HAND_EXTREME";
      targetPlayerId: string;
      extreme: "min" | "max";
    }
  | {
      type: "DISMISS_MISMATCH";
    };

/**
 * Conexões oficiais do Modo Picante (manual Cocktail Games / PaperGames)
 */
export const SPICY_CONNECTED_PAIRS: [number, number][] = [
  [1, 8],
  [2, 5],
  [3, 10],
  [4, 11],
  [6, 12],
];
