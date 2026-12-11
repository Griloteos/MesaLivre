import { describe, it, expect, vi } from "vitest";
import { P2PTransport, P2PMessage } from "../../src/core/transports/p2p-transport";
import { GameSessionManager } from "../../src/core/engine/session-manager";
import { Connect4Definition } from "../../src/core/games/connect-4/definition";
import { PlayerInfo } from "../../src/core/engine/types";

const HOST_PLAYER: PlayerInfo = {
  id: "host-1",
  nickname: "Anfitrião",
  avatarId: "fox",
  seatOrder: 0,
  isHost: true,
};

const GUEST_PLAYER: PlayerInfo = {
  id: "guest-2",
  nickname: "Convidado Wi-Fi",
  avatarId: "panda",
  seatOrder: 1,
};

describe("P2P Transport — Protocolo de Rede Local (Wi-Fi)", () => {
  it("deve inicializar o Host e sincronizar o estado inicial", async () => {
    const manager = new GameSessionManager(Connect4Definition, [
      HOST_PLAYER,
      GUEST_PLAYER,
    ]);

    const hostTransport = new P2PTransport({
      isHost: true,
      roomCode: "WIFI42",
      currentPlayer: HOST_PLAYER,
      sessionManager: manager,
    });

    await hostTransport.connect();

    let emittedState: any = null;
    hostTransport.onStateUpdate((state) => {
      emittedState = state;
    });

    expect(emittedState).not.toBeNull();
    expect(emittedState.currentTurnPlayerId).toBe("host-1");
    expect(emittedState.players.length).toBe(2);
  });

  it("deve processar ação autoritativa enviada pelo convidado ao Host", () => {
    const manager = new GameSessionManager(Connect4Definition, [
      HOST_PLAYER,
      GUEST_PLAYER,
    ]);

    const hostTransport = new P2PTransport({
      isHost: true,
      roomCode: "WIFI42",
      currentPlayer: HOST_PLAYER,
      sessionManager: manager,
    });

    hostTransport.connect();

    // 1. Host joga na coluna 3
    hostTransport.sendAction({ type: "DROP_TOKEN", column: 3 });
    expect(manager.getSessionState().currentTurnPlayerId).toBe("guest-2");

    // 2. Convidado envia mensagem P2P de jogada na coluna 4
    const guestMessage: P2PMessage = {
      type: "DISPATCH_ACTION",
      action: { type: "DROP_TOKEN", column: 4 },
      playerId: "guest-2",
    };

    hostTransport.handleIncomingMessage(guestMessage);

    // O estado do Host deve avançar para o turno 3 e a vez voltar para o Host!
    const updatedState = manager.getSessionState();
    expect(updatedState.turnNumber).toBe(3);
    expect(updatedState.currentTurnPlayerId).toBe("host-1");
    expect(updatedState.gameState.board[5][4]).toBe("guest-2");
  });

  it("deve atualizar o estado do cliente ao receber SYNC_STATE do Host", () => {
    const clientTransport = new P2PTransport({
      isHost: false,
      roomCode: "WIFI42",
      currentPlayer: GUEST_PLAYER,
    });

    let clientState: any = null;
    clientTransport.onStateUpdate((state) => {
      clientState = state;
    });

    const mockSyncedState: any = {
      sessionId: "sess-123",
      gameId: "connect-4",
      players: [HOST_PLAYER, GUEST_PLAYER],
      currentTurnPlayerId: "guest-2",
      turnNumber: 2,
      gameState: { board: [], moveCount: 1 },
      status: "active",
    };

    clientTransport.handleIncomingMessage({
      type: "SYNC_STATE",
      sessionState: mockSyncedState,
    });

    expect(clientState).not.toBeNull();
    expect(clientState.turnNumber).toBe(2);
    expect(clientState.currentTurnPlayerId).toBe("guest-2");
  });
});
