export type PieceSize = "small" | "medium" | "large";
export type PlayerColor = "blue" | "orange";

export interface GobblerPiece {
  id: string;
  playerId: string;
  color: PlayerColor;
  size: PieceSize;
}

export const PIECE_SIZE_VALUE: Record<PieceSize, number> = {
  small: 1,
  medium: 2,
  large: 3,
};

export interface NhacNhacState {
  // 9 células da grade 3x3 (índices 0 a 8), cada uma contendo uma pilha de peças (última é o topo)
  board: GobblerPiece[][];
  // Peças disponíveis na reserva/bandeja de cada jogador
  reserve: Record<string, GobblerPiece[]>;
  // Registra se houve linha vencedora revelada por desobstrução (para o delay visual obrigatório)
  revealedOpponentWin: {
    line: [number, number, number];
    opponentId: string;
  } | null;
  // Células vencedoras normais
  winningLine: [number, number, number] | null;
  // Vencedor imediato registrado
  winnerId: string | null;
  moveCount: number;
}

export type NhacNhacAction = {
  type: "MAKE_MOVE";
  source: "reserve" | "board";
  toIndex: number; // 0 a 8
  pieceId?: string; // se source === "reserve"
  fromIndex?: number; // se source === "board" (0 a 8)
};
