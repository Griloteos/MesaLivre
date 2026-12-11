import { describe, it, expect } from "vitest";
import { GameDefinition, PlayerInfo } from "../../src/core/engine/types";
import { GameSessionManager } from "../../src/core/engine/session-manager";
import { TurnMachine } from "../../src/core/engine/turn-machine";
import { LocalTransport } from "../../src/core/transports/local-transport";

// 1. Mock de um Jogo com Recursos Ocultos para Testes
interface TestGameState {
  board: (string | null)[];
  secretHands: Record<string, number[]>; // Informação secreta
  score: Record<string, number>;
}

type TestGameAction =
  | { type: "CLAIM_SPOT"; spotIndex: number }
  | { type: "PLAY_SECRET_CARD"; cardValue: number };

const mockGameDefinition: GameDefinition<TestGameState, TestGameAction> = {
  id: "test-game",
  name: "Jogo de Teste",
  version: "1.0.0",
  minPlayers: 2,
  maxPlayers: 4,

  init(players: PlayerInfo[]): TestGameState {
    const hands: Record<string, number[]> = {};
    const score: Record<string, number> = {};
    players.forEach((p, idx) => {
      hands[p.id] = [idx * 10 + 1, idx * 10 + 2];
      score[p.id] = 0;
    });
    return {
      board: [null, null, null],
      secretHands: hands,
      score,
    };
  },

  validateAction(state, action, playerId) {
    if (action.type === "CLAIM_SPOT") {
      if (action.spotIndex < 0 || action.spotIndex >= state.board.length) {
        return { valid: false, error: "Posição fora do tabuleiro." };
      }
      if (state.board[action.spotIndex] !== null) {
        return { valid: false, error: "Posição já ocupada." };
      }
      return { valid: true };
    }

    if (action.type === "PLAY_SECRET_CARD") {
      const hand = state.secretHands[playerId] || [];
      if (!hand.includes(action.cardValue)) {
        return { valid: false, error: "Jogador não possui essa carta na mão." };
      }
      return { valid: true };
    }

    return { valid: false, error: "Ação desconhecida." };
  },

  reducer(state, action, playerId) {
    if (action.type === "CLAIM_SPOT") {
      const newBoard = [...state.board];
      newBoard[action.spotIndex] = playerId;
      return {
        ...state,
        board: newBoard,
        score: {
          ...state.score,
          [playerId]: (state.score[playerId] || 0) + 1,
        },
      };
    }

    if (action.type === "PLAY_SECRET_CARD") {
      const newHand = (state.secretHands[playerId] || []).filter(
        (c) => c !== action.cardValue
      );
      return {
        ...state,
        secretHands: {
          ...state.secretHands,
          [playerId]: newHand,
        },
        score: {
          ...state.score,
          [playerId]: (state.score[playerId] || 0) + action.cardValue,
        },
      };
    }

    return state;
  },

  checkGameOver(state) {
    // Termina se o tabuleiro estiver cheio
    const isFull = state.board.every((spot) => spot !== null);
    if (isFull) {
      // Vencedor é quem tem mais pontos
      let highestScore = -1;
      let winner: string | null = null;
      let tie = false;

      Object.entries(state.score).forEach(([pId, score]) => {
        if (score > highestScore) {
          highestScore = score;
          winner = pId;
          tie = false;
        } else if (score === highestScore) {
          tie = true;
        }
      });

      return {
        isOver: true,
        winnerId: tie ? null : winner,
        reason: tie ? "Empate em pontuação!" : "Maior pontuação!",
      };
    }

    return { isOver: false };
  },

  maskStateForPlayer(state, playerId) {
    // Mascara as mãos secretas dos outros jogadores
    const maskedHands: Record<string, number[] | { count: number }> = {};
    Object.entries(state.secretHands).forEach(([pId, hand]) => {
      if (pId === playerId) {
        maskedHands[pId] = hand;
      } else {
        maskedHands[pId] = { count: hand.length } as any;
      }
    });

    return {
      ...state,
      secretHands: maskedHands as any,
    };
  },
};

// 2. Mock dos Jogadores
const PLAYERS: PlayerInfo[] = [
  { id: "player-1", nickname: "Alice", avatarId: "fox", seatOrder: 0 },
  { id: "player-2", nickname: "Bob", avatarId: "panda", seatOrder: 1 },
];

describe("Game Engine — Testes de Arquitetura e Ciclo de Vida", () => {
  it("deve inicializar a sessão com o primeiro jogador na vez", () => {
    const manager = new GameSessionManager(mockGameDefinition, PLAYERS);
    const state = manager.getSessionState();

    expect(state.status).toBe("active");
    expect(state.turnNumber).toBe(1);
    expect(state.currentTurnPlayerId).toBe("player-1");
    expect(state.players.length).toBe(2);
    expect(state.gameState.board).toEqual([null, null, null]);
  });

  it("deve rejeitar jogada fora do turno do jogador", () => {
    const manager = new GameSessionManager(mockGameDefinition, PLAYERS);
    const result = manager.dispatch(
      { type: "CLAIM_SPOT", spotIndex: 0 },
      "player-2" // Bob tenta jogar na vez de Alice
    );

    expect(result.success).toBe(false);
    expect(result.error).toContain("Não é a vez do jogador player-2");
  });

  it("deve rejeitar jogada que viole as regras do jogo", () => {
    const manager = new GameSessionManager(mockGameDefinition, PLAYERS);
    const result = manager.dispatch(
      { type: "CLAIM_SPOT", spotIndex: 99 }, // Fora do tabuleiro
      "player-1"
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Posição fora do tabuleiro.");
  });

  it("deve avançar o turno e registrar no histórico após jogada válida", () => {
    const manager = new GameSessionManager(mockGameDefinition, PLAYERS);
    const result = manager.dispatch(
      { type: "CLAIM_SPOT", spotIndex: 0 },
      "player-1"
    );

    expect(result.success).toBe(true);

    const state = manager.getSessionState();
    expect(state.turnNumber).toBe(2);
    expect(state.currentTurnPlayerId).toBe("player-2"); // Vez passou para Bob
    expect(state.gameState.board[0]).toBe("player-1");
    expect(state.history.length).toBe(1);
    expect(state.history[0].playerId).toBe("player-1");
  });

  it("deve mascarar informações secretas de adversários (State Masking)", () => {
    const manager = new GameSessionManager(mockGameDefinition, PLAYERS);

    // Estado mascarado para Alice (player-1)
    const aliceView = manager.getMaskedStateForPlayer("player-1");
    expect(aliceView.gameState.secretHands!["player-1"]).toEqual([1, 2]);
    expect(aliceView.gameState.secretHands!["player-2"]).toEqual({ count: 2 }); // Mascarado!
  });

  it("deve detectar término da partida e definir o vencedor", () => {
    const manager = new GameSessionManager(mockGameDefinition, PLAYERS);

    // Turno 1 (Alice): Marca 0
    manager.dispatch({ type: "CLAIM_SPOT", spotIndex: 0 }, "player-1");
    // Turno 2 (Bob): Marca 1
    manager.dispatch({ type: "CLAIM_SPOT", spotIndex: 1 }, "player-2");
    // Turno 3 (Alice): Joga carta de valor 2 para somar mais pontos
    manager.dispatch({ type: "PLAY_SECRET_CARD", cardValue: 2 }, "player-1");
    // Turno 4 (Bob): Marca 2 (enchendo o tabuleiro)
    const finalResult = manager.dispatch(
      { type: "CLAIM_SPOT", spotIndex: 2 },
      "player-2"
    );

    expect(finalResult.success).toBe(true);
    expect(finalResult.gameOver?.isOver).toBe(true);

    const finalState = manager.getSessionState();
    expect(finalState.status).toBe("completed");
    expect(finalState.winnerId).toBe("player-1"); // Alice tem mais pontos
  });

  it("deve funcionar perfeitamente integrado ao LocalTransport", async () => {
    const manager = new GameSessionManager(mockGameDefinition, PLAYERS);
    const transport = new LocalTransport(manager);
    await transport.connect();

    let capturedState: any = null;
    transport.onStateUpdate((state) => {
      capturedState = state;
    });

    expect(capturedState.currentTurnPlayerId).toBe("player-1");

    // Envia ação pelo transporte
    const res = await transport.sendAction({
      type: "CLAIM_SPOT",
      spotIndex: 0,
    });
    expect(res.success).toBe(true);
    expect(capturedState.currentTurnPlayerId).toBe("player-2");

    transport.disconnect();
  });
});
