import {
  BOARD_ROWS,
  BOARD_COLS,
  CellValue,
  Connect4State,
} from "./types";

/**
 * Cria um tabuleiro vazio 6x7.
 * Linha 0 é o topo, Linha 5 é o fundo.
 */
export function createEmptyBoard(): CellValue[][] {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: BOARD_COLS }, () => null)
  );
}

/**
 * Encontra a linha mais baixa disponível em uma coluna específica (efeito gravidade).
 * Retorna -1 se a coluna estiver cheia.
 */
export function getLowestEmptyRow(
  board: CellValue[][],
  col: number
): number {
  if (col < 0 || col >= BOARD_COLS) return -1;

  for (let row = BOARD_ROWS - 1; row >= 0; row--) {
    if (board[row][col] === null) {
      return row;
    }
  }
  return -1; // Coluna cheia
}

/**
 * Verifica se a jogada recente formou um alinhamento de 4 peças em qualquer direção.
 * Retorna as coordenadas das 4 células vencedoras ou null.
 */
export function checkWin(
  board: CellValue[][],
  row: number,
  col: number
): [number, number][] | null {
  const target = board[row][col];
  if (!target) return null;

  // As 4 direções: [deltaRow, deltaCol]
  const directions: [number, number][] = [
    [0, 1], // Horizontal
    [1, 0], // Vertical
    [1, 1], // Diagonal (\)
    [1, -1], // Diagonal (/)
  ];

  for (const [dr, dc] of directions) {
    const line: [number, number][] = [[row, col]];

    // Procura no sentido positivo
    let r = row + dr;
    let c = col + dc;
    while (
      r >= 0 &&
      r < BOARD_ROWS &&
      c >= 0 &&
      c < BOARD_COLS &&
      board[r][c] === target
    ) {
      line.push([r, c]);
      r += dr;
      c += dc;
    }

    // Procura no sentido oposto
    r = row - dr;
    c = col - dc;
    while (
      r >= 0 &&
      r < BOARD_ROWS &&
      c >= 0 &&
      c < BOARD_COLS &&
      board[r][c] === target
    ) {
      line.push([r, c]);
      r -= dr;
      c -= dc;
    }

    if (line.length >= 4) {
      return line.slice(0, 4) as [number, number][];
    }
  }

  return null;
}

/**
 * Verifica se todas as células do topo estão preenchidas (tabuleiro cheio / empate).
 */
export function isBoardFull(board: CellValue[][]): boolean {
  for (let col = 0; col < BOARD_COLS; col++) {
    if (board[0][col] === null) {
      return false;
    }
  }
  return true;
}
