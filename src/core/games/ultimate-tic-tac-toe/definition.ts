import { GameDefinition, ActionValidationResult, GameOverResult } from "@/core/engine/types";
import { UltimateTicTacToeState, UltimateTicTacToeAction } from "./types";
import {
  createInitialUTTTState,
  isValidMove,
  executeMove,
  check3x3Winner,
} from "./rules";

export class UltimateTicTacToeDefinition
  implements GameDefinition<UltimateTicTacToeState, UltimateTicTacToeAction>
{
  public readonly id = "ultimate-tic-tac-toe";
  public readonly name = "Ultimate Tic Tac Toe";
  public readonly minPlayers = 2;
  public readonly maxPlayers = 2;

  public init(players: { id: string }[]): UltimateTicTacToeState {
    if (players.length !== 2) {
      throw new Error("Ultimate Tic Tac Toe exige exatamente 2 jogadores.");
    }
    return createInitialUTTTState();
  }

  public validateAction(
    state: UltimateTicTacToeState,
    action: UltimateTicTacToeAction,
    playerId: string
  ): ActionValidationResult {
    if (action.type !== "MAKE_MOVE") {
      return { valid: false, reason: "Ação desconhecida." };
    }

    return isValidMove(state, action.boardIndex, action.cellIndex);
  }

  public reducer(
    state: UltimateTicTacToeState,
    action: UltimateTicTacToeAction,
    playerId: string
  ): UltimateTicTacToeState {
    if (action.type === "MAKE_MOVE") {
      // Jogador 1 (p1) joga com X, Jogador 2 (p2) com O
      // O símbolo pode ser inferido pelo número de lances ou pelo playerId
      const mark: "X" | "O" = state.moveCount % 2 === 0 ? "X" : "O";
      return executeMove(state, action.boardIndex, action.cellIndex, mark, playerId);
    }
    return state;
  }

  public checkGameOver(state: UltimateTicTacToeState): GameOverResult {
    // 1. Vitória Global
    const globalResult = check3x3Winner(state.miniBoardStatus);
    if (globalResult.winner) {
      return {
        isOver: true,
        winnerId: globalResult.winner === "X" ? "p1" : "p2",
        reason: `Jogador ${globalResult.winner} conquistou 3 minitabuleiros em linha!`,
      };
    }

    // 2. Empate: todos os 9 minitabuleiros estão resolvidos sem vencedor global
    const allBoardsFinished = state.miniBoardStatus.every((s) => s !== null);
    if (allBoardsFinished) {
      return {
        isOver: true,
        winnerId: null,
        reason: "Empate! Todos os minitabuleiros foram encerrados.",
      };
    }

    return { isOver: false, winnerId: null };
  }

  public maskStateForPlayer(
    state: UltimateTicTacToeState,
    _playerId: string
  ): UltimateTicTacToeState {
    // Todas as posições no Ultimate Tic Tac Toe são públicas
    return state;
  }
}
