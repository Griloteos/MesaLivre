import {
  GameDefinition,
  ActionValidationResult,
  GameOverResult,
  PlayerInfo,
} from "@/core/engine/types";
import { TrioState, TrioAction, TrioGameMode } from "./types";
import {
  createInitialTrioState,
  revealCenterCard,
  revealHandExtreme,
  dismissTrioMismatch,
  maskTrioState,
} from "./rules";

export class TrioDefinition
  implements GameDefinition<TrioState, TrioAction>
{
  public readonly id = "trio";
  public readonly name = "Trio";
  public readonly minPlayers = 2;
  public readonly maxPlayers = 6;

  public init(
    players: PlayerInfo[],
    options?: Record<string, unknown>
  ): TrioState {
    const mode = (options?.mode as TrioGameMode) || "simple";
    return createInitialTrioState(players, mode);
  }

  public validateAction(
    state: TrioState,
    action: TrioAction,
    playerId: string
  ): ActionValidationResult {
    if (state.turnStatus === "busted") {
      if (action.type !== "DISMISS_MISMATCH") {
        return {
          valid: false,
          reason: "Houve divergência nas cartas. Descarte o mismatch antes de continuar.",
        };
      }
      return { valid: true };
    }

    if (action.type === "REVEAL_CENTER") {
      const card = state.centerCards.find((c) => c.id === action.cardId);
      if (!card) {
        return { valid: false, reason: "Carta do centro não encontrada." };
      }
      if (card.faceUp || card.isCollected) {
        return { valid: false, reason: "Esta carta já foi revelada ou coletada." };
      }
      return { valid: true };
    }

    if (action.type === "REVEAL_HAND_EXTREME") {
      const targetHand = state.hands[action.targetPlayerId] || [];
      if (targetHand.length === 0) {
        return {
          valid: false,
          reason: "O jogador escolhido não possui cartas na mão.",
        };
      }
      return { valid: true };
    }

    if (action.type === "DISMISS_MISMATCH") {
      return { valid: true };
    }

    return { valid: false, reason: "Ação não reconhecida." };
  }

  public reducer(
    state: TrioState,
    action: TrioAction,
    playerId: string
  ): TrioState {
    if (action.type === "REVEAL_CENTER") {
      return revealCenterCard(state, action.cardId, playerId);
    }

    if (action.type === "REVEAL_HAND_EXTREME") {
      return revealHandExtreme(
        state,
        action.targetPlayerId,
        action.extreme,
        playerId
      );
    }

    if (action.type === "DISMISS_MISMATCH") {
      return dismissTrioMismatch(state);
    }

    return state;
  }

  /**
   * No TRIO, o jogador continua no mesmo turno enquanto estiver acertando cartas (1ª e 2ª cartas).
   * O turno só avança quando houver falha (busted) ou quando completar um trio!
   */
  public shouldAdvanceTurn(
    state: TrioState,
    action: TrioAction
  ): boolean {
    if (action.type === "DISMISS_MISMATCH") {
      return true;
    }

    // Se acabou de virar uma carta e deu bust: não avança imediatamente, espera o timer/dismiss
    if (state.turnStatus === "busted") {
      return false;
    }

    // Se completou o trio: passa para o próximo jogador
    if (state.turnStatus === "trio_success") {
      return true;
    }

    // Se continua no mesmo turno jogando (virou 1ª ou 2ª carta com sucesso)
    return false;
  }

  public checkGameOver(state: TrioState): GameOverResult {
    if (state.winnerId) {
      const reason =
        state.mode === "teams" && state.winnerTeamId
          ? `Equipe ${state.winnerTeamId} venceu a partida de TRIO!`
          : `Jogador venceu a partida de TRIO!`;

      return {
        isOver: true,
        winnerId: state.winnerId,
        reason,
      };
    }

    return { isOver: false, winnerId: null };
  }

  public maskStateForPlayer(state: TrioState, playerId: string): any {
    return maskTrioState(state, playerId);
  }
}
