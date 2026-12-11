import {
  GameDefinition,
  ActionValidationResult,
  GameOverResult,
  PlayerInfo,
} from "@/core/engine/types";
import { RummikubState, RummikubAction } from "./types";
import {
  createInitialRummikubState,
  validatePlay,
  drawFromReserve,
  passTurn,
  checkWinner,
  applyEndGamePenalties,
  getPieceValue,
} from "./rules";

export class RummikubDefinition
  implements GameDefinition<RummikubState, RummikubAction>
{
  public readonly id = "rummikub";
  public readonly name = "Rummikub";
  public readonly minPlayers = 2;
  public readonly maxPlayers = 4;

  public init(players: PlayerInfo[]): RummikubState {
    return createInitialRummikubState(players);
  }

  public validateAction(
    state: RummikubState,
    action: RummikubAction,
    playerId: string
  ): ActionValidationResult {
    if (state.isFinished) {
      return { valid: false, reason: "A partida já terminou." };
    }

    if (playerId !== state.currentTurnPlayerId) {
      return {
        valid: false,
        reason: "Não é a sua vez de jogar.",
      };
    }

    if (action.type === "DRAW_FROM_RESERVE") {
      if (state.reserveCount <= 0) {
        return { valid: false, reason: "A reserva está vazia. Use 'PASS_TURN'." };
      }
      return { valid: true };
    }

    if (action.type === "TAKE_FROM_TABLE") {
      const piece = state.pieces.find((p) => p.id === action.pieceId);
      if (!piece) {
        return { valid: false, reason: "Peça não encontrada na mesa." };
      }
      if (piece.origin !== "table") {
        return { valid: false, reason: "Esta peça não está na mesa." };
      }
      return { valid: true };
    }

    if (action.type === "PLAY_PIECES") {
      return validatePlay(state, action.pieceIds, playerId);
    }

    if (action.type === "SPLIT_TABLE") {
      const group = state.groups.find((g) => g.id === action.groupId);
      if (!group) {
        return { valid: false, reason: "Grupo não encontrado na mesa." };
      }
      if (group.pieces.length <= action.splitIndex) {
        return { valid: false, reason: "Índice de divisão inválido." };
      }
      return { valid: true };
    }

    if (action.type === "PASS_TURN") {
      return { valid: true };
    }

    return { valid: false, reason: "Ação não reconhecida." };
  }

  public reducer(
    state: RummikubState,
    action: RummikubAction,
    playerId: string
  ): RummikubState {
    if (action.type === "DRAW_FROM_RESERVE") {
      return drawFromReserve(state, playerId);
    }

    if (action.type === "TAKE_FROM_TABLE") {
      // Lógica para tirar peça da mesa (requer manipulação de grupos)
      // Simplificado para versão inicial
      const piece = state.pieces.find((p) => p.id === action.pieceId);
      if (!piece || piece.origin !== "table") return state;

      const newPieces = state.pieces.map((p) =>
        p.id === action.pieceId
          ? { ...p, origin: "rack", rackId: playerId, tableGroup: undefined }
          : p
      );

      return {
        ...state,
        pieces: newPieces,
        racks: {
          ...state.racks,
          [playerId]: [...(state.racks[playerId] || []), action.pieceId],
        },
        lastMoveType: "take",
        lastMoveData: {
          pieceId: action.pieceId,
          groupId: action.groupId,
        },
        moveCount: state.moveCount + 1,
      };
    }

    if (action.type === "PLAY_PIECES") {
      const pieceIds = action.pieceIds;
      const playerPieces = state.racks[playerId] || [];

      // Mover peças da mão para a mesa
      const newPieces = state.pieces.map((p) =>
        pieceIds.includes(p.id)
          ? { ...p, origin: "table", rackId: undefined }
          : p
      );

      // Atualizar mão do jogador
      const newRack = playerPieces.filter((id) => !pieceIds.includes(id));

      // Verificar vitória
      const winResult = checkWinner(
        { ...state, pieces: newPieces, racks: { ...state.racks, [playerId]: newRack } },
        playerId
      );

      // Marcar como aberto se ainda não foi
      const newOpenings = { ...state.roundOpenings };
      if (!newOpenings[playerId]) {
        newOpenings[playerId] = true;
      }

      if (winResult.hasWon) {
        return {
          ...state,
          pieces: newPieces,
          racks: { ...state.racks, [playerId]: newRack },
          roundOpenings: newOpenings,
          isFinished: true,
          winnerId: playerId,
          lastMoveType: "play",
          lastMoveData: { pieceIds },
          moveCount: state.moveCount + 1,
        };
      }

      // Próximo jogador
      const playerIds = state.pieces
        .filter((p) => p.rackId !== undefined)
        .map((p) => p.rackId!)
        .filter((v, i, a) => a.indexOf(v) === i);

      const currentIndex = playerIds.indexOf(playerId);
      const nextPlayerId = playerIds[(currentIndex + 1) % playerIds.length];

      return {
        ...state,
        pieces: newPieces,
        racks: { ...state.racks, [playerId]: newRack },
        roundOpenings: newOpenings,
        currentTurnPlayerId: nextPlayerId,
        turnNumber:
          currentIndex === playerIds.length - 1 ? state.turnNumber + 1 : state.turnNumber,
        lastMoveType: "play",
        lastMoveData: { pieceIds },
        moveCount: state.moveCount + 1,
      };
    }

    if (action.type === "SPLIT_TABLE") {
      // Simplificado - retorna estado original
      return state;
    }

    if (action.type === "PASS_TURN") {
      return passTurn(state, playerId);
    }

    return state;
  }

  public checkGameOver(state: RummikubState): GameOverResult {
    if (!state.isFinished) {
      return { isOver: false, winnerId: null };
    }

    if (state.winnerId) {
      return {
        isOver: true,
        winnerId: state.winnerId,
        reason: `Jogador ${state.winnerId} venceu a partida de Rummikub!`,
      };
    }

    // Fim de jogo por empate (reserva vazia e todos passaram)
    if (state.reserveCount === 0) {
      const scores = applyEndGamePenalties(state);
      const winnerId = Object.entries(scores).reduce((a, b) =>
        a[1] < b[1] ? a : b
      )[0];

      return {
        isOver: true,
        winnerId: winnerId,
        reason: `Reserva esgotada! Vitória para ${winnerId} com menor pontuação.`,
      };
    }

    return { isOver: false, winnerId: null };
  }

  public shouldAdvanceTurn(
    _state: RummikubState,
    _action: RummikubAction,
    nextState: RummikubState
  ): boolean {
    // O turno sempre avança após uma ação válida
    return true;
  }

  public maskStateForPlayer(state: RummikubState, playerId: string): any {
    // Ocultar peças dos outros jogadores
    const maskedPieces = state.pieces.map((p) => ({
      ...p,
      rackId: p.rackId === playerId ? p.rackId : undefined,
    }));

    return {
      ...state,
      pieces: maskedPieces,
    };
  }
}
