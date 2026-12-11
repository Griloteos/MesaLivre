import { GameDefinition, PlayerInfo } from "../../engine/types";
import {
  Connect4State,
  Connect4Action,
  BOARD_COLS,
} from "./types";
import {
  createEmptyBoard,
  getLowestEmptyRow,
  checkWin,
  isBoardFull,
} from "./rules";

export const Connect4Definition: GameDefinition<Connect4State, Connect4Action> = {
  id: "connect-4",
  name: "Connect 4",
  version: "1.0.0",
  minPlayers: 2,
  maxPlayers: 2,

  init(players: PlayerInfo[]): Connect4State {
    return {
      board: createEmptyBoard(),
      lastDrop: null,
      winningCells: null,
      moveCount: 0,
    };
  },

  validateAction(state, action, playerId) {
    if (action.type !== "DROP_TOKEN") {
      return { valid: false, error: "Ação não reconhecida." };
    }

    if (
      typeof action.column !== "number" ||
      action.column < 0 ||
      action.column >= BOARD_COLS
    ) {
      return {
        valid: false,
        error: `Coluna inválida. Escolha entre 0 e ${BOARD_COLS - 1}.`,
      };
    }

    const targetRow = getLowestEmptyRow(state.board, action.column);
    if (targetRow === -1) {
      return { valid: false, error: "Esta coluna já está cheia!" };
    }

    return { valid: true };
  },

  reducer(state, action, playerId) {
    if (action.type === "DROP_TOKEN") {
      const targetRow = getLowestEmptyRow(state.board, action.column);
      if (targetRow === -1) return state; // Proteção adicional

      // Cria uma cópia imutável do tabuleiro
      const newBoard = state.board.map((row) => [...row]);
      newBoard[targetRow][action.column] = playerId;

      const winningCells = checkWin(newBoard, targetRow, action.column);

      return {
        ...state,
        board: newBoard,
        lastDrop: { row: targetRow, col: action.column, playerId },
        winningCells,
        moveCount: state.moveCount + 1,
      };
    }

    return state;
  },

  checkGameOver(state) {
    if (state.winningCells && state.lastDrop) {
      return {
        isOver: true,
        winnerId: state.lastDrop.playerId,
        reason: "Quatro em linha!",
      };
    }

    if (isBoardFull(state.board)) {
      return {
        isOver: true,
        winnerId: null,
        reason: "Empate por tabuleiro cheio!",
      };
    }

    return { isOver: false };
  },

  maskStateForPlayer(state) {
    // No Connect 4 todas as informações do tabuleiro são 100% públicas
    return state;
  },
};
