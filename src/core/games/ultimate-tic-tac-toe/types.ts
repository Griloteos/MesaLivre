export type CellMark = "X" | "O" | null;
export type MiniBoardWinner = "X" | "O" | "TIE" | null;

export interface UltimateTicTacToeState {
  // 9 minitabuleiros (índices 0 a 8), cada um com 9 células (índices 0 a 8)
  boards: CellMark[][];
  // Vencedor ou empate de cada um dos 9 minitabuleiros
  miniBoardStatus: MiniBoardWinner[];
  // Índice do minitabuleiro onde o próximo lance deve ocorrer (0 a 8), ou null para escolha livre
  activeBoardIndex: number | null;
  // Célula do último lance realizado
  lastMove: { boardIndex: number; cellIndex: number; playerId: string } | null;
  // Se houve vitória global, armazena os 3 índices de minitabuleiros vencedores
  winningGlobalLine: [number, number, number] | null;
  // Total de lances na partida
  moveCount: number;
}

export type UltimateTicTacToeAction = {
  type: "MAKE_MOVE";
  boardIndex: number; // 0 a 8
  cellIndex: number;  // 0 a 8
};
