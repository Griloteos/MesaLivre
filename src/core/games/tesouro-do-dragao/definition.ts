import {
  GameDefinition,
  ActionValidationResult,
  GameOverResult,
  PlayerInfo,
} from "@/core/engine/types";
import { TesouroDoDragaoState, TesouroDoDragaoAction } from "./types";
import {
  createInitialTreasureState,
  canRevealCard,
  revealCard,
  collectAndEndTurn,
  dismissBust,
} from "./rules";

export class TesouroDoDragaoDefinition
  implements GameDefinition<TesouroDoDragaoState, TesouroDoDragaoAction>
{
  public readonly id = "tesouro-do-dragao";
  public readonly name = "Tesouro do Dragão";
  public readonly minPlayers = 2;
  public readonly maxPlayers = 6;

  public init(players: PlayerInfo[]): TesouroDoDragaoState {
    if (players.length < 2 || players.length > 6) {
      throw new Error("Tesouro do Dragão suporta de 2 a 6 jogadores.");
    }
    return createInitialTreasureState(players.map((p) => p.id));
  }

  public validateAction(
    state: TesouroDoDragaoState,
    action: TesouroDoDragaoAction,
    _playerId: string
  ): ActionValidationResult {
    if (state.isFinished) {
      return { valid: false, reason: "A partida já terminou." };
    }

    if (action.type === "REVEAL_CARD") {
      return canRevealCard(state, action.cardId);
    }

    if (action.type === "COLLECT_AND_PASS") {
      return { valid: true };
    }

    if (action.type === "DISMISS_BUST") {
      if (state.turnStatus !== "busted") {
        return { valid: false, reason: "Nenhum erro pendente para descartar." };
      }
      return { valid: true };
    }

    return { valid: false, reason: "Ação não reconhecida." };
  }

  public reducer(
    state: TesouroDoDragaoState,
    action: TesouroDoDragaoAction,
    playerId: string
  ): TesouroDoDragaoState {
    if (action.type === "REVEAL_CARD") {
      return revealCard(state, action.cardId, playerId);
    }

    if (action.type === "COLLECT_AND_PASS") {
      return collectAndEndTurn(state, playerId);
    }

    if (action.type === "DISMISS_BUST") {
      return dismissBust(state);
    }

    return state;
  }

  public checkGameOver(state: TesouroDoDragaoState): GameOverResult {
    if (state.isFinished) {
      if (state.winnerIds.length > 1) {
        return {
          isOver: true,
          winnerId: null, // Empate / Vitória compartilhada
          reason: "Partida finalizada! Vitória compartilhada por empate na quantidade de tesouros!",
        };
      }
      return {
        isOver: true,
        winnerId: state.winnerIds[0] || null,
        reason: "Partida finalizada! Todas as cartas foram recolhidas e restam apenas as 3 aranhas!",
      };
    }

    return { isOver: false, winnerId: null };
  }

  public shouldAdvanceTurn(
    _state: TesouroDoDragaoState,
    action: TesouroDoDragaoAction,
    _nextState: TesouroDoDragaoState
  ): boolean {
    // Revelar cartas mantém a vez com o mesmo jogador
    // Coletar e passar ou reconhecer o erro avança para o próximo jogador
    if (action.type === "COLLECT_AND_PASS" || action.type === "DISMISS_BUST") {
      return true;
    }
    return false;
  }

  public maskStateForPlayer(
    state: TesouroDoDragaoState,
    _playerId: string
  ): TesouroDoDragaoState {
    // No Tesouro do Dragão, as cartas abertas são de conhecimento mútuo
    return state;
  }
}
