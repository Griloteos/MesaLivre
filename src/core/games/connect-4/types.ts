/**
 * Tipagens do Jogo Connect 4 (Quatro em Linha)
 */

export const BOARD_ROWS = 6;
export const BOARD_COLS = 7;

export type CellValue = string | null; // playerId ou null se vazia

export interface Connect4State {
  board: CellValue[][]; // matriz [linha 0..5][coluna 0..6], onde linha 0 é o topo e 5 é a base
  lastDrop: { row: number; col: number; playerId: string } | null;
  winningCells: [number, number][] | null; // coordenadas [[r1, c1], [r2, c2], [r3, c3], [r4, c4]]
  moveCount: number;
}

export type Connect4Action = {
  type: "DROP_TOKEN";
  column: number; // 0 a 6
};
