import {
  UltimateTicTacToeState,
  CellMark,
  MiniBoardWinner,
} from "./types";

export const WINNING_LINES: [number, number, number][] = [
  // Linhas horizontais
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  // Linhas verticais
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  // Diagonais
  [0, 4, 8],
  [2, 4, 6],
];

/**
 * Verifica se há vitória em uma grade 3x3 (para minitabuleiro ou para a grade global)
 */
export function check3x3Winner(
  cells: (CellMark | MiniBoardWinner)[]
): { winner: "X" | "O" | null; line: [number, number, number] | null } {
  for (const [a, b, c] of WINNING_LINES) {
    if (cells[a] && cells[a] !== "TIE" && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { winner: cells[a] as "X" | "O", line: [a, b, c] };
    }
  }
  return { winner: null, line: null };
}

/**
 * Verifica se um minitabuleiro está completamente preenchido
 */
export function isMiniBoardFull(cells: CellMark[]): boolean {
  return cells.every((c) => c !== null);
}

/**
 * Valida se um lance é permitido pelas regras do Ultimate Tic Tac Toe
 */
export function isValidMove(
  state: UltimateTicTacToeState,
  boardIndex: number,
  cellIndex: number
): { valid: boolean; reason?: string } {
  if (boardIndex < 0 || boardIndex > 8 || cellIndex < 0 || cellIndex > 8) {
    return { valid: false, reason: "Posição fora do tabuleiro." };
  }

  // Não pode jogar em minitabuleiro já resolvido (vencido ou empatado)
  if (state.miniBoardStatus[boardIndex] !== null) {
    return { valid: false, reason: "Este minitabuleiro já foi encerrado." };
  }

  // Se houver um minitabuleiro obrigatório definido, a jogada deve ser nele
  if (state.activeBoardIndex !== null && state.activeBoardIndex !== boardIndex) {
    return {
      valid: false,
      reason: `Você deve jogar no minitabuleiro indicado (#${state.activeBoardIndex + 1}).`,
    };
  }

  // A casa específica deve estar vazia
  if (state.boards[boardIndex][cellIndex] !== null) {
    return { valid: false, reason: "Esta casa já está ocupada." };
  }

  return { valid: true };
}

/**
 * Cria o estado inicial vazio para uma partida de Ultimate Tic Tac Toe
 */
export function createInitialUTTTState(): UltimateTicTacToeState {
  return {
    boards: Array.from({ length: 9 }, () => Array(9).fill(null)),
    miniBoardStatus: Array(9).fill(null),
    activeBoardIndex: null, // Primeiro lance é livre em qualquer minitabuleiro
    lastMove: null,
    winningGlobalLine: null,
    moveCount: 0,
  };
}

/**
 * Processa a jogada e calcula o novo estado de forma pura e imutável
 */
export function executeMove(
  state: UltimateTicTacToeState,
  boardIndex: number,
  cellIndex: number,
  mark: "X" | "O",
  playerId: string
): UltimateTicTacToeState {
  // Clona profundamente tabuleiros e status
  const newBoards = state.boards.map((b) => [...b]);
  const newMiniStatus = [...state.miniBoardStatus];

  // 1. Marca a casa
  newBoards[boardIndex][cellIndex] = mark;

  // 2. Verifica se este minitabuleiro foi conquistado
  const miniResult = check3x3Winner(newBoards[boardIndex]);
  if (miniResult.winner) {
    newMiniStatus[boardIndex] = miniResult.winner;
  } else if (isMiniBoardFull(newBoards[boardIndex])) {
    newMiniStatus[boardIndex] = "TIE";
  }

  // 3. Verifica se houve vitória global na grade maior
  const globalResult = check3x3Winner(newMiniStatus);
  const winningGlobalLine = globalResult.winner ? globalResult.line : null;

  // 4. Calcula o próximo minitabuleiro ativo
  // O próximo minitabuleiro é determinado pelo cellIndex escolhido
  let nextActiveBoard: number | null = cellIndex;

  // Se o minitabuleiro de destino já estiver conquistado ou cheio, o próximo lance é livre
  if (newMiniStatus[nextActiveBoard] !== null) {
    nextActiveBoard = null;
  }

  return {
    boards: newBoards,
    miniBoardStatus: newMiniStatus,
    activeBoardIndex: nextActiveBoard,
    lastMove: { boardIndex, cellIndex, playerId },
    winningGlobalLine,
    moveCount: state.moveCount + 1,
  };
}
