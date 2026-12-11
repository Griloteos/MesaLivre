import { GameDefinition, ActionValidationResult, GameOverResult } from "@/core/engine/types";
import { NhacNhacState, NhacNhacAction, GobblerPiece } from "./types";
import {
  createInitialNhacNhacState,
  executeNhacNhacMove,
  canPlaceOnCell,
  getTopPiece,
} from "./rules";

export class NhacNhacDefinition
  implements GameDefinition<NhacNhacState, NhacNhacAction>
{
  public readonly id = "nhac-nhac";
  public readonly name = "Nhac Nhac";
  public readonly minPlayers = 2;
  public readonly maxPlayers = 2;

  public init(players: { id: string }[]): NhacNhacState {
    if (players.length !== 2) {
      throw new Error("Nhac Nhac exige exatamente 2 jogadores.");
    }
    return createInitialNhacNhacState(players[0].id, players[1].id);
  }

  public validateAction(
    state: NhacNhacState,
    action: NhacNhacAction,
    playerId: string
  ): ActionValidationResult {
    if (action.type !== "MAKE_MOVE") {
      return { valid: false, reason: "Ação não reconhecida." };
    }
    if (action.toIndex < 0 || action.toIndex > 8) {
      return { valid: false, reason: "Posição de destino inválida no tabuleiro." };
    }

    let piece: GobblerPiece | undefined;

    if (action.source === "reserve") {
      piece = state.reserve[playerId]?.find((p) => p.id === action.pieceId);
      if (!piece) {
        return { valid: false, reason: "Peça não encontrada na sua reserva." };
      }
    } else if (action.source === "board") {
      if (action.fromIndex === undefined || action.fromIndex < 0 || action.fromIndex > 8) {
        return { valid: false, reason: "Posição de origem inválida." };
      }
      if (action.fromIndex === action.toIndex) {
        return { valid: false, reason: "Você deve mover a peça para uma casa diferente." };
      }
      const stack = state.board[action.fromIndex];
      const top = getTopPiece(stack);
      if (!top || top.playerId !== playerId) {
        return { valid: false, reason: "Você só pode mover peças suas que estejam no topo." };
      }
      piece = top;
    } else {
      return { valid: false, reason: "Origem inválida." };
    }

    const destStack = state.board[action.toIndex];
    if (!canPlaceOnCell(piece, destStack)) {
      return {
        valid: false,
        reason: "Você só pode cobrir casas vazias ou peças de tamanho menor.",
      };
    }

    return { valid: true };
  }

  public reducer(
    state: NhacNhacState,
    action: NhacNhacAction,
    playerId: string
  ): NhacNhacState {
    if (action.type === "MAKE_MOVE") {
      const result = executeNhacNhacMove(
        state,
        action.source,
        action.toIndex,
        playerId,
        action.pieceId,
        action.fromIndex
      );
      return result.nextState;
    }

    return state;
  }

  public checkGameOver(state: NhacNhacState): GameOverResult {
    // 1. Caso de derrota por revelação de linha adversária
    if (state.revealedOpponentWin) {
      return {
        isOver: true,
        winnerId: state.revealedOpponentWin.opponentId,
        reason: "Vitória do adversário! Uma linha de 3 peças dele foi revelada ao levantar a peça.",
      };
    }

    // 2. Vitória normal por alinhamento de 3 peças visíveis
    if (state.winnerId) {
      return {
        isOver: true,
        winnerId: state.winnerId,
        reason: "Três peças alinhadas no tabuleiro!",
      };
    }

    return { isOver: false, winnerId: null };
  }

  public maskStateForPlayer(state: NhacNhacState, _playerId: string): NhacNhacState {
    // Todas as peças do Nhac Nhac estão visíveis (no tabuleiro e na reserva)
    return state;
  }
}
